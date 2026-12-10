/* QuakeLive — ad loader (fleet pattern).
   Adsterra website 6268093 (registered 10 Dec 2026, Approved) — the site's
   own invoke keys are pasted into ADS_CONFIG below exactly like sibling sites.
   page-top = 728x90 banner · page-bottom = 300x250 banner + Native banner ·
   in-content + page-mid = 300x250 (sharing the site's one 300x250 key).
   No popunder, no social bar — ever. Empty slots remove themselves. */
window.ADS_CONFIG = {
  slots: {
    "page-top": "<script>atOptions={'key':'7dddc27025ec44de9e78055d053c3cbb','format':'iframe','height':90,'width':728,'params':{}};</script><script data-cfasync=\"false\" src=\"https://bauval.org/22/7dddc27025ec44de9e78055d053c3cbb/invoke.js\"></script>",
    "page-bottom": "<script>atOptions={'key':'e6d7cb8b889e3eed158e554aa8462a89','format':'iframe','height':250,'width':300,'params':{}};</script><script data-cfasync=\"false\" src=\"https://bauval.org/22/e6d7cb8b889e3eed158e554aa8462a89/invoke.js\"></script><script async fetchpriority=\"high\" data-cfasync=\"false\" src=\"https://bauval.org/21/2a11a676d3715b4651b6888002e029a2/invoke.js\"></script><div id=\"container-2a11a676d3715b4651b6888002e029a2\"></div>",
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
(function () {
  var cfg = window.ADS_CONFIG || { slots: {} };
  function fill(slot) {
    var code = cfg.slots[slot.getAttribute("data-slot")];
    if (!code) return false;
    var label = document.createElement("div");
    label.className = "ad-label"; label.textContent = "Advertisement"; slot.appendChild(label);
    var box = document.createElement("div"); box.innerHTML = code; slot.appendChild(box);
    box.querySelectorAll("script").forEach(function (old) {
      var s = document.createElement("script");
      for (var i = 0; i < old.attributes.length; i++) s.setAttribute(old.attributes[i].name, old.attributes[i].value);
      s.textContent = old.textContent; old.replaceWith(s);
    });
    slot.classList.add("filled"); return true;
  }
  function run() {
    document.querySelectorAll(".ad-slot[data-slot]").forEach(function (slot) {
      if (!fill(slot)) setTimeout(function () { slot.remove(); }, 4500);
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run); else { run(); }
})();
