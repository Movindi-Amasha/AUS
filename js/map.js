/* Interactive map of Australia on real map tiles (Leaflet + OpenStreetMap/CARTO).
   Drill-down: Australia -> state -> city / region -> suburbs & councils (incl. "Central ..."). */
const AusMap = (() => {
  const COLORS = { wa: "#f29b4b", nt: "#e2703a", qld: "#f4b33f", sa: "#e8964f", nsw: "#4a9fe0", act: "#9b6fd0", vic: "#2fb5a0", tas: "#4cc27a" };
  const AUS = [[-43.8, 112.5], [-10.4, 153.9]];
  const ll = r => [r.lat, r.lon];

  function create(container, opts = {}) {
    const { regions, states, onOpenRegion, onOpenState, startState } = opts;
    container.innerHTML = `
      <div class="map-wrap">
        <div class="map-stage">
          <div class="leaflet-host"></div>
          <button class="map-back" hidden>← Back</button>
          <div class="map-hint">Click a state to zoom in</div>
        </div>
        <aside class="map-panel glass"></aside>
      </div>`;
    const host = container.querySelector(".leaflet-host");
    const panel = container.querySelector(".map-panel");
    const backBtn = container.querySelector(".map-back");
    const hint = container.querySelector(".map-hint");

    if (!window.L) { host.innerHTML = `<div class="map-error">Map library couldn't load — check your internet connection.</div>`; return {}; }

    const map = L.map(host, { zoomSnap: 0.25, zoomDelta: 0.5, scrollWheelZoom: false, minZoom: 3, maxBounds: [[-50, 100], [-2, 165]] });
    L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}", {
      attribution: "Tiles &copy; Esri &mdash; Esri, HERE, Garmin, &copy; OpenStreetMap contributors, GIS user community",
      maxZoom: 19
    }).addTo(map);
    map.fitBounds(AUS);
    // scroll-zoom only after the user engages with the map (so the page still scrolls)
    map.on("click", () => map.scrollWheelZoom.enable());
    host.addEventListener("mouseleave", () => map.scrollWheelZoom.disable());

    const current = { state: null, parent: null, list: [] };
    const stateLayers = {};
    const style = code => {
      const sel = current.state;
      if (!sel) return { color: "#fff", weight: 1.5, fillColor: COLORS[code], fillOpacity: 0.42 };
      if (code === sel) return { color: "#f26a21", weight: 3, fillColor: COLORS[code], fillOpacity: 0.08 };
      return { color: "#fff", weight: 1, fillColor: "#8a93a6", fillOpacity: 0.18 };
    };
    L.geoJSON(STATES_GEO, {
      style: f => style(f.properties.code),
      onEachFeature: (f, layer) => {
        const code = f.properties.code, s = states.find(x => x.code === code);
        stateLayers[code] = layer;
        layer.bindTooltip(s.name, { sticky: true, className: "state-tip", direction: "top" });
        layer.on({
          mouseover: () => { if (current.state !== code) layer.setStyle({ fillOpacity: current.state ? 0.32 : 0.65, weight: 2.5 }); if (!current.state) showHoverPanel(s); },
          mouseout: () => layer.setStyle(style(code)),
          click: e => { L.DomEvent.stopPropagation(e); if (current.state !== code) selectState(code); }
        });
      }
    }).addTo(map);

    // state abbreviation labels (overview only)
    const labels = L.layerGroup(states.map(s => {
      const pos = s.code === "act" ? [-35.3, 150.35] : [s.label[1], s.label[0]];
      return L.marker(pos, { keyboard: false, icon: L.divIcon({ className: "state-lbl" + (s.code === "act" ? " small" : ""), html: `<b>${s.abbr}</b><small>${s.name}</small>`, iconSize: null }) })
        .on("click", () => selectState(s.code));
    })).addTo(map);

    const pins = L.layerGroup().addTo(map);
    const kidsOf = id => regions.filter(c => c.parent === id);
    const selfEntry = r => ({ ...r, id: r.id + "__self", realId: r.id, _self: true, name: r.centralName || "Central " + r.name });
    const listFor = r => { const k = kidsOf(r.id); return r.places.length ? [selfEntry(r), ...k] : k; };

    function drawPins(list) {
      pins.clearLayers();
      current.list = list;
      list.forEach((r, i) => {
        const n = r._self ? 0 : kidsOf(r.id).length;
        const m = L.marker(ll(r), {
          riseOnHover: true,
          icon: L.divIcon({ className: "lpin-wrap", iconSize: [0, 0],
            html: `<div class="lpin ${n ? "has-kids" : ""} ${r._self ? "is-self" : ""}" data-id="${r.id}" style="animation-delay:${i * 35}ms">
                     <span class="lpin-dot">${n || ""}</span><span class="lpin-label">${r.name}</span></div>` })
        });
        m.on("click", () => pinClick(r));
        m.on("mouseover", () => highlight(r.id, true));
        m.on("mouseout", () => highlight(r.id, false));
        m.addTo(pins);
      });
      setTimeout(layoutLabels, 50);
    }
    // greedy label collision: flip label left, else hide until hover
    function layoutLabels() {
      const items = current.list.map(r => ({ r, el: container.querySelector(`.lpin[data-id="${r.id}"]`), p: map.latLngToContainerPoint(ll(r)) })).filter(x => x.el);
      // reserve every dot first so labels never cover another pin
      const placed = items.map(({ p }) => ({ x0: p.x - 11, x1: p.x + 11, y0: p.y - 11, y1: p.y + 11 }));
      items.sort((a, b) => (kidsOf(b.r.id).length > 0) - (kidsOf(a.r.id).length > 0) || (b.r._self ? 1 : 0) - (a.r._self ? 1 : 0));
      const hit = q => placed.some(o => !(q.x1 < o.x0 || q.x0 > o.x1 || q.y1 < o.y0 || q.y0 > o.y1));
      items.forEach(({ r, el, p }) => {
        const w = r.name.length * 6.6 + 18, h = 20;
        const opts = [
          ["", { x0: p.x + 12, x1: p.x + 12 + w, y0: p.y - h / 2, y1: p.y + h / 2 }],
          ["lbl-left", { x0: p.x - 12 - w, x1: p.x - 12, y0: p.y - h / 2, y1: p.y + h / 2 }],
          ["lbl-up", { x0: p.x - w / 2, x1: p.x + w / 2, y0: p.y - 14 - h, y1: p.y - 14 }],
          ["lbl-down", { x0: p.x - w / 2, x1: p.x + w / 2, y0: p.y + 14, y1: p.y + 14 + h }]
        ];
        el.classList.remove("lbl-left", "lbl-up", "lbl-down", "lbl-hidden");
        const ok = opts.find(([, box]) => !hit(box));
        if (ok) { if (ok[0]) el.classList.add(ok[0]); placed.push(ok[1]); }
        else el.classList.add("lbl-hidden");
      });
    }
    map.on("zoomend moveend", () => { if (current.list.length) layoutLabels(); });

    function highlight(id, on) {
      container.querySelectorAll(`.lpin[data-id="${id}"]`).forEach(n => n.classList.toggle("hl", on));
      panel.querySelectorAll(`[data-rid="${id}"]`).forEach(n => n.classList.toggle("hl", on));
    }
    function pinClick(r) {
      if (r._self) return onOpenRegion && onOpenRegion(regions.find(x => x.id === r.realId));
      if (kidsOf(r.id).length) drillInto(r); else onOpenRegion && onOpenRegion(r);
    }
    function drillInto(r) {
      current.parent = r.id;
      const list = listFor(r);
      map.flyToBounds(L.latLngBounds(list.map(ll)).pad(0.25), { maxZoom: 12.5, duration: 1.1 });
      drawPins(list);
      hint.textContent = "Click a suburb or council";
      renderPanel();
    }
    function restyle() { Object.entries(stateLayers).forEach(([c, l]) => l.setStyle(style(c))); }
    function selectState(code) {
      current.state = code; current.parent = null;
      container.classList.add("zoomed");
      restyle();
      map.removeLayer(labels);
      map.flyToBounds(stateLayers[code].getBounds(), { padding: [30, 30], duration: 1.1, maxZoom: code === "act" ? 10 : 8 });
      drawPins(regions.filter(r => r.state === code && !r.parent));
      backBtn.hidden = false; hint.textContent = "Click a city or region · numbered pins have suburbs";
      renderPanel();
    }
    function reset() {
      current.state = null; current.parent = null; current.list = [];
      container.classList.remove("zoomed");
      pins.clearLayers(); restyle(); labels.addTo(map);
      map.flyToBounds(AUS, { duration: 1.1 });
      backBtn.hidden = true; hint.textContent = "Click a state to zoom in";
      renderPanel();
    }
    function back() { if (current.parent) selectState(current.state); else reset(); }
    backBtn.onclick = back;

    function countPlaces(r) {
      if (window.AusTripCount) return window.AusTripCount(r._self ? r.realId : r.id, !!r._self);
      if (r._self) return r.places.length;
      const ids = [r.id, ...kidsOf(r.id).map(c => c.id)];
      return regions.filter(x => ids.includes(x.id)).reduce((a, x) => a + x.places.length, 0);
    }
    function showHoverPanel(s) {
      panel.innerHTML = `
        <div class="mp-kicker">Click to zoom in</div>
        <h3>${s.name}</h3><p class="muted">${s.tagline}</p>
        <ul class="mp-facts">${s.facts.map(f => `<li>✦ ${f}</li>`).join("")}</ul>
        <button class="btn btn-primary btn-sm" data-act="zoom">Explore ${s.abbr} →</button>`;
      panel.querySelector("[data-act=zoom]").onclick = () => selectState(s.code);
    }
    function renderPanel() {
      if (!current.state) {
        panel.innerHTML = `
          <div class="mp-kicker">Interactive map</div>
          <h3>Pick a state or territory</h3>
          <p class="muted">Click a state to zoom in, then a city like Melbourne, then a suburb like Footscray.</p>
          <div class="mp-states">${states.map(s => `<button class="chip" data-code="${s.code}">${s.abbr}</button>`).join("")}</div>`;
        panel.querySelectorAll("[data-code]").forEach(b => b.onclick = () => selectState(b.dataset.code));
        return;
      }
      const s = states.find(x => x.code === current.state);
      const parent = current.parent && regions.find(r => r.id === current.parent);
      const list = current.list;
      const path = [s.abbr, parent && parent.name].filter(Boolean).join(" → ");
      panel.innerHTML = `
        <button class="link-back" data-act="back">← ${parent ? s.name : "All of Australia"}</button>
        <div class="mp-kicker">${path}</div>
        <h3>${parent ? parent.name : s.name}</h3>
        <p class="muted">${parent ? parent.blurb : s.tagline}</p>
        <div class="mp-list">${list.map(r => {
          const kids = r._self ? 0 : kidsOf(r.id).length;
          return `<button class="mp-item ${r._self ? "self" : ""}" data-rid="${r.id}">
            <span class="mp-thumb" data-wiki="${r.wiki}"></span>
            <span class="mp-txt"><b>${r.name}</b><small>${kids ? kids + " suburbs & councils" : r.council} · ${countPlaces(r)} places</small></span>
            <span class="mp-arrow">${kids ? "⤢" : "→"}</span></button>`;
        }).join("")}</div>
        ${parent ? `<button class="btn btn-light btn-sm" data-act="all-parent">See everything in ${parent.name} →</button>`
                 : `<button class="btn btn-primary btn-sm" data-act="state">Open ${s.name} guide →</button>`}`;
      panel.querySelector("[data-act=back]").onclick = back;
      const st = panel.querySelector("[data-act=state]"); if (st) st.onclick = () => onOpenState && onOpenState(s);
      const ap = panel.querySelector("[data-act=all-parent]"); if (ap) ap.onclick = () => onOpenRegion && onOpenRegion(parent);
      panel.querySelectorAll(".mp-item").forEach(b => {
        const r = list.find(x => x.id === b.dataset.rid);
        b.onclick = () => pinClick(r);
        b.onmouseenter = () => highlight(r.id, true);
        b.onmouseleave = () => highlight(r.id, false);
      });
      window.hydrateImages && window.hydrateImages(panel);
    }

    // keep Leaflet sized correctly if the container changes size (reveal animation, resize)
    new ResizeObserver(() => map.invalidateSize()).observe(host);
    renderPanel();
    if (startState) setTimeout(() => selectState(startState), 200);
    return { selectState, reset, map };
  }
  return { create };
})();
