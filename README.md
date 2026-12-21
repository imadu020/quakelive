# QuakeLive

Live earthquake map & explorer — https://quakelive.pages.dev (assumed, launch chain in CHAIN_OWED.md)

- **Data:** USGS GeoJSON feeds fetched client-side at runtime (public, no key):
  `4.5_day`, `2.5_week`, `4.5_month` (+ `significant_month` in config). If a feed
  fails, the site shows an honest "feed unreachable, retry" state.
- **Map:** self-drawn dotted world on canvas from a built-in coarse land
  outline (`assets/js/world-data.js`) — no external tiles, no CDN map libraries.
- **Features:** live map + list, magnitude/time-window/sort filters, quake detail
  panel (magnitude, place, visitor-local time, depth, tsunami flag, USGS link),
  Biggest board (month feed), Near me (user-triggered geolocation, haversine,
  nothing stored), saved places (localStorage, 20 built-in seismic cities +
  map-picked points) that re-check the week feed.
- **Honesty:** reports recorded events only — nobody can predict earthquakes,
  stated on the homepage and in the footer.
- **Guides:** [Felt an earthquake but not on the map?](https://quakelive.pages.dev/why-magnitude-changes/)
  (feed thresholds, publication delay, magnitude revision, tsunami flag) ·
  [Magnitude guide](https://quakelive.pages.dev/magnitude/) ·
  [Safety](https://quakelive.pages.dev/safety/)
- **Build:** `python3 build.py` · **Tests:** `node tests/quake.test.mjs` and
  `node tests/ads.test.mjs` (42 tests) · Colour #DD2C00 on white.
