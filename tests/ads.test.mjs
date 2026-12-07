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
check("slots empty (no invented keys)", Object.keys(sandbox.ADS_CONFIG.slots).length === 0);
check("smartlink empty", sandbox.ADS_CONFIG.smartlink === "");
check("placeholders for page-top/in-content/page-mid exist", adsSrc.includes('"page-top"') && adsSrc.includes('"in-content"') && adsSrc.includes('"page-mid"'));
check("no real invoke URL in source", !/https:\/\/[a-z0-9.-]+\/\d+\/[0-9a-f]{16,}\/invoke\.js/.test(adsSrc));
check("noteGenuineDownload inert when empty", sandbox.noteGenuineDownload() === false && opened.length === 0);
sandbox.ADS_CONFIG.smartlink = "https://example.invalid/smartlink";
check("noteGenuineDownload opens once per session", sandbox.noteGenuineDownload() === true && opened.length === 1 && sandbox.noteGenuineDownload() === false && opened.length === 1);
const count = (html, slot) => html.split(`data-slot="${slot}"`).length - 1;
const read = (rel) => readFileSync(new URL("../" + rel, import.meta.url), "utf8");
const home = read("index.html");
check("homepage: page-top + in-content + page-bottom slots", count(home, "page-top") === 1 && count(home, "in-content") === 1 && count(home, "page-bottom") === 1);
check("homepage: honest limitation line present", home.includes("nobody can predict earthquakes"));
check("homepage: canonical is quakelive.pages.dev", home.includes('<link rel="canonical" href="https://quakelive.pages.dev/">'));
for (const rel of ["biggest/index.html", "near-me/index.html"]) check(`${rel}: page-mid slot`, count(read(rel), "page-mid") === 1);
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
