#!/usr/bin/env python3
"""QuakeLive — live earthquake map & explorer. Static build, fleet pattern.
Colour #DD2C00 on white. BASE https://quakelive.pages.dev
Live data is fetched client-side from USGS GeoJSON feeds (public, no key).
The world map is self-drawn on canvas from a built-in coarse land dataset —
no external tiles, no CDN map libraries. Reports recorded events only."""
import json, os, re
BASE = "https://quakelive.pages.dev"
ROOT = os.path.dirname(os.path.abspath(__file__))
CHECKED = "9 December 2026"
BUILD_DATE = "2026-12-09"
NAV = [("Live Map", "/"), ("Biggest", "/biggest/"), ("Near Me", "/near-me/"),
       ("Magnitude Guide", "/magnitude/"), ("Largest Ever", "/largest-earthquakes/"),
       ("Safety", "/safety/"), ("FAQ", "/faq/"), ("About", "/about/")]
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
<title>{title}</title>
<meta name="description" content="{desc}">
{robots}{canon}
<meta property="og:type" content="website">
<meta property="og:site_name" content="QuakeLive">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{BASE}/assets/og.png">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{title}">
<meta name="twitter:description" content="{desc}">
<link rel="icon" href="/assets/img/favicon.ico" sizes="any">
<link rel="icon" href="/assets/img/favicon.svg" type="image/svg+xml">
<link rel="icon" type="image/png" sizes="48x48" href="/assets/img/favicon-48.png">
<link rel="icon" type="image/png" sizes="32x32" href="/assets/img/favicon-32.png">
<link rel="icon" type="image/png" sizes="16x16" href="/assets/img/favicon-16.png">
<link rel="apple-touch-icon" href="/assets/img/apple-touch-icon.png">
<link rel="stylesheet" href="/assets/css/style.css">
<script type="application/ld+json">{ld}</script>
{ld_extra}
</head>
<body{feed_attr}>
<header class="site-head"><div class="head-in">
<a class="brand" href="/"><img class="logo-mark" src="/assets/img/logo.svg" alt="" width="38" height="38">Quake<span>Live</span></a>
<nav>{''.join(f'<a href="{h}">{t}</a>' for t, h in NAV)}</nav>
</div></header>
<main>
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
<p class="small"><a href="/about/">About</a> · <a href="/privacy/">Privacy</a> · <a href="/safety/">Safety</a> · <a href="/#all-our-websites">All our websites</a> · <a href="https://araplhn.org/4/4486e6c2217f417fdb6febfe13bf228f" target="_blank" rel="sponsored noopener">Sponsored</a></p>
</div></footer>
<script src="/assets/js/ads.js" defer></script>
<script src="/assets/js/quake-core.js" defer></script>
<script src="/assets/js/world-data.js" defer></script>
<script src="/assets/js/app.js" defer></script>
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
<div class="map-wrap"><canvas data-map width="1080" height="540" aria-label="World map of recorded earthquakes"></canvas></div>
<div class="legend"><span><span class="dot" style="background:#F9A825"></span>Under 4.5 / minor</span><span><span class="dot" style="background:#FB8C00"></span>4.5–5.4</span><span><span class="dot" style="background:#DD2C00"></span>5.5–6.4</span><span><span class="dot" style="background:#B71C1C"></span>6.5–7.4</span><span><span class="dot" style="background:#6A1B9A"></span>7.5+</span><span class="small">Map: self-drawn dotted world outline — no external map tiles.</span></div>
<p class="dict-status" data-status role="status">Loading live data from USGS…</p>
<noscript><p class="no-results">QuakeLive needs JavaScript to fetch live data from USGS — with JavaScript off, no events can be shown.</p></noscript>
"""
CONTROLS = """
<div class="controls">
<label class="fld">Time window <select data-window><option value="day" selected>Past day (M4.5+ feed)</option><option value="week">Past week (M2.5+ feed)</option><option value="month">Past month (M4.5+ feed)</option></select></label>
<label class="fld">Minimum magnitude <select data-min-mag><option value="0" selected>Any shown</option><option value="4.5">4.5+</option><option value="5.5">5.5+</option><option value="6.5">6.5+</option><option value="7.5">7.5+</option></select></label>
<label class="fld">Sort by <select data-sort><option value="time" selected>Newest first</option><option value="magnitude">Largest first</option></select></label>
</div>
<p class="small">Feed names are USGS's own; the week feed occasionally includes events marginally below M2.5. The minimum-magnitude filter above always applies exactly.</p>
<p data-count class="result-count"></p>
<div class="quake-list" data-quake-list></div>
<p><button class="btn ghost" type="button" data-show-more hidden>Show more events</button></p>
<div class="detail" data-detail><h2>Earthquake details</h2><p>Select any event in the list — or click near it on the map — to see its magnitude, place, local time, depth, tsunami flag and the official USGS event page.</p></div>
"""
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
 ("Where does QuakeLive's data come from?", "Directly from the U.S. Geological Survey (USGS) public GeoJSON feeds — the past-day, past-week and past-month summaries — fetched by your browser when the page loads and refreshed every five minutes. If a feed is unreachable, the site says so plainly and offers a retry instead of showing stale or invented data."),
 ("Can QuakeLive predict earthquakes?", "No — and neither can anyone else. No scientist, agency or website can predict the time, place and magnitude of a future earthquake. QuakeLive reports earthquakes that have already been recorded by USGS instruments, and says so on every page."),
 ("Why did a magnitude change after I first saw it?", "USGS routinely revises magnitudes, depths and locations as more seismometer data arrives. The figure here is the latest USGS figure at the moment the feed was fetched."),
 ("What does the tsunami flag mean?", "USGS sets a tsunami flag on some events where its systems indicate a possible tsunami. It is a flag to check official local warnings — follow your local authorities and official tsunami warning centres for instructions, not this website."),
 ("Does 'Near me' track me?", "No. Your location is requested only when you tap the Near me button, is used in your browser only to sort recorded events by distance, and is never stored or sent anywhere by this site."),
 ("Is QuakeLive free?", "Yes — completely free, no account, no sign-up."),
]

PAGES = {}
PAGES["index.html"] = page("QuakeLive — Live Earthquake Map: What Just Shook, Near You",
 "Live earthquake map from USGS data — latest recorded quakes worldwide, biggest board, near-me distances, saved places. Free, no sign-up, no prediction claims.",
 "/", f"""
<section class="hero"><p class="kicker">Free · No sign-up · Live USGS data</p>
<h1>What just shook — <span>and was it near you?</span></h1>
<p class="lede">Every earthquake USGS has recorded, plotted live on a world map drawn by this site itself — no external map tiles, no clutter. Filter by magnitude and time, tap any event for its depth and official USGS page, and save the places you care about.</p>
<p class="small"><strong>Honest limitation:</strong> Data: USGS, updated as published; we report recorded events — nobody can predict earthquakes.</p></section>
{MAP_BLOCK}
<div class="pulse" data-pulse aria-live="polite"></div>
<section><h2>Near me</h2><p>Tap once and see the recorded events closest to you, sorted by real distance (haversine). Your location is never stored.</p>
<p><button class="btn" type="button" data-near-me>Near me</button></p><div data-near-results aria-live="polite"></div></section>
{CONTROLS}
<div class="ad-slot" data-slot="in-content"></div>
{SAVED_BLOCK}
<section><h2>Why this one</h2><div class="steps">
<div class="step"><strong>Live, not scraped</strong>Your browser fetches the official USGS feeds directly — day (M4.5+), week (M2.5+) and month (M4.5+).</div>
<div class="step"><strong>A map with no tiles</strong>The dotted world map is drawn from a small built-in land outline. It works fast, anywhere, with no third-party map service.</div>
<div class="step"><strong>No prediction claims</strong>Recorded events only, stated plainly. Anyone claiming to predict earthquakes is not telling the truth.</div>
<div class="step"><strong>Places that re-check</strong>Saved places re-check the live feed on every visit, so 'latest near home' is always current.</div>
</div></section>
<section><h2>Questions, answered honestly</h2>{faq_html(FAQS)}</section>
""", faq_ld(FAQS) + app_ld("QuakeLive", "/"), feed="day")

PAGES["biggest/index.html"] = page("Biggest Earthquakes This Month — QuakeLive",
 "The largest recorded earthquakes of the past month, ranked by magnitude from the USGS month feed, with place, local time and depth.",
 "/biggest/", f"""
<section class="hero"><p class="kicker">Biggest board · USGS month feed</p><h1>Biggest earthquakes <span>this month</span></h1>
<p class="lede">The top recorded events from the USGS past-month feed (M4.5+), ranked largest first. This board updates live from the feed — it is not a hand-picked list.</p></section>
<p class="dict-status" data-status role="status">Loading live data from USGS…</p>
<noscript><p class="no-results">QuakeLive needs JavaScript to fetch live data from USGS — with JavaScript off, no events can be shown.</p></noscript>
<section><div class="tbl-wrap"><table class="data"><thead><tr><th>#</th><th>Magnitude</th><th>Place</th><th>Time (your local time)</th><th>Depth</th></tr></thead><tbody data-biggest></tbody></table></div></section>
<div class="ad-slot" data-slot="page-mid"></div>
<section><h2>Significant events this month</h2><p>Events USGS itself flags as significant (its significant-month feed), ranked by magnitude, with the USGS impact estimate (PAGER) and felt-report counts where published.</p>
<div class="tbl-wrap"><table class="data"><thead><tr><th>Magnitude</th><th>Place</th><th>When</th><th>USGS impact (PAGER)</th><th>Felt</th></tr></thead><tbody data-significant><tr><td colspan="5">Loading significant events…</td></tr></tbody></table></div></section>
<section><h2>Want the all-time list?</h2><p>The largest earthquakes ever recorded — Valdivia 1960, Alaska 1964, Sumatra 2004 and the rest — are on the <a href="/largest-earthquakes/">largest recorded earthquakes</a> page, with the <a href="/magnitude/">magnitude guide</a> explaining what those numbers mean.</p></section>
""", feed="month")

PAGES["near-me/index.html"] = page("Earthquake Near Me — QuakeLive",
 "Find recorded earthquakes nearest you: one tap, real distances from the USGS week feed, no location stored, plus saved places that re-check on every visit.",
 "/near-me/", f"""
<section class="hero"><p class="kicker">Near me · No location stored</p><h1>Earthquakes <span>near you</span></h1>
<p class="lede">Tap the button, share your location with your browser once, and see the week's recorded events sorted by distance from you. Nothing is stored and nothing is sent anywhere — the sorting happens on your device.</p></section>
{MAP_BLOCK}
<p><button class="btn" type="button" data-near-me>Near me</button></p><div data-near-results aria-live="polite"></div>
<div class="detail" data-detail><h2>Earthquake details</h2><p>Select any event in the near-you list — or click near it on the map — to see its magnitude, place, local time, depth, tsunami flag and the official USGS event page.</p></div>
<div class="ad-slot" data-slot="page-mid"></div>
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
<h2>Magnitude is not intensity</h2><p>Magnitude is one number for the whole event, measured at the source. Intensity is how strongly a particular place shook — it depends on distance, depth and local ground. A deep M6 can be felt less than a shallow M5 nearby. Depth matters too, which is why every event on QuakeLive shows its depth beside its magnitude.</p>
<h2>Why numbers get revised</h2><p>USGS publishes quickly, then refines as more stations report. A magnitude moving from 6.1 to 6.3 an hour later is normal science, not an error being hidden.</p></section>
""")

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
<h2>After shaking</h2><ul class="notes">
<li>Expect aftershocks — recorded events on QuakeLive's live map often include them.</li>
<li>Check yourself and others for injuries; check for gas, water and electrical damage before using flames or switches.</li>
<li>Use text messages instead of calls where possible, to keep lines free.</li></ul>
<h2>A basic kit</h2><p>Water and food for three days, a torch, a battery or hand-crank radio, first aid, essential medicines, phone charging bank, and copies of key documents. Store it where you can reach it in the dark.</p>
<p class="small">This page is general information based on standard public guidance (the Drop, Cover, Hold On protocol used by USGS and emergency agencies). Always follow instructions from your local authorities during a real event.</p></section>
""")

PAGES["faq/index.html"] = page("QuakeLive FAQ — Data, Prediction Claims, Privacy",
 "Answers about QuakeLive: where the data comes from, why nobody can predict earthquakes, how Near me handles your location, and the tsunami flag.",
 "/faq/", f"""
<section class="hero"><p class="kicker">FAQ</p><h1>Questions, <span>answered honestly</span></h1></section>
<section>{faq_html(FAQS, 2)}</section>
""", faq_ld(FAQS))

PAGES["about/index.html"] = page("About QuakeLive — A Live USGS Earthquake Explorer",
 "QuakeLive is a free live earthquake map built on public USGS GeoJSON feeds: self-drawn world map, filters, biggest board, near-me distances and saved places.",
 "/about/", f"""
<section class="hero"><h1>About <span>QuakeLive</span></h1></section>
<section><p>QuakeLive exists because the official earthquake page is built for scientists and the commercial trackers are built for ads. This one does a single job — <em>what just shook, and was it near me?</em> — over the same official data, presented plainly.</p>
<h2>How it works</h2><ul class="notes">
<li><strong>Data:</strong> USGS GeoJSON summary feeds — <code>4.5_day</code>, <code>2.5_week</code>, <code>4.5_month</code>, plus <code>significant_month</code> on the Biggest page — fetched by your browser at runtime, auto-refreshed every five minutes. The status line on each live page shows when USGS published the feed and how old it is. No key, no server copy.</li>
<li><strong>Map:</strong> drawn by the site itself — a dotted world from a small built-in coarse land outline on a canvas. No external map tiles and no third-party map library.</li>
<li><strong>Distances:</strong> haversine great-circle distances, computed on your device.</li>
<li><strong>Saved places:</strong> stored only in your browser's local storage.</li></ul>
<h2>What QuakeLive is not</h2><p>{DISCLAIMER}</p><p class="small">Facts checked {CHECKED}.</p></section>
""")

PAGES["privacy/index.html"] = page("Privacy — QuakeLive",
 "QuakeLive stores nothing on a server: location is used only in your browser when you ask, saved places live in local storage, data comes straight from USGS.",
 "/privacy/", """
<section class="hero"><h1>Privacy</h1></section>
<section><p>QuakeLive has no account and no server database. Live earthquake data is fetched by your browser directly from USGS. The Near me feature uses your location only in your browser, only when you tap the button, to sort recorded events by distance — it is never stored or sent anywhere by this site. Saved places are stored in your browser's local storage on your own device and are deleted if you clear this site's data. This site shows ads served by Adsterra; ad partners may use cookies to show and measure ads.</p></section>
""")

PAGES["404.html"] = head("Page not found — QuakeLive", "That page is not here.", "/404.html", noindex=True) + """
<section class="hero"><h1>404 — <span>nothing recorded here</span></h1><p class="lede">That page does not exist. The live map does:</p><p><a class="btn" href="/">Open QuakeLive</a></p></section>""" + foot()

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
