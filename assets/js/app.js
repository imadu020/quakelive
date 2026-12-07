/* QuakeLive app — fetches USGS feeds client-side, draws the dotted world
   map on canvas, lists, filters, detail panel, biggest board, near-me and
   saved places. If a feed fails: honest "feed unreachable, retry" state. */
(function () {
  "use strict";
  var C = window.QuakeCore; if (!C) return;
  var state = { window: "day", minMag: 0, sort: "time", quakes: [], selected: null, myLat: null, myLng: null, picked: null };
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function fmtTime(ts) { try { return new Date(ts).toLocaleString(); } catch (e) { return String(ts); } }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }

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
    if (state.myLat != null) {
      var mx = (state.myLng + 180) / 360 * W, my = (90 - state.myLat) / 180 * H;
      ctx.beginPath(); ctx.arc(mx, my, 6, 0, 7); ctx.fillStyle = "#111"; ctx.fill();
      ctx.beginPath(); ctx.arc(mx, my, 3, 0, 7); ctx.fillStyle = "#fff"; ctx.fill();
    }
    canvas.onclick = function (ev) {
      var rect = canvas.getBoundingClientRect();
      var cx = (ev.clientX - rect.left) / rect.width * W, cy = (ev.clientY - rect.top) / rect.height * H;
      var best = null, bestD = 1e9;
      quakes.forEach(function (q) { var px = (q.lng + 180) / 360 * W, py = (90 - q.lat) / 180 * H; var d = (px - cx) * (px - cx) + (py - cy) * (py - cy); if (d < bestD) { bestD = d; best = q; } });
      state.picked = { lat: 90 - cy / H * 180, lng: cx / W * 360 - 180 };
      var pickEl = $("[data-picked]"); if (pickEl) pickEl.textContent = "Picked on map: " + state.picked.lat.toFixed(2) + ", " + state.picked.lng.toFixed(2);
      if (best && bestD < 900) showDetail(best);
    };
  }

  function showDetail(q) {
    state.selected = q;
    var el = $("[data-detail]"); if (!el) return;
    el.innerHTML = '<h2><span class="mag-badge" style="background:' + C.magColor(q.mag) + '">M ' + (q.mag == null ? "?" : q.mag.toFixed(1)) + "</span> " + esc(q.place) + "</h2>" +
      "<table class='data'><tbody>" +
      "<tr><th>Time (your local time)</th><td>" + esc(fmtTime(q.time)) + "</td></tr>" +
      "<tr><th>Depth</th><td>" + (q.depthKm == null ? "Not reported" : q.depthKm.toFixed(1) + " km") + "</td></tr>" +
      "<tr><th>Coordinates</th><td>" + q.lat.toFixed(3) + ", " + q.lng.toFixed(3) + "</td></tr>" +
      "<tr><th>Tsunami flag</th><td>" + (q.tsunami ? "Yes — USGS flagged a possible tsunami for this event" : "No") + "</td></tr>" +
      (q.distanceKm != null ? "<tr><th>Distance from you</th><td>" + Math.round(q.distanceKm) + " km</td></tr>" : "") +
      "</tbody></table>" +
      (q.url ? '<p><a class="btn" href="' + esc(q.url) + '" target="_blank" rel="noopener">View this event on USGS →</a></p>' : "");
    el.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  function renderList(quakes) {
    var list = $("[data-quake-list]"); if (!list) return;
    var filtered = C.sortQuakes(C.filterQuakes(quakes, { minMag: state.minMag }), state.sort);
    var count = $("[data-count]"); if (count) count.textContent = filtered.length + " recorded events shown";
    list.innerHTML = filtered.slice(0, 100).map(function (q) {
      return '<button type="button" class="quake-row" data-quake-id="' + esc(q.id) + '"><span class="mag-badge" style="background:' + C.magColor(q.mag) + '">M ' + (q.mag == null ? "?" : q.mag.toFixed(1)) + "</span><span class='q-place'>" + esc(q.place) + "</span><span class='q-time'>" + esc(fmtTime(q.time)) + "</span></button>";
    }).join("") || '<p class="no-results">No recorded events match these filters.</p>';
    $$("[data-quake-id]", list).forEach(function (btn) {
      btn.addEventListener("click", function () { var q = filtered.filter(function (x) { return x.id === btn.getAttribute("data-quake-id"); })[0]; if (q) showDetail(q); });
    });
    drawMap(filtered);
    var big = $("[data-biggest]");
    if (big) {
      var top = C.sortQuakes(quakes, "magnitude").slice(0, 10);
      big.innerHTML = top.map(function (q, i) { return "<tr><td>" + (i + 1) + "</td><td><span class='mag-badge' style='background:" + C.magColor(q.mag) + "'>M " + q.mag.toFixed(1) + "</span></td><td>" + esc(q.place) + "</td><td>" + esc(fmtTime(q.time)) + "</td><td>" + (q.depthKm == null ? "—" : q.depthKm.toFixed(0) + " km") + "</td></tr>"; }).join("");
    }
  }

  function feedError(err) {
    var s = $("[data-status]"); if (s) s.innerHTML = "Feed unreachable — USGS did not respond. This is a live-data problem, not a prediction. <button type='button' class='btn ghost' data-retry>Retry</button>";
    var b = $("[data-retry]"); if (b) b.addEventListener("click", load);
    var list = $("[data-quake-list]"); if (list) list.innerHTML = '<p class="no-results">Feed unreachable, retry — no events can be shown until USGS responds.</p>';
  }
  function load() {
    var feedKey = document.body.getAttribute("data-feed") || state.window;
    var url = C.FEEDS[feedKey]; if (!url) return;
    var s = $("[data-status]"); if (s) s.textContent = "Loading live data from USGS…";
    fetch(url).then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
      .then(function (j) { state.quakes = C.normalizeFeed(j); if (s) s.textContent = "Data: USGS · updated " + fmtTime(Date.now()) + " · auto-refreshes every 5 minutes"; renderList(state.quakes); renderNear(); renderSaved(); })
      .catch(feedError);
  }

  function renderNear() {
    var el = $("[data-near-results]"); if (!el || state.myLat == null || !state.quakes.length) return;
    var near = C.nearest(state.quakes, state.myLat, state.myLng, 10);
    el.innerHTML = near.map(function (q) { return "<p><span class='mag-badge' style='background:" + C.magColor(q.mag) + "'>M " + q.mag.toFixed(1) + "</span> " + esc(q.place) + " — <strong>" + Math.round(q.distanceKm) + " km away</strong> · " + esc(fmtTime(q.time)) + "</p>"; }).join("") || "<p>No events in this feed.</p>";
  }
  function renderSaved() {
    var wrap = $("[data-saved-places]"); if (!wrap) return;
    var places = C.loadPlaces(window.localStorage);
    var sel = $("[data-city-select]");
    if (sel && !sel.options.length) { sel.innerHTML = C.SEISMIC_CITIES.map(function (c) { return '<option value="' + esc(c.name) + '">' + esc(c.name) + "</option>"; }).join(""); }
    wrap.innerHTML = places.map(function (p, i) {
      var near = state.quakes.length ? C.nearest(state.quakes, p.lat, p.lng, 1)[0] : null;
      return "<div class='step'><strong>" + esc(p.name) + "</strong><span>" + p.lat.toFixed(2) + ", " + p.lng.toFixed(2) + "</span>" +
        (near ? "<span>Latest near here: M " + near.mag.toFixed(1) + " " + esc(near.place) + " (" + Math.round(near.distanceKm) + " km, " + esc(fmtTime(near.time)) + ")</span>" : "<span>Load the live feed to re-check.</span>") +
        "<button type='button' class='btn ghost' data-remove-place='" + i + "'>Remove</button></div>";
    }).join("") || "<p class='small'>No saved places yet. Pick a seismic city or click the map, name it, and save it — stored only in this browser.</p>";
    $$("[data-remove-place]", wrap).forEach(function (b) { b.addEventListener("click", function () { var ps = C.loadPlaces(window.localStorage); ps.splice(Number(b.getAttribute("data-remove-place")), 1); C.savePlaces(window.localStorage, ps); renderSaved(); }); });
  }

  function init() {
    var winSel = $("[data-window]"), magSel = $("[data-min-mag]"), sortSel = $("[data-sort]");
    if (winSel) winSel.addEventListener("change", function () { state.window = winSel.value; document.body.setAttribute("data-feed", state.window); load(); });
    if (magSel) magSel.addEventListener("change", function () { state.minMag = Number(magSel.value); renderList(state.quakes); });
    if (sortSel) sortSel.addEventListener("change", function () { state.sort = sortSel.value; renderList(state.quakes); });
    var nearBtn = $("[data-near-me]");
    if (nearBtn) nearBtn.addEventListener("click", function () {
      if (!navigator.geolocation) { var e = $("[data-near-results]"); if (e) e.textContent = "Geolocation is not available in this browser."; return; }
      nearBtn.textContent = "Locating…";
      navigator.geolocation.getCurrentPosition(function (pos) {
        state.myLat = pos.coords.latitude; state.myLng = pos.coords.longitude; nearBtn.textContent = "Near me — update location";
        if (!state.quakes.length || (document.body.getAttribute("data-feed") === "day")) { document.body.setAttribute("data-feed", "week"); }
        load();
      }, function () { var e = $("[data-near-results]"); if (e) e.textContent = "Location was not shared — nothing was stored. You can still use saved places below."; nearBtn.textContent = "Near me"; });
    });
    var saveBtn = $("[data-save-place]");
    if (saveBtn) saveBtn.addEventListener("click", function () {
      var nameEl = $("[data-place-name]"), citySel = $("[data-city-select]");
      var name, lat, lng;
      if (state.picked) { name = nameEl && nameEl.value.trim(); lat = state.picked.lat; lng = state.picked.lng; if (!name) { alert("Name the place you picked on the map first."); return; } }
      else if (citySel) { var city = C.SEISMIC_CITIES.filter(function (c) { return c.name === citySel.value; })[0]; if (!city) return; name = city.name; lat = city.lat; lng = city.lng; }
      else return;
      C.addPlace(window.localStorage, { name: name, lat: lat, lng: lng }); renderSaved();
    });
    if ($("[data-map]") || $("[data-biggest]") || $("[data-near-results]")) { load(); setInterval(load, 300000); }
    renderSaved();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
