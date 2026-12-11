// QuakeLive core tests: node tests/quake.test.mjs
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const C = require("../assets/js/quake-core.js");
let pass = 0, fail = 0;
function check(name, cond) { if (cond) { pass++; console.log("  PASS", name); } else { fail++; console.log("  FAIL", name); } }
function approx(a, b, tol) { return Math.abs(a - b) <= tol; }

/* GeoJSON parse + normalisation on fixture */
const fixture = JSON.parse(readFileSync(new URL("./fixture.geojson", import.meta.url), "utf8"));
const quakes = C.normalizeFeed(fixture);
check("fixture parses: 3 valid events, broken feature dropped", quakes.length === 3);
check("normalisation: mag/place/time kept", quakes[0].mag === 6.2 && quakes[0].place.includes("Tokyo") && quakes[0].time === 1733490000000);
check("normalisation: lng/lat/depth from coordinates", quakes[0].lng === 139.7 && quakes[0].lat === 35.6 && quakes[0].depthKm === 40.0);
check("normalisation: tsunami flag true only for flagged event", quakes[0].tsunami === true && quakes[1].tsunami === false);
check("normalisation: USGS url kept", quakes[0].url.endsWith("/a1"));
check("normalizeFeed(null) is []", C.normalizeFeed(null).length === 0);
check("normalizeFeed({}) is []", C.normalizeFeed({}).length === 0);
check("feeds config has day/week/month USGS URLs", C.FEEDS.day.includes("4.5_day.geojson") && C.FEEDS.week.includes("2.5_week.geojson") && C.FEEDS.month.includes("4.5_month.geojson"));

/* magnitude -> colour buckets */
check("bucket minor <4.5", C.magBucket(4.4) === "minor");
check("bucket moderate 4.5-5.4", C.magBucket(5.0) === "moderate");
check("bucket strong 5.5-6.4", C.magBucket(6.2) === "strong");
check("bucket major 6.5-7.4", C.magBucket(7.0) === "major");
check("bucket great 7.5+", C.magBucket(9.5) === "great");
check("bucket unknown for null", C.magBucket(null) === "unknown");
check("colour: strong is fleet red #DD2C00", C.magColor(6.0) === "#DD2C00");
check("colour: each bucket distinct", new Set([4,5,6,7,8].map((m) => C.magColor(m))).size === 5);

/* haversine sanity: Tokyo (35.68,139.69) -> Osaka area approx, and London->Paris ~343km */
check("haversine same point = 0", C.haversineKm(35.68, 139.69, 35.68, 139.69) === 0);
check("haversine London->Paris ~343km", approx(C.haversineKm(51.5074, -0.1278, 48.8566, 2.3522), 343, 10));
check("haversine Tokyo->San Francisco ~8270km", approx(C.haversineKm(35.68, 139.69, 37.77, -122.42), 8270, 150));

/* filter / sort */
check("filter minMag 5.5 keeps 2", C.filterQuakes(quakes, { minMag: 5.5 }).length === 2);
check("filter minMag 0 keeps all", C.filterQuakes(quakes, { minMag: 0 }).length === 3);
const byMag = C.sortQuakes(quakes, "magnitude");
check("sort by magnitude desc", byMag[0].mag === 7.6 && byMag[2].mag === 4.8);
const byTime = C.sortQuakes(quakes, "time");
check("sort by time desc", byTime[0].id === "a1" && byTime[2].id === "c3");
check("sort does not mutate input", quakes[0].id === "a1");
const near = C.nearest(quakes, 35.68, 139.69, 2);
check("nearest from Tokyo: Tokyo event first, distance ~9km", near[0].id === "a1" && near[0].distanceKm < 20);
check("nearest respects limit", near.length === 2);

/* saved places storage round-trip */
function memStorage() { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)) }; }
const store = memStorage();
check("loadPlaces empty -> []", C.loadPlaces(store).length === 0);
C.addPlace(store, { name: "Home", lat: 33.73, lng: 73.09 });
C.addPlace(store, { name: "Tokyo, Japan", lat: 35.68, lng: 139.69 });
const loaded = C.loadPlaces(store);
check("saved-places round-trip: 2 places with exact values", loaded.length === 2 && loaded[0].name === "Home" && loaded[0].lat === 33.73 && loaded[1].lng === 139.69);
check("corrupt storage -> [] not throw", (() => { const s = memStorage(); s.setItem(C.PLACES_KEY, "{bad json"); return C.loadPlaces(s).length === 0; })());
check("seismic cities list has >=15 entries with valid coords", C.SEISMIC_CITIES.length >= 15 && C.SEISMIC_CITIES.every((c) => Math.abs(c.lat) <= 90 && Math.abs(c.lng) <= 180));

/* Phase-2 additions: surfaced feed fields, guards, helpers */
const rich = C.normalizeFeature({ id: "x1", geometry: { coordinates: [10, 20, 5] }, properties: { mag: 5.4, place: "Somewhere", time: 1000, alert: "green", felt: 42, cdi: 3.4, mmi: 3.644, sig: 449, magType: "mww", tsunami: 0, url: "https://example.com/e" } });
check("normalize keeps PAGER alert/felt/cdi/mmi/sig/magType", rich.alert === "green" && rich.felt === 42 && rich.cdi === 3.4 && rich.mmi === 3.644 && rich.sig === 449 && rich.magType === "mww");
const bare = C.normalizeFeature({ id: "x2", geometry: { coordinates: [0, 0, 0] }, properties: { mag: null, place: "Nullmag", time: 5 } });
check("normalize: missing impact fields -> null, mag null kept null", bare.alert === null && bare.felt === null && bare.mmi === null && bare.mag === null);
check("fmtMag guards null/NaN, formats numbers", C.fmtMag(null) === "?" && C.fmtMag(NaN) === "?" && C.fmtMag(6.25) === "6.3" && C.fmtMag(5) === "5.0");
check("magTextColor: dark ink on light buckets, white on dark", C.magTextColor(4.0) === "#201512" && C.magTextColor(5.0) === "#201512" && C.magTextColor(6.0) === "#ffffff" && C.magTextColor(9.0) === "#ffffff");
check("alertInfo maps levels, rejects unknown/null", C.alertInfo("green").label.includes("Green") && C.alertInfo("red").color === "#B71C1C" && C.alertInfo(null) === null && C.alertInfo("purple") === null);
const NOW = 1796800000000;
check("fmtAgo: just now / mins / hours / days", C.fmtAgo(NOW - 30000, NOW) === "just now" && C.fmtAgo(NOW - 5 * 60000, NOW) === "5 mins ago" && C.fmtAgo(NOW - 3600000, NOW) === "1 hour ago" && C.fmtAgo(NOW - 2 * 86400000, NOW) === "2 days ago");
check("feedGenerated reads metadata.generated, null-safe", C.feedGenerated({ metadata: { generated: 1796799090000 } }) === 1796799090000 && C.feedGenerated({}) === null && C.feedGenerated(null) === null && C.feedGenerated({ metadata: {} }) === null);


/* 11 Dec SEO/enhancement: today stats, place search, energy maths, CSV */
check("day25 feed is USGS 2.5_day", C.FEEDS.day25.endsWith("/summary/2.5_day.geojson"));
const sample=[{mag:5.2,place:"8 km NNW of Minto, Alaska",time:3000,tsunami:false},{mag:4.8,place:"53 km E of Onagawa, Japan",time:5000,tsunami:true},{mag:2.5,place:"50 km W of Happy Valley, Alaska",time:4000,tsunami:false}];
const st=C.feedStats(sample);
check("feedStats count/strongest/newest/m5/tsunami", st.count===3 && st.strongest.mag===5.2 && st.newest.time===5000 && st.m5plus===1 && st.m6plus===0 && st.tsunamiFlagged===1);
check("feedStats empty is honest zeros/nulls", C.feedStats([]).count===0 && C.feedStats([]).strongest===null);
check("searchQuakes case-insensitive substring", C.searchQuakes(sample,"alaska").length===2 && C.searchQuakes(sample,"JAPAN").length===1 && C.searchQuakes(sample,"zzz").length===0 && C.searchQuakes(sample,"").length===3);
check("energyRatio M7 vs M6 ~31.6, M7 vs M5 ~1000", Math.abs(C.energyRatio(7,6)-31.6228)<0.01 && Math.abs(C.energyRatio(7,5)-1000)<0.01 && C.energyRatio(6,6)===1);
check("amplitudeRatio M7 vs M5 = 100", C.amplitudeRatio(7,5)===100);
check("fmtRatio million/thousands", C.fmtRatio(C.energyRatio(9,5))==="1 million" && C.fmtRatio(1000)==="1,000" && C.fmtRatio(31.62)==="32");
const csv=C.toCsv([{mag:5.2,place:'A, "quoted" place',time:0,depthKm:5,lat:1,lng:2,tsunami:false,url:"https://example.com"}]);
check("toCsv header + quoting + iso time", csv.startsWith("magnitude,place,time_utc_iso") && csv.includes('"A, ""quoted"" place"') && csv.includes("1970-01-01T00:00:00.000Z"));

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
