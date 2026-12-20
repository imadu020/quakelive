/* QuakeLive app — fetches USGS feeds client-side, draws the dotted world
   map on canvas, lists, filters, detail panel, biggest board, near-me and
   saved places. Data truth rules: the status line shows when USGS PUBLISHED
   the feed (metadata.generated) and how old that is; a failed refresh never
   wipes the last good data; counts always say how many rows are rendered
   out of how many recorded events match. */
(function () {
  "use strict";
  var C = window.QuakeCore; if (!C) return;
  var PAGE_SIZE = 100;
  var state = { window: "day", minMag: 0, sort: "time", quakes: [], selected: null, myLat: null, myLng: null, picked: null, showN: PAGE_SIZE, query: "", generated: null, fetchedAt: null, feedSwitched: false };
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function fmtTime(ts) { try { return new Date(ts).toLocaleString(); } catch (e) { return String(ts); } }
  function fmtUtc(ts) { var d = new Date(ts); function p2(n) { return (n < 10 ? "0" : "") + n; } return p2(d.getUTCHours()) + ":" + p2(d.getUTCMinutes()) + " UTC"; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function badge(q) { return '<span class="mag-badge" style="background:' + C.magColor(q.mag) + ";color:" + C.magTextColor(q.mag) + '">M ' + C.fmtMag(q.mag) + "</span>"; }

  function drawMap(quakes) {
    var canvas = $("[data-map]"); if (!canvas || !window.isLand) return;
    var ctx = canvas.getContext("2d"), W = canvas.width, H = canvas.height;
    ctx.clearRect(0, 0, W, H); ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#d8cfc9";
    var step = 6;
    for (var x = 3; x < W; x += step) for (var y = 3; y < H; y += step) {
      var lng = x / W * 360 - 180, lat = 90 - y / H * 180;
      if (lat < -60) continue;
      if (window.isLand(lng, lat)) { ctx.beginPath(); ctx.arc(x, y, 1.6, 0, 7); ctx.fill(); }
    }
    quakes.forEach(function (q) {
      var px = (q.lng + 180) / 360 * W, py = (90 - q.lat) / 180 * H;
      var r = Math.max(4, Math.min(18, (q.mag || 0) * 2.2));
      ctx.beginPath(); ctx.arc(px, py, r, 0, 7); ctx.fillStyle = C.magColor(q.mag) + "55"; ctx.fill();
      ctx.beginPath(); ctx.arc(px, py, Math.max(2.5, r * 0.45), 0, 7); ctx.fillStyle = C.magColor(q.mag); ctx.fill();
    });
    if (state.picked) {
      var kx = (state.picked.lng + 180) / 360 * W, ky = (90 - state.picked.lat) / 180 * H;
      ctx.beginPath(); ctx.arc(kx, ky, 8, 0, 7); ctx.fillStyle = "#0D47A1"; ctx.fill();
      ctx.beginPath(); ctx.arc(kx, ky, 3.5, 0, 7); ctx.fillStyle = "#fff"; ctx.fill();
    }
    if (state.myLat != null) {
      var mx = (state.myLng + 180) / 360 * W, my = (90 - state.myLat) / 180 * H;
      ctx.beginPath(); ctx.arc(mx, my, 6, 0, 7); ctx.fillStyle = "#111"; ctx.fill();
      ctx.beginPath(); ctx.arc(mx, my, 3, 0, 7); ctx.fillStyle = "#fff"; ctx.fill();
    }
    canvas.onclick = function (ev) {
      var rect = canvas.getBoundingClientRect();
      var cx = (ev.clientX - rect.left) / rect.width * W, cy = (ev.clientY - rect.top) / rect.height * H;
      var scale = rect.width / W; /* canvas px -> CSS px */
      var best = null, bestCss = 1e9;
      quakes.forEach(function (q) { var px = (q.lng + 180) / 360 * W, py = (90 - q.lat) / 180 * H; var d = Math.sqrt((px - cx) * (px - cx) + (py - cy) * (py - cy)) * scale; if (d < bestCss) { bestCss = d; best = q; } });
      state.picked = { lat: 90 - cy / H * 180, lng: cx / W * 360 - 180 };
      var pickEl = $("[data-picked]"); if (pickEl) pickEl.textContent = "Picked on map: " + state.picked.lat.toFixed(2) + ", " + state.picked.lng.toFixed(2) + " (blue dot). Name it below and save, or just explore.";
      drawMap(quakes);
      if (best && bestCss < 26) showDetail(best);
    };
  }

  function showDetail(q) {
    state.selected = q;
    $$("[data-quake-id]").forEach(function (b) { b.classList.toggle("selected", b.getAttribute("data-quake-id") === q.id); });
    var el = $("[data-detail]"); if (!el) return;
    var ai = C.alertInfo(q.alert);
    el.innerHTML = "<h2>" + badge(q) + " " + esc(q.place) + "</h2>" +
      "<table class='data'><tbody>" +
      "<tr><th>Time</th><td>" + esc(fmtTime(q.time)) + " (your local time) · " + esc(C.fmtAgo(q.time)) + "</td></tr>" +
      "<tr><th>Depth</th><td>" + (q.depthKm == null ? "Not reported" : q.depthKm.toFixed(1) + " km") + "</td></tr>" +
      "<tr><th>Coordinates</th><td>" + q.lat.toFixed(3) + ", " + q.lng.toFixed(3) + "</td></tr>" +
      (q.magType ? "<tr><th>Magnitude type</th><td>" + esc(q.magType.toUpperCase()) + " (the method USGS used for this event)</td></tr>" : "") +
      (ai ? "<tr><th>USGS impact estimate (PAGER)</th><td><span class='mag-badge' style='background:" + ai.color + ";color:" + (q.alert === "yellow" ? "#201512" : "#fff") + "'>" + esc(q.alert.toUpperCase()) + "</span> " + esc(ai.label) + "</td></tr>" : "") +
      (q.felt != null ? "<tr><th>Felt reports</th><td>" + q.felt + " people reported feeling this event" + (q.cdi != null ? "; strongest reported shaking (CDI) " + q.cdi.toFixed(1) : "") + "</td></tr>" : "") +
      (q.mmi != null ? "<tr><th>Instrumental intensity (MMI)</th><td>" + q.mmi.toFixed(1) + "</td></tr>" : "") +
      "<tr><th>Tsunami flag</th><td>" + (q.tsunami ? "Yes — USGS flagged a possible tsunami for this event. Follow official local warnings." : "No") + "</td></tr>" +
      (q.distanceKm != null ? "<tr><th>Distance from you</th><td>" + Math.round(q.distanceKm) + " km</td></tr>" : "") +
      "</tbody></table>" +
      (q.url ? '<p><a class="btn" href="' + esc(q.url) + '" target="_blank" rel="noopener">View this event on USGS →</a></p>' : "");
    el.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  function renderList(quakes) {
    var list = $("[data-quake-list]"); if (!list) return;
    var filtered = C.sortQuakes(C.searchQuakes(C.filterQuakes(quakes, { minMag: state.minMag }), state.query), state.sort);
    var shown = filtered.slice(0, state.showN);
    var count = $("[data-count]");
    if (count) count.textContent = filtered.length === 0 ? (state.query ? "No recorded events in this feed match \u201c" + state.query + "\u201d — try a shorter place name, or widen the time window" : "No recorded events match these filters") :
      "Showing " + shown.length + " of " + filtered.length + " recorded events" + (shown.length < filtered.length ? " — use Show more or narrow the filters" : "");
    list.innerHTML = shown.map(function (q) {
      return '<button type="button" class="quake-row" data-quake-id="' + esc(q.id) + '">' + badge(q) + "<span class='q-place'>" + esc(q.place) + "</span><span class='q-time' title='" + esc(fmtTime(q.time)) + "'>" + esc(C.fmtAgo(q.time)) + "</span></button>";
    }).join("") || '<p class="no-results">No recorded events match these filters.</p>';
    $$("[data-quake-id]", list).forEach(function (btn) {
      btn.addEventListener("click", function () { var q = filtered.filter(function (x) { return x.id === btn.getAttribute("data-quake-id"); })[0]; if (q) showDetail(q); });
    });
    var more = $("[data-show-more]");
    if (more) { more.hidden = shown.length >= filtered.length; more.textContent = "Show more events (" + (filtered.length - shown.length) + " more)"; }
    drawMap(filtered);
  }

  function renderPulse(quakes) {
    var el = $("[data-pulse]"); if (!el || !quakes.length) return;
    var byMag = C.sortQuakes(quakes, "magnitude"), byTime = C.sortQuakes(quakes, "time");
    var big = byMag[0], fresh = byTime[0];
    el.innerHTML = "<span class='pulse-item'><span class='live-dot' aria-hidden='true'></span><strong>Largest in this feed:</strong> " + badge(big) + " " + esc(big.place) + " · " + esc(C.fmtAgo(big.time)) + "</span>" +
      "<span class='pulse-item'><strong>Most recent:</strong> " + badge(fresh) + " " + esc(fresh.place) + " · " + esc(C.fmtAgo(fresh.time)) + "</span>" +
      "<span class='pulse-item'><strong>" + quakes.length + "</strong> recorded events in this feed</span>";
  }

  function renderBiggest(quakes) {
    var big = $("[data-biggest]"); if (!big) return;
    var top = C.sortQuakes(quakes, "magnitude").slice(0, 10);
    big.innerHTML = top.length ? top.map(function (q, i) {
      return "<tr><td>" + (i + 1) + "</td><td>" + badge(q) + "</td><td>" + esc(q.place) + "</td><td>" + esc(fmtTime(q.time)) + " · " + esc(C.fmtAgo(q.time)) + "</td><td>" + (q.depthKm == null ? "—" : q.depthKm.toFixed(0) + " km") + "</td></tr>";
    }).join("") : "<tr><td colspan='5'>No events in this feed yet.</td></tr>";
  }

  function renderSignificant() {
    var el = $("[data-significant]"); if (!el) return;
    fetch(C.FEEDS.significant_month).then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
      .then(function (j) {
        var qs = C.sortQuakes(C.normalizeFeed(j), "magnitude").slice(0, 10);
        el.innerHTML = qs.length ? qs.map(function (q) {
          var ai = C.alertInfo(q.alert);
          return "<tr><td>" + badge(q) + "</td><td>" + esc(q.place) + "</td><td>" + esc(C.fmtAgo(q.time)) + "</td><td>" + (ai ? esc(q.alert.toUpperCase()) : "—") + "</td><td>" + (q.felt != null ? q.felt + " reports" : "—") + "</td></tr>";
        }).join("") : "<tr><td colspan='5'>USGS has flagged no significant events this month.</td></tr>";
      })
      .catch(function () { el.innerHTML = "<tr><td colspan='5'>The significant-events feed did not respond — the main board above is unaffected.</td></tr>"; });
  }

  function statusLine() {
    var s = $("[data-status]"); if (!s) return s;
    if (state.generated) {
      var ageMs = Date.now() - state.generated;
      var stale = ageMs > 3 * 3600 * 1000 ? " · <strong>This feed is older than usual — USGS may be delayed; treat times accordingly.</strong>" : "";
      s.innerHTML = "USGS updated " + esc(fmtUtc(state.generated)) + " (" + esc(C.fmtAgo(state.generated)) + ") · fetched " + esc(fmtUtc(state.fetchedAt)) + " · auto-refreshes every 5 minutes" + stale;
    }
    return s;
  }


  function renderTodayStats() {
    var el = $("[data-today-stats]"); if (!el) return;
    if (!state.quakes.length) { el.innerHTML = "<p class='no-results'>Loading the past-24-hours feed from USGS…</p>"; return; }
    var st = C.feedStats(state.quakes);
    function card(big, label, sub) { return "<div class='stat-card'><span class='stat-big'>" + big + "</span><span class='stat-label'>" + label + "</span>" + (sub ? "<span class='stat-sub'>" + sub + "</span>" : "") + "</div>"; }
    el.innerHTML =
      card(st.count, "recorded M2.5+ earthquakes, past 24 hours", "In the USGS past-day feed — smaller quakes are recorded locally and are not in this feed") +
      card("M " + C.fmtMag(st.strongest.mag), "strongest in the past 24 hours", esc(st.strongest.place) + " · " + esc(C.fmtAgo(st.strongest.time))) +
      card("M " + C.fmtMag(st.newest.mag), "most recent recorded event", esc(st.newest.place) + " · " + esc(C.fmtAgo(st.newest.time))) +
      card(st.m5plus, "events of M5.0 or above", st.m6plus + " of M6.0 or above") +
      card(st.tsunamiFlagged, "tsunami-flagged by USGS", st.tsunamiFlagged ? "Follow official local warnings for flagged events" : "No event in this feed carries a USGS tsunami flag");
  }

  function initEnergy() {
    var a = $("[data-mag-a]"), b = $("[data-mag-b]"), out = $("[data-energy-out]");
    if (!a || !b || !out) return;
    function upd() {
      var ma = Number(a.value), mb = Number(b.value);
      var va = $("[data-mag-a-val]"), vb = $("[data-mag-b-val]");
      if (va) va.textContent = "M " + ma.toFixed(1); if (vb) vb.textContent = "M " + mb.toFixed(1);
      if (ma === mb) { out.innerHTML = "<p class='near-verdict'><strong>Same magnitude.</strong> An M " + ma.toFixed(1) + " and an M " + mb.toFixed(1) + " release the same energy at the source — how strongly a place shakes still depends on depth, distance and local ground.</p>"; return; }
      var big = Math.max(ma, mb), small = Math.min(ma, mb);
      out.innerHTML = "<div class='stat-grid'>" +
        "<div class='stat-card'><span class='stat-big'>" + C.fmtRatio(C.energyRatio(big, small)) + "×</span><span class='stat-label'>more energy released</span><span class='stat-sub'>M " + big.toFixed(1) + " compared with M " + small.toFixed(1) + "</span></div>" +
        "<div class='stat-card'><span class='stat-big'>" + C.fmtRatio(C.amplitudeRatio(big, small)) + "×</span><span class='stat-label'>larger recorded wave amplitude</span><span class='stat-sub'>Each whole magnitude step is 10× amplitude and about 32× energy</span></div></div>" +
        "<p class='near-verdict'>So an <strong>M " + big.toFixed(1) + "</strong> earthquake releases about <strong>" + C.fmtRatio(C.energyRatio(big, small)) + " times</strong> the energy of an <strong>M " + small.toFixed(1) + "</strong>. Magnitude is one number for the whole event; shaking at any one place also depends on depth and distance — see the <a href='/magnitude/'>magnitude guide</a>.</p>";
    }
    a.addEventListener("input", upd); b.addEventListener("input", upd); upd();
  }

  function renderAll() {
    renderList(state.quakes);
    /* Pages with a map but no list (Near Me) still need their events drawn. */

    var searchEl = $("[data-place-search]");
    if (searchEl) searchEl.addEventListener("input", function () { state.query = searchEl.value.trim(); state.showN = PAGE_SIZE; renderList(state.quakes); });
    var csvBtn = $("[data-download-csv]");
    if (csvBtn) csvBtn.addEventListener("click", function () {
      var rows = C.sortQuakes(C.searchQuakes(C.filterQuakes(state.quakes, { minMag: state.minMag }), state.query), state.sort);
      if (!rows.length) { csvBtn.textContent = "Nothing to download — no events match"; setTimeout(function(){csvBtn.textContent="Download these events (CSV)";},2600); return; }
      var blob = new Blob([C.toCsv(rows)], { type: "text/csv" });
      var a = document.createElement("a"); a.href = URL.createObjectURL(blob);
      a.download = "quakelive-recorded-earthquakes.csv"; document.body.appendChild(a); a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 400);
    });
    initEnergy();
    if ($("[data-map]") && !$("[data-quake-list]")) drawMap(C.filterQuakes(state.quakes, { minMag: state.minMag }));
    renderBiggest(state.quakes);
    renderPulse(state.quakes);
    renderNear();
    renderSaved();
    renderTodayStats();
  }

  function feedError(err) {
    var s = $("[data-status]");
    if (state.quakes.length) {
      /* A failed REFRESH must never wipe the last good data. */
      if (s) s.innerHTML = "Refresh failed — USGS did not respond. Showing the data fetched at " + esc(fmtTime(state.fetchedAt)) + "; nothing here is newer than that. <button type='button' class='btn ghost' data-retry>Retry</button>";
    } else {
      if (s) s.innerHTML = "Feed unreachable — USGS did not respond. This is a live-data problem, not a prediction. <button type='button' class='btn ghost' data-retry>Retry</button>";
      var list = $("[data-quake-list]"); if (list) list.innerHTML = '<p class="no-results">Feed unreachable, retry — no events can be shown until USGS responds.</p>';
      var ts = $("[data-today-stats]"); if (ts) ts.innerHTML = "<p class='no-results'>Feed unreachable — retry above; today's numbers cannot be shown until USGS responds.</p>";
      var big = $("[data-biggest]"); if (big) big.innerHTML = "<tr><td colspan='5'>Feed unreachable — retry above; no events can be shown until USGS responds.</td></tr>";
    }
    var b = $("[data-retry]"); if (b) b.addEventListener("click", load);
  }

  function load() {
    var feedKey = document.body.getAttribute("data-feed") || state.window;
    var url = C.FEEDS[feedKey]; if (!url) return;
    var s = $("[data-status]"); if (s) s.textContent = "Loading live data from USGS…";
    fetch(url).then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
      .then(function (j) {
        state.quakes = C.normalizeFeed(j);
        state.generated = C.feedGenerated(j);
        state.fetchedAt = Date.now();
        statusLine();
        renderAll();
      })
      .catch(feedError);
  }

  function renderNear() {
    var el = $("[data-near-results]"); if (!el || state.myLat == null) return;
    if (!state.quakes.length) { el.innerHTML = "<p>The live feed has not loaded yet — near-you results will appear here as soon as it does.</p>"; return; }
    var withDist = state.quakes.map(function (q) { var c = Object.assign({}, q); c.distanceKm = C.haversineKm(state.myLat, state.myLng, q.lat, q.lng); return c; });
    var near = withDist.slice().sort(function (a, b) { return a.distanceKm - b.distanceKm; }).slice(0, 10);
    var within500 = withDist.filter(function (q) { return q.distanceKm <= 500; });
    var bigNear = within500.length ? C.sortQuakes(within500, "magnitude")[0] : null;
    var closest = near[0];
    var verdict = "<p class='near-verdict'><strong>Closest recorded event:</strong> " + badge(closest) + " " + esc(closest.place) + " — <strong>" + Math.round(closest.distanceKm) + " km away</strong>, " + esc(C.fmtAgo(closest.time)) + "." +
      (bigNear ? " <strong>Largest within 500 km:</strong> M " + C.fmtMag(bigNear.mag) + " (" + esc(bigNear.place) + ")." : " No recorded events within 500 km in this feed.") + "</p>";
    el.innerHTML = (state.feedSwitched ? "<p class='small'>Showing the past week's recorded events — widened from the past day so events near you are not missed.</p>" : "") + verdict +
      near.map(function (q) { return '<button type="button" class="quake-row" data-near-id="' + esc(q.id) + '">' + badge(q) + "<span class='q-place'>" + esc(q.place) + "</span><span class='q-time'>" + Math.round(q.distanceKm) + " km · " + esc(C.fmtAgo(q.time)) + "</span></button>"; }).join("") +
      "<p class='small'>Straight-line (great-circle) distances from the location you shared. Recorded events only — nobody can predict earthquakes.</p>";
    $$("[data-near-id]", el).forEach(function (btn) {
      btn.addEventListener("click", function () { var q = near.filter(function (x) { return x.id === btn.getAttribute("data-near-id"); })[0]; if (q) showDetail(q); });
    });
  }

  function renderSaved() {
    var wrap = $("[data-saved-places]"); if (!wrap) return;
    var places = C.loadPlaces(window.localStorage);
    var sel = $("[data-city-select]");
    if (sel && !sel.options.length) { sel.innerHTML = C.SEISMIC_CITIES.map(function (c) { return '<option value="' + esc(c.name) + '">' + esc(c.name) + "</option>"; }).join(""); }
    wrap.innerHTML = places.map(function (p, i) {
      var near = state.quakes.length ? C.nearest(state.quakes, p.lat, p.lng, 1)[0] : null;
      return "<div class='step'><strong>" + esc(p.name) + "</strong><span>" + p.lat.toFixed(2) + ", " + p.lng.toFixed(2) + "</span>" +
        (near ? "<span>Latest near here: M " + C.fmtMag(near.mag) + " " + esc(near.place) + " (" + Math.round(near.distanceKm) + " km, " + esc(C.fmtAgo(near.time)) + ")</span>" : "<span>Load the live feed to re-check.</span>") +
        "<button type='button' class='btn ghost' data-remove-place='" + i + "'>Remove</button></div>";
    }).join("") || "<p class='small'>No saved places yet. Pick a seismic city or click the map, name it, and save it — stored only in this browser.</p>";
    $$("[data-remove-place]", wrap).forEach(function (b) { b.addEventListener("click", function () { var ps = C.loadPlaces(window.localStorage); ps.splice(Number(b.getAttribute("data-remove-place")), 1); C.savePlaces(window.localStorage, ps); renderSaved(); }); });
  }

  function init() {
    var winSel = $("[data-window]"), magSel = $("[data-min-mag]"), sortSel = $("[data-sort]");
    if (winSel) winSel.addEventListener("change", function () { state.window = winSel.value; state.feedSwitched = false; state.showN = PAGE_SIZE; document.body.setAttribute("data-feed", state.window); load(); });
    if (magSel) magSel.addEventListener("change", function () { state.minMag = Number(magSel.value); state.showN = PAGE_SIZE; renderList(state.quakes); renderPulse(state.quakes); });
    if (sortSel) sortSel.addEventListener("change", function () { state.sort = sortSel.value; renderList(state.quakes); });
    var moreBtn = $("[data-show-more]");
    if (moreBtn) moreBtn.addEventListener("click", function () { state.showN += PAGE_SIZE; renderList(state.quakes); });
    var nearBtn = $("[data-near-me]");
    if (nearBtn) nearBtn.addEventListener("click", function () {
      if (!navigator.geolocation) { var e0 = $("[data-near-results]"); if (e0) e0.textContent = "Geolocation is not available in this browser."; return; }
      nearBtn.textContent = "Locating…";
      navigator.geolocation.getCurrentPosition(function (pos) {
        state.myLat = pos.coords.latitude; state.myLng = pos.coords.longitude; nearBtn.textContent = "Near me — update location";
        if (document.body.getAttribute("data-feed") === "day") {
          document.body.setAttribute("data-feed", "week"); state.window = "week"; state.feedSwitched = true;
          var ws = $("[data-window]"); if (ws) ws.value = "week";
        }
        if (state.quakes.length && !state.feedSwitched) { renderNear(); drawMap(C.filterQuakes(state.quakes, { minMag: state.minMag })); }
        else load();
      }, function () { var e = $("[data-near-results]"); if (e) e.textContent = "Location was not shared — nothing was stored. You can still use saved places below."; nearBtn.textContent = "Near me"; }, { timeout: 10000, maximumAge: 600000 });
    });
    var saveBtn = $("[data-save-place]");
    if (saveBtn) saveBtn.addEventListener("click", function () {
      var nameEl = $("[data-place-name]"), citySel = $("[data-city-select]"), pickEl = $("[data-picked]");
      var typed = nameEl ? nameEl.value.trim() : "";
      function note(msg) { if (pickEl) { pickEl.textContent = msg; pickEl.scrollIntoView({ behavior: "smooth", block: "nearest" }); } }
      if (state.picked) {
        if (!typed) { note("Name the place you picked on the map first — the blue dot is waiting for its name."); return; }
        C.addPlace(window.localStorage, { name: typed, lat: state.picked.lat, lng: state.picked.lng });
      } else if (typed) {
        note("You typed the name '" + typed + "' but have not picked its place. Click the map where '" + typed + "' is (a blue dot will mark it), then save — or clear the name to save the selected city instead. Nothing was saved yet.");
        return;
      } else if (citySel) {
        var city = C.SEISMIC_CITIES.filter(function (c) { return c.name === citySel.value; })[0]; if (!city) return;
        C.addPlace(window.localStorage, { name: city.name, lat: city.lat, lng: city.lng });
      } else return;
      renderSaved();
    });

    var searchEl = $("[data-place-search]");
    if (searchEl) searchEl.addEventListener("input", function () { state.query = searchEl.value.trim(); state.showN = PAGE_SIZE; renderList(state.quakes); });
    var csvBtn = $("[data-download-csv]");
    if (csvBtn) csvBtn.addEventListener("click", function () {
      var rows = C.sortQuakes(C.searchQuakes(C.filterQuakes(state.quakes, { minMag: state.minMag }), state.query), state.sort);
      if (!rows.length) { csvBtn.textContent = "Nothing to download — no events match"; setTimeout(function(){csvBtn.textContent="Download these events (CSV)";},2600); return; }
      var blob = new Blob([C.toCsv(rows)], { type: "text/csv" });
      var a = document.createElement("a"); a.href = URL.createObjectURL(blob);
      a.download = "quakelive-recorded-earthquakes.csv"; document.body.appendChild(a); a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 400);
    });
    initEnergy();
    if ($("[data-map]") || $("[data-biggest]") || $("[data-near-results]") || $("[data-significant]")) { load(); renderSignificant(); setInterval(load, 300000); }
    renderSaved();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
