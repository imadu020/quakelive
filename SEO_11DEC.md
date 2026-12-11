# QuakeLive — Enhancement + SEO/query pass, 11 Dec 2026

Site: https://quakelive.pages.dev · Repo: github.com/imadu020/quakelive (main)
Live URL verified 200 before starting. All completions agent-claimed, awaiting
Imad's rendered-eye verdict.

## Honest data note

Live GSC/Bing query data is PARKED (websites login unavailable) — this pass used
keyword/competitor research instead. No ranking is promised; #1 is the aim.

## Queries targeted (evidence: competitor pages ranking 11 Dec 2026)

Competitors checked: earthquake.global, monitorworld.app, warnpoint.com,
earf.tv, earthquaketoday.org, showmeonmap.com, USGS. Their winning pattern for
"earthquakes today / last 24 hours / biggest earthquake today" is a dedicated
today page answering count + strongest + most recent up front, place search,
and magnitude explainers. QuakeLive had none of: a today page, place search,
or a magnitude-comparison tool.

| Query intent | Page | What now answers it |
|---|---|---|
| earthquakes today / last 24 hours | `/today/` (NEW) | Live USGS `2.5_day` feed: count, strongest, most recent, M5+ count, tsunami-flagged count as stat cards + map + searchable list |
| biggest earthquake today | `/today/` + `/biggest/` | Strongest-in-24h card; month board unchanged, cross-linked |
| earthquake near me today | `/near-me/` | Query-led title; existing one-tap distance sort |
| live earthquake map / latest earthquakes | `/` | Query-led title; place search + CSV download added |
| how much stronger is M7 than M6 / earthquake energy calculator | `/energy-calculator/` (NEW) | Two-slider live comparison: energy ratio (10^1.5Δ) + amplitude ratio (10^Δ), worked examples, FAQ schema |
| richter scale vs moment magnitude | `/magnitude/` | New section + calculator cross-link |
| download earthquake data csv | `/` + `/today/` | Genuine CSV of exactly the filtered recorded events (UTC ISO times, USGS links) |

## Changes

- NEW `/today/` — real working page on USGS `2.5_day.geojson` (verified live:
  47 events at build time). Stats are honestly labelled "recorded M2.5+ in
  this feed"; smaller local quakes explicitly not counted. No time-window
  switch on this page, so the 24-hour label can never silently lie.
- NEW `/energy-calculator/` — sliders M1.0–M9.5, instant own-result output.
- Place-name search on homepage + today (case-insensitive substring over
  recorded events; honest no-match message).
- CSV download of the currently filtered list on homepage + today.
  `noteGenuineDownload()` fires once per session on this genuine download
  (existing Smartlink pattern; ads otherwise byte-untouched — `ads.js`
  unchanged, standard slots only, no Popunder/Social Bar, one Native).
- SEO: query-led titles (home/near-me/biggest), descriptions ≤159 chars,
  theme-color, og:image:alt, preconnect to earthquake.usgs.gov, FAQ +
  WebApplication + Breadcrumb schema on new pages (all JSON-LD validated),
  one H1 per page, canonicals exact, internal-link blocks (home "Start with
  your question", today↔near-me↔biggest↔magnitude↔calculator), nav gains
  Today + Energy Calculator, sitemap 9 → 11 URLs, lastmod 2026-12-11,
  robots unchanged and correct, facts-checked date 11 Dec 2026.
- Design: stat cards + energy tool in the site's hard #DD2C00 on white;
  mobile inherits the compact scrollable nav; range inputs ≥44px.

## YOUR OWN RESULT verification (live feed, 11 Dec 2026)

Site core (`quake-core.js`) vs independent Python recomputation on the live
USGS `2.5_day` feed — exact match: count 47, strongest M5.2
"8 km NNW of Minto, Alaska", newest "50 km W of Happy Valley, Alaska",
M5+ = 3, tsunami-flagged = 0, place search "alaska" = 17. CSV = 48 lines
(header + 47). Energy: M7 vs M6 = 32×, M9 vs M5 = 1 million×.
Tests: quake 45/45, ads 16/16 (8 new core checks + 2 new-page slot checks).
Prediction-language scan: ZERO violations — every "predict" hit is an
explicit negation ("nobody can predict earthquakes").

## Top 5 how-to queries for the tutorial-video lane

1. How to check if there was an earthquake near me today
2. How to see the biggest earthquake today / in the last 24 hours
3. How to search recent earthquakes by place name on a live map
4. How much stronger is a magnitude 7 than a magnitude 6 (energy calculator)
5. How to download recent earthquake data as a CSV file

## Deferrals

- GSC/Bing property + GA4 + WebMint hub card: still owed (CHAIN_OWED.md),
  need owner's signed-in Chrome.
- FDSN historical search (competitor gap from 9 Dec review): still deferred,
  a programme of its own.
- Country/region pages: deliberately NOT built — would be thin doorway pages
  without per-country live utility beyond place search; revisit only with
  real per-country data depth.
- Rendered physical-device pass: owner-browser-owed, as fleet-wide.

## Commit / live / IndexNow

- Code commit: `9b0ebcd82728c965b51f0d8dca73d1e10614257e` on `main`,
  pushed; `ls-remote` verified remote main == local HEAD.
- Live verified after deploy: `/` 200 with new title, `/today/` 200 with
  stat-card markup, `/energy-calculator/` 200, live sitemap = 11 URLs.
- IndexNow: 11 page URLs + sitemap.xml submitted to api.indexnow.org —
  HTTP 200 (first attempt via Python urllib was dropped by the remote end;
  curl retry returned 200).
