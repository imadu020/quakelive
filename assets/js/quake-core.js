/* QuakeLive core — pure logic, no DOM. Loaded in browser as window.QuakeCore
   and in Node tests via module.exports. Data: USGS GeoJSON feeds only. */
(function (global) {
  "use strict";
  var FEEDS = {
    day: "https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/4.5_day.geojson",
    week: "https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/2.5_week.geojson",
    month: "https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/4.5_month.geojson",
    significant_month: "https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/significant_month.geojson"
  };
  function magBucket(mag) {
    if (mag == null || isNaN(mag)) return "unknown";
    if (mag < 4.5) return "minor";
    if (mag < 5.5) return "moderate";
    if (mag < 6.5) return "strong";
    if (mag < 7.5) return "major";
    return "great";
  }
  var BUCKET_COLORS = { unknown: "#757575", minor: "#F9A825", moderate: "#FB8C00", strong: "#DD2C00", major: "#B71C1C", great: "#6A1B9A" };
  function magColor(mag) { return BUCKET_COLORS[magBucket(mag)]; }
  function normalizeFeature(f) {
    if (!f || !f.geometry || !Array.isArray(f.geometry.coordinates)) return null;
    var p = f.properties || {}, c = f.geometry.coordinates;
    if (typeof c[0] !== "number" || typeof c[1] !== "number") return null;
    return {
      id: String(f.id || ""), mag: (typeof p.mag === "number" ? p.mag : null),
      place: String(p.place || "Unknown location"), time: Number(p.time || 0),
      updated: Number(p.updated || 0), lng: c[0], lat: c[1],
      depthKm: (typeof c[2] === "number" ? c[2] : null),
      tsunami: p.tsunami === 1 || p.tsunami === true,
      url: String(p.url || ""), title: String(p.title || ""), status: String(p.status || "")
    };
  }
  function normalizeFeed(geojson) {
    if (!geojson || !Array.isArray(geojson.features)) return [];
    var out = [];
    geojson.features.forEach(function (f) { var n = normalizeFeature(f); if (n) out.push(n); });
    return out;
  }
  function haversineKm(lat1, lng1, lat2, lng2) {
    var R = 6371, dLat = (lat2 - lat1) * Math.PI / 180, dLng = (lng2 - lng1) * Math.PI / 180;
    var a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
    return 2 * R * Math.asin(Math.min(1, Math.sqrt(a)));
  }
  function filterQuakes(quakes, opts) {
    opts = opts || {};
    var minMag = (typeof opts.minMag === "number" ? opts.minMag : -Infinity);
    return quakes.filter(function (q) { return q.mag != null && q.mag >= minMag; });
  }
  function sortQuakes(quakes, mode) {
    var arr = quakes.slice();
    if (mode === "magnitude") arr.sort(function (a, b) { return (b.mag || 0) - (a.mag || 0) || b.time - a.time; });
    else arr.sort(function (a, b) { return b.time - a.time; });
    return arr;
  }
  function nearest(quakes, lat, lng, limit) {
    return quakes.map(function (q) {
      var copy = Object.assign({}, q); copy.distanceKm = haversineKm(lat, lng, q.lat, q.lng); return copy;
    }).sort(function (a, b) { return a.distanceKm - b.distanceKm; }).slice(0, limit || 10);
  }
  var PLACES_KEY = "quakelive-saved-places";
  function loadPlaces(storage) {
    try { var raw = storage.getItem(PLACES_KEY); if (!raw) return []; var arr = JSON.parse(raw); return Array.isArray(arr) ? arr.filter(function (p) { return p && typeof p.name === "string" && typeof p.lat === "number" && typeof p.lng === "number"; }) : []; } catch (e) { return []; }
  }
  function savePlaces(storage, places) { storage.setItem(PLACES_KEY, JSON.stringify(places)); return places; }
  function addPlace(storage, place) {
    var places = loadPlaces(storage);
    places.push({ name: String(place.name), lat: Number(place.lat), lng: Number(place.lng) });
    return savePlaces(storage, places);
  }
  var SEISMIC_CITIES = [
    { name: "Tokyo, Japan", lat: 35.68, lng: 139.69 }, { name: "Jakarta, Indonesia", lat: -6.2, lng: 106.85 },
    { name: "Manila, Philippines", lat: 14.6, lng: 120.98 }, { name: "Kathmandu, Nepal", lat: 27.71, lng: 85.32 },
    { name: "Islamabad, Pakistan", lat: 33.73, lng: 73.09 }, { name: "Tehran, Iran", lat: 35.69, lng: 51.42 },
    { name: "Istanbul, Türkiye", lat: 41.01, lng: 28.98 }, { name: "Athens, Greece", lat: 37.98, lng: 23.73 },
    { name: "Mexico City, Mexico", lat: 19.43, lng: -99.13 }, { name: "Los Angeles, USA", lat: 34.05, lng: -118.24 },
    { name: "San Francisco, USA", lat: 37.77, lng: -122.42 }, { name: "Anchorage, USA", lat: 61.22, lng: -149.9 },
    { name: "Santiago, Chile", lat: -33.45, lng: -70.67 }, { name: "Lima, Peru", lat: -12.05, lng: -77.04 },
    { name: "Wellington, New Zealand", lat: -41.29, lng: 174.78 }, { name: "Port Moresby, Papua New Guinea", lat: -9.44, lng: 147.18 },
    { name: "Taipei, Taiwan", lat: 25.03, lng: 121.57 }, { name: "Port-au-Prince, Haiti", lat: 18.54, lng: -72.34 },
    { name: "Kabul, Afghanistan", lat: 34.53, lng: 69.17 }, { name: "Delhi, India", lat: 28.61, lng: 77.21 }
  ];
  var api = { FEEDS: FEEDS, magBucket: magBucket, magColor: magColor, BUCKET_COLORS: BUCKET_COLORS, normalizeFeature: normalizeFeature, normalizeFeed: normalizeFeed, haversineKm: haversineKm, filterQuakes: filterQuakes, sortQuakes: sortQuakes, nearest: nearest, loadPlaces: loadPlaces, savePlaces: savePlaces, addPlace: addPlace, PLACES_KEY: PLACES_KEY, SEISMIC_CITIES: SEISMIC_CITIES };
  global.QuakeCore = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
