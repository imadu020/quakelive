# Launch chain owed — QuakeLive (built 7 Dec 2026, repo-complete, NOT live)

All steps need the owner's signed-in Chrome / fleet accounts, per the
standard fleet chain. Nothing here blocks the build; the site is complete
and verified locally (tests 42/42: quake core 30/30, ads 12/12).

Assumed live URL: https://quakelive.pages.dev (BASE in build.py).

1. **GitHub repo** `imadu020/quakelive` — create in the cloud browser
   (the fleet PAT cannot create repos), then push this repo (branch `main`).
2. **Cloudflare Pages** project `quakelive` (legacy import flow,
   production branch `main`, framework None, build command EMPTY, output `/`)
   → confirms the live URL https://quakelive.pages.dev. If the name is
   taken and a suffixed URL is issued instead, update `BASE` in build.py,
   rebuild, and re-push before continuing.
3. **IndexNow** — ping all sitemap URLs once live (key
   `11fa207241dd0c67403f9a8cfdcd3c89`, key file
   `11fa207241dd0c67403f9a8cfdcd3c89.txt` already at repo root).
4. **GSC** — create property for https://quakelive.pages.dev, verify,
   submit sitemap (https://quakelive.pages.dev/sitemap.xml).
5. **Bing** — add + verify, submit sitemap.
6. **GA4** — create a property in account "Imad's Websites", then add the
   gtag block to `head()` in build.py, rebuild, push.
7. **Adsterra** — register the site under its real live domain (step 2's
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
