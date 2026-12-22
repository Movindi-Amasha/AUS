/* Southerly — app: routing, views, filtering, place modal, images, 3D effects */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const slug = s => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
  const app = $("#app");
  const CFG = window.AUSTRIP_CONFIG || {};
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------------- brand ---------------- */
  const BRAND = "Southerly";
  // the mark: the Southern Cross, one path per star so they can twinkle
  const CROSS = `<svg viewBox="0 0 40 40" aria-hidden="true">${["M21,1.6L22.43,5.03L26.14,5.33L23.31,7.75L24.17,11.37L21,9.43L17.83,11.37L18.69,7.75L15.86,5.33L19.57,5.03Z", "M8.6,13L9.92,16.18L13.36,16.45L10.74,18.7L11.54,22.05L8.6,20.25L5.66,22.05L6.46,18.7L3.84,16.45L7.28,16.18Z", "M31.4,11.2L32.56,14L35.58,14.24L33.28,16.21L33.99,19.16L31.4,17.58L28.81,19.16L29.52,16.21L27.22,14.24L30.24,14Z", "M19.6,26.6L21.13,30.29L25.12,30.61L22.08,33.21L23.01,37.09L19.6,35.01L16.19,37.09L17.12,33.21L14.08,30.61L18.07,30.29Z", "M26.6,21.8L27.34,23.58L29.26,23.73L27.8,24.99L28.25,26.87L26.6,25.86L24.95,26.87L25.4,24.99L23.94,23.73L25.86,23.58Z"].map((d, i) => `<path style="--s:${i}" d="${d}"/>`).join("")}</svg>`;
  $$(".logo-mark").forEach(m => m.innerHTML = CROSS);

  /* ---------------- data indexes ---------------- */
  const STATE = Object.fromEntries(STATES.map(s => [s.code, s]));
  const REGION = Object.fromEntries(REGIONS.map(r => [r.id, r]));
  const CHILDREN = {};
  REGIONS.forEach(r => { if (r.parent) (CHILDREN[r.parent] ||= []).push(r); });
  const PLACES = REGIONS.flatMap(r => r.places.map(t => ({
    id: r.id + "--" + slug(t[0]), name: t[0], cat: t[1], rating: t[2], price: t[3], wiki: t[4] || "",
    amen: (t[5] || "").split(",").filter(a => AMENITIES[a]), desc: t[6], region: r.id
  })));
  const PLACE = Object.fromEntries(PLACES.map(p => [p.id, p]));
  PLACES.forEach(p => p.sub = subFor(p));

  /* ---- OpenStreetMap venues (data/venues/<state>.json), loaded on demand per state ---- */
  const loaded = {}, loading = {};
  function addVenues(list) {
    for (const v of list) {
      if (PLACE[v.id]) continue;
      v.rating = typeof v.rating === "number" ? v.rating : null;
      v.price = v.price || ""; v.wiki = ""; v.osm = true;
      v.amen = (v.amen || []).filter(a => AMENITIES[a]); v.desc = v.desc || v.sub;
      if (/^Other/.test(v.sub)) { // untagged in OSM: guess from the name (e.g. "Bún Chả Cô Đào" -> Vietnamese)
        const plain = v.name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/gi, "d");
        const g = subFor({ ...v, sub: "", price: "", name: plain, desc: /quan\b|\bviet\b|saigon|hanoi/i.test(plain) ? "vietnamese" : "" });
        if (!/fusion|^Other|^Bars$|Attractions|Hotels|Parks|Gardens|Cafés/.test(g)) v.sub = g;
      }
      PLACES.push(v); PLACE[v.id] = v;
    }
  }
  const loadState = code => loading[code] ||= fetch(`data/venues/${code}.json`).then(r => r.ok ? r.json() : []).catch(() => []).then(l => { addVenues(l); loaded[code] = true; });
  const loadAll = () => Promise.all(STATES.map(s => loadState(s.code)));
  const allLoaded = () => STATES.every(s => loaded[s.code]);
  const VCOUNT = window.VENUE_COUNTS || {};
  // rated first; among equals, places with a real photo, then richer listings (hours/website), then A–Z
  const hasPhoto = p => !!((window.PHOTO_POOLS && window.PHOTO_POOLS.venue[p.id]) || (p.wiki && window.PHOTOS && window.PHOTOS.wiki[p.wiki]) || (window.PHOTOS && window.PHOTOS.place[p.id]));
  const richness = p => (hasPhoto(p) ? 4 : 0) + (p.web ? 1 : 0) + (p.hours ? 1 : 0);
  const byRank = (a, b) => (b.rating ?? 0) - (a.rating ?? 0) || (a.osm ? 1 : 0) - (b.osm ? 1 : 0) || richness(b) - richness(a) || a.name.localeCompare(b.name);
  const safeUrl = u => /^https?:\/\//i.test(u) ? u : "https://" + String(u).replace(/^[a-z]+:\/*/i, "");
  let routeId = 0;
  function whenReady(promise, rerender) {
    const my = routeId;
    app.innerHTML = `<section class="ph mid skel"><div class="container ph-inner"><span class="loader-roo" aria-hidden="true">🦘</span><span class="sk sk-r"></span><span class="sk sk-t"></span><span class="sk sk-s"></span><p class="sk-msg">Loading venues…</p></div></section>
      <div class="container section"><div class="grid">${'<div class="card sk-card"><div class="card-media"><span class="sk"></span></div><div class="card-body"><span class="sk sk-l"></span><span class="sk sk-l s"></span><span class="sk sk-l xs"></span></div></div>'.repeat(8)}</div></div>`;
    promise.then(() => { if (my === routeId) { rerender(); afterRender(app); scrollFx(); } });
  }
  const regionIds = r => [r.id, ...(CHILDREN[r.id] || []).map(c => c.id)];
  const placesIn = r => PLACES.filter(p => regionIds(r).includes(p.region));
  const placesInState = code => PLACES.filter(p => REGION[p.region].state === code);
  // total incl. not-yet-loaded venues (for counts on cards / map)
  const countIn = (id, ownOnly) => {
    const r = REGION[id], ids = ownOnly ? [id] : regionIds(r);
    const cur = PLACES.filter(p => ids.includes(p.region)).length;
    return loaded[r.state] ? cur : cur + ids.reduce((a, x) => a + (VCOUNT[x] || 0), 0);
  };
  window.AusTripCount = countIn;
  const where = p => { const r = REGION[p.region]; return `${r.name}, ${STATE[r.state].abbr}`; };

  /* ---------------- saved (favourites) ---------------- */
  const saved = new Set(JSON.parse(localStorage.getItem("austrip-saved") || "[]"));
  const toggleSave = id => { saved.has(id) ? saved.delete(id) : saved.add(id); localStorage.setItem("austrip-saved", JSON.stringify([...saved])); updateSavedCount(); };
  const updateSavedCount = () => { const c = $("#savedCount"); if (c) { c.textContent = saved.size; c.hidden = !saved.size; } };

  /* ---------------- real images via Wikipedia ---------------- */
  const PH = window.PHOTOS || { wiki: {}, place: {}, rep: {} };
  const PP = window.PHOTO_POOLS || { venue: {} };
  // pre-resolved photo URLs (js/photos.js) mean no Wikipedia API calls for known titles
  const IMG = Object.assign(JSON.parse(localStorage.getItem("austrip-img") || "{}"), PH.wiki);
  // only real photos of the place itself: its own website's photo, else its Wikipedia article / matched Commons photo
  function photoOf(p) {
    if (PP.venue[p.id]) return { src: PP.venue[p.id] }; // the venue's own website photo comes first
    if (p.wiki && PH.wiki[p.wiki]) return { src: PH.wiki[p.wiki] };
    if (PH.place[p.id]) return { src: PH.place[p.id] };
    return null;
  }
  // attributes for any element showing a place's photo (no photo -> clean category placeholder, never a stand-in picture)
  function imgAttrs(p) {
    if (GKEY) return `data-gplace="${esc(p.id)}"`;
    const ph = photoOf(p);
    return ph ? `data-img="${esc(ph.src)}"` : `data-wiki="${esc(p.wiki || "")}"`;
  }
  const repTag = () => "";
  const pending = new Set(); let flushT;
  const imgIO = new IntersectionObserver(es => es.forEach(en => {
    if (!en.isIntersecting) return;
    const node = en.target, src = node._src; imgIO.unobserve(node);
    const im = new Image(); im.decoding = "async";
    im.onload = () => { node.style.backgroundImage = `url("${src}")`; node.classList.add("has-img"); };
    im.onerror = () => fallback(node);
    im.src = src;
  }), { rootMargin: "1400px 600px" });
  function applyImg(node, src) {
    node.dataset.loaded = "1";
    if (src) { node._src = src; imgIO.observe(node); } else fallback(node);
  }
  function fallback(node) {
    const fb = node.dataset.fallback;
    if (node.dataset.img) { delete node.dataset.img; }
    if (fb && fb !== node.dataset.wiki) { node.dataset.wiki = fb; node.classList.add("fallback-img"); delete node.dataset.fallback; delete node.dataset.loaded; hydrateImages(node.parentNode || document); }
    else node.classList.add("no-img");
  }
  const gIO = new IntersectionObserver(es => es.forEach(en => {
    if (!en.isIntersecting) return;
    const node = en.target; gIO.unobserve(node);
    gLookup(PLACE[node.dataset.gplace]).then(g => {
      if (g && g.photo) { if (g.by) node.title = "Photo: " + g.by + " · Google Maps"; applyImg(node, g.photo); }
      else { node.dataset.loaded = 1; node.classList.add("no-img"); }
      const card = node.closest(".place-card"), sc = card && card.querySelector(".score"), tx = card && card.querySelector(".score-txt");
      if (g && g.rating && sc && tx) {
        sc.classList.remove("none"); sc.textContent = g.rating.toFixed(1);
        tx.innerHTML = `<b>${ratingWord(g.rating)}</b><small>Google · ${(g.count || 0).toLocaleString()} reviews</small>`;
      }
    });
  }), { rootMargin: "200px" });
  function hydrateImages(root = document) {
    $$("[data-gplace]:not([data-gq])", root).forEach(n => { n.dataset.gq = 1; gIO.observe(n); });
    $$("[data-img]:not([data-loaded])", root).forEach(n => applyImg(n, n.dataset.img));
    const nodes = root.matches?.("[data-wiki]:not([data-loaded])") ? [root] : [];
    nodes.concat($$("[data-wiki]:not([data-loaded])", root)).forEach(n => {
      const t = n.dataset.wiki;
      if (!t) { if (n.dataset.fallback) { n.dataset.wiki = n.dataset.fallback; delete n.dataset.fallback; n.classList.add("fallback-img"); } else { n.dataset.loaded = 1; n.classList.add("no-img"); return; } }
      const key = n.dataset.wiki;
      if (key in IMG) applyImg(n, IMG[key]); else pending.add(key);
    });
    if (pending.size) { clearTimeout(flushT); flushT = setTimeout(flushImages, 40); }
  }
  async function flushImages() {
    const titles = [...pending]; pending.clear();
    for (let i = 0; i < titles.length; i += 45) {
      const chunk = titles.slice(i, i + 45);
      const url = "https://en.wikipedia.org/w/api.php?action=query&format=json&origin=*&prop=pageimages&piprop=thumbnail&pithumbsize=800&redirects=1&titles=" + encodeURIComponent(chunk.join("|"));
      try {
        const j = await (await fetch(url)).json();
        const q = j.query || {}, norm = {}, red = {}, by = {};
        (q.normalized || []).forEach(n => norm[n.from] = n.to);
        (q.redirects || []).forEach(n => red[n.from] = n.to);
        Object.values(q.pages || {}).forEach(p => by[p.title] = p.thumbnail ? p.thumbnail.source : null);
        chunk.forEach(t => { let k = norm[t] || t; k = red[k] || k; IMG[t] = by[k] ?? null; });
      } catch (e) { chunk.forEach(t => { if (!(t in IMG)) IMG["__fail" + t] = 1; }); }
    }
    try { localStorage.setItem("austrip-img", JSON.stringify(Object.fromEntries(Object.entries(IMG).filter(([k]) => !k.startsWith("__fail"))))); } catch (e) {}
    $$("[data-wiki]:not([data-loaded])").forEach(n => {
      if (n.dataset.wiki in IMG) applyImg(n, IMG[n.dataset.wiki]);
      else if (IMG["__fail" + n.dataset.wiki]) { n.dataset.loaded = 1; n.classList.add("no-img"); }
    });
  }
  window.hydrateImages = hydrateImages;

  /* ---------------- live Google ratings (optional) ---------------- */
  const LIVE = JSON.parse(sessionStorage.getItem("austrip-live") || "{}");
  // One Google Places lookup per place gives its rating AND its Google Maps photo (only runs when a card is on screen)
  const GKEY = CFG.GOOGLE_PLACES_API_KEY;
  const gInflight = {};
  function gLookup(p) {
    if (!GKEY) return Promise.resolve(null);
    if (p.id in LIVE) return Promise.resolve(LIVE[p.id]);
    return gInflight[p.id] ||= (async () => {
      const r = REGION[p.region];
      try {
        const body = { textQuery: `${p.name}, ${p.addr || r.name}, ${STATE[r.state].name}, Australia`, maxResultCount: 1 };
        if (p.lat) body.locationBias = { circle: { center: { latitude: p.lat, longitude: p.lon }, radius: 400 } };
        const res = await fetch("https://places.googleapis.com/v1/places:searchText", {
          method: "POST",
          headers: { "Content-Type": "application/json", "X-Goog-Api-Key": GKEY,
            "X-Goog-FieldMask": "places.displayName,places.rating,places.userRatingCount,places.googleMapsUri,places.formattedAddress,places.photos" },
          body: JSON.stringify(body)
        });
        const json = await res.json();
        if (!res.ok) { // key/billing/restriction problem: don't cache, say why once
          if (!gLookup.warned) { gLookup.warned = true; console.warn("Google Places API error:", json.error && json.error.message); }
          delete gInflight[p.id]; return null;
        }
        const g = (json.places || [])[0];
        const ph = g && g.photos && g.photos[0];
        LIVE[p.id] = g ? { rating: g.rating, count: g.userRatingCount, uri: g.googleMapsUri, address: g.formattedAddress,
          photo: ph ? `https://places.googleapis.com/v1/${ph.name}/media?maxWidthPx=800&key=${encodeURIComponent(GKEY)}` : null,
          by: ph && ph.authorAttributions && ph.authorAttributions[0] ? ph.authorAttributions[0].displayName : "" } : null;
        try { sessionStorage.setItem("austrip-live", JSON.stringify(LIVE)); } catch (e) {}
        return LIVE[p.id];
      } catch (e) { return null; }
    })();
  }
  const liveRating = p => gLookup(p);

  /* ---------------- shared UI bits ---------------- */
  const ratingWord = r => r >= 4.8 ? "Exceptional" : r >= 4.6 ? "Wonderful" : r >= 4.4 ? "Excellent" : r >= 4.0 ? "Very good" : "Good";
  const catTag = c => `<span class="cat-badge">${CATEGORIES[c].icon} ${CATEGORIES[c].label}</span>`;
  const services = p => p.amen.filter(a => AMENITIES[a].service);
  const mapsUrl = p => "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(`${p.name} ${p.addr || ""} ${REGION[p.region].name} ${STATE[REGION[p.region].state].name} Australia`);

  // a stable small number per name: tints photo-less tiles so neighbours never look identical
  const tint = s => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 997, 7) % 41 - 20;
  const mono = p => `<span class="mono" aria-hidden="true">${esc([...p.name.replace(/^(the|le|la|el)\s+/i, "").trim()][0] || "")}</span>`;
  function placeCard(p, i = 0) {
    const sv = services(p).slice(0, 5);
    return `<article class="card place-card tilt reveal" style="--d:${(i % 8) * 60}ms" data-place="${p.id}" tabindex="0">
      <div class="card-media">
        <div class="card-img" ${imgAttrs(p)} data-cat="${p.cat}" data-ico="${CATEGORIES[p.cat].icon}" style="--tint:${tint(p.name)}">${mono(p)}</div>
        <span class="cat-badge">${CATEGORIES[p.cat].icon} ${esc(p.sub)}</span>
        <button class="fav ${saved.has(p.id) ? "on" : ""}" data-fav="${p.id}" aria-label="Save ${esc(p.name)}">${saved.has(p.id) ? "♥" : "♡"}</button>
      </div>
      <div class="card-body">
        <p class="card-loc">◉ ${esc(where(p))}</p>
        <h3>${esc(p.name)}</h3>
        <p class="card-desc">${esc(p.desc)}</p>
        ${sv.length ? `<div class="also">Also here ${sv.map(a => `<span title="${AMENITIES[a].label}">${AMENITIES[a].icon}</span>`).join("")}</div>` : ""}
        <div class="card-foot">
          ${p.rating != null
            ? `<span class="score">${p.rating.toFixed(1)}</span><span class="score-txt"><b>${ratingWord(p.rating)}</b><small>${p.reviews ? `Google · ${p.reviews.toLocaleString()} reviews` : "Indicative ★ rating"}</small></span>`
            : `<span class="score none">–</span><span class="score-txt"><b>Not yet rated</b><small>${p.hours ? "Opening hours listed" : "Details from OpenStreetMap"}</small></span>`}
          <span class="price">${esc(p.price)}</span><span class="card-go" aria-hidden="true">→</span>
        </div>
      </div>
    </article>`;
  }
  const crumbs = items => `<nav class="crumbs">${items.map((it, i) => i < items.length - 1 ? `<a href="${it[1]}">${esc(it[0])}</a><span>›</span>` : `<b>${esc(it[0])}</b>`).join("")}</nav>`;
  function carousel(title, sub, html, link) {
    return `<section class="section reveal" data-p><div class="section-head"><div><h2>${title}</h2>${sub ? `<p class="muted">${sub}</p>` : ""}</div>
      ${link ? `<a class="see-all" href="${link}">See all <i>→</i></a>` : ""}</div>
      <div class="carousel-wrap"><button class="car-btn prev mag" data-d="-1" aria-label="Previous">‹</button><div class="carousel">${html}</div><button class="car-btn next mag" data-d="1" aria-label="Next">›</button><div class="rail-bar"><i></i></div></div></section>`;
  }

  /* ---------------- shared page pieces ---------------- */
  const coord = (lat, lon) => `${Math.abs(lat).toFixed(2)}° S · ${lon.toFixed(2)}° E`;
  // big titles: one span per letter (words kept whole) so they can drop in one by one
  function letters(t) {
    let c = 0;
    return String(t).split(" ").map(w => `<span class="wd">${[...w].map(ch => `<span class="ch" style="--c:${c++}">${esc(ch)}</span>`).join("")}</span>`).join(" ");
  }
  // cinematic hero used by every inner page
  function pageHero({ kicker, title, sub = "", wiki, crumbsArr, coords = "", stats = [], ctas = "", stack = [], size = "" }) {
    return `<section class="ph ${size}" data-p="out" data-mouse>
      <div class="ph-bg" data-wiki="${esc(wiki || "Great Barrier Reef")}"></div><div class="ph-shade"></div>
      <div class="container ph-inner">
        ${crumbs(crumbsArr)}
        ${coords ? `<div class="ph-coords">◉ ${coords}</div>` : ""}
        <span class="ribbon">${kicker}</span>
        <h1 class="ph-title ${[...title].length > 13 ? "long" : ""}" style="--len:${Math.max(...String(title).split(" ").map(w => [...w].length))}" aria-label="${esc(title)}"><span aria-hidden="true">${letters(title)}</span></h1>
        ${sub ? `<p class="ph-sub">${sub}</p>` : ""}
        ${stats.length ? `<div class="ph-stats">${stats.map(([n, l]) => `<span><b data-count="${n}">0</b> ${l}</span>`).join("")}</div>` : ""}
        ${ctas ? `<div class="ph-cta">${ctas}</div>` : ""}
      </div>
      ${stack.length ? `<div class="ph-stack" aria-hidden="true">${stack.slice(0, 3).map((s, i) => `<div class="ph-card" style="--k:${i}" ${s.attrs}><small>${esc(s.label)}</small></div>`).join("")}</div>` : ""}
      <button class="ph-down" data-scroll-next aria-label="Scroll to content"><i></i></button>
    </section>`;
  }
  // numbered postcard strip of regions (drag, arrows, progress bar)
  function postcardStrip(list, label = r => STATE[r.state].name) {
    return `<div class="pc-wrap" data-p><div class="postcards">${list.map((r, i) => `<a class="postcard" style="--i:${i}" href="#/region/${r.id}" data-wiki="${esc(r.wiki)}" draggable="false">
        <div class="pc-top"><b>${String(i + 1).padStart(2, "0")}</b><small>${coord(r.lat, r.lon)}</small></div>
        <div class="pc-bot"><small>◉ ${esc(label(r))}</small><h3>${esc(r.name)}</h3><span class="gtag"><span data-count="${countIn(r.id)}">0</span> places</span><i>↗</i></div></a>`).join("")}</div>
      <div class="pc-nav container"><button class="pc-btn mag" data-d="-1" aria-label="Previous">‹</button><div class="pc-progress"><i></i></div><button class="pc-btn mag" data-d="1" aria-label="Next">›</button></div></div>`;
  }
  /* ---- rails: the card carousels + postcard strips ----
     With a mouse or trackpad a rail is never a native scroller, so the page always gets the vertical wheel
     (no more getting "stuck" in a strip). A deliberate sideways swipe, a drag or the arrows move it and it
     settles on the nearest card. On touch screens it stays a native swipe strip. */
  const RAIL = ".carousel, .postcards";
  const fine = matchMedia("(hover: hover) and (pointer: fine)");
  const railMax = el => Math.max(0, el.scrollWidth - el.clientWidth);
  const stops = el => { const k = [...el.children], o = k[0] ? k[0].offsetLeft : 0, m = railMax(el); return [...new Set(k.map(c => Math.min(m, Math.max(0, c.offsetLeft - o))))]; };
  const nearest = (el, x) => stops(el).reduce((b, s) => Math.abs(s - x) < Math.abs(b - x) ? s : b, 0);
  const glide = (el, x) => el.scrollTo({ left: x, behavior: reduce ? "auto" : "smooth" });
  function railStep(el, d) {
    const st = stops(el), x = el.scrollLeft, m = railMax(el);
    if ((d > 0 && x >= m - 2) || (d < 0 && x <= 2)) { if (!reduce) el.animate([{ translate: "0 0" }, { translate: `${-d * 26}px 0` }, { translate: "0 0" }], { duration: 460, easing: "cubic-bezier(.3,1.5,.5,1)" }); return; }
    const gap = st.length > 1 ? st[1] - st[0] : el.clientWidth;
    const per = Math.max(1, Math.floor(el.clientWidth * .92 / Math.max(1, gap)));
    let i = st.findIndex(s => s >= x - 4); if (i < 0) i = st.length - 1;
    glide(el, st[Math.max(0, Math.min(st.length - 1, i + d * per))]);
  }
  function onRailWheel(e) {
    if (!fine.matches) return;
    let dx = e.deltaX, dy = e.deltaY;
    if (!dx && e.shiftKey) { dx = dy; dy = 0; }
    if (Math.abs(dx) < 1 || Math.abs(dx) < Math.abs(dy) * 1.2) return;   // mostly vertical: that's the page's
    e.preventDefault();
    const el = e.currentTarget;
    el.scrollLeft += dx * (e.deltaMode === 1 ? 16 : 1);
    clearTimeout(el._settle); el._settle = setTimeout(() => glide(el, nearest(el, el.scrollLeft)), 170);
  }
  function bindRails(root = app) {
    $$(RAIL, root).forEach(el => {
      if (el._rail) return; el._rail = 1;
      [...el.children].forEach((c, i) => c.style.setProperty("--k", Math.min(i, 6)));
      const wrap = el.closest(".pc-wrap, .carousel-wrap"), bar = wrap && $(".pc-progress i, .rail-bar i", wrap);
      el._upd = () => {
        const m = railMax(el), x = el.scrollLeft;
        if (bar) bar.style.transform = `scaleX(${m ? Math.max(.06, x / m) : 1})`;
        if (wrap) { wrap.classList.toggle("at-start", x <= 2); wrap.classList.toggle("at-end", x >= m - 2); }
      };
      el.addEventListener("scroll", el._upd, { passive: true }); el._upd();
      el.addEventListener("wheel", onRailWheel, { passive: false });
      if (wrap) $$("[data-d]", wrap).forEach(b => b.onclick = () => railStep(el, +b.dataset.d));
    });
  }
  addEventListener("resize", () => $$(RAIL).forEach(el => el._upd && el._upd()));
  // drag a rail with the mouse (with a little momentum); a drag never counts as a click
  const drag = { el: null, x0: 0, s0: 0, moved: false, v: 0, lx: 0, lt: 0 };
  document.addEventListener("pointerdown", e => {
    const s = fine.matches && e.pointerType === "mouse" && e.button === 0 && !e.target.closest("button") && e.target.closest(RAIL);
    drag.moved = false;
    if (s) Object.assign(drag, { el: s, x0: e.clientX, s0: s.scrollLeft, v: 0, lx: e.clientX, lt: e.timeStamp });
  });
  addEventListener("pointermove", e => {
    if (!drag.el) return;
    const dx = e.clientX - drag.x0;
    if (!drag.moved && Math.abs(dx) > 6) { drag.moved = true; drag.el.classList.add("dragging"); }
    if (!drag.moved) return;
    drag.el.scrollLeft = drag.s0 - dx;
    const dt = e.timeStamp - drag.lt; if (dt > 0) drag.v = .75 * ((e.clientX - drag.lx) / dt) + .25 * drag.v;
    drag.lx = e.clientX; drag.lt = e.timeStamp;
  });
  const endDrag = e => {
    const el = drag.el; if (!el) return; drag.el = null; el.classList.remove("dragging");
    if (drag.moved) glide(el, nearest(el, el.scrollLeft - (e.timeStamp - drag.lt < 90 ? drag.v : 0) * 280));
  };
  addEventListener("pointerup", endDrag); addEventListener("pointercancel", endDrag);
  document.addEventListener("click", e => { if (drag.moved && e.target.closest(RAIL)) { e.preventDefault(); e.stopPropagation(); drag.moved = false; } }, true);
  document.addEventListener("dragstart", e => { if (e.target.closest && e.target.closest(RAIL)) e.preventDefault(); });

  // bento grid of categories, each tile showing its best real photo
  function mosaic(cats, href) {
    return `<div class="mosaic">${cats.map(([c, list], i) => {
      const ph = list.filter(hasPhoto).sort(byRank)[0];
      return `<a class="mo-tile reveal" style="--d:${i * 50}ms" href="${href(c)}">
        <div class="card-img" ${ph ? imgAttrs(ph) : `data-wiki=""`} data-cat="${c}" data-ico="${CATEGORIES[c].icon}"></div>
        <div class="mo-txt"><span>${CATEGORIES[c].icon}</span><b>${CATEGORIES[c].label}</b><small><span data-count="${list.length}">0</span> places</small></div><i>↗</i></a>`;
    }).join("")}</div>`;
  }
  // full-width photo band that leads to the next place to explore
  const nextBand = (wiki, href, label, name, line) => `<a class="next-band" href="${href}" data-p>
      <div class="nb-bg" data-wiki="${esc(wiki)}"></div>
      <div class="container nb-txt"><small>${label}</small><b>${esc(name)}</b>${line ? `<span>${esc(line)}</span>` : ""}</div><i class="nb-go">→</i></a>`;
  // auto-advance a set of items while they're on screen and not hovered
  let timers = [];
  function cycler(root, n, ms, set) {
    let i = 0, vis = false;
    const ob = new IntersectionObserver(([e]) => { vis = e.isIntersecting; }, { threshold: .3 });
    ob.observe(root);
    const t = setInterval(() => { if (!vis || document.hidden || root.matches(":hover")) return; i = (i + 1) % n; set(i); }, ms);
    timers.push(() => { clearInterval(t); ob.disconnect(); });
    return { set: k => { i = k; set(k); } };
  }
  // departure-board flip for the boarding pass airport code
  function flapTo(el, code) {
    el.setAttribute("aria-label", code);
    [...el.children].forEach((s, k) => {
      clearInterval(s._t);
      if (reduce) { s.textContent = code[k]; return; }
      let n = 0; const end = 4 + k * 3;
      s._t = setInterval(() => {
        s.textContent = n >= end ? code[k] : "ABCDEFGHIJKLMNOPQRSTUVWXYZ"[Math.random() * 26 | 0];
        s.classList.remove("flapping"); void s.offsetWidth; s.classList.add("flapping");
        if (n++ >= end) clearInterval(s._t);
      }, 65);
    });
  }

  /* ---------------- HOME (cinematic, story-style) ---------------- */
  // the intro cycles these: photo inside AUSTRALIA, destination word, coordinates, boarding-pass code, glow colour
  const INTRO = [
    ["Uluru", "Uluru", "AYQ", "25.34° S · 131.04° E", "#c2410c"],
    ["The Reef", "Great Barrier Reef", "CNS", "16.92° S · 145.77° E", "#0e7490"],
    ["Outback", "Kings Canyon (Northern Territory)", "ASP", "24.25° S · 131.49° E", "#b45309"],
    ["Coast", "The Twelve Apostles", "MEL", "38.66° S · 143.10° E", "#1d6fa5"],
    ["Harbour", "Sydney Opera House", "SYD", "33.86° S · 151.21° E", "#b8860b"]
  ];
  const SLIDES = [
    ["Sydney", "Harbour city · New South Wales", "Sydney Opera House", "Sails, ferries and golden beaches — the harbour that made a nation fall in love.", "#/region/greater-sydney"],
    ["Melbourne", "Culture capital · Victoria", "Melbourne", "Laneway coffee, rooftop bars and a skyline that glows over the Yarra after dark.", "#/region/greater-melbourne"],
    ["Uluru", "Red centre · Northern Territory", "Uluru", "A sacred monolith glowing red at sunset in the ancient heart of the continent.", "#/region/uluru"],
    ["The Reef", "Tropical north · Queensland", "Great Barrier Reef", "2,300 km of coral, turtles and turquoise water — the world's largest living structure.", "#/region/cairns"],
    ["Great Ocean Rd", "Shipwreck coast · Victoria", "The Twelve Apostles", "Limestone giants rising from the Southern Ocean on one of the world's great drives.", "#/region/great-ocean-road", "Great Ocean Road"],
    ["Tasmania", "Wild island · Tasmania", "Cradle Mountain", "Glacial lakes, alpine trails and wombats on the doorstep of the wilderness.", "#/state/tas"],
    ["Whitsundays", "Island hopping · Queensland", "Whitehaven Beach", "Silica-white sand swirling into blue at the heart of the Coral Sea.", "#/region/whitsundays"],
    ["Perth", "Sunset coast · Western Australia", "Perth", "Kings Park views, Swan River sails and the sun sinking into the Indian Ocean.", "#/region/greater-perth"],
    ["Darwin", "Top End · Northern Territory", "Darwin, Northern Territory", "Sunset markets, tropical harbour nights and the gateway to Kakadu.", "#/region/darwin"]
  ];
  const SIDES = [
    ["Coastal", "Bondi Beach", "10,000 beaches — surf, ocean pools and lighthouse walks.", "#/cat/beach"],
    ["Outback", "Kings Canyon (Northern Territory)", "Red dirt, star-filled skies and the oldest living culture on earth.", "#/state/nt"],
    ["Wild", "Kangaroo Island", "Kangaroos, koalas, quokkas and whale sharks in their own backyard.", "#/cat/zoo"],
    ["Urban", "Melbourne", "Laneway coffee, rooftop bars and galleries open late.", "#/region/greater-melbourne"],
    ["Vintage", "Barossa Valley", "Cellar doors from the Barossa to Margaret River.", "#/cat/wine"]
  ];
  const SENSES = [
    ["UNESCO Heritage", "Royal Exhibition Building", "sight"], ["Wildlife Encounters", "Koala", "zoo"], ["Bush & Rainforest", "Daintree Rainforest", "nature"],
    ["Beach Life", "Whitehaven Beach", "beach"], ["Wine Country", "Hunter Region", "wine"], ["Dining", "Melbourne", "food"],
    ["Ocean Pools", "Bondi Icebergs Club", "pool"], ["Stargazing", "Sydney Observatory", "planet"]
  ];
  function viewHome() {
    const topFood = PLACES.filter(p => p.cat === "food" && p.rating >= 4.5).sort((a, b) => b.rating - a.rating).slice(0, 14);
    const stays = PLACES.filter(p => p.cat === "stay" && p.amen.includes("pool") && p.amen.includes("rest")).sort((a, b) => b.rating - a.rating).slice(0, 12);
    const postcards = ["greater-sydney", "greater-melbourne", "cairns", "uluru", "great-ocean-road", "hobart", "margaret-river", "barossa", "whitsundays", "byron-bay", "broome", "canberra"].map(id => REGION[id]).filter(Boolean);
    const total = (PLACES.length + Object.values(VCOUNT).reduce((x, y) => x + y, 0));
    const polaroids = ["Quokka", "Bondi Beach", "Koala", "Sydney Harbour Bridge", "Uluru", "Great Barrier Reef", "Kangaroo", "The Twelve Apostles", "Daintree Rainforest", "Flinders Street railway station", "Wineglass Bay", "Rottnest Island"];
    const pad = n => String(n).padStart(2, "0");
    // the intro flight lands somewhere different each visit, and the slider opens on that same place
    let first = Math.random() * SLIDES.length | 0;
    const forced = parseInt(new URLSearchParams(location.search).get("dest"), 10);   // ?dest=0…8 picks one
    if (forced >= 0 && forced < SLIDES.length) first = forced;
    else try {
      const prev = sessionStorage.getItem("austrip-dest");
      if (prev !== null && +prev === first) first = (first + 1 + (Math.random() * (SLIDES.length - 1) | 0)) % SLIDES.length;
      sessionStorage.setItem("austrip-dest", first);
    } catch { /* storage blocked: still random */ }
    app.innerHTML = `
      <section class="intro-pin" data-p="pin"><section class="intro" data-mouse style="--glow:${INTRO[0][4]}">
        <div class="intro-glow" aria-hidden="true">${INTRO.map((d, i) => `<i class="${i ? "" : "on"}" style="--g:${d[4]}"></i>`).join("")}</div>
        <div class="intro-rings"></div>
        <div class="intro-coords">◉ <span id="itC">${INTRO[0][0].toUpperCase()} · ${INTRO[0][3]}</span></div>
        <p class="intro-kicker"><span>G'day</span> · Welcome to</p>
        <h1 class="mega" aria-label="Welcome to Australia">${INTRO.map((d, i) => `<span class="mega-l ${i ? "" : "on"}" aria-hidden="true" data-wiki="${esc(d[1])}">AUSTRALIA</span>`).join("")}</h1>
        <div class="intro-tags">
          <span class="it-n"><b id="itN">01</b> / ${pad(INTRO.length)}</span>
          <span class="it-words" style="--n:0">${INTRO.map(d => `<b>${d[0]}</b>`).join("")}</span>
          <span class="it-dots">${INTRO.map((d, i) => `<button class="${i ? "" : "on"}" data-i="${i}" aria-label="Show ${d[0]}"><i></i></button>`).join("")}</span>
        </div>
        <div class="pass">
          <div class="pass-main">
            <small>Boarding pass · ${BRAND} Air · SY 2026</small>
            <div class="pass-route"><b>YOU</b><span class="pass-plane">✈</span><b class="pass-to flap" id="flap" aria-label="${INTRO[0][2]}">${[...INTRO[0][2]].map(c => `<span>${c}</span>`).join("")}</b></div>
            <div class="pass-meta"><span><small>Passenger</small>Curious traveller</span><span><small>Destination</small><em id="passDest">${INTRO[0][0]}</em></span><span><small>Seat</small>Window</span><span><small>Places</small><span data-count="${total}">0</span></span></div>
          </div>
          <button class="pass-stub mag" data-scroll="#slider" data-off="0">Board<br>now ↓</button>
        </div>
        <span class="intro-roo">🦘</span><span class="intro-koala">🐨</span>
        <div class="scroll-hint">Scroll to board<i></i></div>
      </section></section>

      <section class="slider" id="slider" data-p>
        ${SLIDES.map((s, i) => `<div class="slide ${i === first ? "on" : ""}" data-wiki="${esc(s[2])}">
          <div class="slide-shade"></div>
          <div class="slide-txt container">
            <span class="ribbon">${esc(s[1])}</span>
            <h2 class="slide-title" style="--len:${Math.max(...(s[5] || s[0]).split(" ").map(w => w.length))}" aria-label="${esc(s[5] || s[0])}">${letters(s[5] || s[0])}</h2>
            <p>${esc(s[3])}</p>
            <div class="slide-cta"><a class="btn-orange mag" href="${s[4]}">Explore destination →</a><a class="btn-glass" href="#/cat/sight">Discover tours</a></div>
          </div></div>`).join("")}
        <div class="slide-num"><b id="slideNum">${pad(first + 1)}</b><small>/ ${pad(SLIDES.length)}</small></div>
        <div class="sl-arrows"><button class="sl-btn mag" data-go="-1" aria-label="Previous destination">←</button><button class="sl-btn mag" data-go="1" aria-label="Next destination">→</button></div>
        <div class="thumbs container">${SLIDES.map((s, i) => `<button class="thumb ${i === first ? "on" : ""}" data-i="${i}"><span data-wiki="${esc(s[2])}"></span><small>${pad(i + 1)}</small><b>${esc(s[0]).replace(/ (\S+)$/, "&nbsp;$1")}</b><i></i></button>`).join("")}</div>
      </section>

      <section class="sides container">
        <div class="reveal">
          <span class="ribbon">◎ Our philosophy</span>
          <h2 class="display">Discover the <em>many sides</em> of Australia.</h2>
          <p class="muted">At ${BRAND}, travel is about more than beautiful places. It's the people, the flavours and the moments in between. Pick a side, or let us weave them all into one journey.</p>
          <ol class="side-list">${SIDES.map((s, i) => `<li class="${i ? "" : "on"}" data-i="${i}"><a href="${s[3]}"><small>${pad(i + 1)}</small><b>${s[0]}</b><span>${s[2]}</span></a></li>`).join("")}</ol>
        </div>
        <div class="side-photo-wrap" data-p>
          <div class="stamp" aria-hidden="true"><svg viewBox="0 0 120 120"><defs><path id="stampPath" d="M60,60 m-45,0 a45,45 0 1,1 90,0 a45,45 0 1,1 -90,0"/></defs><text><textPath href="#stampPath" textLength="281" lengthAdjust="spacing">${BRAND.toUpperCase()} ✦ EST. 2026 ✦ ${BRAND.toUpperCase()} ✦ EST. 2026 ✦</textPath></text></svg>${CROSS}</div>
          ${SIDES.map((s, i) => `<div class="side-photo ${i ? "" : "on"}" data-wiki="${esc(s[1])}"></div>`).join("")}
        </div>
      </section>

      <section class="section container map-section">
        <div class="reveal"><span class="ribbon">◉ Australia on the map</span>
          <h2 class="display">Click a state, <em>find your trip.</em></h2>
          <p class="muted">Drill from state to city to suburb — and see everything to do there.</p></div>
        <div class="map-duo" data-p><div id="homeMap" class="map-host"></div></div>
      </section>

      <section class="senses container">
        <div class="senses-head reveal">
          <div><span class="ribbon">◎ Extraordinary encounters</span>
          <h2 class="display">Experience <em>Australia</em><br>with every sense.</h2>
          <p class="muted">Ocean pools, koala cuddles, cellar doors and the southern sky. Pick the moments that make your journey.</p></div>
          <div class="senses-count"><b id="senseNum">01</b>/${pad(SENSES.length)}</div>
        </div>
        <div class="panels reveal" data-p>${SENSES.map((s, i) => `<a class="panel ${i ? "" : "on"}" style="--i:${i}" data-i="${i}" href="#/cat/${s[2]}" data-wiki="${esc(s[1])}">
          <span class="panel-n">${pad(i + 1)}</span><span class="panel-v">${esc(s[0])}</span>
          <div class="panel-body"><span class="gtag">${CATEGORIES[s[2]].icon} ${CATEGORIES[s[2]].label}</span><h3>${esc(s[0])}</h3>
          <p><b data-count="${PLACES.filter(p => p.cat === s[2]).length}">0</b> hand-picked places across the country.</p><span class="btn-orange sm">Explore →</span></div></a>`).join("")}</div>
      </section>

      <div class="marquee" data-p><div class="mq mq1"><div>${"Reef Diving ✦ Outback Safaris ✦ Coastal Drives ✦ Wine Trails ✦ Whale Watching ✦ Rainforest Walks ✦ ".repeat(3)}</div></div>
        <div class="mq mq2"><div>${"Your Journey ✦ Our Island Continent ✦ Down Under ✦ Since Forever ✦ ".repeat(4)}</div></div></div>

      <section class="postcards-sec">
        <div class="container reveal"><span class="ribbon blue">◉ Australia on the map</span>
          <h2 class="display">Explore the country,<br><em class="blue">one postcard at a time.</em></h2>
          <p class="muted">From the tip of Cape York to the wild south of Tasmania — see what Australia's landscapes really are.</p></div>
        ${postcardStrip(postcards)}
      </section>

      <div class="container">
        ${carousel("Featured <em>tables</em>", "Top-rated restaurants · 4.5★+", topFood.map(placeCard).join(""), "#/cat/food")}
        ${carousel("Stays that <em>do more</em>", "Hotels with a pool <i>and</i> a restaurant", stays.map(placeCard).join(""), "#/amenity/pool")}
      </div>

      <section class="smiles" data-p>
        <div class="container">
          <div class="reveal"><span class="ribbon">♥ Moments down under</span>
          <h2 class="display light">Smiles across <em>the country</em></h2>
          <p>Real moments from travellers who explored Australia with ${BRAND}.</p></div>
          <div class="polaroids" data-p>${polaroids.map((w, i) => `<figure class="polaroid reveal" style="--k:${i % 3};--r:${[-3, 2, -1, 3, -2, 1][i % 6]}deg;--d:${i * 40}ms;--tape:${["#f7b500", "#5ec2c9", "#f26a21", "#8bc34a"][i % 4]}"><div data-wiki="${esc(w)}"></div><figcaption>${esc(w.replace(/ \(.*\)/, "").replace(/^The /, ""))}</figcaption></figure>`).join("")}</div>
        </div>
      </section>

      <section class="plan" data-p>
        <div class="container plan-inner reveal">
          <div><span class="ribbon">G'day · Welcome</span><h2 class="display light">Let's plan<br>something <em>unforgettable.</em></h2></div>
          <div class="plan-search">${searchBox()}</div>
        </div>
      </section>`;

    // intro: the photo inside AUSTRALIA, the word, coordinates, pass and glow all change together
    const intro = $(".intro"), layers = $$(".mega-l", intro), dots = $$(".it-dots button", intro);
    let ii = 0;
    const setIntro = k => {
      if (k === ii) return;
      layers.forEach((l, j) => { l.classList.toggle("was", j === ii); l.classList.toggle("on", j === k); });
      dots.forEach((d, j) => d.classList.toggle("on", j === k));
      ii = k; const d = INTRO[k];
      $(".it-words", intro).style.setProperty("--n", k);
      $("#itN").textContent = pad(k + 1);
      const c = $("#itC"); c.classList.remove("swap"); void c.offsetWidth; c.textContent = `${d[0].toUpperCase()} · ${d[3]}`; c.classList.add("swap");
      $("#passDest").textContent = d[0];
      $$(".intro-glow i", intro).forEach((g, j) => g.classList.toggle("on", j === k));   // glows cross-fade on the GPU
      flapTo($("#flap"), d[2]);
    };
    // each dot's bar runs for a few seconds; when it fills, move on (so the timing is always visible)
    $(".it-dots", intro).addEventListener("animationend", e => { if (e.target.matches("button.on i")) setIntro((ii + 1) % INTRO.length); });
    dots.forEach(d => d.onclick = () => setIntro(+d.dataset.i));
    // once you've scrolled past the intro it stops cycling (and its timers stop costing anything)
    const inIO = new IntersectionObserver(([en]) => intro.classList.toggle("off", !en.isIntersecting));
    inIO.observe($(".intro-pin")); timers.push(() => inIO.disconnect());
    // the flight from deep space down to Uluru (js/globe.js); without WebGL2 the intro stays as it was
    const globe = window.SoutherlyGlobe && SoutherlyGlobe.mount({ pin: $(".intro-pin"), intro, reduce, dest: first, story: SLIDES[first][3] });
    if (globe) timers.push(() => globe.destroy());

    // destination slider: wipe transitions, thumb progress bars drive autoplay, arrows, keys, swipe
    const sl = $(".slider"), slides = $$(".slide", sl), thumbs = $$(".thumb", sl);
    let cur = first;
    const go = (k, dir = 1) => {
      k = (k + slides.length) % slides.length; if (k === cur) return;
      sl.classList.toggle("rev", dir < 0); void sl.offsetWidth;
      slides.forEach((s, j) => { s.classList.toggle("prev", j === cur); s.classList.toggle("on", j === k); });
      thumbs.forEach((t, j) => t.classList.toggle("on", j === k));
      cur = k; $("#slideNum").textContent = pad(k + 1);
      showThumb(k, true);
    };
    // keep the active thumb in view when the strip is wider than the screen (scrolls the strip only, never the page)
    const strip = $(".thumbs", sl);
    const showThumb = (k, smooth) => {
      const t = thumbs[k], l = t.offsetLeft, r = l + t.offsetWidth, pad = 24;
      if (l - pad < strip.scrollLeft) strip.scrollTo({ left: l - pad, behavior: smooth ? "smooth" : "instant" });
      else if (r + pad > strip.scrollLeft + strip.clientWidth) strip.scrollTo({ left: r + pad - strip.clientWidth, behavior: smooth ? "smooth" : "instant" });
    };
    requestAnimationFrame(() => showThumb(cur, false));
    sl._step = d => go(cur + d, d);
    sl.addEventListener("animationend", e => { if (e.target.matches(".thumb.on i")) go(cur + 1); });
    thumbs.forEach(t => t.onclick = () => go(+t.dataset.i, +t.dataset.i < cur ? -1 : 1));
    $$("[data-go]", sl).forEach(b => b.onclick = () => sl._step(+b.dataset.go));
    let sx = null;
    sl.addEventListener("pointerdown", e => { sx = e.target.closest("a, button") ? null : e.clientX; });
    sl.addEventListener("pointerup", e => { if (sx == null) return; const dx = e.clientX - sx; sx = null; if (Math.abs(dx) > 60) sl._step(dx < 0 ? 1 : -1); });
    const slIO = new IntersectionObserver(([en]) => sl.classList.toggle("off", !en.isIntersecting), { threshold: .3 });
    slIO.observe(sl); timers.push(() => slIO.disconnect());

    // many sides: auto-advances while on screen, hover or focus picks one
    const sideLis = $$(".side-list li"), sidePh = $$(".side-photo");
    const sc = cycler($(".sides"), SIDES.length, 3800, k => {
      sideLis.forEach((x, j) => x.classList.toggle("on", j === k)); sidePh.forEach((p, j) => p.classList.toggle("on", j === k));
    });
    sideLis.forEach((li, k) => { li.onmouseenter = () => sc.set(k); li.addEventListener("focusin", () => sc.set(k)); });
    // every-sense panels: same idea
    const panels = $$(".panel");
    const pc = cycler($(".panels"), SENSES.length, 4200, k => {
      panels.forEach((x, j) => x.classList.toggle("on", j === k)); $("#senseNum").textContent = pad(k + 1);
    });
    panels.forEach((p, k) => { p.onmouseenter = () => pc.set(k); p.addEventListener("focus", () => pc.set(k)); });

    AusMap.create($("#homeMap"), {
      regions: REGIONS, states: STATES,
      onOpenRegion: r => location.hash = "#/region/" + r.id,
      onOpenState: s => location.hash = "#/state/" + s.code
    });
    bindSearch();
    io.observe($(".side-photo-wrap"));
  }
  // split big headings into words so they can rise in one by one
  function splitWords(root) {
    $$(".display:not(.split)", root).forEach(h => {
      let i = 0;
      const wrap = node => [...node.childNodes].forEach(n => {
        if (n.nodeType === 3) {
          const f = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(t => {
            if (!t) return;
            if (/^\s+$/.test(t)) { f.append(t); return; }
            const w = document.createElement("span"); w.className = "w"; w.style.setProperty("--i", i++);
            w.innerHTML = `<span>${esc(t)}</span>`; f.append(w);
          });
          n.replaceWith(f);
        } else if (n.nodeType === 1 && n.tagName !== "BR") wrap(n);
      });
      wrap(h); h.classList.add("split"); io.observe(h);
    });
    $$(".ribbon", root).forEach(r => { if (!r.closest(".slide")) io.observe(r); });
  }
  // every [data-p] gets --p: 0 → 1 as it travels through the viewport (pinned: across its sticky run)
  const bar = document.body.appendChild(Object.assign(document.createElement("div"), { id: "progress" }));
  let pRaf = 0, lastY = 0, vel = 0, vRaf = 0;
  // numbers count up the first time they appear
  const countIO = new IntersectionObserver(es => es.forEach(en => {
    if (!en.isIntersecting) return;
    const n = en.target, to = +n.dataset.count, t0 = performance.now(); countIO.unobserve(n);
    if (reduce) { n.textContent = to.toLocaleString(); return; }
    const step = t => { const k = Math.min(1, (t - t0) / 1400); n.textContent = Math.round(to * (1 - (1 - k) ** 3)).toLocaleString(); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }), { threshold: .4 });
  // scroll speed → --v on <html>, eased back to 0 when the page stops
  // (only the few elements that lean get it, never <html>: a root variable would restyle the whole page every frame)
  const V_SEL = ".postcards, .polaroids, .section .carousel, .marquee";
  let vEls = [];
  function velFx() {
    vel *= .88;
    if (!vEls.length || !vEls[0].isConnected) vEls = $$(V_SEL);
    const v = Math.abs(vel) < .005 ? "0" : vel.toFixed(2);
    vEls.forEach(el => { if (el._v !== v) { el._v = v; el.style.setProperty("--v", v); } });
    vRaf = v === "0" ? 0 : requestAnimationFrame(velFx);
  }
  const hd = $("#header"), toTop = $("#toTop"), ring = $("#toTop .tt-ring");
  function scrollFx() {
    pRaf = 0;
    const vh = innerHeight, y = scrollY, prog = y / Math.max(1, document.documentElement.scrollHeight - vh);
    bar.style.transform = `scaleX(${prog})`;
    toTop.classList.toggle("on", y > 700);
    ring.style.strokeDashoffset = (145 * (1 - prog)).toFixed(1);
    hd.classList.toggle("scrolled", y > 10);
    // header slides away while reading down, comes back on any scroll up
    if (y > 300 && y > lastY + 3 && !document.body.classList.contains("menu-open")) { hd.classList.add("hide"); document.body.classList.add("hdr-hide"); }
    else if (y < lastY - 3 || y < 300) { hd.classList.remove("hide"); document.body.classList.remove("hdr-hide"); }
    if (!reduce) { vel = Math.max(-1, Math.min(1, vel * .6 + (y - lastY) / 90 * .4)); if (!vRaf) vRaf = requestAnimationFrame(velFx); }
    lastY = y;
    if (reduce) return;
    // read every position first, then write: interleaving them forces a style/layout pass per element
    const els = $$("[data-p]"), ps = els.map(el => {
      const r = el.getBoundingClientRect();
      if (r.bottom < -vh * .5 || r.top > vh * 2) return null;
      const m = el.dataset.p;
      const p = m === "pin" ? -r.top / Math.max(1, r.height - vh) : m === "out" ? -r.top / Math.max(1, r.height) : (vh - r.top) / (vh + r.height);
      return Math.min(1, Math.max(0, p)).toFixed(3);
    });
    els.forEach((el, i) => { const p = ps[i]; if (p !== null && el._p !== p) { el._p = p; el.style.setProperty("--p", p); } });
  }
  addEventListener("scroll", () => { if (!pRaf) pRaf = requestAnimationFrame(scrollFx); }, { passive: true });

  function searchBox({ q = "", where = "", cat = "", amen = "" } = {}) {
    const opts = [...STATES.map(s => s.name), ...REGIONS.map(r => r.name)];
    return `<form class="search-card" id="searchForm" autocomplete="off">
      <div class="search-tabs" role="tablist">
        ${[["", "🔎 Everything"], ["stay", "🏨 Stays"], ["sight", "🏛️ Things to do"], ["food", "🍽️ Restaurants"], ["wine", "🍷 Wineries"], ["pool", "🏊 Pools"]]
          .map(([c, l]) => `<button type="button" class="stab ${c === cat ? "on" : ""}" data-cat="${c}">${l}</button>`).join("")}
      </div>
      <div class="search-fields">
        <label class="field"><span class="f-ico">📍</span><span class="f-txt"><small>Where to?</small>
          <input name="where" list="whereList" placeholder="Victoria, Footscray, Cairns…" value="${esc(where)}"></span></label>
        <datalist id="whereList">${opts.map(o => `<option value="${esc(o)}">`).join("")}</datalist>
        <label class="field"><span class="f-ico">✨</span><span class="f-txt"><small>What?</small>
          <input name="q" placeholder="pho, botanic garden, zoo…" value="${esc(q)}"></span></label>
        <label class="field"><span class="f-ico">✔️</span><span class="f-txt"><small>Must have</small>
          <select name="amen"><option value="">Any amenity</option>${Object.entries(AMENITIES).map(([k, a]) => `<option value="${k}" ${k === amen ? "selected" : ""}>${a.icon} ${a.label}</option>`).join("")}</select></span></label>
        <input type="hidden" name="cat" value="${esc(cat)}">
        <button class="btn btn-primary btn-search mag" type="submit">Search <i>→</i></button>
      </div>
    </form>`;
  }
  function bindSearch() {
    const f = $("#searchForm"); if (!f) return;
    $$(".stab", f).forEach(b => b.onclick = () => { $$(".stab", f).forEach(x => x.classList.remove("on")); b.classList.add("on"); f.cat.value = b.dataset.cat; });
    f.onsubmit = e => {
      e.preventDefault();
      const p = new URLSearchParams();
      ["where", "q", "amen", "cat"].forEach(k => f[k].value && p.set(k, f[k].value));
      location.hash = "#/search?" + p.toString();
    };
  }

  /* ---------------- STATE ---------------- */
  function viewState(code) {
    const s = STATE[code]; if (!s) return viewNotFound();
    const tops = REGIONS.filter(r => r.state === code && !r.parent);
    const all = placesInState(code);
    const total = tops.reduce((a, r) => a + countIn(r.id), 0);
    const best = all.filter(p => p.rating >= 4.6).sort(byRank).slice(0, 14);
    const cats = Object.keys(CATEGORIES).map(c => [c, all.filter(p => p.cat === c)]).filter(([, l]) => l.length).sort((a, b) => b[1].length - a[1].length);
    const next = STATES[(STATES.indexOf(s) + 1) % STATES.length];
    const facts = [...s.facts, s.tagline].map(esc).join(" ✦ ") + " ✦ ";
    app.innerHTML = `
      ${pageHero({ size: "tall", kicker: `${esc(s.capital)} · ${s.abbr}`, title: s.name, sub: esc(s.tagline), wiki: s.wiki, coords: coord(s.label[1], s.label[0]),
        crumbsArr: [["Australia", "#/"], [s.name]], stats: [[tops.length, "regions"], [total, "places"], [cats.length, "categories"]].filter(x => x[0]),
        ctas: `<button class="btn-orange mag" data-scroll="#regions">Explore regions ↓</button><button class="btn-glass" data-scroll="#stateMapSec">Open the map</button>`,
        stack: tops.slice(0, 3).map(r => ({ attrs: `data-wiki="${esc(r.wiki)}"`, label: r.name })) })}
      <div class="marquee solo" data-p><div class="mq mq1"><div>${facts.repeat(4)}</div></div></div>
      <section class="section container" id="stateMapSec">
        <div class="reveal"><span class="ribbon">◉ ${esc(s.name)} on the map</span><h2 class="display">Zoom into <em>${s.abbr}.</em></h2>
          <p class="muted">Pick a city or region — numbered pins open up into suburbs and councils.</p></div>
        <div class="map-duo" data-p><div id="stateMap" class="map-host"></div></div>
      </section>
      <section class="postcards-sec" id="regions">
        <div class="container reveal"><span class="ribbon blue">◎ Regions, cities & councils</span>
          <h2 class="display">${esc(s.name)},<br><em class="blue">one postcard at a time.</em></h2></div>
        ${postcardStrip(tops, r => r.council)}
      </section>
      ${best.length ? `<div class="container">${carousel(`Best of <em>${s.abbr}</em>`, "Rated 4.6★ and above", best.map(placeCard).join(""))}</div>` : ""}
      ${cats.length ? `<section class="section container">
        <div class="reveal"><span class="ribbon">✦ Browse by category</span><h2 class="display">What's your <em>${s.abbr}</em> mood?</h2></div>
        ${mosaic(cats, c => `#/cat/${c}?state=${code}`)}
      </section>` : ""}
      ${nextBand(next.wiki, `#/state/${next.code}`, "Next stop", next.name, next.tagline)}`;
    AusMap.create($("#stateMap"), { regions: REGIONS, states: STATES, startState: code,
      onOpenRegion: r => location.hash = "#/region/" + r.id, onOpenState: () => $("#regions").scrollIntoView({ behavior: "smooth" }) });
  }

  /* ---------------- REGION (with tag filters) ---------------- */
  function viewRegion(id, params) {
    const r = REGION[id]; if (!r) return viewNotFound();
    if (!loaded[r.state]) return whenReady(loadState(r.state), () => viewRegion(id, params));
    const s = STATE[r.state], parent = r.parent && REGION[r.parent], kids = CHILDREN[r.id] || [];
    const list = placesIn(r);
    const st = { limit: 48, sub: params.get("sub") || "", cat: params.get("cat") || "", tags: new Set((params.get("tags") || "").split(",").filter(Boolean)), top: params.get("top") === "1", sort: params.get("sort") || "rating" };
    const withPhoto = list.filter(hasPhoto).sort(byRank).slice(0, 3);
    const stack = withPhoto.length >= 2 ? withPhoto.map(p => ({ attrs: imgAttrs(p), label: p.name }))
      : kids.slice(0, 3).map(k => ({ attrs: `data-wiki="${esc(k.wiki)}"`, label: k.name }));
    const sibs = (parent ? CHILDREN[parent.id] : REGIONS.filter(x => x.state === r.state && !x.parent)).filter(x => x.id !== r.id);
    const catN = new Set(list.map(p => p.cat)).size;
    app.innerHTML = `
      ${pageHero({ size: "tall", kicker: esc(parent ? `${parent.name} · ${s.abbr}` : s.name), title: r.name, sub: esc(r.blurb), wiki: r.wiki, coords: coord(r.lat, r.lon),
        crumbsArr: [["Australia", "#/"], [s.name, "#/state/" + s.code], ...(parent ? [[parent.name, "#/region/" + parent.id]] : []), [r.name]],
        stats: [[list.length, "places"], [kids.length, "suburbs & councils"], [catN, "categories"]].filter(x => x[0]),
        ctas: `<button class="btn-orange mag" data-scroll="#explorer">Start exploring ↓</button><a class="btn-glass" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(r.name + " " + s.name + " Australia")}">Google Maps ↗</a>`,
        stack })}
      ${kids.length ? `<section class="postcards-sec sm">
        <div class="container reveal"><span class="ribbon blue">◉ Councils & suburbs</span><h2 class="display">Inside <em class="blue">${esc(r.name)}.</em></h2></div>
        ${postcardStrip(kids, k => k.council)}</section>` : ""}
      <section class="section container explorer" id="explorer">
        <div class="reveal"><span class="ribbon">✦ ${esc(r.council)}</span><h2 class="display">Everything in <em>${esc(r.name)}.</em></h2></div>
        <div class="cat-tabs" id="catTabs"></div>
        <div class="sub-tabs" id="subTabs"></div>
        <div class="explorer-body">
          <aside class="filters" id="filters"></aside>
          <div><div class="results-bar" id="resultsBar"></div><div class="grid" id="results"></div><div id="more"></div></div>
        </div>
      </section>
      ${sibs.length ? `<section class="postcards-sec sm">
        <div class="container reveal"><span class="ribbon blue">◎ Keep exploring</span><h2 class="display">More in <em class="blue">${esc(parent ? parent.name : s.name)}.</em></h2></div>
        ${postcardStrip(sibs, x => x.council)}</section>` : ""}
      ${nextBand(s.wiki, `#/state/${s.code}`, parent ? `Back to ${esc(parent.name)} · ${s.abbr}` : "The whole state", s.name, s.tagline)}`;
    const sync = () => {
      const p = new URLSearchParams();
      if (st.cat) p.set("cat", st.cat); if (st.sub) p.set("sub", st.sub); if (st.tags.size) p.set("tags", [...st.tags].join(",")); if (st.top) p.set("top", "1"); if (st.sort !== "rating") p.set("sort", st.sort);
      history.replaceState(null, "", `#/region/${id}${p.toString() ? "?" + p : ""}`);
    };
    const render = () => {
      const byCat = st.cat ? list.filter(p => p.cat === st.cat) : list;
      const subCounts = {};
      byCat.forEach(p => subCounts[p.sub] = (subCounts[p.sub] || 0) + 1);
      if (st.sub && !subCounts[st.sub]) st.sub = "";
      const bySub = st.sub ? byCat.filter(p => p.sub === st.sub) : byCat;
      let res = bySub.filter(p => [...st.tags].every(t => p.amen.includes(t)) && (!st.top || p.rating >= 4.5));
      res.sort(st.sort === "name" ? (a, b) => a.name.localeCompare(b.name) : byRank);
      const subKeys = Object.keys(subCounts).sort((a, b) => subCounts[b] - subCounts[a]);
      $("#subTabs").innerHTML = st.cat && subKeys.length > 1
        ? `<button class="stag ${!st.sub ? "on" : ""}" data-sub="">All ${CATEGORIES[st.cat].label.toLowerCase()} <small>${byCat.length}</small></button>` +
          subKeys.map(k => `<button class="stag ${st.sub === k ? "on" : ""}" data-sub="${esc(k)}">${esc(k)} <small>${subCounts[k]}</small></button>`).join("")
        : "";
      const cats = Object.keys(CATEGORIES).filter(c => list.some(p => p.cat === c));
      $("#catTabs").innerHTML = [["", "✨ All", list.length], ...cats.map(c => [c, CATEGORIES[c].icon + " " + CATEGORIES[c].label, list.filter(p => p.cat === c).length])]
        .map(([c, l, n]) => `<button class="ctab ${st.cat === c ? "on" : ""}" data-cat="${c}">${l} <small>${n}</small></button>`).join("");
      const tagCounts = {};
      bySub.forEach(p => p.amen.forEach(a => tagCounts[a] = (tagCounts[a] || 0) + 1));
      const tagKeys = Object.keys(tagCounts).sort((a, b) => tagCounts[b] - tagCounts[a]);
      $("#filters").innerHTML = `
        <div class="f-head"><h4>Filter by</h4><button class="f-toggle" id="fToggle" type="button">${st.tags.size + st.top ? `<b>${st.tags.size + st.top}</b>` : ""}Filters <i>▾</i></button></div>
        <label class="switch"><input type="checkbox" id="topOnly" ${st.top ? "checked" : ""}><span></span> Top rated only (4.5★+)</label>
        <label class="sel">Sort <select id="sortSel"><option value="rating">Highest rated</option><option value="name" ${st.sort === "name" ? "selected" : ""}>A → Z</option></select></label>
        <h4>Amenities & services</h4>
        <p class="muted small">Tap tags to find places offering all of them — e.g. a hotel where you can have lunch.</p>
        <div class="tag-cloud">${tagKeys.map(a => `<button class="tag ${st.tags.has(a) ? "on" : ""}" data-tag="${a}">${AMENITIES[a].icon} ${AMENITIES[a].label} <small>${tagCounts[a]}</small></button>`).join("")}</div>
        ${st.tags.size ? `<button class="link-btn" id="clearTags">Clear tags ✕</button>` : ""}`;
      $("#resultsBar").innerHTML = `<b class="rb-n">${res.length.toLocaleString()}</b> ${res.length === 1 ? "place" : "places"} ${st.tags.size ? `with ${[...st.tags].map(t => `<span class="tag on sm" data-tag="${t}">${AMENITIES[t].icon} ${AMENITIES[t].label} ✕</span>`).join(" ")}` : ""}`;
      $("#results").innerHTML = res.length ? res.slice(0, st.limit).map(placeCard).join("") : emptyState("🔍", "No places match these filters", "Try removing a tag or switching category.", `<button class="btn-orange" id="clearAll">Reset filters</button>`);
      $("#more").innerHTML = res.length > st.limit ? `<button class="more-btn" id="moreBtn">Show more <small>${(res.length - st.limit).toLocaleString()} left</small></button>` : "";
      const mb = $("#moreBtn"); if (mb) mb.onclick = () => { st.limit += 48; render(); };
      $$(".ctab").forEach(b => b.onclick = () => { st.cat = b.dataset.cat; st.sub = ""; st.limit = 48; sync(); render(); jumpToResults(); });
      $$(".stag").forEach(b => b.onclick = () => { st.sub = b.dataset.sub; st.limit = 48; sync(); render(); });
      $$("[data-tag]", app).forEach(b => b.onclick = () => { const t = b.dataset.tag; st.tags.has(t) ? st.tags.delete(t) : st.tags.add(t); sync(); render(); });
      $("#topOnly").onchange = e => { st.top = e.target.checked; sync(); render(); };
      $("#fToggle").onclick = () => $("#filters").classList.toggle("open");
      $("#sortSel").onchange = e => { st.sort = e.target.value; sync(); render(); };
      const ct = $("#clearTags"); if (ct) ct.onclick = () => { st.tags.clear(); sync(); render(); };
      const ca = $("#clearAll"); if (ca) ca.onclick = () => { st.tags.clear(); st.top = false; st.cat = ""; st.sub = ""; sync(); render(); };
      // keep the active tab in view sideways only (never scroll the page to it)
      const on = $(".ctab.on"), tb = $("#catTabs");
      if (on && tb.scrollWidth > tb.clientWidth + 2) tb.scrollTo({ left: on.offsetLeft - (tb.clientWidth - on.offsetWidth) / 2, behavior: "smooth" });
      $("#explorer").style.setProperty("--tabs-h", tb.offsetHeight + "px");
      afterRender($("#results"));
    };
    // after switching category, bring the top of the results into view if it scrolled away
    const jumpToResults = () => { const t = $("#explorer .cat-tabs"); if (t && t.getBoundingClientRect().top < 0) scrollTo({ top: $("#explorer").offsetTop + 60, behavior: "smooth" }); };
    render();
    const open = params.get("place"); if (open && PLACE[open]) openPlace(open);
  }

  // hero photo for a list: the best-ranked place whose photo is already known, else any with a Wikipedia title
  const heroWiki = list => (list.filter(p => p.wiki && PH.wiki[p.wiki]).sort(byRank)[0] || list.filter(p => p.wiki).sort(byRank)[0] || {}).wiki;
  const photoStack = (list, skipWiki) => { const l = list.filter(p => hasPhoto(p) && p.wiki !== skipWiki).sort(byRank).slice(0, 3); return l.length >= 2 ? l.map(p => ({ attrs: imgAttrs(p), label: p.name })) : []; };
  const emptyState = (icon, title, line, cta = "") => `<div class="empty"><span class="empty-ico">${icon}</span><h3>${title}</h3><p>${line}</p>${cta}</div>`;

  /* ---------------- LISTS: category / amenity / search / saved ---------------- */
  function listPage({ kicker, title, sub, crumbsArr, items, wiki, stateFilter = true, stateSel = "", subs = false, empty = "", top = "" }) {
    wiki = heroWiki(items) || wiki;
    app.innerHTML = `
      ${pageHero({ size: "mid", kicker, title, sub, wiki, crumbsArr, stack: photoStack(items, wiki), stats: items.length ? [[items.length, items.length === 1 ? "place" : "places"]] : [],
        ctas: items.length ? `<button class="btn-orange mag" data-scroll="#listTop">See the list ↓</button>` : "" })}
      <div class="container section list-sec" id="listTop">
        ${top}
        ${stateFilter ? `<div class="seg state-filter">${[["", "All Australia"], ...STATES.map(s => [s.code, s.abbr])].map(([c, l]) => `<button class="chip ${stateSel === c ? "on" : ""}" data-st="${c}">${l}</button>`).join("")}</div>` : ""}
        <div class="sub-tabs" id="subTabs"></div>
        <div class="results-bar" id="resultsBar"></div><div class="grid" id="results"></div><div id="more"></div></div>`;
    const st = { code: stateSel, sub: "", limit: 48, rated: false };
    const render = () => {
      const inState = items.filter(p => !st.code || REGION[p.region].state === st.code);
      const counts = {}; inState.forEach(p => counts[p.sub] = (counts[p.sub] || 0) + 1);
      if (st.sub && !counts[st.sub]) st.sub = "";
      const keys = Object.keys(counts).sort((a, b) => counts[b] - counts[a]);
      $("#subTabs").innerHTML = subs && keys.length > 1 ? `<button class="stag ${!st.sub ? "on" : ""}" data-sub="">All <small>${inState.length}</small></button>` + keys.map(k => `<button class="stag ${st.sub === k ? "on" : ""}" data-sub="${esc(k)}">${esc(k)} <small>${counts[k]}</small></button>`).join("") : "";
      const res = inState.filter(p => (!st.sub || p.sub === st.sub) && (!st.rated || p.rating != null)).sort(byRank);
      $("#resultsBar").innerHTML = items.length ? `<b class="rb-n">${res.length.toLocaleString()}</b> ${res.length === 1 ? "place" : "places"} <label class="switch inline"><input type="checkbox" id="ratedOnly" ${st.rated ? "checked" : ""}><span></span> Rated only</label>` : "";
      $("#results").innerHTML = res.length ? res.slice(0, st.limit).map(placeCard).join("") : (empty || emptyState("🧭", "Nothing found", "Try a broader search, another state, or a different category.", `<a class="btn-orange" href="#/">Back to the map</a>`));
      $("#more").innerHTML = res.length > st.limit ? `<button class="more-btn" id="moreBtn">Show more <small>${(res.length - st.limit).toLocaleString()} left</small></button>` : "";
      const mb = $("#moreBtn"); if (mb) mb.onclick = () => { st.limit += 48; render(); };
      $$(".stag").forEach(b => b.onclick = () => { st.sub = b.dataset.sub; st.limit = 48; render(); });
      const ro = $("#ratedOnly"); if (ro) ro.onchange = e => { st.rated = e.target.checked; st.limit = 48; render(); };
      afterRender($("#results"));
    };
    $$("[data-st]").forEach(b => b.onclick = () => { $$("[data-st]").forEach(x => x.classList.remove("on")); b.classList.add("on"); st.code = b.dataset.st; st.limit = 48; render(); });
    render();
  }
  const viewCat = (c, params) => !CATEGORIES[c] ? viewNotFound() : !allLoaded() ? whenReady(loadAll(), () => viewCat(c, params)) : listPage({ subs: true,
    kicker: `${CATEGORIES[c].icon} Category`, title: CATEGORIES[c].label, sub: `Top-rated ${CATEGORIES[c].label.toLowerCase()} across Australia — filter by state or style.`,
    crumbsArr: [["Australia", "#/"], [CATEGORIES[c].label]], items: PLACES.filter(p => p.cat === c),
    wiki: (PLACES.filter(p => p.cat === c && p.wiki).sort(byRank)[0] || {}).wiki, stateSel: params.get("state") || ""
  });
  const viewAmenity = a => !AMENITIES[a] ? viewNotFound() : !allLoaded() ? whenReady(loadAll(), () => viewAmenity(a)) : listPage({
    kicker: `${AMENITIES[a].icon} Must have`, title: AMENITIES[a].label, sub: `Every place in Australia offering ${AMENITIES[a].label.toLowerCase()}.`,
    crumbsArr: [["Australia", "#/"], [AMENITIES[a].label]], items: PLACES.filter(p => p.amen.includes(a)), wiki: "Bondi Icebergs Club"
  });
  function viewSearch(params) {
    if (!allLoaded()) return whenReady(loadAll(), () => viewSearch(params));
    const q = (params.get("q") || "").toLowerCase().trim(), w = (params.get("where") || "").toLowerCase().trim(), cat = CATEGORIES[params.get("cat")] ? params.get("cat") : "", amen = AMENITIES[params.get("amen")] ? params.get("amen") : "";
    let items = PLACES;
    if (w) {
      const st = STATES.find(s => s.name.toLowerCase() === w || s.abbr.toLowerCase() === w);
      const rg = REGIONS.find(r => r.name.toLowerCase() === w);
      if (st) items = items.filter(p => REGION[p.region].state === st.code);
      else if (rg) items = items.filter(p => regionIds(rg).includes(p.region));
      else items = items.filter(p => { const r = REGION[p.region]; return (r.name + " " + r.council + " " + STATE[r.state].name).toLowerCase().includes(w); });
    }
    if (cat) items = items.filter(p => p.cat === cat);
    if (amen) items = items.filter(p => p.amen.includes(amen));
    if (q) {
      const toks = q.split(/\s+/);
      items = items.filter(p => { const r = REGION[p.region]; const hay = [p.name, p.desc, p.sub, p.cuisine, p.addr, CATEGORIES[p.cat].label, r.name, r.council, STATE[r.state].name, ...p.amen.map(a => AMENITIES[a].label)].join(" ").toLowerCase(); return toks.every(t => hay.includes(t)); });
    }
    const label = [q && `“${esc(q)}”`, w && `in ${esc(params.get("where"))}`, cat && CATEGORIES[cat].label, amen && `with ${AMENITIES[amen].label}`].filter(Boolean).join(" ");
    const regionHit = REGIONS.find(r => r.name.toLowerCase() === (w || q));
    listPage({ subs: true, kicker: "🔎 Search", title: q ? params.get("q").trim() : w ? params.get("where").trim() : "Everything", sub: label ? `Results for ${label}` : "Everything across Australia",
      crumbsArr: [["Australia", "#/"], ["Search"]], items, stateFilter: !w, wiki: regionHit ? regionHit.wiki : "Great Barrier Reef",
      top: `<div class="search-top reveal">${searchBox({ q: params.get("q") || "", where: params.get("where") || "", cat, amen })}</div>`,
      empty: emptyState("🧭", "No matches — yet", `Nothing matched ${label || "that search"}. Try fewer words or another place.`, `<a class="btn-orange" href="#/cat/sight">Browse things to do</a>`) });
    bindSearch();
    if (regionHit) $("#resultsBar").insertAdjacentHTML("beforebegin", `<a class="jump" href="#/region/${regionHit.id}">Open the ${esc(regionHit.name)} guide <i>→</i></a>`);
  }
  const viewSaved = () => !allLoaded() ? whenReady(loadAll(), viewSaved) : listPage({ kicker: "♥ Your shortlist", title: "Saved places",
    sub: saved.size ? "Everything you've hearted — ready when you are." : "Tap ♡ on any place to save it here.",
    crumbsArr: [["Australia", "#/"], ["Saved"]], items: PLACES.filter(p => saved.has(p.id)), stateFilter: false, wiki: "Cradle Mountain",
    empty: emptyState("♡", "Nothing saved yet", "Tap the heart on any place and it lands here, ready for your trip.", `<a class="btn-orange" href="#/">Start exploring</a>`) });
  function viewNotFound() {
    app.innerHTML = `<section class="nf" data-mouse>
      <div class="nf-mega" data-wiki="Uluru" aria-hidden="true">404</div>
      <span class="ribbon">◉ 00.00° S · 000.00° E</span>
      <h1 class="display light">You've wandered into <em>the outback.</em></h1>
      <p>This page doesn't exist — but the rest of Australia does.</p>
      <div class="ph-cta"><a class="btn-orange mag" href="#/">Take me home →</a><a class="btn-glass" href="#/cat/sight">Things to do</a></div>
    </section>`;
  }

  /* ---------------- PLACE MODAL ---------------- */
  const modal = $("#modal");
  function openPlace(id) {
    const p = PLACE[id]; if (!p) return;
    const r = REGION[p.region], s = STATE[r.state];
    const sv = services(p), other = p.amen.filter(a => !AMENITIES[a].service);
    const nearby = PLACES.filter(x => x.region === p.region && x.id !== p.id && x.cat !== p.cat).sort(byRank).slice(0, 4);
    const sameTagged = PLACES.filter(x => x.id !== p.id && x.region === p.region && x.sub === p.sub).sort(byRank).slice(0, 4);
    const osmUrl = p.osm ? `https://www.openstreetmap.org/${{ n: "node", w: "way", r: "relation" }[p.id[4]]}/${p.id.slice(5)}` : "";
    modal.innerHTML = `
      <div class="modal-backdrop" data-close></div>
      <div class="modal-card" role="dialog" aria-modal="true" aria-label="${esc(p.name)}">
        <button class="modal-x" data-close aria-label="Close">✕</button>
        <div class="modal-img"><div class="modal-photo card-img" ${imgAttrs(p)} data-cat="${p.cat}" data-ico="${CATEGORIES[p.cat].icon}" style="--tint:${tint(p.name)}">${mono(p)}</div>
          <div class="modal-img-cap">${catTag(p.cat)}<h2>${esc(p.name)}</h2><p>📍 ${esc(r.name)} · ${esc(r.council)} · ${s.name}</p></div>
        </div>
        <div class="modal-body">
          <div class="modal-main">
            <div class="rating-row">
              ${p.rating != null
                ? `<span class="score lg">${p.rating.toFixed(1)}</span><span class="score-txt"><b>${ratingWord(p.rating)}</b><small>${p.reviews ? `Google · ${p.reviews.toLocaleString()} reviews` : "Indicative rating · verify live"}</small></span>`
                : `<span class="score lg none">–</span><span class="score-txt"><b>Not yet rated</b><small>${esc(p.sub)}</small></span>`}
              <span class="live-rating" id="liveRating">${CFG.GOOGLE_PLACES_API_KEY ? "Loading Google rating…" : `<a href="${mapsUrl(p)}" target="_blank" rel="noopener">See Google reviews ↗</a>`}</span>
              <span class="price lg">${esc(p.price)}</span>
            </div>
            <p class="lead">${esc(p.desc)}</p>
            ${p.addr || p.hours || p.web || p.phone ? `<div class="info-grid">
              ${p.addr ? `<div><span>📍</span><b>Address</b><p>${esc(p.addr)}</p></div>` : ""}
              ${p.hours ? `<div><span>🕒</span><b>Opening hours</b><p>${esc(p.hours).replace(/;\s*/g, "<br>")}</p></div>` : ""}
              ${p.phone ? `<div><span>📞</span><b>Phone</b><p><a href="tel:${esc(p.phone.replace(/[^+\d]/g, ""))}">${esc(p.phone)}</a></p></div>` : ""}
              ${p.web ? `<div><span>🌐</span><b>Website</b><p><a href="${esc(safeUrl(p.web))}" target="_blank" rel="noopener nofollow">${esc(p.web.replace(/^https?:\/\/(www\.)?/i, "").replace(/\/$/, ""))}</a></p></div>` : ""}
            </div>` : ""}
            ${osmUrl ? `<p class="muted small">Venue details from <a href="${osmUrl}" target="_blank" rel="noopener">OpenStreetMap</a> contributors — ratings come from Google once connected.</p>` : ""}

            ${sv.length ? `<h3>Services at this place</h3>
              <p class="muted small">You came for the ${CATEGORIES[p.cat].label.toLowerCase().replace(/s$/, "")} — here's what else ${esc(p.name)} offers.</p>
              <div class="service-grid">${sv.map(a => `<button class="service tilt" data-goto-tag="${a}"><span>${AMENITIES[a].icon}</span><b>${AMENITIES[a].label}</b><small>Find more in ${esc(r.name)} →</small></button>`).join("")}</div>` : ""}

            ${other.length ? `<h3>Amenities</h3><div class="tag-cloud">${other.map(a => `<button class="tag" data-goto-tag="${a}">${AMENITIES[a].icon} ${AMENITIES[a].label}</button>`).join("")}</div>` : ""}

            <div class="modal-actions">
              <a class="btn btn-primary" href="${mapsUrl(p)}" target="_blank" rel="noopener">Open in Google Maps ↗</a>
              <button class="btn btn-ghost" data-fav="${p.id}">${saved.has(p.id) ? "♥ Saved" : "♡ Save"}</button>
              <a class="btn btn-ghost" href="#/region/${r.id}" data-close>More in ${esc(r.name)}</a>
            </div>
          </div>
          <aside class="modal-side">
            ${sameTagged.length ? `<h4>More ${esc(p.sub.toLowerCase())} in ${esc(r.name)}</h4>${sameTagged.map(x => `<button class="mini" data-open="${x.id}"><span ${imgAttrs(x)}></span><b>${esc(x.name)}</b><small>${x.rating != null ? x.rating.toFixed(1) + "★" : "Not yet rated"}</small></button>`).join("")}` : ""}
            ${nearby.length ? `<h4>Also in ${esc(r.name)}</h4>${nearby.map(x => `<button class="mini" data-open="${x.id}"><span ${imgAttrs(x)}></span><b>${esc(x.name)}</b><small>${CATEGORIES[x.cat].icon} ${esc(x.sub)}${x.rating != null ? " · " + x.rating.toFixed(1) + "★" : ""}</small></button>`).join("")}` : ""}
          </aside>
        </div>
      </div>`;
    modal.hidden = false;
    requestAnimationFrame(() => modal.classList.add("open"));
    document.body.classList.add("no-scroll");
    hydrateImages(modal);
    $$("[data-goto-tag]", modal).forEach(b => b.onclick = () => { closeModal(); location.hash = `#/region/${r.id}?tags=${b.dataset.gotoTag}`; });
    $$("[data-open]", modal).forEach(b => b.onclick = () => openPlace(b.dataset.open));
    liveRating(p).then(g => {
      const el = $("#liveRating"); if (!el || !CFG.GOOGLE_PLACES_API_KEY) return;
      el.innerHTML = g && g.rating ? `<a href="${g.uri}" target="_blank" rel="noopener"><b>Google ${g.rating.toFixed(1)}★</b> · ${g.count?.toLocaleString() || 0} reviews · live ↗</a>`
        : `<a href="${mapsUrl(p)}" target="_blank" rel="noopener">See Google reviews ↗</a>`;
    });
  }
  function closeModal() {
    modal.classList.remove("open"); document.body.classList.remove("no-scroll");
    setTimeout(() => { if (!modal.classList.contains("open")) { modal.hidden = true; modal.innerHTML = ""; } }, 250);
  }
  modal.addEventListener("click", e => { if (e.target.closest("[data-close]")) closeModal(); });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && !modal.hidden) closeModal(); });

  /* ---------------- global delegation ---------------- */
  const toast = $("#toast"); let toastT;
  const say = msg => { toast.textContent = msg; toast.classList.add("on"); clearTimeout(toastT); toastT = setTimeout(() => toast.classList.remove("on"), 2300); };
  const restart = (el, cls) => { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); };
  let pendingMap = false;
  const scrollToEl = (el, off = 90, behavior = "smooth") => el && scrollTo({ top: el.getBoundingClientRect().top + scrollY - off, behavior });
  document.addEventListener("click", e => {
    const fav = e.target.closest("[data-fav]");
    if (fav) {
      e.preventDefault(); e.stopPropagation();
      const id = fav.dataset.fav; toggleSave(id);
      const on = saved.has(id);
      $$(`[data-fav="${id}"]`).forEach(b => { b.classList.toggle("on", on); b.textContent = b.classList.contains("fav") ? (on ? "♥" : "♡") : (on ? "♥ Saved" : "♡ Save"); if (on) restart(b, "pop"); });
      const badge = $("#savedCount"); if (badge) restart(badge, "bump");
      say(on ? `♥ ${PLACE[id] ? PLACE[id].name : "Place"} saved to your shortlist` : "Removed from your shortlist");
      return;
    }
    const sc = e.target.closest("[data-scroll]");
    if (sc) { e.preventDefault(); scrollToEl($(sc.dataset.scroll), sc.dataset.off != null ? +sc.dataset.off : 90); return; }
    const sn = e.target.closest("[data-scroll-next]");
    if (sn) { scrollToEl(sn.closest("section").nextElementSibling, 70); return; }
    if (e.target.closest("#toTop")) { scrollTo({ top: 0, behavior: "smooth" }); return; }
    const mp = e.target.closest("[data-map]");
    if (mp) {
      e.preventDefault(); document.body.classList.remove("menu-open");
      if (document.body.classList.contains("home")) scrollToEl($(".map-section"), 70);
      else { pendingMap = true; location.hash = "#/"; }
      return;
    }
    const card = e.target.closest("[data-place]");
    if (card) { openPlace(card.dataset.place); return; }
  });
  document.addEventListener("keydown", e => {
    if (e.key === "Enter" && e.target.matches("[data-place]")) openPlace(e.target.dataset.place);
    if ((e.key === "ArrowRight" || e.key === "ArrowLeft") && modal.hidden && !e.target.closest("input, select, textarea, .carousel, .postcards")) {
      const sl = $(".slider:not(.off)"); if (sl && sl._step) sl._step(e.key === "ArrowRight" ? 1 : -1);
    }
  });

  /* ---------------- motion ---------------- */
  const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } }), { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
  function afterRender(root = app) {
    splitWords(root);
    $$(".reveal:not(.in)", root).forEach(n => io.observe(n));
    $$("[data-count]:not(.counted)", root).forEach(n => { n.classList.add("counted"); countIO.observe(n); });
    bindRails(root);
    hydrateImages(root);
  }

  // card tilt (delegated)
  let tiltEl = null, tiltRect = null, tiltEv = null, tiltRaf = 0;
  document.addEventListener("pointermove", e => {
    if (reduce || e.pointerType === "touch") return;
    tiltEv = e;
    if (tiltRaf) return;
    tiltRaf = requestAnimationFrame(() => {
      tiltRaf = 0;
      const ev = tiltEv, t = ev.target.closest && ev.target.closest(".tilt");
      if (tiltEl && tiltEl !== t) { tiltEl.style.transform = ""; tiltEl = null; }
      if (!t || drag.moved) return;
      if (tiltEl !== t) { tiltEl = t; tiltRect = t.getBoundingClientRect(); }
      const b = tiltRect, x = (ev.clientX - b.left) / b.width - .5, y = (ev.clientY - b.top) / b.height - .5;
      t.style.transform = `perspective(900px) rotateY(${x * 7}deg) rotateX(${-y * 7}deg) translateY(-6px)`;
      t.style.setProperty("--mx", (x + .5) * 100 + "%"); t.style.setProperty("--my", (y + .5) * 100 + "%");
    });
  }, { passive: true });
  addEventListener("scroll", () => { if (tiltEl) { tiltEl.style.transform = ""; tiltEl = null; } }, { passive: true });
  document.addEventListener("pointerleave", () => { if (tiltEl) tiltEl.style.transform = ""; });

  // pointer position → --cx/--cy on heroes (floating photo stacks), and magnetic buttons
  let mmRaf = 0, mmE = null, magEl = null;
  document.addEventListener("pointermove", e => {
    if (reduce || e.pointerType !== "mouse") return;
    mmE = e;
    if (mmRaf) return;
    mmRaf = requestAnimationFrame(() => {
      mmRaf = 0;
      const cx = (mmE.clientX / innerWidth - .5).toFixed(3), cy = (mmE.clientY / innerHeight - .5).toFixed(3);
      $$("[data-mouse]").forEach(n => { n.style.setProperty("--cx", cx); n.style.setProperty("--cy", cy); });
      const m = mmE.target.closest && mmE.target.closest(".mag");
      if (magEl && magEl !== m) { magEl.style.translate = ""; magEl = null; }
      if (m) { const b = m.getBoundingClientRect(); magEl = m; m.style.translate = `${((mmE.clientX - b.left) / b.width - .5) * 14}px ${((mmE.clientY - b.top) / b.height - .5) * 10}px`; }
    });
  }, { passive: true });

  /* ---------------- page transitions ---------------- */
  const curtain = $("#curtain");
  let cT1 = 0, cT2 = 0, booted = false;
  function routeLabel() {
    const [path] = (location.hash.slice(1) || "/").split("?");
    const [a, b] = path.split("/").filter(Boolean);
    if (!a) return "Australia";
    if (a === "state" && STATE[b]) return STATE[b].name;
    if (a === "region" && REGION[b]) return REGION[b].name;
    if (a === "place") return PLACE[b] ? PLACE[b].name : "One moment";
    if (a === "cat" && CATEGORIES[b]) return CATEGORIES[b].label;
    if (a === "amenity" && AMENITIES[b]) return AMENITIES[b].label;
    if (a === "search") return "Searching";
    if (a === "saved") return "Your shortlist";
    return "Off the map";
  }
  function navigate() {
    if (reduce || !booted) return route();
    clearTimeout(cT1); clearTimeout(cT2);
    $("#curtainLabel").textContent = routeLabel();
    curtain.classList.remove("out"); curtain.classList.add("in");
    cT1 = setTimeout(() => {
      app.classList.add("via");
      route();
      curtain.classList.add("out");
      cT2 = setTimeout(() => curtain.classList.remove("in", "out"), 800);
    }, 560);
  }

  /* ---------------- router ---------------- */
  function route() {
    const h = location.hash.slice(1) || "/";
    const [path, qs] = h.split("?");
    const params = new URLSearchParams(qs || "");
    const parts = path.split("/").filter(Boolean);
    routeId++;
    timers.forEach(f => f()); timers = [];
    closeModalSilently();
    document.body.classList.remove("menu-open");
    document.body.className = document.body.className.replace(/\bpage-\S+/g, "").trim();
    document.body.classList.add("page-" + (parts[0] || "home"));
    document.body.classList.toggle("home", !parts.length);
    document.title = (parts.length ? routeLabel() + " · " : "") + BRAND + " — Discover every corner of Australia";
    if (!parts.length) viewHome();
    else if (parts[0] === "state") viewState(parts[1]);
    else if (parts[0] === "region") viewRegion(parts[1], params);
    else if (parts[0] === "place" && !PLACE[parts[1]] && !allLoaded()) whenReady(loadAll(), route);
    else if (parts[0] === "place" && PLACE[parts[1]]) { viewRegion(PLACE[parts[1]].region, new URLSearchParams()); openPlace(parts[1]); }
    else if (parts[0] === "cat") viewCat(parts[1], params);
    else if (parts[0] === "amenity") viewAmenity(parts[1]);
    else if (parts[0] === "search") viewSearch(params);
    else if (parts[0] === "saved") viewSaved();
    else viewNotFound();
    $$(".nav a").forEach(a => a.classList.toggle("on", "#" + path === a.getAttribute("href")));
    scrollTo({ top: 0, behavior: "instant" });
    afterRender(app);
    if (pendingMap && !parts.length) { pendingMap = false; scrollToEl($(".map-section"), 70, "instant"); }
    lastY = scrollY;
    scrollFx();
    booted = true;
  }
  function closeModalSilently() { if (!modal.hidden) { modal.classList.remove("open"); modal.hidden = true; modal.innerHTML = ""; document.body.classList.remove("no-scroll"); } }
  addEventListener("hashchange", navigate);
  $("#menuBtn").onclick = () => document.body.classList.toggle("menu-open");
  $$(".nav a").forEach(a => a.addEventListener("click", () => document.body.classList.remove("menu-open")));
  const foot = $(".footer");
  hydrateImages(foot);
  $$(".footer-grid, .foot-mark", foot).forEach(n => io.observe(n));
  updateSavedCount();
  route();
})();
