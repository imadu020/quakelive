#!/usr/bin/env python3
"""QuakeLive — live earthquake map & explorer. Static build, fleet pattern.
Colour #DD2C00 on white. BASE https://quakelive.pages.dev
Live data is fetched client-side from USGS GeoJSON feeds (public, no key).
The world map is self-drawn on canvas from a built-in coarse land dataset —
no external tiles, no CDN map libraries. Reports recorded events only."""
import json, os, re
BASE = "https://quakelive.pages.dev"
ROOT = os.path.dirname(os.path.abspath(__file__))
CHECKED = "21 December 2026"
BUILD_DATE = "2026-12-21"
NAV = [("Live Map", "/"), ("Today", "/today/"), ("Biggest", "/biggest/"), ("Near Me", "/near-me/"),
       ("Magnitude Guide", "/magnitude/"), ("Energy Calculator", "/energy-calculator/"),
       ("Largest Ever", "/largest-earthquakes/"), ("Safety", "/safety/"), ("FAQ", "/faq/"), ("About", "/about/")]
DISCLAIMER = ("QuakeLive reports earthquakes already recorded and published by the U.S. Geological "
              "Survey (USGS). It does not predict earthquakes — nobody can. Times, magnitudes and "
              "locations are USGS figures and may be revised by USGS after first publication.")

def head(title, desc, path, ld_extra="", noindex=False, feed=None):
    url = BASE + path
    ld = '{"@context":"https://schema.org","@type":"WebSite","name":"QuakeLive","url":"' + BASE + '/"}'
    robots = '<meta name="robots" content="noindex, follow">' if noindex else ''
    canon = '' if noindex else f'<link rel="canonical" href="{url}">'
    feed_attr = f' data-feed="{feed}"' if feed else ''
    return f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="google-site-verification" content="4cG-Xgdo_r61ClE7yeh8MrbAPYSqcxFUXi9z2Y-alfo">
<title>{title}</title>
<meta name="description" content="{desc}">
{robots}{canon}
<meta property="og:type" content="website">
<meta property="og:site_name" content="QuakeLive">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{BASE}/assets/og.png">
<meta property="og:image:alt" content="QuakeLive — live earthquake map from USGS data">
<meta name="theme-color" content="#DD2C00">
<link rel="preconnect" href="https://earthquake.usgs.gov">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{title}">
<meta name="twitter:description" content="{desc}">
<link rel="icon" href="/assets/img/favicon.ico" sizes="any">
<link rel="icon" href="/assets/img/favicon.svg" type="image/svg+xml">
<link rel="icon" type="image/png" sizes="48x48" href="/assets/img/favicon-48.png">
<link rel="icon" type="image/png" sizes="32x32" href="/assets/img/favicon-32.png">
<link rel="icon" type="image/png" sizes="16x16" href="/assets/img/favicon-16.png">
<link rel="apple-touch-icon" href="/assets/img/apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Nunito:wght@700;800;900&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/assets/css/style.css?v=rounded18">
<script type="application/ld+json">{ld}</script>
{ld_extra}
</head>
<body{feed_attr}>
<a class="skip-link" href="#main">Skip to main content</a>
<header class="site-head"><div class="head-in">
<a class="brand" href="/"><img class="logo-mark" src="/assets/img/logo.svg" alt="QuakeLive logo" width="38" height="38">Quake<span>Live</span></a>
<nav>{''.join(f'<a href="{h}">{t}</a>' for t, h in NAV)}</nav>
</div></header>
<main id="main" tabindex="-1">
<div class="ad-slot leader-slot" data-slot="page-top"></div>
"""

SISTERS = [
    ("ETA Atlas", "E", "#283593", "https://eta-atlas.pages.dev", "ETA, ESTA & ETIAS checker"),
    ("Arrival Atlas", "A", "#00695C", "https://arrival-atlas.pages.dev", "Digital arrival forms guide"),
    ("CanIPackIt", "C", "#6A1B9A", "https://canipackit.pages.dev", "Food & customs packing checker"),
]
def sisters():
    cards = "".join(f'<a class="sister-card" style="--sc:{c}" href="{u}"><span class="sister-mark">{m}</span><span class="sister-body"><strong>{n}</strong><span>{d}</span></span><span class="sister-go">Open →</span></a>' for n, m, c, u, d in SISTERS)
    return f'<section class="sisters"><h2>Related sites</h2><div class="sister-grid">{cards}</div></section>\n'

DIRECTORY = [
 ('Hub', [('WebMint', 'https://webmintpk.pages.dev', 'All our sites in one hub')]),
 ('Travel & Visas', [('ETA Atlas', 'https://eta-atlas.pages.dev', 'ETA, ESTA & ETIAS checker'), ('Arrival Atlas', 'https://arrival-atlas.pages.dev', 'Digital arrival forms guide'), ('CanIPackIt', 'https://canipackit.pages.dev', 'Food & customs packing checker')]),
 ('Live Data & Everyday', [('QuakeLive', 'https://quakelive.pages.dev', 'Live earthquake map & explorer')]),
]
def directory():
    def esc(s): return s.replace("&", "&amp;")
    groups = ""
    for gname, entries in DIRECTORY:
        links = "".join(f'<li><a href="{u}"><strong>{esc(n)}</strong> — {esc(l)}</a></li>' for n, u, l in entries)
        groups += f'<div class="fleet-group"><h3>{esc(gname)}</h3><ul>{links}</ul></div>'
    return ('<section class="fleet-dir" id="all-our-websites">\n<h2>All our websites</h2>\n'
            '<p class="small">Every free tool and guide in the WebMint fleet — one family, no sign-ups.</p>\n'
            f'<div class="fleet-grid">{groups}</div>\n</section>\n')

def foot():
    return f"""<div class="ad-slot" data-slot="page-bottom"></div>
</main>
{sisters()}
<footer class="site-foot"><div class="site-foot-in">
<p><strong>QuakeLive</strong> — what just shook, and near you. Live data from USGS, checked {CHECKED}.</p>
<p class="foot-note">{DISCLAIMER}</p>
<p class="small"><a href="/about/">About</a> · <a href="/privacy/">Privacy</a> · <a href="/safety/">Safety</a> · <a href="/#all-our-websites">All our websites</a></p>
</div></footer>
<script src="/assets/js/ads.js?v=ads20dec" defer></script>
<script src="/assets/js/quake-core.js" defer></script>
<script src="/assets/js/world-data.js" defer></script>
<script src="/assets/js/app.js?v=20dec" defer></script>
</body></html>
"""

def breadcrumb_ld(title, path):
    label = title.split(" — ")[0].split(" | ")[0]
    data = {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
        {"@type": "ListItem", "position": 1, "name": "QuakeLive", "item": BASE + "/"},
        {"@type": "ListItem", "position": 2, "name": label, "item": BASE + path}]}
    return '<script type="application/ld+json">' + json.dumps(data) + '</script>'

def page(title, desc, path, body, ld_extra="", feed=None):
    if path != "/": ld_extra = ld_extra + breadcrumb_ld(title, path)
    return head(title, desc, path, ld_extra, feed=feed) + body + (directory() if path == "/" else "") + foot()

def faq_ld(faqs):
    data = {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in faqs]}
    return '<script type="application/ld+json">' + json.dumps(data) + '</script>'
def faq_html(faqs, level=3): return "".join(f"<h{level}>{q}</h{level}><p>{a}</p>" for q, a in faqs)
def app_ld(name, path):
    data = {"@context": "https://schema.org", "@type": "WebApplication", "name": name, "url": BASE + path, "applicationCategory": "UtilitiesApplication", "operatingSystem": "Any (browser)", "isAccessibleForFree": True, "offers": {"@type": "Offer", "price": "0", "priceCurrency": "USD"}}
    return '<script type="application/ld+json">' + json.dumps(data) + '</script>'

MAP_BLOCK = """
<div class="map-wrap"><canvas data-map width="1080" height="540" role="img" aria-label="World map of recorded earthquakes. The event list below is the keyboard and screen-reader alternative to this map."></canvas></div>
<div class="legend"><span><span class="dot" style="background:#F9A825"></span>Under 4.5 / minor</span><span><span class="dot" style="background:#FB8C00"></span>4.5–5.4</span><span><span class="dot" style="background:#DD2C00"></span>5.5–6.4</span><span><span class="dot" style="background:#B71C1C"></span>6.5–7.4</span><span><span class="dot" style="background:#6A1B9A"></span>7.5+</span><span class="small">Map: self-drawn dotted world outline — no external map tiles.</span></div>
<p class="dict-status" data-status role="status">Loading live data from USGS…</p>
<p class="small">Coverage gap, honestly: USGS global feeds can miss small Europe/Mediterranean quakes that the regional <a href="https://www.emsc-csem.org/" target="_blank" rel="noopener">EMSC</a> network records — for small local shaking there, check EMSC as well.</p>
<noscript><p class="no-results">QuakeLive needs JavaScript to fetch live data from USGS — with JavaScript off, no events can be shown.</p></noscript>
"""
CONTROLS = """
<div class="controls">
<label class="fld">Time window <select data-window><option value="day" selected>Past day (M4.5+ feed)</option><option value="week">Past week (M2.5+ feed)</option><option value="month">Past month (M4.5+ feed)</option></select></label>
<label class="fld">Minimum magnitude <select data-min-mag><option value="0" selected>Any shown</option><option value="4.5">4.5+</option><option value="5.5">5.5+</option><option value="6.5">6.5+</option><option value="7.5">7.5+</option></select></label>
<label class="fld">Sort by <select data-sort><option value="time" selected>Newest first</option><option value="magnitude">Largest first</option></select></label>
<label class="fld">Search place <input type="search" data-place-search maxlength="60" placeholder="e.g. Japan, Alaska, Chile"></label>
</div>
<p><button class="btn ghost" type="button" data-download-csv>Download these events (CSV)</button> <span class="small">Downloads exactly the recorded events matching the filters above, with UTC times and USGS links.</span></p>
<p class="small">Feed names are USGS's own; the week feed occasionally includes events marginally below M2.5. The minimum-magnitude filter above always applies exactly.</p>
<p data-count class="result-count"></p>
<div class="quake-list" data-quake-list role="region" aria-label="Recorded earthquakes list"></div>
<p><button class="btn ghost" type="button" data-show-more hidden>Show more events</button></p>
<div class="detail" data-detail aria-live="polite"><h2>Earthquake details</h2><p>Select any event in the list — or click near it on the map — to see its magnitude, place, local time, depth, tsunami flag and the official USGS event page.</p></div>
"""
# Today page: same list controls WITHOUT the time-window switch — its stats are
# labelled past-24-hours M2.5+, so the feed must never silently change under them.
CONTROLS_TODAY = re.sub(r'<label class="fld">Time window.*?</label>\n', '', CONTROLS, flags=re.S)
SAVED_BLOCK = """
<section><h2>Saved places — latest near my places</h2>
<p>Save a place once and QuakeLive re-checks the live feed for the latest event near it, every time you visit. Places are stored only in this browser (localStorage) — nothing is uploaded.</p>
<div class="controls">
<label class="fld">Seismic city <select data-city-select></select></label>
<label class="fld">Or name a place picked on the map <input type="text" data-place-name maxlength="60" placeholder="e.g. Home"></label>
</div>
<p class="small" data-picked>Tip: click the map to pick a point, name it, then save.</p>
<p><button class="btn" type="button" data-save-place>Save place</button></p>
<div class="steps" data-saved-places></div>
</section>
"""
FAQS = [
 ("Where does QuakeLive's data come from?", "Directly from the U.S. Geological Survey (USGS) public GeoJSON feeds — the past-day, past-week and past-month summaries — fetched by your browser when the page loads and refreshed every five minutes. If a feed is unreachable, the site says so plainly and offers a retry instead of showing stale or invented data. USGS global feeds can miss small Europe/Mediterranean quakes that the regional EMSC network records, so for small local shaking there, check EMSC as well."),
 ("Can QuakeLive predict earthquakes?", "No — and neither can anyone else. No scientist, agency or website can predict the time, place and magnitude of a future earthquake. QuakeLive reports earthquakes that have already been recorded by USGS instruments, and says so on every page."),
 ("Why did a magnitude change after I first saw it?", "USGS routinely revises magnitudes, depths and locations as more seismometer data arrives. The figure here is the latest USGS figure at the moment the feed was fetched."),
 ("What does the tsunami flag mean?", "USGS sets a tsunami flag on some events where its systems indicate a possible tsunami. It is a flag to check official local warnings — follow your local authorities and official tsunami warning centres for instructions, not this website."),
 ("I felt an earthquake — why is it not on the map?", "Usually one of three reasons: it happened minutes ago and USGS has not published it yet (most events appear within about 30 minutes); it was smaller than the feed threshold (today M2.5+, past week about M2.5+, day/month boards M4.5+), so only your national or regional network recorded it; or, in Europe and the Mediterranean, the regional EMSC network has it and the USGS global feed missed it. The felt-but-not-listed guide walks through each case."),
 ("Does 'Near me' track me?", "No. Your location is requested only when you tap the Near me button, is used in your browser only to sort recorded events by distance, and is never stored or sent anywhere by this site."),
 ("Is QuakeLive free?", "Yes — completely free, no account, no sign-up."),
]

PAGES = {}
PAGES["index.html"] = page("Earthquakes Today: Live Map & Latest Quakes | QuakeLive",
 "Live earthquake map of the latest recorded earthquakes worldwide from USGS — earthquakes today, near-me distances, biggest board, saved places. Free.",
 "/", f"""
<section class="hero">
<h1>What just shook — <span>and was it near you?</span></h1>
<p class="lede">Live earthquakes from USGS, plotted on the map below. Tap any event for its depth and official page. Free, no account.</p>
<p class="small"><strong>Honest limitation:</strong> Data: USGS; the status line under the map shows “USGS updated HH:MM UTC” and this page auto-refreshes every 5 minutes. We report recorded events — nobody can predict earthquakes.</p></section>
{MAP_BLOCK}
<div class="pulse" data-pulse aria-live="polite"></div>
<div class="ad-slot" data-slot="native"></div>
<section><h2>Near me</h2><p>Tap once and see the recorded events closest to you, sorted by real distance (haversine). Your location is never stored.</p>
<p><button class="btn" type="button" data-near-me>Near me</button></p><div data-near-results aria-live="polite"></div></section>
{CONTROLS}
{SAVED_BLOCK}
<section>
<h2>Why this one</h2><div class="steps">
<div class="step"><strong>Live, not scraped</strong>Your browser fetches the official USGS feeds directly — day (M4.5+), week (M2.5+) and month (M4.5+).</div>
<div class="step"><strong>A map with no tiles</strong>The dotted world map is drawn from a small built-in land outline. It works fast, anywhere, with no third-party map service.</div>
<div class="step"><strong>No prediction claims</strong>Recorded events only, stated plainly. Anyone claiming to predict earthquakes is not telling the truth.</div>
<div class="step"><strong>Places that re-check</strong>Saved places re-check the live feed on every visit, so 'latest near home' is always current.</div>
</div></section>
<section><h2>Start with your question</h2><div class="steps">
<div class="step"><strong><a href="/today/">Earthquakes today</a></strong>How many recorded M2.5+ earthquakes in the past 24 hours, and which was strongest?</div>
<div class="step"><strong><a href="/near-me/">Earthquake near me</a></strong>The recorded events closest to you this week, sorted by real distance.</div>
<div class="step"><strong><a href="/biggest/">Biggest this month</a></strong>The largest recorded earthquakes of the past month, ranked live.</div>
<div class="step"><strong><a href="/energy-calculator/">Magnitude energy calculator</a></strong>How much more energy does an M7 release than an M6? Compare any two magnitudes.</div>
<div class="step"><strong><a href="/why-magnitude-changes/">Felt it, but not listed?</a></strong>Why a quake you felt may not be on the map yet — and why magnitudes change after first publication.</div>
</div></section>
<section><h2>Questions, answered honestly</h2>{faq_html(FAQS)}</section>
""", faq_ld(FAQS) + app_ld("QuakeLive", "/"), feed="day")

PAGES["biggest/index.html"] = page("Biggest Earthquakes This Month — Largest Recent Quakes | QuakeLive",
 "The largest recorded earthquakes of the past month, ranked by magnitude from the USGS month feed, with place, local time and depth.",
 "/biggest/", f"""
<section class="hero"><p class="kicker">Biggest board · USGS month feed</p><h1>Biggest earthquakes <span>this month</span></h1>
<p class="lede">The top recorded events from the USGS past-month feed (M4.5+), ranked largest first. This board updates live from the feed — it is not a hand-picked list.</p></section>
<p class="dict-status" data-status role="status">Loading live data from USGS…</p>
<p class="small">Coverage gap, honestly: USGS global feeds can miss small Europe/Mediterranean quakes that the regional <a href="https://www.emsc-csem.org/" target="_blank" rel="noopener">EMSC</a> network records — for small local shaking there, check EMSC as well.</p>
<noscript><p class="no-results">QuakeLive needs JavaScript to fetch live data from USGS — with JavaScript off, no events can be shown.</p></noscript>
<section><div class="tbl-wrap"><table class="data"><thead><tr><th>#</th><th>Magnitude</th><th>Place</th><th>Time (your local time)</th><th>Depth</th></tr></thead><tbody data-biggest></tbody></table></div></section>
<div class="ad-slot" data-slot="native"></div>
<section><h2>Significant events this month</h2><p>Events USGS itself flags as significant (its significant-month feed), ranked by magnitude, with the USGS impact estimate (PAGER) and felt-report counts where published.</p>
<div class="tbl-wrap"><table class="data"><thead><tr><th>Magnitude</th><th>Place</th><th>When</th><th>USGS impact (PAGER)</th><th>Felt</th></tr></thead><tbody data-significant><tr><td colspan="5">Loading significant events…</td></tr></tbody></table></div></section>
<section><h2>Just today?</h2><p>For the past 24 hours only — count, strongest and most recent recorded M2.5+ events — see <a href="/today/">earthquakes today</a>.</p></section>
<section><h2>Want the all-time list?</h2><p>The largest earthquakes ever recorded — Valdivia 1960, Alaska 1964, Sumatra 2004 and the rest — are on the <a href="/largest-earthquakes/">largest recorded earthquakes</a> page, with the <a href="/magnitude/">magnitude guide</a> explaining what those numbers mean.</p></section>
""", feed="month")

PAGES["near-me/index.html"] = page("Earthquake Near Me Today — Latest Quakes Near You | QuakeLive",
 "Find recorded earthquakes nearest you: one tap, real distances from the USGS week feed, no location stored, plus saved places that re-check on every visit.",
 "/near-me/", f"""
<section class="hero"><p class="kicker">Near me · No location stored</p><h1>Earthquakes <span>near you</span></h1>
<p class="lede">Tap the button, share your location with your browser once, and see the week's recorded events sorted by distance from you. Nothing is stored and nothing is sent anywhere — the sorting happens on your device.</p></section>
{MAP_BLOCK}
<p><button class="btn" type="button" data-near-me>Near me</button></p><div data-near-results aria-live="polite"></div>
<div class="detail" data-detail aria-live="polite"><h2>Earthquake details</h2><p>Select any event in the near-you list — or click near it on the map — to see its magnitude, place, local time, depth, tsunami flag and the official USGS event page.</p></div>
<div class="ad-slot" data-slot="native"></div>
{SAVED_BLOCK}
""", feed="week")

PAGES["magnitude/index.html"] = page("Magnitude Explained: What M5, M6, M7 Really Mean | QuakeLive",
 "Magnitude explained plainly: what the numbers measure, how much more energy each step releases, and what M4.5, M5.5, M6.5, M7.5 and M9 events typically mean.",
 "/magnitude/", """
<section class="hero"><p class="kicker">Magnitude guide</p><h1>What the numbers <span>actually mean</span></h1>
<p class="lede">Magnitude measures the energy released at the source. It is a logarithmic scale: each whole step up is about 32 times more energy — so an M7 releases roughly 1,000 times the energy of an M5.</p></section>
<section><table class="data"><thead><tr><th>Magnitude</th><th>QuakeLive colour</th><th>What it generally means</th></tr></thead><tbody>
<tr><td>Under 4.5</td><td>Yellow</td><td>Minor — often felt nearby, rarely damaging.</td></tr>
<tr><td>4.5–5.4</td><td>Orange</td><td>Moderate — felt widely, minor damage possible near the epicentre.</td></tr>
<tr><td>5.5–6.4</td><td>Deep orange-red</td><td>Strong — can damage buildings, especially older or unreinforced ones.</td></tr>
<tr><td>6.5–7.4</td><td>Dark red</td><td>Major — serious damage over a wider area.</td></tr>
<tr><td>7.5+</td><td>Purple</td><td>Great — severe, widespread damage; the largest recorded was M9.5.</td></tr>
</tbody></table>
<div class="ad-slot" data-slot="native"></div>
<h2>Magnitude is not intensity</h2><p>Magnitude is one number for the whole event, measured at the source. Intensity is how strongly a particular place shook — it depends on distance, depth and local ground. A deep M6 can be felt less than a shallow M5 nearby. Depth matters too, which is why every event on QuakeLive shows its depth beside its magnitude.</p>
<h2>Richter scale vs moment magnitude</h2><p>News reports still say "Richter scale", but modern agencies — including USGS — report <strong>moment magnitude (Mw)</strong> for larger earthquakes. Charles Richter's 1935 local magnitude scale was designed for moderate earthquakes in southern California and saturates above about M7, so it cannot separate a great M8 from an M9. Moment magnitude is tied to the physical size of the fault rupture, does not saturate, and is calibrated to agree with Richter where Richter works — so "M6.1" means about the same either way, but the modern figure is moment magnitude. Every event on QuakeLive shows the magnitude type USGS used for that event in its detail panel.</p>
<h2>Compare two magnitudes yourself</h2><p>Each whole step up is about 32 times more energy: an M7 releases roughly 1,000 times the energy of an M5. Use the <a href="/energy-calculator/">earthquake energy calculator</a> to compare any two magnitudes, then see the <a href="/today/">strongest recorded earthquake today</a> in context.</p>
<h2>Why numbers get revised</h2><p>USGS publishes quickly, then refines as more stations report. A magnitude moving from 6.1 to 6.3 an hour later is normal science, not an error being hidden.</p></section>
""")


TODAY_FAQS = [
 ("How many earthquakes were there today?", "The number at the top of this page is the live count of magnitude 2.5 and above earthquakes USGS has recorded worldwide in the past 24 hours. Smaller earthquakes happen constantly and are recorded by local networks, but they are not in this global feed, so this page never claims to count every tremor on Earth."),
 ("What was the biggest earthquake today?", "The strongest card on this page shows the largest recorded event in the USGS past-24-hours M2.5+ feed, updated live. For the past month, see the Biggest board."),
 ("Was there an earthquake near me today?", "Use the Near me page: it sorts the past week's recorded events by distance from you, on your device, with nothing stored. You can also search this page's list by place name."),
 ("Can this page tell me if an earthquake is coming?", "No. Nobody can predict earthquakes. This page reports only earthquakes already recorded by USGS instruments in the past 24 hours."),
]
PAGES["today/index.html"] = page("Earthquakes Today — Latest in the Last 24 Hours | QuakeLive",
 "Earthquakes today, live from USGS: how many recorded M2.5+ earthquakes in the last 24 hours, the strongest and most recent, on a map with place search. Free.",
 "/today/", f"""
<section class="hero"><p class="kicker">Earthquakes today · Live USGS past-24-hours feed (M2.5+)</p>
<h1>Earthquakes <span>today</span> — the last 24 hours</h1>
<p class="lede">Was there an earthquake today? These are the earthquakes USGS instruments have <strong>already recorded</strong> worldwide in the past 24 hours at magnitude 2.5 and above — counted, ranked and mapped live. Smaller quakes are recorded by local networks and are not in this global feed.</p>
<p class="small"><strong>Honest limitation:</strong> recorded events only — nobody can predict earthquakes.</p></section>
<div class="stat-grid" data-today-stats aria-live="polite"></div>
{MAP_BLOCK}
<div class="pulse" data-pulse aria-live="polite"></div>
<div class="ad-slot" data-slot="native"></div>
<section><h2>Latest earthquakes today</h2><p>Newest first by default. Search by place name — try a country or region — filter by minimum magnitude, or sort largest first. Tap any event for depth, local time and its official USGS page.</p></section>
{CONTROLS_TODAY}
<section><h2>Near you, or bigger?</h2><p>For distances from your own location see <a href="/near-me/">earthquake near me</a>; for the past month see the <a href="/biggest/">biggest earthquakes this month</a>; for what the numbers mean see the <a href="/magnitude/">magnitude guide</a>. Felt shaking that is not listed here? <a href="/why-magnitude-changes/">Why a felt quake may not be on the map</a> explains thresholds and publication delay.</p></section>
<section><h2>Questions about today</h2>{faq_html(TODAY_FAQS)}</section>
""", faq_ld(TODAY_FAQS) + app_ld("QuakeLive Earthquakes Today", "/today/"), feed="day25")

ENERGY_FAQS = [
 ("How much stronger is a magnitude 7 than a magnitude 6?", "A magnitude 7 releases about 32 times more energy than a magnitude 6, and its recorded wave amplitude is 10 times larger. Two whole steps — M7 versus M5 — is about 1,000 times the energy."),
 ("Is there a maximum magnitude?", "The largest recorded earthquake was M9.5 (Valdivia, Chile, 1960). There is no fixed top to the scale; it is logarithmic and open-ended, though the Earth's faults limit how large an earthquake can physically be."),
 ("Does more energy always mean more damage?", "No. Damage at a place depends on depth, distance from the epicentre, local ground and building quality as well as magnitude. A shallow M5 under a city can shake it harder than a deep M7 far away."),
]
PAGES["energy-calculator/index.html"] = page("Earthquake Energy Calculator — Compare Magnitudes | QuakeLive",
 "Free earthquake energy calculator: compare any two magnitudes and see how many times more energy and wave amplitude the larger releases, explained plainly.",
 "/energy-calculator/", f"""
<section class="hero"><p class="kicker">Free · No sign-up · Works offline in your browser</p>
<h1>Earthquake energy <span>calculator</span></h1>
<p class="lede">How much stronger is one earthquake than another? Move the two sliders — the comparison updates instantly. Each whole magnitude step is 10 times the recorded wave amplitude and about 32 times the energy released.</p></section>
<section class="energy-tool"><h2>Compare two magnitudes</h2>
<div class="controls">
<label class="fld">First earthquake <span class="mag-val" data-mag-a-val>M 7.0</span><input type="range" data-mag-a min="1" max="9.5" step="0.1" value="7"></label>
<label class="fld">Second earthquake <span class="mag-val" data-mag-b-val>M 6.0</span><input type="range" data-mag-b min="1" max="9.5" step="0.1" value="6"></label>
</div>
<div data-energy-out aria-live="polite"></div></section>
<div class="ad-slot" data-slot="native"></div>
<section><h2>Worked examples</h2><table class="data"><thead><tr><th>Comparison</th><th>More energy</th><th>Larger amplitude</th></tr></thead><tbody>
<tr><td>M6 vs M5</td><td>About 32×</td><td>10×</td></tr>
<tr><td>M7 vs M5</td><td>About 1,000×</td><td>100×</td></tr>
<tr><td>M9 vs M5</td><td>About 1 million×</td><td>10,000×</td></tr>
<tr><td>M9.5 (Valdivia 1960, largest recorded) vs M7</td><td>About 5,600×</td><td>About 316×</td></tr>
</tbody></table>
<p>Energy is measured at the source. How strongly a particular place shakes is <em>intensity</em>, and it also depends on depth, distance and local ground — the <a href="/magnitude/">magnitude guide</a> explains the difference, and <a href="/today/">earthquakes today</a> shows today's strongest recorded event live.</p></section>
<section><h2>Questions</h2>{faq_html(ENERGY_FAQS)}</section>
""", faq_ld(ENERGY_FAQS) + app_ld("QuakeLive Earthquake Energy Calculator", "/energy-calculator/"))

LARGEST = [("1960 — Valdivia, Chile", "9.5", "The largest earthquake ever recorded by instruments, off the coast of southern Chile on 22 May 1960."),
 ("1964 — Prince William Sound, Alaska, USA", "9.2", "The Great Alaska earthquake of 27 March 1964 — the largest recorded in North America."),
 ("2004 — Sumatra, Indonesia", "9.1", "The 26 December 2004 Sumatra–Andaman earthquake, which generated the Indian Ocean tsunami."),
 ("2011 — Tōhoku, Japan", "9.1", "The 11 March 2011 earthquake off Japan's Tōhoku coast, which generated a major tsunami."),
 ("1952 — Kamchatka, Russia", "9.0", "The 4 November 1952 Kamchatka earthquake — the first recorded M9-class event of the instrumental era.")]
rows = "".join(f"<tr><th>{n}</th><td><span class='mag-badge' style='background:#6A1B9A'>M {m}</span></td><td>{d}</td></tr>" for n, m, d in LARGEST)
PAGES["largest-earthquakes/index.html"] = page("Largest Recorded Earthquakes in History — QuakeLive",
 "The largest earthquakes ever recorded, from USGS records: Valdivia 1960 (M9.5), Alaska 1964 (M9.2), Sumatra 2004 and Tōhoku 2011 (M9.1), Kamchatka 1952 (M9.0).",
 "/largest-earthquakes/", f"""
<section class="hero"><p class="kicker">The record books · USGS records</p><h1>Largest recorded <span>earthquakes</span></h1>
<p class="lede">Only five earthquakes of magnitude 9 or above have been recorded since modern instruments began. All five are here, as recorded by USGS.</p></section>
<section><table class="data"><tbody>{rows}</tbody></table>
<div class="ad-slot" data-slot="native"></div>
<p class="small">These are instrumental records. Earlier centuries certainly had great earthquakes, but without seismometers their magnitudes are estimates, so they are not ranked here.</p></section>
""")

PAGES["safety/index.html"] = page("Earthquake Safety Basics — Drop, Cover, Hold On | QuakeLive",
 "Earthquake safety basics: Drop, Cover and Hold On during shaking, what to do after, and the kit worth keeping ready — plain, standard guidance.",
 "/safety/", """
<section class="hero"><p class="kicker">Safety basics</p><h1>When the ground shakes: <span>Drop, Cover, Hold On</span></h1></section>
<section>
<h2>During shaking</h2><ul class="notes">
<li><strong>Drop</strong> to your hands and knees so the shaking cannot knock you down.</li>
<li><strong>Cover</strong> your head and neck — get under a sturdy table or desk if one is near.</li>
<li><strong>Hold On</strong> to your shelter until the shaking stops.</li>
<li>Indoors: stay indoors — most injuries come from falling objects and from people moving during shaking. Outdoors: move to an open area away from buildings, trees and power lines. In a car: pull over safely and stay inside.</li>
<li>Near the coast after strong or long shaking: move to high ground — a tsunami can follow; follow official local warnings.</li></ul>
<div class="ad-slot" data-slot="native"></div>
<h2>After shaking</h2><ul class="notes">
<li>Expect aftershocks — recorded events on QuakeLive's live map often include them.</li>
<li>Check yourself and others for injuries; check for gas, water and electrical damage before using flames or switches.</li>
<li>Use text messages instead of calls where possible, to keep lines free.</li></ul>
<h2>A basic kit</h2><p>Water and food for three days, a torch, a battery or hand-crank radio, first aid, essential medicines, phone charging bank, and copies of key documents. Store it where you can reach it in the dark.</p>
<p class="small">This page is general information based on standard public guidance (the Drop, Cover, Hold On protocol used by USGS and emergency agencies). Always follow instructions from your local authorities during a real event.</p></section>
""")

WHY_FAQS = [
 ("Why did the magnitude change after I first saw it?", "Early magnitudes are automatic estimates from the first stations to report. As more stations report and seismologists review the data, USGS revises the number — a change of 0.1–0.3 is normal and does not mean the earthquake grew or shrank. The earthquake did not change; the measurement improved."),
 ("I felt an earthquake but it is not on the map — why?", "Three usual reasons. Timing: USGS publishes most events within about 30 minutes, so a quake minutes ago may not be listed yet. Size: QuakeLive's feeds start at M2.5 (today and past week) and M4.5 (day and month boards), and USGS itself says events under about M4.5 outside the US can be hard for its global network to locate — your national network records far smaller local quakes. Region: in Europe and the Mediterranean the regional EMSC network often has small events the USGS global feed misses."),
 ("Why did an earthquake disappear from the map?", "Occasionally an automatic solution turns out to be wrong — a false event, or one earthquake split into two solutions — and USGS deletes it after review. The event's USGS page notes the deletion. A disappearance is a correction, not a cover-up."),
 ("What does the tsunami flag mean — is it a warning?", "No. The flag means USGS systems indicate a possible tsunami for that event; it is a prompt to check official warnings, not a warning itself. Follow your local authorities and official tsunami warning centres. Near the coast after strong or long shaking, move to high ground without waiting for any website."),
 ("Can earthquakes be predicted?", "No. No method can predict the time, place and size of an earthquake, and QuakeLive makes no prediction claims — it shows earthquakes that have already happened, from USGS data. For warnings, follow your official meteorological and tsunami centres."),
]
PAGES["why-magnitude-changes/index.html"] = page("Felt an Earthquake but Not on the Map? Why Magnitudes Change | QuakeLive",
 "Felt shaking but nothing is listed? Feed thresholds (M2.5+/M4.5+), publication delay, regional networks and deleted events explained — plus why USGS magnitudes get revised.",
 "/why-magnitude-changes/", f"""
<section class="hero"><p class="kicker">Felt it, but not listed? · USGS data, explained</p>
<h1>Why the quake you felt <span>may not be on the map</span></h1>
<p class="lede"><strong>Answer in 10 seconds:</strong> a felt quake is usually missing for one of three reasons — it happened minutes ago (USGS publishes most events within about 30 minutes), it was below the feed threshold (today and past week M2.5+, day/month boards M4.5+), or a regional network recorded it and the global feed did not. And a magnitude that moves by 0.1–0.3 after first publication is normal revision, not the earthquake changing.</p>
<p class="small">✓ Free · ✓ No sign-up · ✓ Live USGS data · ✓ No prediction claims — ever</p></section>
<section><h2>Pick your situation</h2>
<div class="controls"><label class="fld">What happened?<select data-felt-situation>
<option value="just-felt" selected>I felt shaking minutes ago — nothing listed</option>
<option value="small-local">It felt small and local, earlier today</option>
<option value="europe">I am in Europe / the Mediterranean</option>
<option value="disappeared">An event was listed, then disappeared</option>
<option value="changed">The magnitude changed after I first saw it</option>
<option value="tsunami">The event has a tsunami flag</option>
</select></label></div>
<div class="detail" data-felt-out aria-live="polite"></div>
<p><button class="btn ghost" type="button" data-felt-copy>Copy this checklist</button></p>
<noscript><p class="small">The picker needs JavaScript; every case is also answered in the sections below.</p></noscript></section>
<div class="ad-slot" data-slot="native"></div>
<section><h2>What each QuakeLive board can and cannot show</h2>
<table class="data"><thead><tr><th>Board</th><th>USGS feed</th><th>Smallest shown</th><th>So it misses</th></tr></thead><tbody>
<tr><td><a href="/today/">Earthquakes today</a></td><td>Past 24 hours</td><td>M2.5</td><td>Anything smaller, however close</td></tr>
<tr><td><a href="/near-me/">Near me</a></td><td>Past week</td><td>About M2.5</td><td>Small local quakes under M2.5</td></tr>
<tr><td><a href="/">Live map (day)</a> / <a href="/biggest/">Biggest</a></td><td>Past day / month</td><td>M4.5</td><td>Everything under M4.5</td></tr>
</tbody></table>
<p>USGS says the same about its own map: it is not a complete list of all earthquakes, events under about M4.5 outside the US can be difficult for the global network to locate, and regional networks record smaller quakes in their area — often without sharing them with the global catalogue. A shallow M3 under your town can rattle windows and still never reach a global M2.5+ feed if no contributing network reports it; depth and distance decide what you feel, which the <a href="/magnitude/">magnitude guide</a> explains.</p>
<h2>What to check, in order</h2><ul class="notes">
<li><strong>Wait and refresh.</strong> If it was minutes ago, give USGS up to about 30 minutes, then re-check <a href="/today/">earthquakes today</a> and search your place name.</li>
<li><strong>Check the right board.</strong> A small quake will never appear on the M4.5+ day board; the M2.5+ today and near-me boards are the ones to search.</li>
<li><strong>Check your regional network.</strong> Europe/Mediterranean: <a href="https://www.emsc-csem.org/" target="_blank" rel="noopener">EMSC</a>. Elsewhere, your national meteorological or geological agency records the small local events global feeds miss.</li>
<li><strong>Report what you felt.</strong> USGS's Did You Feel It? collects felt reports that map real shaking intensity — your report helps even when the event is small.</li>
<li><strong>Stay safe first.</strong> If shaking starts again: <a href="/safety/">Drop, Cover, Hold On</a>. Near the coast after strong or long shaking, move to high ground and follow official warnings — do not wait for a website.</li></ul>
<h2>How a magnitude gets revised</h2><p>The first number is an automatic estimate from the nearest stations, published within minutes. More stations, a better depth estimate and human review refine it, so 6.1 becoming 6.3 an hour later is the measurement improving. Every QuakeLive board always shows the latest USGS figure at the moment the feed was fetched. Occasionally an automatic event is simply wrong — a false detection, or one earthquake split into two solutions — and USGS deletes it after review; that is why an event can disappear.</p>
<h2>The tsunami flag is not a warning</h2><p>USGS sets the flag where its systems indicate a possible tsunami. It tells you to check official local warnings and tsunami warning centres — it is not itself a warning, and the absence of a flag is not an all-clear. Official instructions always win over anything on this page.</p></section>
<section><h2>Questions, answered</h2>{faq_html(WHY_FAQS)}</section>
<script>
(function(){{var C={{
"just-felt":["Probably not published yet","USGS publishes most events within about 30 minutes of occurrence. Wait, then refresh Earthquakes today (M2.5+) and search your place name. If strong shaking returns, Drop, Cover, Hold On — safety first, map second."],
"small-local":["Probably below the feed threshold","Today and Near me start at M2.5; the day and month boards at M4.5. A shallow small quake under your town can be felt clearly and still sit under every global threshold. Your national agency's local network is the record that will have it."],
"europe":["Check EMSC as well","USGS global feeds can miss small Europe/Mediterranean quakes that the regional EMSC network records. If QuakeLive shows nothing, EMSC is the next check, then your national agency."],
"disappeared":["A corrected automatic event","Automatic systems occasionally publish a false event, or split one earthquake into two solutions. Seismologists delete those after review and the USGS event page notes the deletion. The shaking you felt may still have been real — check the remaining event for your area."],
"changed":["Normal revision","First magnitudes are automatic estimates; more stations and human review refine them. A shift of 0.1-0.3 is normal. QuakeLive always shows the latest USGS figure."],
"tsunami":["Flag, not warning","The flag means a possible tsunami is indicated for that event — check official local warnings and tsunami warning centres now. Near the coast after strong or long shaking, move to high ground without waiting for any website."]}};
var sel=document.querySelector("[data-felt-situation]"),out=document.querySelector("[data-felt-out]"),btn=document.querySelector("[data-felt-copy]");
function show(){{var v=C[sel.value];out.innerHTML="<h2>"+v[0]+"</h2><p>"+v[1]+"</p>";}}
sel.addEventListener("change",show);show();
btn.addEventListener("click",function(){{var v=C[sel.value];var t=v[0]+": "+v[1]+" (QuakeLive felt-but-not-listed guide)";if(navigator.clipboard){{navigator.clipboard.writeText(t);btn.textContent="Copied";}}}});
}})();
</script>
""", faq_ld(WHY_FAQS))

PAGES["faq/index.html"] = page("QuakeLive FAQ — Data, Prediction Claims, Privacy",
 "Answers about QuakeLive: where the data comes from, why nobody can predict earthquakes, how Near me handles your location, and the tsunami flag.",
 "/faq/", f"""
<section class="hero"><p class="kicker">FAQ</p><h1>Questions, <span>answered honestly</span></h1></section>
<section>{faq_html(FAQS[:1], 2)}
<div class="ad-slot" data-slot="native"></div>
{faq_html(FAQS[1:], 2)}</section>
""", faq_ld(FAQS))

PAGES["about/index.html"] = page("About QuakeLive — A Live USGS Earthquake Explorer",
 "QuakeLive is a free live earthquake map built on public USGS GeoJSON feeds: self-drawn world map, filters, biggest board, near-me distances and saved places.",
 "/about/", f"""
<section class="hero"><h1>About <span>QuakeLive</span></h1></section>
<section><p>QuakeLive exists because the official earthquake page is built for scientists and the commercial trackers are built for ads. This one does a single job — <em>what just shook, and was it near me?</em> — over the same official data, presented plainly.</p>
<div class="ad-slot" data-slot="native"></div>
<h2>How it works</h2><ul class="notes">
<li><strong>Data:</strong> USGS GeoJSON summary feeds — <code>4.5_day</code>, <code>2.5_week</code>, <code>4.5_month</code>, plus <code>significant_month</code> on the Biggest page and <code>2.5_day</code> on the Today page — fetched by your browser at runtime, auto-refreshed every five minutes. The status line on each live page shows when USGS published the feed and how old it is. No key, no server copy.</li>
<li><strong>Map:</strong> drawn by the site itself — a dotted world from a small built-in coarse land outline on a canvas. No external map tiles and no third-party map library.</li>
<li><strong>Distances:</strong> haversine great-circle distances, computed on your device.</li>
<li><strong>Saved places:</strong> stored only in your browser's local storage.</li></ul>
<h2>What QuakeLive is not</h2><p>{DISCLAIMER}</p><p class="small">Facts checked {CHECKED}.</p></section>
""")

PAGES["privacy/index.html"] = page("Privacy — QuakeLive",
 "QuakeLive stores nothing on a server: location is used only in your browser when you ask, saved places live in local storage, data comes straight from USGS.",
 "/privacy/", """
<section class="hero"><h1>Privacy</h1></section>
<div class="ad-slot" data-slot="native"></div>
<section><p>QuakeLive has no account and no server database. Live earthquake data is fetched by your browser directly from USGS. The Near me feature uses your location only in your browser, only when you tap the button, to sort recorded events by distance — it is never stored or sent anywhere by this site. Saved places are stored in your browser's local storage on your own device and are deleted if you clear this site's data. This site shows ads served by Adsterra; ad partners may use cookies to show and measure ads.</p></section>
""")

PAGES["404.html"] = head("Page not found — QuakeLive", "That page is not here.", "/404.html", noindex=True) + """
<section class="hero"><h1>404 — <span>nothing recorded here</span></h1><p class="lede">That page does not exist. The live map does:</p><p><a class="btn" href="/">Open QuakeLive</a></p></section>
<div class="ad-slot" data-slot="native"></div>""" + foot()

def build():
    for rel, html in PAGES.items():
        path = os.path.join(ROOT, rel); os.makedirs(os.path.dirname(path), exist_ok=True)
        with open(path, "w", encoding="utf-8") as f: f.write(html)
    urls = [BASE + ("/" if rel == "index.html" else "/" + rel.replace("index.html", "")) for rel in PAGES if rel != "404.html"]
    sm = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
    sm += [f"<url><loc>{u}</loc><lastmod>{BUILD_DATE}</lastmod></url>" for u in sorted(urls)]; sm.append("</urlset>")
    with open(os.path.join(ROOT, "sitemap.xml"), "w", encoding="utf-8") as f: f.write("\n".join(sm) + "\n")
    with open(os.path.join(ROOT, "robots.txt"), "w", encoding="utf-8") as f: f.write(f"User-agent: *\nAllow: /\nSitemap: {BASE}/sitemap.xml\n")
    print(f"QuakeLive built: {len(PAGES)} pages (incl. 404)")

if __name__ == "__main__": build()
