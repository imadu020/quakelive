// Slot 58 (21 Dec 2026): felt-but-not-listed guide integrated into generator.
import { readFileSync } from "node:fs";
let pass = 0, fail = 0;
const check = (n, c) => { c ? pass++ : fail++; console.log(c ? "  PASS" : "  FAIL", n); };
const build = readFileSync(new URL("../build.py", import.meta.url), "utf8");
const page = readFileSync(new URL("../why-magnitude-changes/index.html", import.meta.url), "utf8");
const home = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const sitemap = readFileSync(new URL("../sitemap.xml", import.meta.url), "utf8");

check("guide is in generator PAGES (not an orphan)", build.includes('PAGES["why-magnitude-changes/index.html"]'));
check("sitemap lists guide", sitemap.includes("https://quakelive.pages.dev/why-magnitude-changes/"));
check("sitemap lastmod fresh", sitemap.includes("<lastmod>2026-12-21</lastmod>"));
check("homepage links guide from generator", home.includes('href="/why-magnitude-changes/"'));
for (const v of ["just-felt", "small-local", "europe", "disappeared", "changed", "tsunami"])
  check(`picker situation ${v}`, page.includes(`value="${v}"`) && page.includes(`"${v}":[`));
check("picker output + copy wired", page.includes("data-felt-out") && page.includes("data-felt-copy") && page.includes("addEventListener"));
check("thresholds stated M2.5/M4.5", page.includes("M2.5") && page.includes("M4.5"));
check("30-minute publication honesty", page.includes("30 minutes"));
check("tsunami flag != warning", page.includes("flag is not a warning") || page.includes("Flag, not warning"));
check("no prediction claim, plain no", page.includes("No method can predict"));
check("FAQ schema present", page.includes('"FAQPage"') && page.includes("I felt an earthquake but it is not on the map"));
check("exactly one native ad slot", (page.match(/data-slot="native"/g) || []).length === 1);
check("Answer in 10 seconds", page.includes("Answer in 10 seconds"));
check("EMSC regional route", page.includes("emsc-csem.org"));
console.log(`felt-21dec: ${pass} pass, ${fail} fail`);
process.exit(fail ? 1 : 0);
