/* Real photos for OpenStreetMap venues, taken from each venue's OWN website:
   the main share image it publishes (og:image / twitter:image), i.e. the picture the venue itself
   chose to represent it. No API key needed.
   Skipped: logos / text banners (flat-colour images, checked with macOS `sips`), and hijacked domains
   showing gambling spam.
   Run after tools/fetch-osm.mjs:   node tools/fetch-site-photos.mjs
   Results are cached in tools/.site-photo-cache.json (FRESH=1 to recheck all, RETRY_NULL=1 to recheck misses) and written to js/photo-pools.js. */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import os from "os";
import { execFileSync } from "child_process";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const UA = "Mozilla/5.0 (compatible; AusTripLocalDev/1.0; static travel site prototype)";
const cacheFile = path.join(ROOT, "tools/.site-photo-cache.json");
const cache = !process.env.FRESH && fs.existsSync(cacheFile) ? JSON.parse(fs.readFileSync(cacheFile, "utf8")) : {};
const vdir = path.join(ROOT, "data/venues");
const venues = fs.readdirSync(vdir).filter(f => f.endsWith(".json")).flatMap(f => JSON.parse(fs.readFileSync(path.join(vdir, f), "utf8")));

// hand-picked places (js/data*.js): find their website via the matching OpenStreetMap entry nearby
const ctx = {};
new Function("ctx", fs.readFileSync(path.join(ROOT, "js/data.js"), "utf8") + fs.readFileSync(path.join(ROOT, "js/data-suburbs.js"), "utf8") + ";ctx.REGIONS=REGIONS;")(ctx);
const slug = s => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
const key = s => slug(s).replace(/-?(melbourne|sydney|brisbane|perth|adelaide|hobart|darwin|canberra|hotel|the)-?/g, "");
const siteByName = {};
const cdir = path.join(ROOT, "tools/.osm-cache");
for (const f of fs.existsSync(cdir) ? fs.readdirSync(cdir) : []) {
  const rid = f.replace(/\.json$/, "");
  for (const el of JSON.parse(fs.readFileSync(path.join(cdir, f), "utf8"))) {
    const t = el.tags || {}, w = t.website || t["contact:website"];
    if (t.name && w) siteByName[rid + "|" + key(t.name)] ||= w;
  }
}
const regionOf = Object.fromEntries(ctx.REGIONS.map(r => [r.id, r]));
for (const r of ctx.REGIONS) for (const pl of r.places) {
  // a place may sit in its parent's query area too (e.g. CBD places inside "Melbourne")
  const web = [r.id, r.parent, ...ctx.REGIONS.filter(x => x.parent === r.id).map(x => x.id)].filter(Boolean)
    .map(id => siteByName[id + "|" + key(pl[0])]).find(Boolean);
  if (web) venues.push({ id: r.id + "--" + slug(pl[0]), name: pl[0], web, curated: true });
}

const normUrl = u => /^https?:\/\//i.test(u) ? u : "https://" + u.replace(/^\/+/, "");
const BAD = /logo|icon|favicon|sprite|placeholder|default[-_]?(og|share|image)|blank|\.svg(\?|$)|\.gif(\?|$)|gravatar|wp-includes|facebook\.com\/tr|pixel/i;
const SPAM = /\bdaftar\b|\btoto\b|mega\s*777|\w+4d(link)?\w*\.(com|net|org)|link\s*alternatif|\brtp\s*(live|slot)|\bgacor\b|slot\s*gacor|situs\s*slot|\btogel\b|judi\s*(online|bola)|casino\s*online|\bsbobet\b|\bmaxwin\b|pragmatic\s*play|\bbandar\b|\bslot88\b|\bscatter\s*hitam\b|viagra|\bcialis\b/i;
const BADHOST = /4d|777|slot|gacor|toto|judi|casino|poker|\bbet|r2\.dev$/i;
const decode = s => s.replace(/&amp;/g, "&").replace(/&#0?38;/g, "&").replace(/&quot;/g, '"').replace(/&#x2F;/gi, "/");

function findImage(html, base) {
  const head = html.slice(0, 300000);
  const metas = [...head.matchAll(/<meta\b[^>]*>/gi)].map(m => m[0]);
  const attr = (tag, a) => { const m = tag.match(new RegExp(`\\b${a}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`, "i")); return m ? (m[1] ?? m[2]) : null; };
  const want = ["og:image:secure_url", "og:image", "og:image:url", "twitter:image", "twitter:image:src"];
  for (const key of want) {
    const tag = metas.find(t => (attr(t, "property") || attr(t, "name") || "").toLowerCase() === key);
    const c = tag && attr(tag, "content");
    if (c && !BAD.test(c)) { try { return new URL(decode(c.trim()), base).href; } catch (e) {} }
  }
  return null;
}

async function siteImage(web) {
  const url = normUrl(web.split(/[;\s]/)[0]);
  if (/facebook\.com|instagram\.com|tripadvisor|google\.|yelp\./i.test(url)) return null; // social / listing pages: not the venue's own site
  const res = await fetch(url, { headers: { "User-Agent": UA, Accept: "text/html" }, redirect: "follow", signal: AbortSignal.timeout(10000) });
  if (!res.ok || !/html/i.test(res.headers.get("content-type") || "")) return null;
  const html = await res.text();
  if (SPAM.test(html.slice(0, 400000))) return null; // expired domain taken over by spammers
  // 1) the share image the site publishes; 2) otherwise the first big photos on its homepage
  const candidates = [findImage(html, res.url), ...pageImages(html, res.url)].filter(Boolean);
  for (const img of [...new Set(candidates)].slice(0, 6)) {
    try { if (await goodPhoto(img)) return img; } catch (e) {}
  }
  return null;
}

// <img> tags in the page body (src, data-src, largest srcset entry) that aren't logos/icons
function pageImages(html, base) {
  const out = [];
  for (const m of html.slice(0, 600000).matchAll(/<img\b[^>]*>/gi)) {
    const tag = m[0];
    if (/logo|icon|avatar|badge|payment|flag/i.test(tag)) continue;
    const w = +(tag.match(/\bwidth\s*=\s*["']?(\d+)/i) || [])[1] || 0;
    if (w && w < 500) continue;
    const srcset = (tag.match(/\b(?:data-)?srcset\s*=\s*["']([^"']+)["']/i) || [])[1];
    let src = srcset ? srcset.split(",").map(x => x.trim().split(/\s+/)).sort((a, b) => (parseInt(b[1]) || 0) - (parseInt(a[1]) || 0))[0][0]
      : (tag.match(/\b(?:data-src|data-lazy-src|src)\s*=\s*["']([^"']+)["']/i) || [])[1];
    if (!src || src.startsWith("data:") || BAD.test(src)) continue;
    try { out.push(new URL(decode(src), base).href); } catch (e) {}
    if (out.length >= 8) break;
  }
  return out;
}

async function goodPhoto(img) {
  if (!/^https:\/\//i.test(img)) return false; // https only (the site may be served over https)
  if (BADHOST.test(new URL(img).hostname)) return false;
  // confirm it is a real, reasonably sized photo
  const h = await fetch(img, { method: "GET", headers: { "User-Agent": UA, Range: "bytes=0-2047" }, signal: AbortSignal.timeout(8000) });
  const type = h.headers.get("content-type") || "", len = +(h.headers.get("content-range") || "").split("/")[1] || +h.headers.get("content-length") || 0;
  try { await h.body?.cancel(); } catch (e) {}
  if (!h.ok || !/image\/(jpe?g|png|webp|avif)/i.test(type) || (len && len < 15000)) return false;
  return looksLikePhoto(img);
}

/* A photo has lots of colours and no single colour dominating; logos and text banners are flat.
   Shrinks the image to 32x32 with macOS `sips` and inspects the pixels. (No sips -> accept.) */
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "austrip-img-"));
let hasSips = true;
async function looksLikePhoto(url) {
  if (!hasSips) return true;
  const id = Math.random().toString(36).slice(2), src = path.join(tmp, id), bmp = src + ".bmp";
  try {
    const r = await fetch(url, { headers: { "User-Agent": UA }, signal: AbortSignal.timeout(15000) });
    const buf = Buffer.from(await r.arrayBuffer()); if (buf.length > 12e6) return false;
    fs.writeFileSync(src, buf);
    try { execFileSync("sips", ["-s", "format", "bmp", "-z", "32", "32", src, "--out", bmp], { stdio: "ignore" }); }
    catch (e) { if (e.code === "ENOENT") { hasSips = false; return true; } return false; }
    const b = fs.readFileSync(bmp), off = b.readUInt32LE(10), w = b.readInt32LE(18), hgt = Math.abs(b.readInt32LE(22)), bpp = b.readUInt16LE(28) / 8;
    const row = Math.ceil(w * bpp / 4) * 4, counts = {}; let n = 0;
    for (let y = 0; y < hgt; y++) for (let x = 0; x < w; x++) {
      const i = off + y * row + x * bpp, k = (b[i] >> 4) + "," + (b[i + 1] >> 4) + "," + (b[i + 2] >> 4);
      counts[k] = (counts[k] || 0) + 1; n++;
    }
    const vals = Object.values(counts).sort((a, b) => b - a);
    const top = vals[0] / n, top3 = (vals[0] + (vals[1] || 0) + (vals[2] || 0)) / n;
    return vals.length >= 80 && top < 0.3 && top3 < 0.35;
  } catch (e) { return false; }
  finally { for (const f of [src, bmp]) try { fs.unlinkSync(f); } catch (e) {} }
}

const todo = venues.filter(v => v.web && (!(v.id in cache) || (process.env.RETRY_NULL && cache[v.id] === null)));
console.log(`${venues.length} venues, ${venues.filter(v => v.web).length} with a website, ${todo.length} to check`);
let done = 0;
async function worker() {
  while (todo.length) {
    const v = todo.shift();
    try { cache[v.id] = await siteImage(v.web); } catch (e) { cache[v.id] = null; }
    if (++done % 50 === 0) { fs.writeFileSync(cacheFile, JSON.stringify(cache)); console.log(done, "checked,", Object.values(cache).filter(Boolean).length, "photos"); }
  }
}
await Promise.all(Array.from({ length: 10 }, worker));
fs.writeFileSync(cacheFile, JSON.stringify(cache));
try { fs.rmdirSync(tmp); } catch (e) {}

const ids = new Set(venues.map(v => v.id)), venue = {};
const uses = {};
for (const [id, u] of Object.entries(cache)) if (u && ids.has(id)) uses[u] = (uses[u] || 0) + 1;
// a photo shared by several venues (chain branches, council park pages) isn't of THIS venue -> skip it
for (const [id, u] of Object.entries(cache)) if (u && ids.has(id) && uses[u] === 1) venue[id] = u;
fs.writeFileSync(path.join(ROOT, "js/photo-pools.js"), "/* generated by tools/fetch-site-photos.mjs: real photos from each venue's own website */\nwindow.PHOTO_POOLS = " + JSON.stringify({ venue }) + ";\n");
console.log("venues with a real photo:", Object.keys(venue).length);
