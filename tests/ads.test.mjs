// Ads tests: node tests/ads.test.mjs
// 20 Dec 2026 audit: exactly one Native per page, no Smartlink/popunder/social.
import { readFileSync } from "node:fs";
import vm from "node:vm";
let pass = 0, fail = 0;
function check(name, cond) { if (cond) { pass++; console.log("  PASS", name); } else { fail++; console.log("  FAIL", name); } }
const adsSrc = readFileSync(new URL("../assets/js/ads.js", import.meta.url), "utf8");
function loadAds() {
  const sandbox = { console, setTimeout, document: { readyState: "complete", addEventListener: () => {}, querySelector: () => null, querySelectorAll: () => [], createElement: () => ({ appendChild: () => {}, classList: { add: () => {} } }) } };
  sandbox.window = sandbox; vm.createContext(sandbox); vm.runInContext(adsSrc, sandbox);
  return sandbox;
}
const sandbox = loadAds();
check("ADS_CONFIG exists", !!sandbox.ADS_CONFIG);
check("slots are exactly leader + bottom + native", JSON.stringify(Object.keys(sandbox.ADS_CONFIG.slots).sort()) === JSON.stringify(["native", "page-bottom", "page-top"]));
check("page-top invokes the registered 728x90 key (32-hex)", sandbox.ADS_CONFIG.slots["page-top"].includes("https://bauval.org/22/7dddc27025ec44de9e78055d053c3cbb/invoke.js"));
check("page-bottom invokes the registered 300x250 key (32-hex)", sandbox.ADS_CONFIG.slots["page-bottom"].includes("https://bauval.org/22/e6d7cb8b889e3eed158e554aa8462a89/invoke.js"));
check("native invokes the registered Native key + container (32-hex)", sandbox.ADS_CONFIG.slots["native"].includes("https://bauval.org/21/2a11a676d3715b4651b6888002e029a2/invoke.js") && sandbox.ADS_CONFIG.slots["native"].includes("container-2a11a676d3715b4651b6888002e029a2"));
check("all keys in ads.js are 32-hex", [...adsSrc.matchAll(/\/2[12]\/([0-9a-f]+)\/invoke\.js/g)].every(m => m[1].length === 32));
check("no Smartlink anywhere in ads.js", !/araplhn|smartlink\s*:/i.test(adsSrc) && !sandbox.ADS_CONFIG.smartlink && !sandbox.noteGenuineDownload);
check("no popunder or social-bar invoke anywhere", !/\/1\/[0-9a-f]{16,}\/invoke\.js/.test(adsSrc) && !/\/14\/[0-9a-f]{16,}/.test(adsSrc));
check("loader never auto-inserts a Native (HTML placement only)", !adsSrc.includes('setAttribute("data-slot", "native")'));
const count = (html, slot) => html.split(`data-slot="${slot}"`).length - 1;
const read = (rel) => readFileSync(new URL("../" + rel, import.meta.url), "utf8");
const PAGES = ["index.html", "404.html", "about/index.html", "biggest/index.html", "energy-calculator/index.html", "faq/index.html", "largest-earthquakes/index.html", "magnitude/index.html", "near-me/index.html", "privacy/index.html", "safety/index.html", "today/index.html", "why-magnitude-changes/index.html"];
for (const rel of PAGES) {
  const html = read(rel);
  check(`${rel}: exactly one Native slot`, count(html, "native") === 1);
  check(`${rel}: no Smartlink/Sponsored link`, !html.includes("araplhn.org"));
  check(`${rel}: logo img has non-empty alt`, html.includes('alt="QuakeLive logo"'));
}
const home = read("index.html");
check("homepage: native + leader + bottom, no duplicate 300 slots", count(home, "native") === 1 && count(home, "page-top") === 1 && count(home, "page-bottom") === 1 && count(home, "in-content") === 0 && count(home, "page-mid") === 0);
check("homepage: honest limitation + refresh cadence present", home.includes("nobody can predict earthquakes") && home.includes("auto-refreshes every 5 minutes"));
check("homepage: EMSC gap disclosed", home.includes("emsc-csem.org"));
check("homepage: canonical is quakelive.pages.dev", home.includes('<link rel="canonical" href="https://quakelive.pages.dev/">'));
check("homepage: title trimmed (<=60 chars)", (home.match(/<title>([^<]*)<\/title>/) || [])[1]?.length <= 60);
const appSrc = read("assets/js/app.js");
check("app.js: USGS updated HH:MM UTC status line", appSrc.includes('"USGS updated "') && appSrc.includes("getUTCHours") && appSrc.includes("auto-refreshes every 5 minutes"));
check("app.js: no Smartlink download hook", !appSrc.includes("noteGenuineDownload"));
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
