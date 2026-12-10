# Launch chain owed — QuakeLive (built 7 Dec 2026; LIVE 8 Dec 2026)

Live URL confirmed: https://quakelive.pages.dev (BASE in build.py already
matched — no BASE fix needed). Tests 42/42 at launch (quake 30/30, ads 12/12).

DONE 8 Dec 2026:
1. **GitHub repo** `imadu020/quakelive` — created; repo pushed (branch
   `main`, push commit 55382d6, ls-remote verified remote main == local HEAD).
2. **Cloudflare Pages** project `quakelive` (production branch `main`,
   framework None, output `/`) — live at https://quakelive.pages.dev
   (unsuffixed). Homepage, /biggest/ and sitemap.xml verified live (200,
   real content).
3. **IndexNow** — DONE 8 Dec 2026: all 9 sitemap URLs + sitemap.xml
   submitted, API returned HTTP 202 Accepted (key
   `11fa207241dd0c67403f9a8cfdcd3c89`, key file served live at repo root).

Still owed (need the owner's signed-in Chrome / fleet accounts):
4. **GSC** — create property for https://quakelive.pages.dev, verify,
   submit sitemap (https://quakelive.pages.dev/sitemap.xml).
5. **Bing** — add + verify, submit sitemap.
6. **GA4** — create a property in account "Imad's Websites", then add the
   gtag block to `head()` in build.py, rebuild, push.
7. **Adsterra** — ✅ DONE 10 Dec 2026 (website 6268093; keys wired per
   ADS_WIRE_10DEC.md). Original step text kept below for the record:
   register the site under its real live domain (step 2's
   confirmed URL; adult OFF; NO popunder/social bar) and collect:
   - 728×90 banner invoke key → `page-top` slot
   - 300×250 banner invoke key → `page-bottom` slot and the in-content
     slots (`in-content` on the homepage, `page-mid` on biggest + near-me)
   - Native banner invoke key + container id → `page-bottom` slot
   - Smartlink (direct link) URL → paste into the ONE constant
     `ADS_CONFIG.smartlink` in `assets/js/ads.js`, and add the labelled
     footer "Sponsored" link in build.py `foot()` with the same URL.
   Paste the invoke snippets into the matching commented placeholders in
   `assets/js/ads.js` `ADS_CONFIG.slots`, rebuild, push. NEVER invent keys.
   `window.noteGenuineDownload()` (assets/js/ads.js) is inert while
   `ADS_CONFIG.smartlink` is empty, per the fleet pattern.
8. **WebMint hub card** — add QuakeLive to webmintpk.pages.dev (colour
   #DD2C00) and bump the hub service worker version.
9. **Fleet directory entries** — sibling sites add QuakeLive to their
   fleet directories on their next rebuild (its own footer/directory
   already links the WebMint hub plus ETA Atlas, Arrival Atlas and
   CanIPackIt).
10. **Live-data verification** — after launch, confirm from the owner's
    browser that the USGS feeds load (they are fetched client-side) and
    the map, biggest board, near-me and saved places all render live data.
