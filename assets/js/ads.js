/* QuakeLive — ad loader (fleet pattern).
   Adsterra website 6268093 (registered 10 Dec 2026, Approved) — the site's
   own invoke keys are pasted into ADS_CONFIG below exactly like sibling sites.
   page-top = 728x90 banner · page-bottom = 300x250 banner + Native banner ·
   in-content + page-mid = 300x250 (sharing the site's one 300x250 key).
   No popunder, no social bar — ever. Empty slots remove themselves. */
window.ADS_CONFIG = {
  slots: {
    "page-top": "<script>atOptions={'key':'7dddc27025ec44de9e78055d053c3cbb','format':'iframe','height':90,'width':728,'params':{}};</script><script data-cfasync=\"false\" src=\"https://bauval.org/22/7dddc27025ec44de9e78055d053c3cbb/invoke.js\"></script>",
    "page-bottom": "<script>atOptions={'key':'e6d7cb8b889e3eed158e554aa8462a89','format':'iframe','height':250,'width':300,'params':{}};</script><script data-cfasync=\"false\" src=\"https://bauval.org/22/e6d7cb8b889e3eed158e554aa8462a89/invoke.js\"></script>",
    "native": "<script async fetchpriority=\"high\" data-cfasync=\"false\" src=\"https://bauval.org/21/2a11a676d3715b4651b6888002e029a2/invoke.js\"></script><div id=\"container-2a11a676d3715b4651b6888002e029a2\"></div>",
    "in-content": "<script>atOptions={'key':'e6d7cb8b889e3eed158e554aa8462a89','format':'iframe','height':250,'width':300,'params':{}};</script><script data-cfasync=\"false\" src=\"https://bauval.org/22/e6d7cb8b889e3eed158e554aa8462a89/invoke.js\"></script>",
    "page-mid": "<script>atOptions={'key':'e6d7cb8b889e3eed158e554aa8462a89','format':'iframe','height':250,'width':300,'params':{}};</script><script data-cfasync=\"false\" src=\"https://bauval.org/22/e6d7cb8b889e3eed158e554aa8462a89/invoke.js\"></script>"
  },
  /* Smartlink (placement 32774999) — rendered in the footer as the labelled
     "Sponsored" link (see build.py foot()). */
  smartlink: "https://araplhn.org/4/4486e6c2217f417fdb6febfe13bf228f"
};
window.noteGenuineDownload = function () {
  try {
    var url = (window.ADS_CONFIG || {}).smartlink;
    if (!url) return false;
    if (window.sessionStorage.getItem("ql-smartlink-shown")) return false;
    window.sessionStorage.setItem("ql-smartlink-shown", "1");
    window.open(url, "_blank", "noopener");
    return true;
  } catch (e) { return false; }
};

/* Loader (16 Dec ads fix, batch7d): sequential, no atOptions clobber,
   20s fill window, label only on fill, display:none slots never load.
   Placement repair: a leader sitting above the hero (old template) moves
   below the hero; if the page has no Native slot (old pages bundled it
   into page-bottom), one is inserted after the tool/result block. */
(function () {
  function place() {
    var main = document.querySelector("main");
    var leader = document.querySelector('.ad-slot[data-slot="page-top"]');
    var hero = main && main.querySelector(":scope > section");
    if (leader && hero && (leader.compareDocumentPosition(hero) & Node.DOCUMENT_POSITION_FOLLOWING)) {
      hero.insertAdjacentElement("afterend", leader);
    }
    if (!document.querySelector('.ad-slot[data-slot="native"]') &&
        window.ADS_CONFIG && window.ADS_CONFIG.slots && window.ADS_CONFIG.slots["native"]) {
      var n = document.createElement("div");
      n.className = "ad-slot"; n.setAttribute("data-slot", "native");
      var tool = document.querySelector(".tool-shell,.tool,[data-explorer],[data-drill],#pair-checker,.map-wrap");
      var bottom = document.querySelector('.ad-slot[data-slot="page-bottom"]');
      if (tool) tool.insertAdjacentElement("afterend", n);
      else if (bottom) bottom.insertAdjacentElement("beforebegin", n);
    }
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
      if (!code || getComputedStyle(el).display === "none") {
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
