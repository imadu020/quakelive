/* QuakeLive — ad loader (fleet pattern, audited 20 Dec 2026).
   Adsterra website 6268093 (registered 10 Dec 2026, Approved) — the site's
   own invoke keys (all 32-hex) are in ADS_CONFIG below.
   Exactly ONE Native slot per page, placed in the HTML near the tool/result
   (content pages: after the first useful block). page-top = 728x90 leader
   (desktop only, moved below the hero) · page-bottom = 300x250 at page end.
   No popunder, no social bar, no Smartlink — ever (Smartlink removed
   20 Dec 2026). Label shows only on confirmed fill; unfilled slots collapse
   and remove themselves after a 20s fill window. */
window.ADS_CONFIG = {
  slots: {
    "page-top": "<script>atOptions={'key':'7dddc27025ec44de9e78055d053c3cbb','format':'iframe','height':90,'width':728,'params':{}};</script><script data-cfasync=\"false\" src=\"https://bauval.org/22/7dddc27025ec44de9e78055d053c3cbb/invoke.js\"></script>",
    "page-bottom": "<script>atOptions={'key':'e6d7cb8b889e3eed158e554aa8462a89','format':'iframe','height':250,'width':300,'params':{}};</script><script data-cfasync=\"false\" src=\"https://bauval.org/22/e6d7cb8b889e3eed158e554aa8462a89/invoke.js\"></script>",
    "native": "<script async fetchpriority=\"high\" data-cfasync=\"false\" src=\"https://bauval.org/21/2a11a676d3715b4651b6888002e029a2/invoke.js\"></script><div id=\"container-2a11a676d3715b4651b6888002e029a2\"></div>"
  }
};
/* Loader (16 Dec ads fix, batch7d; 20 Dec audit): sequential, no atOptions
   clobber, 20s fill window, label only on fill, display:none slots never
   load. Placement repair: a leader sitting above the hero moves below it. */
(function () {
  function place() {
    var main = document.querySelector("main");
    var leader = document.querySelector('.ad-slot[data-slot="page-top"]');
    var hero = main && main.querySelector(":scope > section");
    if (leader && hero && (leader.compareDocumentPosition(hero) & Node.DOCUMENT_POSITION_FOLLOWING)) {
      hero.insertAdjacentElement("afterend", leader);
    }
    /* Exactly one Native per page: it is placed in the HTML near the
       tool/result. Never auto-insert one (that buried it below FAQs on
       content pages); drop any accidental duplicates. */
    var natives = document.querySelectorAll('.ad-slot[data-slot="native"]');
    for (var k = 1; k < natives.length; k++) natives[k].remove();
  }
  function run() {
    place();
    var cfg = window.ADS_CONFIG;
    if (!cfg || !cfg.slots) return;
    var queue = Array.prototype.slice.call(document.querySelectorAll(".ad-slot[data-slot]"));
    function filled(el) {
      var ok = false;
      el.querySelectorAll("iframe").forEach(function (f) { if (f.offsetHeight > 0) ok = true; });
      if (!ok) el.querySelectorAll("[id^='container-']").forEach(function (c) {
        if (c.childElementCount > 0 && c.offsetHeight > 0) ok = true;
      });
      return ok;
    }
    function watch(el) {
      var tries = 0;
      var t = setInterval(function () {
        tries++;
        if (filled(el)) { el.classList.add("filled"); clearInterval(t); }
        else if (tries >= 40) { clearInterval(t); el.remove(); } /* 20s */
      }, 500);
    }
    function loadNext() {
      var el = queue.shift();
      if (!el) return;
      var code = cfg.slots[el.getAttribute("data-slot")];
      /* Empty slots are display:none via .ad-slot:empty — that must NOT skip
         loading (it silently disabled every ad). Only the desktop leader
         hidden on mobile is skipped. */
      var leaderHidden = el.classList.contains("leader-slot") &&
        window.matchMedia && window.matchMedia("(max-width: 760px)").matches;
      if (!code || leaderHidden) {
        if (!code) el.remove();
        loadNext(); return;
      }
      var label = document.createElement("div");
      label.className = "ad-label"; label.textContent = "Advertisement";
      var body = document.createElement("div");
      body.className = "ad-body"; body.innerHTML = code;
      el.appendChild(label); el.appendChild(body);
      watch(el);
      var scripts = Array.prototype.slice.call(body.querySelectorAll("script"));
      (function runScript() {
        var old = scripts.shift();
        if (!old) { loadNext(); return; }
        var s = document.createElement("script");
        for (var i = 0; i < old.attributes.length; i++)
          s.setAttribute(old.attributes[i].name, old.attributes[i].value);
        if (old.textContent) s.textContent = old.textContent;
        var advanced = false;
        function advance() { if (!advanced) { advanced = true; runScript(); } }
        if (s.src) { s.onload = advance; s.onerror = advance; setTimeout(advance, 4000); }
        old.replaceWith(s);
        if (!s.src) advance();
      })();
    }
    loadNext();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run);
  else run();
})();
