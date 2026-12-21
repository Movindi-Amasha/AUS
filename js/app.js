/* AusTrip — app: routing, views, filtering, place modal, images, 3D effects */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const slug = s => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
  const app = $("#app");
  const CFG = window.AUSTRIP_CONFIG || {};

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
    app.innerHTML = `<div class="container section"><div class="loading"><span class="spinner"></span> Loading venues…</div></div>`;
    promise.then(() => { if (my === routeId) { rerender(); afterRender(app); cacheFx(); } });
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

  function placeCard(p, i = 0) {
    const r = REGION[p.region];
    const sv = services(p).slice(0, 5);
    return `<article class="card place-card tilt reveal" style="--d:${(i % 8) * 60}ms" data-place="${p.id}" tabindex="0">
      <div class="card-img" ${imgAttrs(p)} data-ico="${CATEGORIES[p.cat].icon}">
        <span class="cat-badge">${CATEGORIES[p.cat].icon} ${esc(p.sub)}</span>${repTag(p)}
        <button class="fav ${saved.has(p.id) ? "on" : ""}" data-fav="${p.id}" aria-label="Save">${saved.has(p.id) ? "♥" : "♡"}</button>
      </div>
      <div class="card-body">
        <h3>${esc(p.name)}</h3>
        <p class="card-loc">📍 ${esc(where(p))}</p>
        <p class="card-desc">${esc(p.desc)}</p>
        ${sv.length ? `<div class="also">Also here: ${sv.map(a => `<span title="${AMENITIES[a].label}">${AMENITIES[a].icon}</span>`).join("")}</div>` : ""}
        <div class="card-foot">
          ${p.rating != null
            ? `<span class="score">${p.rating.toFixed(1)}</span><span class="score-txt"><b>${ratingWord(p.rating)}</b><small>${p.reviews ? `Google · ${p.reviews.toLocaleString()} reviews` : "Indicative ★ rating"}</small></span>`
            : `<span class="score none">–</span><span class="score-txt"><b>Not yet rated</b><small>${p.hours ? "Opening hours listed" : "Details from OpenStreetMap"}</small></span>`}
          <span class="price">${esc(p.price)}</span>
        </div>
      </div>
    </article>`;
  }
  function regionCard(r, i = 0) {
    const n = countIn(r.id), kids = (CHILDREN[r.id] || []).length;
    return `<a class="card region-card tilt reveal" style="--d:${(i % 8) * 60}ms" href="#/region/${r.id}">
      <div class="card-img tall" data-wiki="${esc(r.wiki)}"><span class="cat-badge">${STATE[r.state].abbr}</span></div>
      <div class="card-body"><h3>${esc(r.name)}</h3><p class="card-loc">${esc(r.council)}</p>
      <p class="card-desc">${esc(r.blurb)}</p>
      <p class="muted small">${n} places${kids ? ` · ${kids} councils & suburbs` : ""}</p></div></a>`;
  }
  const crumbs = items => `<nav class="crumbs">${items.map((it, i) => i < items.length - 1 ? `<a href="${it[1]}">${esc(it[0])}</a><span>›</span>` : `<b>${esc(it[0])}</b>`).join("")}</nav>`;
  function carousel(title, sub, html, link) {
    return `<section class="section reveal" data-p><div class="section-head"><div><h2>${title}</h2>${sub ? `<p class="muted">${sub}</p>` : ""}</div>
      ${link ? `<a class="see-all" href="${link}">See all →</a>` : ""}</div>
      <div class="carousel-wrap"><button class="car-btn prev" aria-label="Previous">‹</button><div class="carousel">${html}</div><button class="car-btn next" aria-label="Next">›</button></div></section>`;
  }

  /* ---------------- HOME (cinematic, story-style) ---------------- */
  const SLIDES = [
    ["Sydney", "Harbour city · New South Wales", "Sydney Opera House", "Sails, ferries and golden beaches — the harbour that made a nation fall in love.", "#/region/greater-sydney"],
    ["Uluru", "Red centre · Northern Territory", "Uluru", "A sacred monolith glowing red at sunset in the ancient heart of the continent.", "#/region/uluru"],
    ["The Reef", "Tropical north · Queensland", "Great Barrier Reef", "2,300 km of coral, turtles and turquoise water — the world's largest living structure.", "#/region/cairns"],
    ["Great Ocean Rd", "Shipwreck coast · Victoria", "The Twelve Apostles", "Limestone giants rising from the Southern Ocean on one of the world's great drives.", "#/region/great-ocean-road"],
    ["Tasmania", "Wild island · Tasmania", "Cradle Mountain", "Glacial lakes, alpine trails and wombats on the doorstep of the wilderness.", "#/state/tas"],
    ["Whitsundays", "Island hopping · Queensland", "Whitehaven Beach", "Silica-white sand swirling into blue at the heart of the Coral Sea.", "#/region/whitsundays"]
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
  let homeTimer = 0;
  function viewHome() {
    clearInterval(homeTimer);
    const topFood = PLACES.filter(p => p.cat === "food" && p.rating >= 4.5).sort((a, b) => b.rating - a.rating).slice(0, 14);
    const stays = PLACES.filter(p => p.cat === "stay" && p.amen.includes("pool") && p.amen.includes("rest")).sort((a, b) => b.rating - a.rating).slice(0, 12);
    const postcards = ["greater-sydney", "greater-melbourne", "cairns", "uluru", "great-ocean-road", "hobart", "margaret-river", "barossa", "whitsundays", "byron-bay", "broome", "canberra"].map(id => REGION[id]).filter(Boolean);
    const total = (PLACES.length + Object.values(VCOUNT).reduce((x, y) => x + y, 0));
    const polaroids = ["Quokka", "Bondi Beach", "Koala", "Sydney Harbour Bridge", "Uluru", "Great Barrier Reef", "Kangaroo", "Twelve Apostles", "Daintree Rainforest", "Flinders Street railway station", "Wineglass Bay", "Rottnest Island"];
    const ll = r => `${Math.abs(r.lat).toFixed(2)}° S · ${r.lon.toFixed(2)}° E`;
    app.innerHTML = `
      <section class="intro-pin" data-p="pin"><section class="intro">
        <div class="intro-rings"></div>
        <div class="intro-coords">◉ SYDNEY 33.87° S · 151.21° E</div>
        <p class="intro-kicker"><span>G'day</span> · Welcome to</p>
        <h1 class="mega" data-wiki="Great Barrier Reef">AUSTRALIA</h1>
        <p class="intro-tags">01 / 08 · <b>Uluru</b> · Reef · Outback · Coast</p>
        <div class="pass reveal">
          <div class="pass-main">
            <small>Boarding pass · AusTrip Air</small>
            <div class="pass-route"><b>YOU</b><span class="pass-plane">✈</span><b class="pass-to">SYD</b></div>
            <div class="pass-meta"><span><small>Passenger</small>Curious traveller</span><span><small>Gate</small>Down Under</span><span><small>Seat</small>Window</span><span><small>Places</small><span data-count="${total}">0</span></span></div>
          </div>
          <a class="pass-stub" href="#slider">Board<br>now ↓</a>
        </div>
        <span class="intro-roo">🦘</span><span class="intro-koala">🐨</span>
        <div class="scroll-hint">Scroll to board<i></i></div>
      </section></section>

      <section class="slider" id="slider" data-p>
        ${SLIDES.map((s, i) => `<div class="slide ${i ? "" : "on"}" data-wiki="${esc(s[2])}">
          <div class="slide-shade"></div>
          <div class="slide-txt container">
            <span class="ribbon">${esc(s[1])}</span>
            <h2 class="slide-title" aria-label="${esc(s[0])}">${[...s[0]].map((c, k) => c === " " ? " " : `<span class="ch" aria-hidden="true" style="--c:${k}">${esc(c)}</span>`).join("")}</h2>
            <p>${esc(s[3])}</p>
            <div class="slide-cta"><a class="btn-orange" href="${s[4]}">Explore destination →</a><a class="btn-glass" href="#/cat/sight">Discover tours</a></div>
          </div></div>`).join("")}
        <div class="slide-num">0<b id="slideNum">1</b></div>
        <div class="thumbs container">${SLIDES.map((s, i) => `<button class="thumb ${i ? "" : "on"}" data-i="${i}"><span data-wiki="${esc(s[2])}"></span><small>0${i + 1}</small><b>${esc(s[0])}</b><i></i></button>`).join("")}</div>
      </section>

      <section class="sides container">
        <div class="reveal">
          <span class="ribbon">◎ Our philosophy</span>
          <h2 class="display">Discover the <em>many sides</em> of Australia.</h2>
          <p class="muted">At AusTrip, travel is about more than beautiful places. It's the people, the flavours and the moments in between. Pick a side, or let us weave them all into one journey.</p>
          <ol class="side-list">${SIDES.map((s, i) => `<li class="${i ? "" : "on"}" data-i="${i}"><a href="${s[3]}"><small>0${i + 1}</small><b>${s[0]}</b><span>${s[2]}</span></a></li>`).join("")}</ol>
        </div>
        <div class="side-photo-wrap" data-p>
          <div class="stamp">AUSTRIP · EST 2026 · AUSTRIP ·</div>
          ${SIDES.map((s, i) => `<div class="side-photo ${i ? "" : "on"}" data-wiki="${esc(s[1])}"></div>`).join("")}
        </div>
      </section>

      <section class="section container map-section">
        <div class="reveal"><span class="ribbon">◉ Australia on the map</span>
          <h2 class="display">Click a state, <em>find your trip.</em></h2>
          <p class="muted">Drill from state to city to suburb — and see everything to do there.</p></div>
        <div class="map-duo" data-p><div id="homeMap" class="map-host"></div></div>
      </section>

      <section class="senses container" data-p>
        <div class="senses-head reveal">
          <div><span class="ribbon">◎ Extraordinary encounters</span>
          <h2 class="display">Experience <em>Australia</em><br>with every sense.</h2>
          <p class="muted">Ocean pools, koala cuddles, cellar doors and the southern sky. Pick the moments that make your journey.</p></div>
          <div class="senses-count"><b id="senseNum">01</b>/0${SENSES.length}</div>
        </div>
        <div class="panels reveal">${SENSES.map((s, i) => `<a class="panel ${i ? "" : "on"}" style="--i:${i}" data-i="${i}" href="#/cat/${s[2]}" data-wiki="${esc(s[1])}">
          <span class="panel-n">0${i + 1}</span><span class="panel-v">${esc(s[0])}</span>
          <div class="panel-body"><span class="tag">${CATEGORIES[s[2]].icon} ${CATEGORIES[s[2]].label}</span><h3>${esc(s[0])}</h3>
          <p><b data-count="${PLACES.filter(p => p.cat === s[2]).length}">0</b> hand-picked places across the country.</p><span class="btn-orange sm">Explore →</span></div></a>`).join("")}</div>
      </section>

      <div class="marquee" data-p><div class="mq mq1"><div>${"Reef Diving ✦ Outback Safaris ✦ Coastal Drives ✦ Wine Trails ✦ Whale Watching ✦ Rainforest Walks ✦ ".repeat(3)}</div></div>
        <div class="mq mq2"><div>${"Your Journey ✦ Our Island Continent ✦ Down Under ✦ Since Forever ✦ ".repeat(4)}</div></div></div>

      <section class="postcards-sec" data-p><div class="pc-inner">
        <div class="container"><span class="ribbon blue">◉ Australia on the map</span>
          <h2 class="display">Explore the country,<br><em class="blue">one postcard at a time.</em></h2>
          <p class="muted">From the tip of Cape York to the wild south of Tasmania — see what Australia's landscapes really are.</p></div>
        <div class="postcards">${postcards.map((r, i) => `<a class="postcard" style="--i:${i}" href="#/region/${r.id}" data-wiki="${esc(r.wiki)}">
          <div class="pc-top"><b>${String(i + 1).padStart(2, "0")}</b><small>${ll(r)}</small></div>
          <div class="pc-bot"><small>◉ ${esc(STATE[r.state].name)}</small><h3>${esc(r.name)}</h3><span class="tag"><span data-count="${countIn(r.id)}">0</span> places</span><i>↗</i></div></a>`).join("")}</div>
        <div class="pc-nav container"><button class="pc-btn" data-d="-1" aria-label="Previous postcards">‹</button><div class="pc-progress"><i></i></div><button class="pc-btn" data-d="1" aria-label="Next postcards">›</button></div>
      </div></section>

      <div class="container">
        ${carousel("Featured <em>tables</em>", "Top-rated restaurants · 4.5★+", topFood.map(placeCard).join(""), "#/cat/food")}
        ${carousel("Stays that <em>do more</em>", "Hotels with a pool <i>and</i> a restaurant", stays.map(placeCard).join(""), "#/amenity/pool")}
      </div>

      <section class="smiles" data-p>
        <div class="container">
          <div class="reveal"><span class="ribbon">♥ Moments down under</span>
          <h2 class="display light">Smiles across <em>the country</em></h2>
          <p>Real moments from travellers who explored Australia with AusTrip.</p></div>
          <div class="polaroids" data-p>${polaroids.map((w, i) => `<figure class="polaroid reveal" style="--k:${i % 3};--r:${[-3, 2, -1, 3, -2, 1][i % 6]}deg;--d:${i * 40}ms;--tape:${["#f7b500", "#5ec2c9", "#f26a21", "#8bc34a"][i % 4]}"><div data-wiki="${esc(w)}"></div><figcaption>${esc(w.replace(/ \(.*\)/, ""))}</figcaption></figure>`).join("")}</div>
        </div>
      </section>

      <section class="plan" data-p>
        <div class="container plan-inner reveal">
          <div><span class="ribbon">G'day · Welcome</span><h2 class="display light">Let's plan<br>something <em>unforgettable.</em></h2></div>
          <div class="plan-search">${searchBox()}</div>
        </div>
      </section>`;

    // slider
    const slides = $$(".slide"), thumbs = $$(".thumb");
    let cur = 0;
    const go = i => { cur = (i + slides.length) % slides.length;
      slides.forEach((s, k) => s.classList.toggle("on", k === cur)); thumbs.forEach((t, k) => t.classList.toggle("on", k === cur));
      $("#slideNum").textContent = cur + 1; };
    thumbs.forEach(t => t.onclick = () => { go(+t.dataset.i); clearInterval(homeTimer); homeTimer = setInterval(tick, 6000); });
    const tick = () => { if (!document.body.contains(slides[0])) return clearInterval(homeTimer); go(cur + 1); };
    homeTimer = setInterval(tick, 6000);
    // many sides
    $$(".side-list li").forEach(li => li.onmouseenter = () => {
      $$(".side-list li").forEach(x => x.classList.toggle("on", x === li));
      $$(".side-photo").forEach((p, k) => p.classList.toggle("on", k === +li.dataset.i));
    });
    // senses panels
    $$(".panel").forEach(p => p.onmouseenter = () => {
      $$(".panel").forEach(x => x.classList.toggle("on", x === p));
      $("#senseNum").textContent = "0" + (+p.dataset.i + 1);
    });
    AusMap.create($("#homeMap"), {
      regions: REGIONS, states: STATES,
      onOpenRegion: r => location.hash = "#/region/" + r.id,
      onOpenState: s => location.hash = "#/state/" + s.code
    });
    bindSearch();
    splitWords(app);
    io.observe($(".side-photo-wrap"));
    $$("[data-count]", app).forEach(n => countIO.observe(n));
    const strip = $(".postcards"), prog = $(".pc-progress i");
    strip.addEventListener("scroll", () => { prog.style.transform = `scaleX(${strip.scrollLeft / Math.max(1, strip.scrollWidth - strip.clientWidth)})`; }, { passive: true });
    $$(".pc-btn").forEach(b => b.onclick = () => strip.scrollBy({ left: b.dataset.d * strip.clientWidth * .8, behavior: "smooth" }));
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
  function velFx() {
    vel *= .88;
    document.documentElement.style.setProperty("--v", Math.abs(vel) < .005 ? 0 : vel.toFixed(3));
    vRaf = Math.abs(vel) < .005 ? 0 : requestAnimationFrame(velFx);
  }
  function scrollFx() {
    pRaf = 0;
    const vh = innerHeight, y = scrollY;
    bar.style.transform = `scaleX(${y / Math.max(1, document.documentElement.scrollHeight - vh)})`;
    const hd = $("#header");
    hd.classList.toggle("hide", y > 300 && y > lastY + 2 && !document.body.classList.contains("menu-open"));
    if (y < lastY - 2 || y < 300) hd.classList.remove("hide");
    if (!reduce) { vel = Math.max(-1, Math.min(1, vel * .6 + (y - lastY) / 90 * .4)); if (!vRaf) vRaf = requestAnimationFrame(velFx); }
    lastY = y;
    if (reduce) return;
    $$("[data-p]").forEach(el => {
      const r = el.getBoundingClientRect();
      if (r.bottom < -vh || r.top > vh * 2) return;
      const p = el.dataset.p === "pin" ? -r.top / Math.max(1, r.height - vh) : (vh - r.top) / (vh + r.height);
      el.style.setProperty("--p", Math.min(1, Math.max(0, p)).toFixed(4));
    });
  }
  addEventListener("scroll", () => { if (!pRaf) pRaf = requestAnimationFrame(scrollFx); }, { passive: true });

  function searchBox(q = "") {
    const opts = [...STATES.map(s => s.name), ...REGIONS.map(r => r.name)];
    return `<form class="search-card" id="searchForm" autocomplete="off">
      <div class="search-tabs" role="tablist">
        ${[["", "🔎 Everything"], ["stay", "🏨 Stays"], ["sight", "🏛️ Things to do"], ["food", "🍽️ Restaurants"], ["wine", "🍷 Wineries"], ["pool", "🏊 Pools"]]
          .map(([c, l], i) => `<button type="button" class="stab ${i === 0 ? "on" : ""}" data-cat="${c}">${l}</button>`).join("")}
      </div>
      <div class="search-fields">
        <label class="field"><span class="f-ico">📍</span><span class="f-txt"><small>Where to?</small>
          <input name="where" list="whereList" placeholder="Victoria, Footscray, Cairns…" value=""></span></label>
        <datalist id="whereList">${opts.map(o => `<option value="${esc(o)}">`).join("")}</datalist>
        <label class="field"><span class="f-ico">✨</span><span class="f-txt"><small>What?</small>
          <input name="q" placeholder="pho, botanic garden, zoo…" value="${esc(q)}"></span></label>
        <label class="field"><span class="f-ico">✔️</span><span class="f-txt"><small>Must have</small>
          <select name="amen"><option value="">Any amenity</option>${Object.entries(AMENITIES).map(([k, a]) => `<option value="${k}">${a.icon} ${a.label}</option>`).join("")}</select></span></label>
        <input type="hidden" name="cat" value="">
        <button class="btn btn-primary btn-search" type="submit">Search</button>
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
    const best = all.filter(p => p.rating >= 4.6).sort((a, b) => b.rating - a.rating).slice(0, 14);
    app.innerHTML = `
      <section class="page-hero"><div class="page-hero-bg layer" data-depth="0.3" data-wiki="${esc(s.wiki)}"></div><div class="hero-shade"></div>
        <div class="container page-hero-inner">${crumbs([["Australia", "#/"], [s.name]])}
          <h1>${s.name}</h1><p>${s.tagline}</p>
          <div class="hero-stats"><span><b>${tops.length}</b> regions</span><span><b>${all.length}</b> places</span><span><b>${s.capital}</b> capital</span></div></div></section>
      <section class="section container"><div id="stateMap" class="map-host reveal"></div></section>
      <div class="container">
        <section class="section"><div class="section-head reveal"><div><h2>Regions, cities & councils</h2></div></div>
          <div class="grid">${tops.map(regionCard).join("")}</div></section>
        ${carousel(`Best of ${s.name}`, "Rated 4.6★ and above", best.map(placeCard).join(""))}
        <section class="section"><div class="section-head reveal"><div><h2>Browse by category</h2></div></div>
          <div class="chips-row">${Object.keys(CATEGORIES).filter(c => all.some(p => p.cat === c)).map(c => `<a class="chip big" href="#/cat/${c}?state=${code}">${CATEGORIES[c].icon} ${CATEGORIES[c].label} <small>${all.filter(p => p.cat === c).length}</small></a>`).join("")}</div></section>
      </div>`;
    AusMap.create($("#stateMap"), { regions: REGIONS, states: STATES, startState: code,
      onOpenRegion: r => location.hash = "#/region/" + r.id, onOpenState: () => window.scrollTo({ top: $(".grid").offsetTop - 120, behavior: "smooth" }) });
  }

  /* ---------------- REGION (with tag filters) ---------------- */
  function viewRegion(id, params) {
    const r = REGION[id]; if (!r) return viewNotFound();
    if (!loaded[r.state]) return whenReady(loadState(r.state), () => viewRegion(id, params));
    const s = STATE[r.state], parent = r.parent && REGION[r.parent], kids = CHILDREN[r.id] || [];
    const list = placesIn(r);
    const st = { limit: 48, sub: params.get("sub") || "", cat: params.get("cat") || "", tags: new Set((params.get("tags") || "").split(",").filter(Boolean)), top: params.get("top") === "1", sort: params.get("sort") || "rating" };
    app.innerHTML = `
      <section class="page-hero"><div class="page-hero-bg layer" data-depth="0.3" data-wiki="${esc(r.wiki)}"></div><div class="hero-shade"></div>
        <div class="container page-hero-inner">${crumbs([["Australia", "#/"], [s.name, "#/state/" + s.code], ...(parent ? [[parent.name, "#/region/" + parent.id]] : []), [r.name]])}
          <h1>${esc(r.name)}</h1><p>${esc(r.blurb)}</p>
          <div class="hero-stats"><span>🏛️ <b>${esc(r.council)}</b></span><span><b>${list.length}</b> places</span>
          <a class="btn btn-light btn-sm" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(r.name + " " + s.name + " Australia")}">View on Google Maps ↗</a></div></div></section>
      <div class="container">
        ${kids.length ? `<section class="section"><div class="section-head"><div><h2>Councils & suburbs in ${esc(r.name)}</h2></div></div>
          <div class="sub-regions">${kids.map(k => `<a class="sub-pill tilt" href="#/region/${k.id}"><span data-wiki="${esc(k.wiki)}"></span><b>${esc(k.name)}</b><small>${esc(k.council)} · ${countIn(k.id)}</small></a>`).join("")}</div></section>` : ""}
        <section class="section explorer">
          <div class="cat-tabs" id="catTabs"></div>
          <div class="sub-tabs" id="subTabs"></div>
          <div class="explorer-body">
            <aside class="filters glass" id="filters"></aside>
            <div><div class="results-bar" id="resultsBar"></div><div class="grid" id="results"></div><div id="more"></div></div>
          </div>
        </section>
      </div>`;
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
        <h4>Filter by</h4>
        <label class="switch"><input type="checkbox" id="topOnly" ${st.top ? "checked" : ""}><span></span> Top rated only (4.5★+)</label>
        <label class="sel">Sort <select id="sortSel"><option value="rating">Highest rated</option><option value="name" ${st.sort === "name" ? "selected" : ""}>A → Z</option></select></label>
        <h4>Amenities & services</h4>
        <p class="muted small">Tap tags to find places offering all of them — e.g. a hotel where you can have lunch.</p>
        <div class="tag-cloud">${tagKeys.map(a => `<button class="tag ${st.tags.has(a) ? "on" : ""}" data-tag="${a}">${AMENITIES[a].icon} ${AMENITIES[a].label} <small>${tagCounts[a]}</small></button>`).join("")}</div>
        ${st.tags.size ? `<button class="link-btn" id="clearTags">Clear tags ✕</button>` : ""}`;
      $("#resultsBar").innerHTML = `<b>${res.length}</b> ${res.length === 1 ? "place" : "places"} ${st.tags.size ? `with ${[...st.tags].map(t => `<span class="tag on sm" data-tag="${t}">${AMENITIES[t].icon} ${AMENITIES[t].label} ✕</span>`).join(" ")}` : ""}`;
      $("#results").innerHTML = res.length ? res.slice(0, st.limit).map(placeCard).join("") : `<div class="empty">No places match these filters. <button class="link-btn" id="clearAll">Reset filters</button></div>`;
      $("#more").innerHTML = res.length > st.limit ? `<button class="btn btn-ghost more-btn" id="moreBtn">Show more · ${res.length - st.limit} left</button>` : "";
      const mb = $("#moreBtn"); if (mb) mb.onclick = () => { st.limit += 48; render(); };
      $$(".ctab").forEach(b => b.onclick = () => { st.cat = b.dataset.cat; st.sub = ""; st.limit = 48; sync(); render(); });
      $$(".stag").forEach(b => b.onclick = () => { st.sub = b.dataset.sub; st.limit = 48; sync(); render(); });
      $$("[data-tag]", app).forEach(b => b.onclick = () => { const t = b.dataset.tag; st.tags.has(t) ? st.tags.delete(t) : st.tags.add(t); sync(); render(); });
      $("#topOnly").onchange = e => { st.top = e.target.checked; sync(); render(); };
      $("#sortSel").onchange = e => { st.sort = e.target.value; sync(); render(); };
      const ct = $("#clearTags"); if (ct) ct.onclick = () => { st.tags.clear(); sync(); render(); };
      const ca = $("#clearAll"); if (ca) ca.onclick = () => { st.tags.clear(); st.top = false; st.cat = ""; st.sub = ""; sync(); render(); };
      afterRender($("#results"));
    };
    render();
    const open = params.get("place"); if (open && PLACE[open]) openPlace(open);
  }

  /* ---------------- LISTS: category / amenity / search / saved ---------------- */
  function listPage({ title, sub, crumbsArr, items, wiki, stateFilter = true, stateSel = "", subs = false }) {
    app.innerHTML = `
      <section class="page-hero short"><div class="page-hero-bg layer" data-depth="0.3" data-wiki="${esc(wiki || "Great Barrier Reef")}"></div><div class="hero-shade"></div>
        <div class="container page-hero-inner">${crumbs(crumbsArr)}<h1>${title}</h1><p>${sub}</p></div></section>
      <div class="container section">
        ${stateFilter ? `<div class="chips-row state-filter">${[["", "All Australia"], ...STATES.map(s => [s.code, s.abbr])].map(([c, l]) => `<button class="chip ${stateSel === c ? "on" : ""}" data-st="${c}">${l}</button>`).join("")}</div>` : ""}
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
      $("#resultsBar").innerHTML = `<b>${res.length.toLocaleString()}</b> places <label class="switch inline"><input type="checkbox" id="ratedOnly" ${st.rated ? "checked" : ""}><span></span> Rated only</label>`;
      $("#results").innerHTML = res.length ? res.slice(0, st.limit).map(placeCard).join("") : `<div class="empty">Nothing found — try a broader search.</div>`;
      $("#more").innerHTML = res.length > st.limit ? `<button class="btn btn-ghost more-btn" id="moreBtn">Show more · ${(res.length - st.limit).toLocaleString()} left</button>` : "";
      const mb = $("#moreBtn"); if (mb) mb.onclick = () => { st.limit += 48; render(); };
      $$(".stag").forEach(b => b.onclick = () => { st.sub = b.dataset.sub; st.limit = 48; render(); });
      $("#ratedOnly").onchange = e => { st.rated = e.target.checked; st.limit = 48; render(); };
      afterRender($("#results"));
    };
    $$("[data-st]").forEach(b => b.onclick = () => { $$("[data-st]").forEach(x => x.classList.remove("on")); b.classList.add("on"); st.code = b.dataset.st; st.limit = 48; render(); });
    render();
  }
  const viewCat = (c, params) => !CATEGORIES[c] ? viewNotFound() : !allLoaded() ? whenReady(loadAll(), () => viewCat(c, params)) : listPage({ subs: true,
    title: `${CATEGORIES[c].icon} ${CATEGORIES[c].label}`, sub: `Top-rated ${CATEGORIES[c].label.toLowerCase()} across Australia`,
    crumbsArr: [["Australia", "#/"], [CATEGORIES[c].label]], items: PLACES.filter(p => p.cat === c),
    wiki: (PLACES.filter(p => p.cat === c && p.wiki).sort(byRank)[0] || {}).wiki, stateSel: params.get("state") || ""
  });
  const viewAmenity = a => !AMENITIES[a] ? viewNotFound() : !allLoaded() ? whenReady(loadAll(), () => viewAmenity(a)) : listPage({
    title: `${AMENITIES[a].icon} ${AMENITIES[a].label}`, sub: `Every place in Australia offering ${AMENITIES[a].label.toLowerCase()}`,
    crumbsArr: [["Australia", "#/"], [AMENITIES[a].label]], items: PLACES.filter(p => p.amen.includes(a)), wiki: "Bondi Icebergs Club"
  });
  function viewSearch(params) {
    if (!allLoaded()) return whenReady(loadAll(), () => viewSearch(params));
    const q = (params.get("q") || "").toLowerCase().trim(), w = (params.get("where") || "").toLowerCase().trim(), cat = params.get("cat") || "", amen = params.get("amen") || "";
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
    const label = [q && `“${q}”`, w && `in ${params.get("where")}`, cat && CATEGORIES[cat].label, amen && `with ${AMENITIES[amen].label}`].filter(Boolean).join(" ");
    const regionHit = REGIONS.find(r => r.name.toLowerCase() === (w || q));
    listPage({ subs: true, title: "Search results", sub: label || "Everything", crumbsArr: [["Australia", "#/"], ["Search"]], items, stateFilter: !w, wiki: regionHit ? regionHit.wiki : "Great Barrier Reef" });
    if (regionHit) $("#resultsBar").insertAdjacentHTML("beforebegin", `<a class="jump reveal in" href="#/region/${regionHit.id}">Go to the ${esc(regionHit.name)} guide →</a>`);
  }
  const viewSaved = () => !allLoaded() ? whenReady(loadAll(), viewSaved) : listPage({ title: "♥ Saved places", sub: saved.size ? "Your shortlist" : "Tap ♡ on any place to save it here", crumbsArr: [["Australia", "#/"], ["Saved"]], items: PLACES.filter(p => saved.has(p.id)), stateFilter: false, wiki: "Cradle Mountain" });
  function viewNotFound() { app.innerHTML = `<div class="container section empty"><h2>Page not found</h2><a class="btn btn-primary" href="#/">Back home</a></div>`; }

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
        <div class="modal-img tilt-soft" ${imgAttrs(p)}>${repTag(p, "lg")}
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
  document.addEventListener("click", e => {
    const fav = e.target.closest("[data-fav]");
    if (fav) {
      e.preventDefault(); e.stopPropagation();
      const id = fav.dataset.fav; toggleSave(id);
      $$(`[data-fav="${id}"]`).forEach(b => { const on = saved.has(id); b.classList.toggle("on", on); b.textContent = b.classList.contains("fav") ? (on ? "♥" : "♡") : (on ? "♥ Saved" : "♡ Save"); });
      return;
    }
    const card = e.target.closest("[data-place]");
    if (card) { openPlace(card.dataset.place); return; }
    const cb = e.target.closest(".car-btn");
    if (cb) { const c = cb.parentNode.querySelector(".carousel"); c.scrollBy({ left: (cb.classList.contains("next") ? 1 : -1) * c.clientWidth * 0.85, behavior: "smooth" }); }
  });
  document.addEventListener("keydown", e => { if (e.key === "Enter" && e.target.matches("[data-place]")) openPlace(e.target.dataset.place); });

  /* ---------------- 3D effects ---------------- */
  const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } }), { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
  function afterRender(root = app) { $$(".reveal:not(.in)", root).forEach(n => io.observe(n)); hydrateImages(root); }

  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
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
      if (!t) return;
      if (tiltEl !== t) { tiltEl = t; tiltRect = t.getBoundingClientRect(); }
      const b = tiltRect, x = (ev.clientX - b.left) / b.width - .5, y = (ev.clientY - b.top) / b.height - .5;
      t.style.transform = `perspective(900px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg) translateY(-4px)`;
      t.style.setProperty("--mx", (x + .5) * 100 + "%"); t.style.setProperty("--my", (y + .5) * 100 + "%");
    });
  }, { passive: true });
  addEventListener("scroll", () => { if (tiltEl) { tiltEl.style.transform = ""; tiltEl = null; } }, { passive: true });
  document.addEventListener("pointerleave", () => { if (tiltEl) tiltEl.style.transform = ""; });

  // scroll-driven parallax & 3D map tilt
  const fx = { layers: [], hero: null };
  const mapIO = new IntersectionObserver(es => es.forEach(en => en.target.classList.toggle("flat", en.isIntersecting)), { threshold: 0.35 });
  function cacheFx() {
    fx.layers = $$(".hero .layer:not(.floater), .page-hero .layer");
    fx.hero = $(".hero-inner");
    $$(".tilt-map").forEach(m => mapIO.observe(m));
  }
  let ticking = false;
  function onScroll() {
    if (ticking) return; ticking = true;
    requestAnimationFrame(() => {
      const y = scrollY;
      $("#header").classList.toggle("scrolled", y > 10);
      if (!reduce && y < innerHeight * 1.1) {
        fx.layers.forEach(l => { l.style.transform = `translate3d(0, ${y * (+l.dataset.depth || 0.3)}px, 0) scale(1.08)`; });
        if (fx.hero) { fx.hero.style.transform = `translate3d(0, ${y * 0.18}px, 0) rotateX(${Math.min(y / 25, 14)}deg)`; fx.hero.style.opacity = Math.max(0, 1 - y / 650); }
      }
      ticking = false;
    });
  }
  addEventListener("scroll", onScroll, { passive: true });
  // hero mouse parallax
  let mmRaf = 0;
  document.addEventListener("mousemove", e => {
    if (reduce || mmRaf || scrollY > innerHeight) return;
    mmRaf = requestAnimationFrame(() => {
      mmRaf = 0;
      const f = $(".hero-floaters"); if (!f) return;
      const x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5;
      f.style.transform = `rotateY(${x * 12}deg) rotateX(${-y * 10}deg)`;
    });
  }, { passive: true });

  /* ---------------- router ---------------- */
  function route() {
    const h = location.hash.slice(1) || "/";
    const [path, qs] = h.split("?");
    const params = new URLSearchParams(qs || "");
    const parts = path.split("/").filter(Boolean);
    routeId++;
    closeModalSilently();
    document.body.classList.toggle("home", !parts.length);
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
    window.scrollTo(0, 0);
    afterRender(app);
    $$(".footer-grid:not(.in)").forEach(n => io.observe(n));
    cacheFx();
    onScroll();
    scrollFx();
  }
  function closeModalSilently() { if (!modal.hidden) { modal.classList.remove("open"); modal.hidden = true; modal.innerHTML = ""; document.body.classList.remove("no-scroll"); } }
  addEventListener("hashchange", route);
  $("#menuBtn").onclick = () => document.body.classList.toggle("menu-open");
  $$(".nav a").forEach(a => a.addEventListener("click", () => document.body.classList.remove("menu-open")));
  updateSavedCount();
  route();
})();
