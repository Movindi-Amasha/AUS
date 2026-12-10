/* Pull real venues from OpenStreetMap (Overpass API) for every region and write
   data/venues/<state>.json. Re-run any time:  node tools/fetch-osm.mjs [regionId ...]
   No API key needed. Ratings are NOT in OpenStreetMap — see tools/enrich-google.mjs. */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const load = f => fs.readFileSync(path.join(ROOT, f), "utf8");
const ctx = {};
new Function("ctx", load("js/data.js") + load("js/data-suburbs.js") + ";ctx.REGIONS=REGIONS;ctx.STATES=STATES;")(ctx);
const { REGIONS, STATES } = ctx;

const ENDPOINTS = ["https://overpass.private.coffee/api/interpreter", "https://overpass.kumi.systems/api/interpreter", "https://maps.mail.ru/osm/tools/overpass/api/interpreter"];
const UA = { "User-Agent": "AusTripLocalDev/1.0 (static travel site prototype)", "Content-Type": "application/x-www-form-urlencoded" };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const kidsOf = id => REGIONS.filter(r => r.parent === id);
const radiusFor = r => r.parent ? 1800 : (kidsOf(r.id).length ? 2500 : 9000);

function query(r) {
  const a = `(around:${radiusFor(r)},${r.lat},${r.lon})`;
  return `[out:json][timeout:120];(
    nwr${a}["amenity"~"^(restaurant|cafe|bar|pub|biergarten|ice_cream|marketplace|theatre|cinema|arts_centre|planetarium|public_bath)$"]["name"];
    nwr${a}["shop"~"^(bakery|pastry)$"]["name"];
    nwr${a}["leisure"~"^(swimming_pool|water_park|park|garden|nature_reserve|dog_park|playground|bathing_place|swimming_area|amusement_arcade|miniature_golf|escape_game|bowling_alley)$"]["name"];
    nwr${a}["leisure"="sports_centre"]["sport"~"swimming"]["name"];
    nwr${a}["tourism"~"^(museum|gallery|zoo|aquarium|attraction|viewpoint|hotel|motel|guest_house|hostel|apartment|camp_site|caravan_site|theme_park|winery)$"]["name"];
    nwr${a}["craft"~"^(winery|brewery|distillery)$"]["name"];
    nwr${a}["natural"~"^(beach|waterfall|hot_spring)$"]["name"];
    nwr${a}["man_made"="observatory"]["name"];
    nwr${a}["boundary"="national_park"]["name"];
    nwr${a}["historic"~"^(castle|fort|ruins|monument|manor|mine|ship|archaeological_site|building)$"]["name"];
  );out center tags;`;
}

async function overpass(q, first = 0) {
  for (let attempt = 0; attempt < 9; attempt++) {
    const ep = ENDPOINTS[(first + attempt) % ENDPOINTS.length];
    try {
      const res = await fetch(ep, { method: "POST", headers: UA, body: "data=" + encodeURIComponent(q), signal: AbortSignal.timeout(150000) });
      const txt = await res.text();
      if (res.ok && txt.startsWith("{")) return JSON.parse(txt).elements || [];
    } catch (e) {}
    await sleep(4000 * (attempt + 1));
  }
  return null;
}

/* ---------- classification: OSM tags -> { cat, sub } ---------- */
const CUISINE = [
  [/vietnam|pho/, "Vietnamese"], [/thai/, "Thai"], [/chinese|cantonese|dim_?sum|szechuan|sichuan|dumpling|hot_?pot|taiwan/, "Chinese"],
  [/japan|sushi|ramen|izakaya|yakitori/, "Japanese"], [/korean/, "Korean"], [/malaysia|singapore|indonesia|laksa/, "Malaysian & Indonesian"],
  [/indian|nepal|sri_lanka|pakistan|bangladesh|curry/, "Indian & South Asian"], [/italian|pasta/, "Italian"], [/pizza/, "Pizza"],
  [/greek/, "Greek"], [/lebanese|turkish|middle_eastern|kebab|persian|afghan|israeli|syrian|falafel/, "Middle Eastern"],
  [/ethiopia|african|eritrea|somali|sudan/, "African"], [/mexican|latin|peruvian|argentin|brazil|colombia|spanish|tapas/, "Latin & Spanish"],
  [/french|bistro/, "French"], [/burger|american|hot_dog|diner/, "Burgers & American"], [/steak|grill|barbecue|bbq/, "Steak & grill"],
  [/seafood|fish/, "Seafood & fish 'n' chips"], [/vegan|vegetarian/, "Vegetarian & vegan"], [/chicken/, "Chicken"],
  [/australian|modern|regional|international|european|fusion|asian/, "Modern Australian & fusion"]
];
function classify(t) {
  const name = t.name || "";
  const indoor = t.indoor === "yes" || t.covered === "yes" || t.location === "indoor" || !!t.building && t.building !== "no";
  if (t.access === "private" || t.access === "no" || t.access === "customers" && t.leisure === "swimming_pool") return null;
  // food & drink
  if (t.amenity === "restaurant") {
    const c = (t.cuisine || "").toLowerCase(); const hit = CUISINE.find(([re]) => re.test(c));
    return { cat: "food", sub: hit ? hit[1] : "Other restaurants" };
  }
  if (t.amenity === "cafe") return { cat: "food", sub: "Cafés & brunch" };
  if (t.shop === "bakery" || t.shop === "pastry") return { cat: "food", sub: "Bakeries & patisseries" };
  if (t.amenity === "ice_cream") return { cat: "food", sub: "Desserts & gelato" };
  if (t.amenity === "pub") return { cat: "drink", sub: "Pubs" };
  if (t.amenity === "bar") return { cat: "drink", sub: "Bars" };
  if (t.amenity === "biergarten") return { cat: "drink", sub: "Beer gardens" };
  if (t.craft === "brewery" || t.craft === "distillery") return { cat: "drink", sub: "Breweries & distilleries" };
  if (t.craft === "winery" || t.tourism === "winery") return { cat: "wine", sub: "Wineries & cellar doors" };
  // swimming
  if (t.natural === "hot_spring" || t.amenity === "public_bath" || /hot spring|thermal|bathhouse/i.test(name)) return { cat: "pool", sub: "Hot springs & thermal pools" };
  if (t.leisure === "water_park") return { cat: "pool", sub: "Water parks & lagoons" };
  if (t.leisure === "swimming_pool" || (t.leisure === "sports_centre")) {
    if (/lagoon/i.test(name)) return { cat: "pool", sub: "Water parks & lagoons" };
    if (/ocean|sea ?baths|rock ?pool|tidal|bogey/i.test(name) && !indoor) return { cat: "pool", sub: "Ocean & rock pools" };
    if (t.leisure === "sports_centre" || /aquatic|leisure centre|aquatic centre|swim centre|aqualink|aquarena/i.test(name)) return { cat: "pool", sub: "Aquatic & leisure centres" };
    return { cat: "pool", sub: indoor ? "Indoor pools" : "Outdoor pools" };
  }
  if (t.leisure === "bathing_place" || t.leisure === "swimming_area") return { cat: "pool", sub: "Natural swimming spots" };
  // nature, parks & gardens
  if (t.leisure === "garden") {
    if (/botanic/i.test(name) || t["garden:type"] === "botanical") return { cat: "garden", sub: "Botanic gardens" };
    if (/community/i.test(name) || t["garden:type"] === "community") return { cat: "garden", sub: "Community gardens" };
    return { cat: "garden", sub: "Gardens" };
  }
  if (/botanic/i.test(name) && t.leisure === "park") return { cat: "garden", sub: "Botanic gardens" };
  if (t.boundary === "national_park" || /national park/i.test(name)) return { cat: "nature", sub: "National parks" };
  if (t.leisure === "nature_reserve" || /bushland|wetland|sanctuary|conservation|flora|forest/i.test(name) && t.leisure === "park") return { cat: "nature", sub: "Nature reserves & bushland" };
  if (t.leisure === "dog_park") return { cat: "nature", sub: "Dog parks" };
  if (t.leisure === "playground") return { cat: "nature", sub: "Playgrounds" };
  if (t.natural === "waterfall") return { cat: "nature", sub: "Waterfalls" };
  if (t.leisure === "park") return { cat: "nature", sub: "Parks" };
  if (t.natural === "beach") return { cat: "beach", sub: "Beaches" };
  // culture
  if (t.tourism === "gallery" || t.museum === "art" || (t.tourism === "museum" && /gallery|art/i.test(name))) return { cat: "museum", sub: "Art galleries" };
  if (t.tourism === "museum") {
    if (/science|technology/.test(t.museum || "") || /science|technology|railway|aviation|motor/i.test(name)) return { cat: "museum", sub: "Science, transport & tech" };
    return { cat: "museum", sub: "History & heritage" };
  }
  if (t.amenity === "planetarium") return { cat: "planet", sub: "Planetariums" };
  if (t.man_made === "observatory") return { cat: "planet", sub: "Observatories" };
  if (t.tourism === "aquarium") return { cat: "zoo", sub: "Aquariums" };
  if (t.tourism === "zoo") {
    if (/petting|farm/.test(t.zoo || "") || /farm/i.test(name)) return { cat: "zoo", sub: "Farms & petting zoos" };
    if (/wildlife|sanctuary|reptile|bird/.test(t.zoo || "") || /wildlife|sanctuary|koala|reptile|bird/i.test(name)) return { cat: "zoo", sub: "Wildlife parks & sanctuaries" };
    return { cat: "zoo", sub: "Zoos" };
  }
  if (t.amenity === "marketplace") return { cat: "market", sub: "Markets" };
  if (t.amenity === "theatre" || t.amenity === "arts_centre") return { cat: "sight", sub: "Theatres & live venues" };
  if (t.amenity === "cinema") return { cat: "sight", sub: "Cinemas" };
  if (t.tourism === "viewpoint") return { cat: "sight", sub: "Lookouts" };
  if (t.historic) return { cat: "sight", sub: "Historic sites" };
  if (t.tourism === "attraction") return { cat: "sight", sub: "Attractions" };
  // fun
  if (t.tourism === "theme_park") return { cat: "fun", sub: "Theme parks" };
  if (t.leisure === "amusement_arcade" || t.leisure === "bowling_alley") return { cat: "fun", sub: "Arcades & bowling" };
  if (t.leisure === "miniature_golf") return { cat: "fun", sub: "Mini golf" };
  if (t.leisure === "escape_game") return { cat: "fun", sub: "Escape rooms" };
  // stays
  const stay = { hotel: "Hotels", motel: "Motels", guest_house: "B&Bs & guesthouses", hostel: "Hostels", apartment: "Apartments", camp_site: "Camping & caravan parks", caravan_site: "Camping & caravan parks" }[t.tourism];
  if (stay) return { cat: "stay", sub: stay };
  return null;
}

function amenitiesOf(t, c) {
  const a = new Set();
  if (t.wheelchair === "yes") a.add("acc");
  if (t.outdoor_seating === "yes") a.add("out");
  if (/yes|only/.test(t["diet:vegan"] || "") || /yes|only/.test(t["diet:vegetarian"] || "")) a.add("veg");
  if (/wlan|yes/.test(t.internet_access || "")) a.add("wifi");
  if (t.dog === "yes") a.add("pets");
  if (t.fee === "no") a.add("free");
  if (t.toilets === "yes") a.add("wc");
  if (t.bar === "yes") a.add("bar");
  if (t.breakfast === "yes") a.add("bfast");
  if (/(^|;)(lunch)/.test(t.meal || "")) a.add("lunch");
  if (t.reservation === "required" || t.reservation === "recommended") a.add("book");
  if (c.cat === "food" && t.amenity === "restaurant") { a.add("lunch"); a.add("dinner"); }
  if (c.cat === "food" && (t.amenity === "cafe" || t.shop === "bakery")) { a.add("cafe"); a.add("bfast"); a.add("lunch"); }
  if (c.cat === "drink") a.add("bar");
  if (c.cat === "pool") a.add("swim");
  if (c.cat === "wine") a.add("wine");
  if (c.sub === "Playgrounds") a.add("kids");
  if (c.cat === "nature" && c.sub !== "Playgrounds") a.add("walk");
  if (/(^|;)\s*(24\/7)/.test(t.opening_hours || "")) a.add("night");
  return [...a];
}
const nice = s => (s || "").split(/[;_]/)[0].replace(/\b\w/g, m => m.toUpperCase());
function describe(t, c) {
  const bits = [];
  if (c.cat === "food" && t.cuisine) bits.push(nice(t.cuisine) + (t.amenity === "cafe" ? " café" : " restaurant"));
  else bits.push(c.sub.replace(/s$/, "").replace(/ies$/, "y"));
  const street = [t["addr:housenumber"], t["addr:street"]].filter(Boolean).join(" ");
  if (street) bits.push(street);
  return bits.join(" · ");
}
const CAP = { food: 160, drink: 50, nature: 45, stay: 40, sight: 45, garden: 25 };
const score = t => ["website", "opening_hours", "phone", "cuisine", "addr:street", "wheelchair", "contact:website", "wikidata"].filter(k => t[k]).length + (t.wikidata ? 3 : 0);

/* ---------- main ---------- */
const only = process.argv.slice(2);
const targets = REGIONS.filter(r => (r.places.length || !kidsOf(r.id).length) && (!only.length || only.includes(r.id)));
const outDir = path.join(ROOT, "data/venues"); fs.mkdirSync(outDir, { recursive: true });
const cacheDir = path.join(ROOT, "tools/.osm-cache"); fs.mkdirSync(cacheDir, { recursive: true });
const fresh = process.env.FRESH === "1";
let done = 0;
async function worker(w, queue) {
  while (queue.length) {
    const r = queue.shift(), f = path.join(cacheDir, r.id + ".json");
    if (!fresh && fs.existsSync(f)) { done++; continue; }
    const els = await overpass(query(r), w);
    if (!els) { console.log("FAILED", r.id); continue; }
    fs.writeFileSync(f, JSON.stringify(els));
    console.log(`${++done}/${targets.length} ${r.id}: ${els.length}`);
    await sleep(1500);
  }
}
const queue = [...targets];
await Promise.all(ENDPOINTS.map((_, w) => worker(w, queue)));
const raw = {}; // osm id -> { el, regions: [] }
for (const r of targets) {
  const f = path.join(cacheDir, r.id + ".json"); if (!fs.existsSync(f)) continue;
  for (const el of JSON.parse(fs.readFileSync(f, "utf8"))) {
    const key = el.type[0] + el.id;
    (raw[key] ||= { el, regions: [] }).regions.push(r.id);
  }
}
// assign each venue to the nearest queried region centre; drop duplicates of curated places
const norm = s => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\b(the|hotel|melbourne|sydney|brisbane|perth|adelaide|hobart|darwin|canberra|restaurant|cafe)\b/g, "").replace(/[^a-z0-9]/g, "");
const curated = new Set(REGIONS.flatMap(r => r.places.map(p => r.id + "|" + norm(p[0]))));
const byState = {};
const perRegionCat = {};
for (const [key, { el, regions }] of Object.entries(raw)) {
  const t = el.tags || {}; const c = classify(t); if (!c) continue;
  const lat = el.lat ?? el.center?.lat, lon = el.lon ?? el.center?.lon; if (lat == null) continue;
  const rid = regions.map(id => REGIONS.find(x => x.id === id)).sort((a, b) => ((a.lat - lat) ** 2 + (a.lon - lon) ** 2) - ((b.lat - lat) ** 2 + (b.lon - lon) ** 2))[0].id;
  if (curated.has(rid + "|" + norm(t.name))) continue;
  const v = { id: "osm-" + key, name: t.name, cat: c.cat, sub: c.sub, region: rid, lat: +lat.toFixed(5), lon: +lon.toFixed(5),
    amen: amenitiesOf(t, c), desc: describe(t, c), _s: score(t) };
  const addr = [[t["addr:housenumber"], t["addr:street"]].filter(Boolean).join(" "), t["addr:suburb"] || t["addr:city"]].filter(Boolean).join(", ");
  if (addr) v.addr = addr;
  if (t.opening_hours) v.hours = t.opening_hours;
  if (t.website || t["contact:website"]) v.web = t.website || t["contact:website"];
  if (t.phone || t["contact:phone"]) v.phone = t.phone || t["contact:phone"];
  if (t.cuisine) v.cuisine = t.cuisine;
  (perRegionCat[rid + "|" + c.cat] ||= []).push(v);
}
for (const [k, list] of Object.entries(perRegionCat)) {
  const cat = k.split("|")[1];
  list.sort((a, b) => b._s - a._s);
  for (const v of list.slice(0, CAP[cat] || 80)) {
    delete v._s;
    const st = REGIONS.find(r => r.id === v.region).state;
    (byState[st] ||= []).push(v);
  }
}
for (const s of STATES) {
  const file = path.join(outDir, s.code + ".json");
  let existing = [];
  if (only.length && fs.existsSync(file)) existing = JSON.parse(fs.readFileSync(file, "utf8")).filter(v => !targets.some(t => t.id === v.region));
  const list = existing.concat(byState[s.code] || []);
  if (!list.length && only.length) continue;
  fs.writeFileSync(file, JSON.stringify(list));
  console.log(s.code, list.length, "venues");
}
// per-region totals so the UI can show counts before a state's file is loaded
const counts = {};
for (const s of STATES) { const f = path.join(outDir, s.code + ".json"); if (fs.existsSync(f)) for (const v of JSON.parse(fs.readFileSync(f, "utf8"))) counts[v.region] = (counts[v.region] || 0) + 1; }
fs.writeFileSync(path.join(ROOT, "js/venue-counts.js"), "/* generated by tools/fetch-osm.mjs */\nwindow.VENUE_COUNTS = " + JSON.stringify(counts) + ";\n");
console.log("regions with venues:", Object.keys(counts).length);
