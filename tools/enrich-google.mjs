/* Add real Google ratings to the OpenStreetMap venues in data/venues/<state>.json.

   Needs a Google Places API (New) key with "Places API (New)" enabled:
     GOOGLE_PLACES_API_KEY=xxxx node tools/enrich-google.mjs [--cats food,drink] [--state vic] [--region footscray] [--limit 500]
   (or put the key in js/config.js).

   COST: each venue is one Text Search request. Google gives a monthly free allowance, then bills per
   1,000 requests. Start small (one region / one category) and check your Google Cloud billing page.
   Results are cached in tools/.google-cache.json, so re-runs never pay twice for the same venue.

   Writes rating, reviews (count) and price ($–$$$$) back into the venue files. The site then shows
   them on cards, sorts by them, and the "4.5★ and above" toggle works for these venues. */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const arg = (k, d) => { const i = process.argv.indexOf("--" + k); return i > 0 ? process.argv[i + 1] : d; };
const cfg = fs.readFileSync(path.join(ROOT, "js/config.js"), "utf8").match(/GOOGLE_PLACES_API_KEY\s*:\s*"([^"]*)"/);
const KEY = process.env.GOOGLE_PLACES_API_KEY || (cfg && cfg[1]);
if (!KEY) { console.error("No key. Set GOOGLE_PLACES_API_KEY or fill js/config.js."); process.exit(1); }

const cats = arg("cats", "food,drink").split(",");
const onlyState = arg("state"), onlyRegion = arg("region"), limit = +arg("limit", 1e9);
const cacheFile = path.join(ROOT, "tools/.google-cache.json");
const cache = fs.existsSync(cacheFile) ? JSON.parse(fs.readFileSync(cacheFile, "utf8")) : {};
const PRICE = { PRICE_LEVEL_INEXPENSIVE: "$", PRICE_LEVEL_MODERATE: "$$", PRICE_LEVEL_EXPENSIVE: "$$$", PRICE_LEVEL_VERY_EXPENSIVE: "$$$$" };
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function lookup(v) {
  const res = await fetch("https://places.googleapis.com/v1/places:searchText", {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Goog-Api-Key": KEY, "X-Goog-FieldMask": "places.displayName,places.rating,places.userRatingCount,places.priceLevel" },
    body: JSON.stringify({ textQuery: `${v.name} ${v.addr || ""}`.trim(), maxResultCount: 1, locationBias: { circle: { center: { latitude: v.lat, longitude: v.lon }, radius: 300 } } })
  });
  if (!res.ok) throw new Error(res.status + " " + (await res.text()).slice(0, 200));
  const p = ((await res.json()).places || [])[0];
  return p ? { rating: p.rating ?? null, reviews: p.userRatingCount ?? 0, price: PRICE[p.priceLevel] || "" } : { rating: null };
}

let spent = 0;
for (const file of fs.readdirSync(path.join(ROOT, "data/venues")).filter(f => f.endsWith(".json"))) {
  if (onlyState && file !== onlyState + ".json") continue;
  const fp = path.join(ROOT, "data/venues", file), list = JSON.parse(fs.readFileSync(fp, "utf8"));
  let changed = 0;
  for (const v of list) {
    if (!cats.includes(v.cat) || (onlyRegion && v.region !== onlyRegion)) continue;
    if (!cache[v.id]) {
      if (spent >= limit) continue;
      try { cache[v.id] = await lookup(v); spent++; } catch (e) { console.error(v.name, e.message); if (/40[13]/.test(e.message)) process.exit(1); continue; }
      if (spent % 25 === 0) { fs.writeFileSync(cacheFile, JSON.stringify(cache)); console.log(spent, "requests…"); }
      await sleep(120);
    }
    const g = cache[v.id];
    if (g.rating != null) { v.rating = g.rating; v.reviews = g.reviews; if (g.price) v.price = g.price; changed++; }
  }
  fs.writeFileSync(fp, JSON.stringify(list));
  console.log(file, changed, "venues rated");
}
fs.writeFileSync(cacheFile, JSON.stringify(cache));
console.log("Google requests made this run:", spent);
