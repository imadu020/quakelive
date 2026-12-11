// Ads tests: node tests/ads.test.mjs (run after python3 build.py)
import { readFileSync } from "node:fs";
import vm from "node:vm";
let pass = 0, fail = 0;
function check(name, cond) { if (cond) { pass++; console.log("  PASS", name); } else { fail++; console.log("  FAIL", name); } }
const adsSrc = readFileSync(new URL("../assets/js/ads.js", import.meta.url), "utf8");
function memStorage() { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)) }; }
function loadAds(storage) {
  const opened = [];
  const sandbox = { console, setTimeout, sessionStorage: storage, document: { readyState: "complete", addEventListener: () => {}, querySelectorAll: () => [], createElement: () => ({ appendChild: () => {}, classList: { add: () => {} } }) }, open: (url, target) => { opened.push({ url, target }); return null; } };
  sandbox.window = sandbox; vm.createContext(sandbox); vm.runInContext(adsSrc, sandbox);
  return { sandbox, opened };
}
const { sandbox, opened } = loadAds(memStorage());
check("ADS_CONFIG exists", !!sandbox.ADS_CONFIG);
/* Wired 10 Dec 2026 with the site's own registered keys (Adsterra 6268093) */
check("slots are exactly the four wired slots", JSON.stringify(Object.keys(sandbox.ADS_CONFIG.slots).sort()) === JSON.stringify(["in-content", "page-bottom", "page-mid", "page-top"]));
check("page-top invokes the registered 728x90 key", sandbox.ADS_CONFIG.slots["page-top"].includes("https://bauval.org/22/7dddc27025ec44de9e78055d053c3cbb/invoke.js"));
check("page-bottom invokes the registered 300x250 + Native keys", sandbox.ADS_CONFIG.slots["page-bottom"].includes("https://bauval.org/22/e6d7cb8b889e3eed158e554aa8462a89/invoke.js") && sandbox.ADS_CONFIG.slots["page-bottom"].includes("https://bauval.org/21/2a11a676d3715b4651b6888002e029a2/invoke.js") && sandbox.ADS_CONFIG.slots["page-bottom"].includes("container-2a11a676d3715b4651b6888002e029a2"));
check("in-content + page-mid share the registered 300x250 key", sandbox.ADS_CONFIG.slots["in-content"].includes("https://bauval.org/22/e6d7cb8b889e3eed158e554aa8462a89/invoke.js") && sandbox.ADS_CONFIG.slots["page-mid"].includes("https://bauval.org/22/e6d7cb8b889e3eed158e554aa8462a89/invoke.js"));
check("smartlink is the site's registered Smartlink", sandbox.ADS_CONFIG.smartlink === "https://araplhn.org/4/4486e6c2217f417fdb6febfe13bf228f");
check("no popunder or social-bar invoke anywhere", !/\/1\/[0-9a-f]{16,}\/invoke\.js/.test(adsSrc) && !/\/14\/[0-9a-f]{16,}/.test(adsSrc));
sandbox.ADS_CONFIG.smartlink = "";
check("noteGenuineDownload inert when empty", sandbox.noteGenuineDownload() === false && opened.length === 0);
sandbox.ADS_CONFIG.smartlink = "https://example.invalid/smartlink";
check("noteGenuineDownload opens once per session", sandbox.noteGenuineDownload() === true && opened.length === 1 && sandbox.noteGenuineDownload() === false && opened.length === 1);
const count = (html, slot) => html.split(`data-slot="${slot}"`).length - 1;
const read = (rel) => readFileSync(new URL("../" + rel, import.meta.url), "utf8");
const home = read("index.html");
check("homepage: page-top + in-content + page-bottom slots", count(home, "page-top") === 1 && count(home, "in-content") === 1 && count(home, "page-bottom") === 1);
check("homepage: honest limitation line present", home.includes("nobody can predict earthquakes"));
check("homepage: canonical is quakelive.pages.dev", home.includes('<link rel="canonical" href="https://quakelive.pages.dev/">'));
for (const rel of ["biggest/index.html", "near-me/index.html", "today/index.html", "energy-calculator/index.html"]) check(`${rel}: page-mid slot`, count(read(rel), "page-mid") === 1);
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
