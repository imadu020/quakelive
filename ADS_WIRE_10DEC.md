# Adsterra wiring — 10 Dec 2026 (CHAIN_OWED step 7, DONE)

Adsterra website **6268093** (quakelive.pages.dev, Approved). Keys wired
into `assets/js/ads.js` `ADS_CONFIG` (full keys in
`~/workspace/adsterra-inventory/ADSTERRA_KEYS_9DEC.md`, site 52):

- `page-top` → Banner 728×90, placement 32775055, bauval.org
- `page-bottom` → Banner 300×250, placement 32775045, bauval.org
- `page-bottom` → Native Banner, placement 32774988, bauval.org
- `in-content` + `page-mid` → the same 300×250 placement (per CHAIN_OWED
  step 7: homepage `in-content`, biggest + near-me `page-mid`)
- Smartlink, placement 32774999 → `ADS_CONFIG.smartlink` + labelled footer
  "Sponsored" link (build.py `foot()`)

NO Popunder, NO Social Bar (fleet rule). Site rebuilt with `python3 build.py`;
the only page change is the footer Sponsored link.

Tests: ads 14/14 (updated from the pre-wiring placeholder assertions to
assert the wired state) · quake 37/37.
