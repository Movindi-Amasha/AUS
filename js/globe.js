/* Southerly — the home intro's flight.
   Scroll from deep space down to one of nine destinations (picked at random each visit): the Earth spins closer,
   you drop through the clouds, the continent opens up below and the camera keeps descending until you land.
   Over Sydney and Melbourne the camera tilts down into the city and a 3D model of it rises out of the map:
   OpenStreetMap buildings, plus a hand-built Opera House and Harbour Bridge.
   One full-screen WebGL2 fragment shader ray-traces the planet. Nested satellite images keep it sharp at
   every altitude: NASA Blue Marble (world + Australia), NASA Black Marble (night lights), NASA VIIRS (clouds)
   and Sentinel-2 cloudless 2016 by EOX (each destination's region and close-up). */
window.SoutherlyGlobe = (() => {
  const D2R = Math.PI / 180;
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
  const smoother = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * t * (t * (t * 6 - 15) + 10); };
  const mix = (a, b, t) => a + (b - a) * t;

  const BOX_AUS = [108, -6, 50, 40];   // Blue Marble close-up of the continent: lon west, lat north, lon span, lat span
  const TAN = 0.4;                // tan(half the field of view) across the screen's shorter side
  const AUS = [134, -26];         // the continent, framed
  const SUN = (() => { const v = [-0.42, 0.42, 0.8], l = Math.hypot(...v); return v.map(x => x / l); })();
  const EARTH_KM = 6371;
  const BETA = Math.atan(TAN);
  const heightOf = ([, k, v]) => k === "r" ? Math.sqrt(1 + 1 / (v * TAN) ** 2) - 1 : Math.sin(v * D2R + BETA) / Math.sin(BETA) - 1;
  // monotone cubic (PCHIP) through log(altitude): smooth speed, no overshoot, no stop-start at keyframes
  function curve(keys) {
    const xs = keys.map(k => k[0]), ys = keys.map(k => Math.log(heightOf(k))), n = xs.length, d = [], m = [];
    for (let i = 0; i < n - 1; i++) d[i] = (ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i]);
    m[0] = d[0]; m[n - 1] = d[n - 2];
    for (let i = 1; i < n - 1; i++) {
      const h0 = xs[i] - xs[i - 1], h1 = xs[i + 1] - xs[i];
      m[i] = d[i - 1] * d[i] <= 0 ? 0 : 3 * (h0 + h1) / ((2 * h1 + h0) / d[i - 1] + (h1 + 2 * h0) / d[i]);
    }
    return J => {
      J = clamp(J, xs[0], xs[n - 1]);
      let i = 0; while (i < n - 2 && J > xs[i + 1]) i++;
      const h = xs[i + 1] - xs[i], t = (J - xs[i]) / h, t2 = t * t, t3 = t2 * t;
      return Math.exp((2 * t3 - 3 * t2 + 1) * ys[i] + (t3 - 2 * t2 + t) * h * m[i] + (-2 * t3 + 3 * t2) * ys[i + 1] + (t3 - t2) * h * m[i + 1]);
    };
  }

  /* Where the flight can land — one per home slider slide, in the same order (Sydney, Melbourne, Uluru, Reef,
     Great Ocean Rd, Tasmania, Whitsundays, Perth, Darwin). mid / close: Sentinel-2 image boxes [lon west, lat north,
     lon span, lat span]; end: where the camera settles; fin: final half-height of the view in degrees; gain: Sentinel-2 →
     Blue Marble colour where the two meet; city: the 3D city stage; pin: the place on the continent map; region:
     chapter 5 + its pins; last: chapter 6 kicker + pins ([name, lon, lat, link, ring size in km or 0, height in m]) */
  const DEST = [
    { key: "sydney", mid: [148.7, -31.9, 5, 4], close: [150.98, -33.66, .5, .4], end: [151.2144, -33.8564], fin: .085, gain: [.95, .93, .76],
      // the city stage: model origin, model radius (m), compass heading of the camera as it circles (from → to),
      // final half-height of the view in degrees
      city: { origin: [151.2125, -33.8575], radius: 2150, look: [-40, -60], fin: .0016 },
      pin: ["Sydney", 151.21, -33.87, "#/region/greater-sydney"],
      region: ["05 — New South Wales", "The harbour city", "Bushland, surf beaches and the Blue Mountains, wrapped around one of the world's great harbours.",
        [["Blue Mountains", 150.31, -33.71, "#/region/blue-mountains"], ["Hunter Valley", 151.29, -32.79, "#/region/hunter-valley"], ["Newcastle", 151.78, -32.93, "#/region/newcastle"], ["Parramatta", 151.003, -33.815, "#/region/parramatta"]]],
      last: ["06 — Sydney Harbour", [["Sydney Opera House", 151.2153, -33.8562, "#/region/sydney-cbd", 0, 70], ["Harbour Bridge", 151.2108, -33.8523, "#/region/sydney-cbd", 0, 70],
        ["The Rocks", 151.2085, -33.8595, "#/region/sydney-cbd", 0, 20], ["Barangaroo", 151.2017, -33.8625, "#/region/sydney-cbd", 0, 30], ["Sydney Tower Eye", 151.2093, -33.8705, "#/region/sydney-cbd", 0, 300]]] },
    { key: "melb", mid: [142.5, -35.9, 5, 4], close: [144.7, -37.62, .5, .4], end: [144.9655, -37.8188], fin: .08, gain: [.75, .84, .74],
      city: { origin: [144.964, -37.816], radius: 1950, look: [-20, -46], fin: .0045 },
      pin: ["Melbourne", 144.96, -37.81, "#/region/greater-melbourne"],
      region: ["05 — Victoria", "The culture capital", "Laneways, galleries and the MCG, at the top of Port Phillip Bay.",
        [["Yarra Valley", 145.51, -37.7, "#/region/yarra-valley"], ["Dandenong Ranges", 145.35, -37.87, "#/region/dandenong-ranges"], ["Mornington Peninsula", 144.95, -38.35, "#/region/mornington"], ["Phillip Island", 145.24, -38.49, "#/region/phillip-island"]]],
      last: ["06 — Melbourne CBD", [["Flinders Street Station", 144.9671, -37.8183, "#/region/melbourne-cbd", 0, 35], ["Eureka Tower", 144.9644, -37.8215, "#/region/melbourne-cbd", 0, 300],
        ["Federation Square", 144.9690, -37.8179, "#/region/melbourne-cbd", 0, 20], ["MCG", 144.9834, -37.8200, "#/region/melbourne-cbd", 0, 50], ["Royal Botanic Gardens", 144.9795, -37.8304, "#/region/melbourne-cbd", 0, 10]]] },
    { key: "uluru", mid: [123, -19, 16, 12], close: [130.3, -24.95, 1.2, .8], end: [130.885, -25.32], fin: .22, gain: [.726, .8, .704],
      pin: ["Uluru", 131.036, -25.345, "#/region/uluru"],
      region: ["05 — The Red Centre", "Into the outback", "Ochre dunes, salt lakes and ancient ranges at the heart of the country.",
        [["Alice Springs", 133.88, -23.7, "#/region/alice-springs"], ["Kings Canyon", 131.49, -24.25, "#/state/nt"], ["Lake Amadeus", 130.75, -24.83, "#/state/nt"]]],
      last: ["06 — Uluṟu & Kata Tjuṯa", [["Uluṟu", 131.036, -25.345, "#/region/uluru", 3.8], ["Kata Tjuṯa", 130.737, -25.3, "#/region/uluru", 6.5]]] },
    { key: "reef", mid: [143.5, -14.7, 5, 4], close: [145.65, -16.47, .65, .52], end: [146, -16.72], fin: .1, gain: [1.1, .99, .85],
      pin: ["Cairns · the Reef", 145.77, -16.92, "#/region/cairns"],
      region: ["05 — Tropical north", "Rainforest meets reef", "Two World Heritage wonders side by side, just off the coast of Cairns.",
        [["Cairns", 145.77, -16.92, "#/region/cairns"], ["Port Douglas", 145.465, -16.484, "#/region/port-douglas"], ["Daintree", 145.42, -16.17, "#/region/port-douglas"], ["Atherton Tablelands", 145.48, -17.27, "#/state/qld"]]],
      last: ["06 — The Great Barrier Reef", [["Great Barrier Reef", 146.02, -16.69, "#/region/cairns"], ["Green Island", 145.9714, -16.759, "#/region/cairns", 1], ["Cairns", 145.77, -16.92, "#/region/cairns"]]] },
    { key: "gor", mid: [140.6, -36.8, 5, 4], close: [142.75, -38.4, .65, .52], end: [143.07, -38.64], fin: .075, gain: [.75, .84, .75],
      pin: ["Twelve Apostles", 143.1046, -38.6655, "#/region/great-ocean-road"],
      region: ["05 — Victoria", "The shipwreck coast", "Surf beaches, rainforest and sheer limestone cliffs along the Great Ocean Road.",
        [["Melbourne", 144.96, -37.81, "#/region/greater-melbourne"], ["Lorne", 143.98, -38.54, "#/region/great-ocean-road"], ["Apollo Bay", 143.67, -38.76, "#/region/great-ocean-road"], ["Grampians", 142.5, -37.15, "#/region/grampians"]]],
      last: ["06 — The Twelve Apostles", [["Twelve Apostles", 143.1046, -38.6655, "#/region/great-ocean-road", 1.6], ["Loch Ard Gorge", 143.069, -38.647, "#/region/great-ocean-road"], ["Port Campbell", 142.995, -38.619, "#/region/great-ocean-road"]]] },
    { key: "tas", mid: [145, -40.6, 4.5, 3.6], close: [148.05, -41.98, .5, .4], end: [148.28, -42.15], fin: .08, gain: [.87, .88, .75],
      pin: ["Freycinet", 148.28, -42.15, "#/region/freycinet"],
      region: ["05 — Tasmania", "The wild island", "Glacial lakes, alpine trails and empty white beaches across Bass Strait.",
        [["Hobart", 147.33, -42.88, "#/region/hobart"], ["Launceston", 147.14, -41.43, "#/region/launceston"], ["Cradle Mountain", 145.95, -41.68, "#/region/cradle-mountain"], ["Port Arthur", 147.85, -43.14, "#/region/port-arthur"]]],
      last: ["06 — Wineglass Bay", [["Wineglass Bay", 148.303, -42.168, "#/region/freycinet", 2.2], ["Coles Bay", 148.283, -42.117, "#/region/freycinet"]]] },
    { key: "whit", mid: [146.5, -18.3, 5, 4], close: [148.75, -20.06, .55, .44], end: [149.02, -20.28], fin: .075, gain: [1.09, 1.02, .92],
      pin: ["Whitsundays", 148.95, -20.3, "#/region/whitsundays"],
      region: ["05 — The Coral Sea", "Island hopping", "Seventy-four islands fringed by coral, a short sail from Airlie Beach.",
        [["Airlie Beach", 148.716, -20.268, "#/region/whitsundays"], ["Bowen", 148.247, -20.013, "#/state/qld"], ["Mackay", 149.186, -21.141, "#/state/qld"], ["Townsville", 146.82, -19.26, "#/region/townsville"]]],
      last: ["06 — Whitehaven Beach", [["Whitehaven Beach", 149.05, -20.283, "#/region/whitsundays", 2.6], ["Hill Inlet", 149.035, -20.258, "#/region/whitsundays"], ["Hamilton Island", 148.95, -20.35, "#/region/whitsundays"]]] },
    { key: "perth", mid: [113.5, -30, 5, 4], close: [115.42, -31.8, .7, .56], end: [115.8, -31.995], fin: .07, gain: [.74, .8, .64],
      pin: ["Perth", 115.86, -31.95, "#/region/greater-perth"],
      region: ["05 — Western Australia", "The sunset coast", "Indian Ocean beaches, the Swan River and the sun setting into the sea.",
        [["Rottnest Island", 115.52, -32.0, "#/region/rottnest"], ["Swan Valley", 116.02, -31.83, "#/region/greater-perth"], ["Mandurah", 115.72, -32.53, "#/state/wa"], ["The Pinnacles", 115.16, -30.6, "#/state/wa"]]],
      last: ["06 — Perth & the Swan River", [["Kings Park", 115.831, -31.961, "#/region/perth-cbd", 1.6], ["Elizabeth Quay", 115.857, -31.958, "#/region/perth-cbd"], ["Cottesloe Beach", 115.751, -31.994, "#/region/cottesloe"], ["Fremantle", 115.748, -32.055, "#/region/fremantle"]]] },
    { key: "darwin", mid: [128.5, -10.6, 5, 4], close: [130.6, -12.25, .5, .4], end: [130.84, -12.445], fin: .06, gain: [1.05, .95, .78],
      pin: ["Darwin", 130.84, -12.46, "#/region/darwin"],
      region: ["05 — The Top End", "Tropical Top End", "Monsoon forest, crocodile rivers and the waterfalls of Litchfield and Kakadu.",
        [["Kakadu", 132.39, -12.67, "#/region/kakadu"], ["Litchfield", 130.73, -13.2, "#/region/darwin"], ["Tiwi Islands", 130.9, -11.6, "#/state/nt"], ["Mary River", 131.65, -12.9, "#/state/nt"]]],
      last: ["06 — Darwin Harbour", [["Mindil Beach", 130.833, -12.448, "#/region/darwin", 1], ["Darwin Waterfront", 130.846, -12.467, "#/region/darwin"], ["Cullen Bay", 130.821, -12.452, "#/region/darwin"], ["East Point", 130.825, -12.409, "#/region/darwin"]]] }
  ];
  const CAPITALS = [["Sydney", 151.21, -33.87, "#/region/greater-sydney"], ["Melbourne", 144.96, -37.81, "#/region/greater-melbourne"],
    ["Brisbane", 153.03, -27.47, "#/region/brisbane"], ["Perth", 115.86, -31.95, "#/region/greater-perth"], ["Adelaide", 138.6, -34.93, "#/region/greater-adelaide"],
    ["Darwin", 130.84, -12.46, "#/region/darwin"], ["Hobart", 147.33, -42.88, "#/region/hobart"], ["Canberra", 149.13, -35.28, "#/region/canberra"],
    ["Cairns · the Reef", 145.77, -16.92, "#/region/cairns"], ["Uluru", 131.036, -25.345, "#/region/uluru"]];

  // the story for one destination: altitude curve, chapters, pins ([name, lon, lat, link, from J, to J, accent, ring km])
  function plan(d, story, portrait) {
    const c = portrait ? 1.25 : 1;   // a tall phone screen is narrow: pull back a little so the whole continent fits across
    const keys = [[0, "r", .30], [.08, "r", .34], [.22, "r", .5], [.36, "r", .86], [.44, "r", 1.15], [.5, "a", 30 * (portrait ? 1.1 : 1)],
      [.57, "a", 21 * c], [.68, "a", 16.5 * c], [.8, "a", 4.5]];
    if (d.city) {   // keep descending, into the streets
      const f = d.city.fin * (portrait ? 1.15 : 1);
      keys.push([.88, "a", .55], [.94, "a", .07], [1, "a", f], [1.2, "a", f * .78]);
    } else keys.push([.9, "a", d.fin * 4], [1, "a", d.fin], [1.2, "a", d.fin * .65]);
    const chapters = [
      [.09, .24, "01 — Deep space", "Somewhere down there…", "…is the trip of a lifetime. Keep scrolling."],
      [.25, .39, "02 — Spinning south", "Follow the sun", "Past oceans, continents and the equator, to the bottom of the world."],
      [.415, .535, "03 — Re-entry", "Through the clouds", "Hold on. It gets a little bumpy up here."],
      [.57, .72, "04 — G'day, Australia", "The island continent", "7.7 million km² of reef, rainforest, red earth and coastline."],
      [.75, .88, ...d.region.slice(0, 3)],
      [.905, 9, d.last[0], "You've arrived.", story || "Your journey starts here."]
    ];
    const pins = CAPITALS.filter(c => c[0] !== d.pin[0]).map((c, i) => [...c, .58 + (i >> 1) * .005, .72]);
    pins.push([...d.pin, .6, .72, 1]);
    d.region[3].forEach((c, i) => pins.push([...c, .76 + i * .005, .885]));
    pins.push([...d.pin, .76, .885, 1]);
    d.last[1].forEach((c, i) => pins.push([c[0], c[1], c[2], c[3], (d.city ? .93 : .91) + i * .005, 9, i === 0 ? 1 : 0, c[4] || 0, c[5] || 0]));
    return { alt: curve(keys), chapters, pins };
  }

  const VERT = `#version 300 es
  in vec2 a; void main() { gl_Position = vec4(a, 0., 1.); }`;
  const FRAG = `#version 300 es
  precision highp float;
  precision highp sampler2D;
  uniform vec2 uRes, uCenter;
  uniform float uScale, uTan, uD, uC, uPitch, uTime;
  uniform mat3 uM;
  uniform vec3 uSun, uGain, uHas;
  uniform float uCity, uSea, uGlint, uCloud, uCloudAus, uCloudRot, uFly, uWhite, uStars, uAtmo, uHaze, uS2, uS2Native, uExposure;
  uniform vec4 bAus, bMid, bClose;
  uniform vec2 uDest;
  uniform vec3 uCityO;   // the city model: lon, lat, radius in degrees of latitude
  uniform sampler2D tWorld, tNight, tClouds, tAus, tMid, tClose;
  out vec4 outColor;
  const float R2D = 57.29578;

  float hash12(vec2 p) { vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
  vec2 hash22(vec2 p) { vec3 p3 = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973)); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.xx + p3.yz) * p3.zy); }
  float vnoise(vec2 p) {
    vec2 i = floor(p), f = fract(p), u = f * f * (3. - 2. * f);
    return mix(mix(hash12(i), hash12(i + vec2(1, 0)), u.x), mix(hash12(i + vec2(0, 1)), hash12(i + vec2(1, 1)), u.x), u.y);
  }
  float fbm3(vec2 p) {
    float a = .5, s = 0.; mat2 r = mat2(.8, .6, -.6, .8);
    for (int i = 0; i < 3; i++) { s += a * vnoise(p); p = r * p * 2.03 + 17.1; a *= .5; }
    return s / .875;
  }
  float fbm(vec2 p) {
    float a = .5, s = 0.; mat2 r = mat2(.8, .6, -.6, .8);
    for (int i = 0; i < 5; i++) { s += a * vnoise(p); p = r * p * 2.03 + 17.1; a *= .5; }
    return s;
  }
  // soft-cornered box weight: 1 inside, feathered to 0 at the edge
  float boxW(vec2 uv, float f) {
    vec2 q = abs(uv - .5) * 2.;
    float r = pow(pow(q.x, 6.) + pow(q.y, 6.), 1. / 6.);
    return 1. - smoothstep(1. - f, 1., r);
  }
  vec4 sampleBox(sampler2D t, vec4 b, vec2 ll, vec2 gx, vec2 gy, out float w, float f) {
    vec2 uv = vec2((ll.x - b.x) / b.z, (b.y - ll.y) / b.w), s = vec2(1. / b.z, -1. / b.w);
    w = boxW(uv, f);
    return textureGrad(t, uv, gx * s, gy * s);
  }
  float waterOf(vec3 c) { return clamp((c.b - max(c.r, c.g * .9)) * 12., 0., 1.) * (1. - smoothstep(.22, .4, c.r)); }
  vec3 stars(vec3 d, float px) {
    vec2 sp = vec2(atan(d.x, -d.z), asin(clamp(d.y, -1., 1.)));
    vec3 c = vec3(0);
    for (int L = 0; L < 2; L++) {
      float sc = L == 0 ? 120. : 45.;
      vec2 g = sp * sc, id = floor(g), f = fract(g) - .5, h = hash22(id + float(L) * 37.);
      float br = pow(hash12(id * 1.7 + 3.1 + float(L)), L == 0 ? 80. : 50.) * (L == 0 ? 1.2 : 2.6);
      float pg = max(px * sc, .02);
      float dd = length(f - (h - .5) * .7);
      float tw = .7 + .3 * sin(uTime * (1.3 + h.x * 3.) + h.y * 6.283);
      c += mix(vec3(.72, .82, 1.), vec3(1., .88, .72), h.x) * br * tw * exp(-dd * dd / (pg * pg * .9));
    }
    vec3 n = normalize(vec3(.35, .88, .32));
    float band = exp(-pow(dot(d, n), 2.) * 14.);
    c += vec3(.38, .44, .7) * band * (fbm(sp * 6.) * .9 - .2) * .045;
    return c + vec3(.0025, .004, .009);
  }

  void main() {
    vec2 s = (gl_FragCoord.xy - uCenter) / uScale * uTan;
    float cp = cos(uPitch), sp = sin(uPitch);
    vec3 d = normalize(vec3(s.x, s.y * cp + sp, s.y * sp - cp));
    vec3 ro = vec3(0., 0., uD);
    float b = uD * d.z;
    float disc = b * b - uC;
    float t = uC / max(-b + sqrt(max(disc, 0.)), 1e-6);   // stable near the surface
    vec3 cl = ro - d * b;                                     // closest approach to the centre
    float rmin = length(cl);
    bool front = b < 0.;
    vec3 P = (disc > 0. && front) ? ro + d * t : cl / max(rmin, 1e-6);
    vec3 N = normalize(P);
    vec3 E = uM * N;
    vec2 ll = vec2(atan(E.x, E.z), asin(clamp(E.y, -1., 1.))) * R2D;
    vec2 gx = dFdx(ll), gy = dFdy(ll);
    gx.x -= 360. * floor(gx.x / 360. + .5); gy.x -= 360. * floor(gy.x / 360. + .5);
    float gmax = 8.; gx = clamp(gx, -gmax, gmax); gy = clamp(gy, -gmax, gmax);

    // ---- ground: the finest image that covers this point
    vec2 uvW = vec2(ll.x / 360. + .5, .5 - ll.y / 180.), sW = vec2(1. / 360., -1. / 180.);
    vec3 tex = textureGrad(tWorld, uvW, gx * sW, gy * sW).rgb;
    float w;
    vec3 a1 = sampleBox(tAus, bAus, ll, gx, gy, w, .08).rgb; tex = mix(tex, a1, w * uHas.x);
    vec3 g = mix(uGain, vec3(1.), uS2Native);
    // Sentinel-2: transparent where the mosaic has no real imagery; the regional image gives land only (its sea
    // is a patchwork), the close-up gives everything, real water and reefs included
    vec4 a2 = sampleBox(tMid, bMid, ll, gx, gy, w, .3); tex = mix(tex, a2.rgb * g, w * a2.a * (1. - waterOf(a2.rgb)) * uHas.y * uS2);
    vec4 a3 = sampleBox(tClose, bClose, ll, gx, gy, w, .25);
    // its open water is lighter than the Blue Marble sea: fade that out over a much wider margin, so no edge shows
    float wSoft = boxW(vec2((ll.x - bClose.x) / bClose.z, (bClose.y - ll.y) / bClose.w), .85);
    tex = mix(tex, a3.rgb * g, w * a3.a * mix(1., wSoft, waterOf(a3.rgb)) * uHas.z * uS2);

    // the city stage: quieten the soft satellite land, so the crisp 3D map on top reads cleanly
    float lum = dot(tex, vec3(.3, .59, .11));
    vec2 dc = (ll - uCityO.xy) * vec2(cos(uCityO.y / R2D), 1.);
    float inCity = 1. - smoothstep(uCityO.z * .7, uCityO.z * 1.1, length(dc));
    tex = mix(tex, mix(vec3(lum), tex, .35) * vec3(1.03, 1.01, .97) + .015, uCity * inCity * .85 * (1. - waterOf(tex)));
    float ocean = clamp((tex.b - max(tex.r, tex.g * .9)) * 14., 0., 1.) * (1. - smoothstep(.2, .38, tex.r));
    vec3 alb = tex * tex;
    alb = mix(alb, alb * vec3(.7, 1., 1.5) + vec3(0., .002, .007), ocean);
    alb = mix(alb, vec3(.011, .03, .075), ocean * uSea);   // low down, open sea takes the tone of Sentinel-2's coastal water

    vec3 V = normalize(ro - P);
    float ndl = dot(N, uSun);
    float day = smoothstep(-.16, .22, ndl);

    // ---- clouds (real VIIRS cover, drifting), cleared over Australia as we come down
    vec2 uvC = vec2(uvW.x - uCloudRot, uvW.y);
    float aus = max(1. - smoothstep(.6, 1., length((ll - vec2(134., -26.)) / vec2(26., 18.))),
                    1. - smoothstep(.5, 1., length((ll - uDest) / vec2(9., 7.))));
    float camt = uCloud * (1. - aus * uCloudAus);
    float cv = smoothstep(.24, .95, textureGrad(tClouds, uvC, gx * sW, gy * sW).r) * camt;
    // shadow: the same clouds, nudged away from the sun
    vec3 east = vec3(cos(ll.x / R2D), 0., -sin(ll.x / R2D));
    vec3 north = vec3(-sin(ll.y / R2D) * sin(ll.x / R2D), cos(ll.y / R2D), -sin(ll.y / R2D) * cos(ll.x / R2D));
    vec3 sunE = uM * (uSun - N * ndl);
    vec2 off = vec2(dot(sunE, east) / max(cos(ll.y / R2D), .2), dot(sunE, north)) * .55;
    float cs = smoothstep(.24, .95, textureGrad(tClouds, uvC + off * sW, gx * sW, gy * sW).r) * camt;
    float shade = 1. - cs * .32;

    float lit = max(ndl, 0.) * .92 + .04;
    vec3 ground = alb * lit * shade * uExposure;
    float nl = textureGrad(tNight, uvW, gx * sW, gy * sW).r;
    ground += vec3(1., .7, .38) * nl * nl * (1. - day) * .55 * (1. - cv);
    vec3 H = normalize(uSun + V);
    float nh = max(dot(N, H), 0.);
    ground += vec3(1., .9, .76) * ocean * (pow(nh, 400.) * .55 + pow(nh, 40.) * .012) * day * shade * uGlint;   // sun glint: from space only
    vec3 cloudC = vec3(.98, .99, 1.) * (max(ndl, 0.) * 1.55 + .03);
    vec3 surf = mix(ground, cloudC, cv);

    // ---- atmosphere: rim light on the disc, aerial haze when close
    float mu = max(dot(N, V), 0.);
    vec3 atmoC = vec3(.28, .52, 1.);
    surf += atmoC * pow(1. - mu, 2.6) * (.12 + .88 * smoothstep(-.3, .6, ndl)) * .85 * uAtmo;
    float hz = 1. - exp(-t * uHaze);
    surf = mix(surf, vec3(.55, .66, .84) * (.3 + .7 * max(ndl, 0.)) * .6, hz * .55);

    // ---- space: stars, milky way, the glow of the atmosphere around the limb
    float px = uTan / uScale;
    vec3 space = stars(d, px) * uStars;
    float above = max(rmin - 1., 0.);
    float sunSide = dot(cl / max(rmin, 1e-6), uSun);
    float halo = (exp(-above / .016) * .85 + exp(-above / .2) * .16) * (.2 + .8 * smoothstep(-.4, .55, sunSide));
    space += atmoC * halo * uAtmo * (front ? 1. : 0.);

    // antialiased edge of the planet
    float edgePx = sqrt(max(uC, 1e-6)) * px;
    float cover = front ? clamp((1. - rmin) / max(edgePx, 1e-6) + .5, 0., 1.) : 0.;
    vec3 col = mix(space, surf, cover);

    col = 1. - exp(-col * 1.3);
    col = sqrt(col);

    // ---- falling through the cloud deck (screen space, layer after layer rushing past, lit from the sun's side)
    if (uFly > 0. && uFly < 1.) {
      vec2 q = s / uTan;
      for (int i = 0; i < 6; i++) {
        float li = uFly * 7. - float(i);
        if (li < 0. || li > 1.5) continue;
        float k = exp(li * 2.1);
        vec2 p = (q / k * 1.15 + vec2(float(i) * 4.7, float(i) * 2.3) + vec2(0., uTime * .02)) * 1.6;
        vec2 wp = p + vec2(vnoise(p * .7), vnoise(p * .7 + 5.2)) * 1.3;   // domain warp: billows, not blobs
        float n = fbm(wp);
        float n2 = fbm3(wp + vec2(.07, -.09));
        float a = smoothstep(.46, .6, n) * smoothstep(0., .28, li) * (1. - smoothstep(.9, 1.5, li));
        float lightUp = clamp(.93 + (n - n2) * 6., .8, 1.06);
        vec3 cc = mix(vec3(.84, .88, .95), vec3(1., .995, .985), smoothstep(.46, .7, n)) * lightUp;
        col = mix(col, min(cc, vec3(1.)), a * .96);
      }
      col = mix(col, vec3(.95, .97, 1.), uWhite);
    }
    vec2 vq = gl_FragCoord.xy / uRes - .5;
    col *= 1. - dot(vq, vq) * .5;
    col += (hash12(gl_FragCoord.xy + fract(uTime * 7.)) - .5) / 200.;
    outColor = vec4(col, 1.);
  }`;

  /* ---- the city stage: OpenStreetMap buildings (and hand-built landmarks) rise out of the satellite image.
     Geometry lives in local metres (x east, y north, z up) around the city's origin; the camera matrices are built in
     double precision on the CPU from the same pose the ray-traced globe uses, so both line up exactly. */
  const CITY_VS = `#version 300 es
  layout(location = 0) in vec3 aPos;
  layout(location = 1) in vec3 aNrm;
  layout(location = 2) in vec3 aAttr;   // palette slot, rise delay, tint — each 0…255
  uniform mat4 uVP, uLight;
  uniform float uRise;
  out vec3 vPos;
  out vec3 vNrm;
  out vec4 vSh;
  flat out int vPal;
  out float vVar;
  out float vFade;
  void main() {
    float d = aAttr.y / 255.;
    vFade = smoothstep(d, d + .3, uRise);
    vec3 p = vec3(aPos.xy, aPos.z * vFade);
    vPos = p; vNrm = aNrm; vPal = int(aAttr.x + .5); vVar = aAttr.z / 255.;
    vSh = uLight * vec4(p, 1.);
    gl_Position = uVP * vec4(p, 1.);
  }`;
  const CITY_COMMON = `#version 300 es
  precision highp float;
  precision highp sampler2DShadow;
  in vec3 vPos;
  in vec3 vNrm;
  in vec4 vSh;
  flat in int vPal;
  in float vVar;
  in float vFade;
  uniform sampler2DShadow tShadow;
  uniform float uShadowPx;
  out vec4 outColor;
  float sunLit(vec4 sc, float bias) {
    vec3 q = sc.xyz / sc.w * .5 + .5;
    if (q.x < 0. || q.y < 0. || q.x > 1. || q.y > 1.) return 1.;
    float s = 0.;
    for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++) s += texture(tShadow, vec3(q.xy + vec2(i, j) * uShadowPx, q.z - bias));
    return s / 9.;
  }`;
  const CITY_FS = CITY_COMMON + `
  uniform vec3 uCamL, uSunL;
  uniform float uExposure, uHaze;
  uniform vec2 uRes;
  // architectural-model palette: plain, glass, dark, gold, brick, stone, white, steel, shell tiles, podium, tinted glass;
  // then the map underneath: main road, street, rail, park, sports ground, sand, woodland, water
  const vec3 PAL[19] = vec3[19](vec3(.86, .84, .8), vec3(.55, .64, .72), vec3(.34, .36, .4), vec3(.92, .74, .38), vec3(.72, .52, .42),
    vec3(.8, .72, .6), vec3(.94, .94, .92), vec3(.54, .57, .6), vec3(.99, .98, .95), vec3(.85, .75, .66), vec3(.27, .26, .25),
    vec3(.98, .95, .88), vec3(.9, .89, .86), vec3(.5, .5, .53), vec3(.5, .63, .41), vec3(.48, .68, .42), vec3(.9, .83, .66), vec3(.36, .49, .33), vec3(.16, .25, .37));
  const float LAYER_A[8] = float[8](.95, .78, .75, .8, .85, .7, .75, .92);
  void main() {
    vec3 V = normalize(uCamL - vPos);
    vec3 n = dot(vNrm, vNrm) > .01 ? normalize(vNrm) : normalize(cross(dFdx(vPos), dFdy(vPos)));
    float back = 0.;
    if (dot(n, V) < 0.) { n = -n; back = 1.; }
    bool flat_ = vPal >= 11;
    vec3 base = PAL[vPal] * (flat_ || vPal == 8 ? 1. : .93 + vVar * .14);
    if (vPal == 8) {   // the shells' tiled ribs: thin lines fanning up from each pedestal, gone once they'd shimmer
      float f = vVar * 14., w = fwidth(f), d = abs(fract(f + .5) - .5);
      base *= 1. - .13 * (1. - smoothstep(.3 * w, 1.3 * w + .03, d)) * (1. - smoothstep(.12, .35, w));
    }
    if (vPal == 9 && abs(n.z) < .5) {   // the podium's walls: granite with a dark band of windows under the broadwalk
      float zz = vPos.z / max(vFade, .001);
      base *= 1. - .55 * smoothstep(8.2, 8.6, zz) * (1. - smoothstep(10., 10.4, zz));
    }
    vec3 alb = base * base;
    float ndl = max(dot(n, uSunL), 0.);
    float sh = sunLit(vSh, .0006 + .002 * (1. - ndl));
    float ao = flat_ ? 1. : mix(.45, 1., smoothstep(0., 24., vPos.z));
    vec3 c = alb * (ndl * sh * 1.05 + (.2 + .12 * n.z) * ao) * uExposure * .62;
    vec3 H = normalize(uSunL + V);
    if (vPal == 8) { c += vec3(1., .96, .88) * pow(max(dot(n, H), 0.), 70.) * .7 * sh * (1. - back); c *= 1. - back * .55; }
    if (vPal == 1 || vPal == 10) c += vec3(.3, .37, .48) * pow(1. - max(dot(n, V), 0.), 3.) * .5;
    if (vPal == 10) {   // tinted curtain walls: a little sky in the glass, and a grid of mullions while it can be resolved
      vec3 r = reflect(-V, n);
      vec3 sky = r.z > 0. ? mix(vec3(.62, .7, .8), vec3(.4, .53, .72), r.z) : vec3(.3, .31, .3);
      c = mix(c, sky * uExposure * .62 * (.55 + .45 * sh), .1 + .45 * pow(1. - max(dot(n, V), 0.), 4.));
      if (abs(n.z) < .8) {
        vec3 e = normalize(cross(n, vec3(0., 0., 1.)));
        vec2 g = vec2(dot(vPos, e) / 1.8, vPos.z / 4.5), fw = fwidth(g), d = abs(fract(g + .5) - .5);
        float m = max(1. - smoothstep(.2 * fw.x, fw.x + .02, d.x), .6 * (1. - smoothstep(.2 * fw.y, fw.y + .02, d.y)));
        c *= 1. - .28 * m * (1. - smoothstep(.15, .4, max(fw.x, fw.y)));
      }
    }
    float hz = 1. - exp(-length(uCamL - vPos) / 6371000. * uHaze);
    c = mix(c, vec3(.55, .66, .84) * .52, hz * .55);   // the same aerial haze as the ground
    c = 1. - exp(-c * 1.3);
    c = sqrt(c);
    vec2 vq = gl_FragCoord.xy / uRes - .5;
    c *= 1. - dot(vq, vq) * .5;
    outColor = vec4(c, flat_ ? vFade * vVar * LAYER_A[vPal - 11] : 1.);
  }`;
  // the buildings' shadows on the ground: multiplied over the satellite image
  const GROUND_FS = CITY_COMMON + `
  uniform float uRadius, uShadowK;
  void main() {
    float e = 1. - smoothstep(uRadius - 400., uRadius + 100., length(vPos.xy));
    outColor = vec4(vec3(1. - (1. - sunLit(vSh, .0012)) * .5 * e * uShadowK), 1.);
  }`;
  const DEPTH_FS = `#version 300 es
  precision mediump float;
  void main() {}`;

  function cityStage(gl, D, link, onReady) {
    const C = D.city, SM = 2048;
    let progs;
    try { progs = [link(CITY_VS, CITY_FS), link(CITY_VS, GROUND_FS), link(CITY_VS, DEPTH_FS)]; }
    catch (err) { console.warn("City stage disabled:", err.message); return null; }
    const [prog, gprog, dprog] = progs;
    const loc = (pr, names) => Object.fromEntries(names.map(n => [n, gl.getUniformLocation(pr, n)]));
    const U = loc(prog, ["uVP", "uLight", "uRise", "tShadow", "uShadowPx", "uCamL", "uSunL", "uExposure", "uHaze", "uRes"]);
    const G = loc(gprog, ["uVP", "uLight", "uRise", "tShadow", "uShadowPx", "uRadius", "uShadowK"]);
    const Dp = loc(dprog, ["uVP", "uRise"]);
    let ready = false, dead = false, nIdx = 0, nFlat = 0, lastRise = -1, lastSun = "";
    const bufs = [], vaos = [];
    // shadow map: one depth texture, sampled with hardware comparison (2×2 PCF per tap)
    const shadow = gl.createTexture();
    gl.activeTexture(gl.TEXTURE6); gl.bindTexture(gl.TEXTURE_2D, shadow);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, SM, SM);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL);
    const fbo = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, shadow, 0);
    gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    [prog, gprog].forEach(p => { gl.useProgram(p); gl.uniform1i(gl.getUniformLocation(p, "tShadow"), 6); gl.uniform1f(gl.getUniformLocation(p, "uShadowPx"), 1 / SM); });

    function vao(data, idx) {
      const v = gl.createVertexArray(), vb = gl.createBuffer(), ib = gl.createBuffer();
      gl.bindVertexArray(v);
      gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 20, 0);
      gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.BYTE, true, 20, 12);
      gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 3, gl.UNSIGNED_BYTE, false, 20, 16);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);
      gl.bindVertexArray(null);
      bufs.push(vb, ib); vaos.push(v);
      return v;
    }
    // the model file: extruded footprints (with holes and tapers), then raw meshes with smooth normals
    function build(buf) {
      const dv = new DataView(buf); let o = 0;
      const u8 = () => dv.getUint8(o++), u16 = () => { const v = dv.getUint16(o, true); o += 2; return v; }, i16 = () => { const v = dv.getInt16(o, true); o += 2; return v; };
      const u32 = () => { const v = dv.getUint32(o, true); o += 4; return v; }, i8 = () => dv.getInt8(o++);
      if (String.fromCharCode(u8(), u8(), u8(), u8()) !== "CITY") throw new Error("bad city file");
      const ver = u8(), nP = u32(), nM = u32(), nQ = ver > 1 ? u32() : 0, nL = ver > 1 ? u32() : 0, R = C.radius;
      const ring = L => { let x = 0, y = 0; const r = []; for (let k = 0; k < L; k++) { x += i16(); y += i16(); r.push([x / 10, y / 10]); } return r; };
      const P = [], N = [], A = [], I = [];
      let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      for (let b = 0; b < nP; b++) {
        const pal = u8(), taper = u8() / 255; let h = u16() / 10, mh = u16() / 10;
        const nr = u8(), lens = []; for (let k = 0; k < nr; k++) lens.push(u16());
        const pts = [];
        for (const L of lens) pts.push(ring(L));
        const nt = u16(), tri = []; for (let k = 0; k < nt * 3; k++) tri.push(u16());
        let cx = 0, cy = 0; pts[0].forEach(q => { cx += q[0]; cy += q[1]; }); cx /= pts[0].length; cy /= pts[0].length;
        const dist = Math.hypot(cx, cy), edge = 1 - smooth(R - 450, R, dist);   // the model melts into the map at its rim
        h *= edge; mh *= edge;
        if (h - mh < .4) continue;
        const delay = Math.round(clamp(.04 + dist / R * .62 + rnd() * .14) * 255), tint = Math.round(rnd() * 255);
        const base = P.length / 3;
        let k = 0;
        for (const r of pts) {
          const k0 = k;
          for (let q = 0; q < r.length; q++, k++) {
            const [x, y] = r[q], tx = cx + (x - cx) * taper, ty = cy + (y - cy) * taper;
            P.push(x, y, mh, tx, ty, h); N.push(0, 0, 0, 0, 0, 0); A.push(pal, delay, tint, pal, delay, tint);
            const n = q + 1 < r.length ? k + 1 : k0, a = base + 2 * k, bb = base + 2 * n;
            I.push(a, bb, bb + 1, a, bb + 1, a + 1);
          }
        }
        for (const t of tri) I.push(base + 2 * t + 1);
      }
      // landmarks (solid) and the flat map layers (palette 11+: roads, rail, parks, water — drawn first, blended)
      const F = { P: [], N: [], A: [], I: [] };
      for (let m = 0; m < nM; m++) {
        const pal = u8(), nv = u32(), ni = u32(), flat = pal >= 11, T = flat ? F : { P, N, A, I }, base = T.P.length / 3;
        for (let k = 0; k < nv * 3; k++) T.P.push(i16() / 10);
        for (let k = 0; k < nv * 3; k++) T.N.push(i8());
        const tints = ver > 2 ? new Uint8Array(buf, o, nv) : null; if (tints) o += nv;   // v3: a shade per vertex (the shells' ribs)
        for (let k = 0; k < nv; k++) {
          if (!flat) { T.A.push(pal, 0, tints ? tints[k] : 128); continue; }
          const dist = Math.hypot(T.P[(base + k) * 3], T.P[(base + k) * 3 + 1]);   // streets draw in outwards from the centre
          T.A.push(pal, Math.round(clamp(.02 + dist / R * .6) * 255), Math.round((1 - smooth(R - 500, R + 50, dist)) * 255));
        }
        for (let k = 0; k < ni; k++) T.I.push(base + u32());
      }
      const flatV = (x, y, pal) => {   // one vertex of the map layer: fades in outwards from the centre, and out at the rim
        const dist = Math.hypot(x, y);
        F.P.push(x, y, .3); F.N.push(0, 0, 127);
        F.A.push(pal, Math.round(clamp(.02 + dist / R * .6) * 255), Math.round((1 - smooth(R - 500, R + 50, dist)) * 255));
      };
      for (let q = 0; q < nQ; q++) {   // parks, water: triangulated polygons
        const pal = u8(), nr = u8(), lens = []; for (let k = 0; k < nr; k++) lens.push(u16());
        const base = F.P.length / 3;
        lens.forEach(L => ring(L).forEach(([x, y]) => flatV(x, y, pal)));
        const nt = u16(); for (let k = 0; k < nt * 3; k++) F.I.push(base + u16());
      }
      for (let l = 0; l < nL; l++) {   // streets and rail: centrelines, widened into ribbons with mitred corners
        const pal = u8(), w = u8() / 4, pts = ring(u16()), n = pts.length, base = F.P.length / 3;
        const unit = (x, y) => { const d = Math.hypot(x, y); return d > 1e-9 ? [x / d, y / d] : null; };
        for (let i = 0; i < n; i++) {
          const [px, py] = pts[i];
          const d0 = i > 0 ? unit(px - pts[i - 1][0], py - pts[i - 1][1]) : null, d1 = i < n - 1 ? unit(pts[i + 1][0] - px, pts[i + 1][1] - py) : null;
          const t = (d0 && d1 && unit(d0[0] + d1[0], d0[1] + d1[1])) || d1 || d0 || [1, 0];
          let m = w; if (d0 && d1) m /= Math.max(.4, -t[1] * -d1[1] + t[0] * d1[0]);
          flatV(px - t[1] * m, py + t[0] * m, pal); flatV(px + t[1] * m, py - t[0] * m, pal);
          if (i < n - 1) F.I.push(base + 2 * i, base + 2 * i + 1, base + 2 * i + 2, base + 2 * i + 1, base + 2 * i + 3, base + 2 * i + 2);
        }
      }
      // interleave: position f32×3 | normal i8×3 + pad | palette, delay, tint u8 + pad
      const pack = T => {
        const nv = T.P.length / 3, data = new ArrayBuffer(nv * 20), f = new Float32Array(data), s8 = new Int8Array(data), b8 = new Uint8Array(data);
        for (let v = 0; v < nv; v++) {
          f[v * 5] = T.P[v * 3]; f[v * 5 + 1] = T.P[v * 3 + 1]; f[v * 5 + 2] = T.P[v * 3 + 2];
          s8[v * 20 + 12] = T.N[v * 3]; s8[v * 20 + 13] = T.N[v * 3 + 1]; s8[v * 20 + 14] = T.N[v * 3 + 2];
          b8[v * 20 + 16] = T.A[v * 3]; b8[v * 20 + 17] = T.A[v * 3 + 1]; b8[v * 20 + 18] = T.A[v * 3 + 2];
        }
        return data;
      };
      nIdx = I.length;
      vao(pack({ P, N, A }), new Uint32Array(I));
      const g = R + 150, gd = new ArrayBuffer(4 * 20), gf = new Float32Array(gd);
      [[-g, -g], [g, -g], [g, g], [-g, g]].forEach(([x, y], v) => { gf[v * 5] = x; gf[v * 5 + 1] = y; gf[v * 5 + 2] = .05; });
      vao(gd, new Uint32Array([0, 1, 2, 0, 2, 3]));
      nFlat = F.I.length;
      if (nFlat) vao(pack(F), new Uint32Array(F.I));
    }
    const load = () => fetch(`img/globe/${D.key}-city.bin.gz`).then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
      .then(buf => {
        const b = new Uint8Array(buf);
        if (b[0] !== 0x1f || b[1] !== 0x8b) return buf;   // already inflated by the server
        if (!window.DecompressionStream) throw new Error("no gzip support");
        return new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
      })
      .then(buf => { if (dead) return; build(buf); warm(); ready = true; onReady(); })
      .catch(e => console.warn("City model unavailable", e));

    // first use of new programs and buffers costs the GPU a long frame: pay it now, off-screen, while still high up
    function warm() {
      const z = new Float32Array(16);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.viewport(0, 0, 1, 1);
      gl.enable(gl.DEPTH_TEST);
      [[dprog, Dp, vaos[0], nIdx], [prog, U, vaos[0], nIdx], [prog, U, vaos[2], nFlat], [gprog, G, vaos[1], 6]].forEach(([p, L, v, n]) => {
        if (!v || !n) return;
        gl.useProgram(p); gl.uniformMatrix4fv(L.uVP, false, z); if (L.uLight) gl.uniformMatrix4fv(L.uLight, false, z);
        gl.bindVertexArray(v); gl.drawElements(gl.TRIANGLES, n, gl.UNSIGNED_INT, 0);
      });
      gl.disable(gl.DEPTH_TEST); gl.bindVertexArray(null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
      lastRise = -1;   // the shadow map was overwritten: redraw it on first use
    }
    // orthographic view from the sun, covering the whole model
    function lightMatrix(sun) {
      const z = sun, xl = Math.hypot(z[1], z[0]) || 1, x = [-z[1] / xl, z[0] / xl, 0], y = [z[1] * x[2] - z[2] * x[1], z[2] * x[0] - z[0] * x[2], z[0] * x[1] - z[1] * x[0]];
      const S = C.radius + 260, Z = C.radius + 600;
      return new Float32Array([x[0] / S, y[0] / S, -z[0] / Z, 0, x[1] / S, y[1] / S, -z[1] / Z, 0, x[2] / S, y[2] / S, -z[2] / Z, 0, 0, 0, 0, 1]);
    }
    return {
      load,
      get ready() { return ready; },
      draw({ vp, camL, sun, rise, haze, exposure, res, viewport }) {
        if (!ready) return;
        const L = lightMatrix(sun), sk = sun.map(x => x.toFixed(4)).join();
        gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LESS); gl.depthMask(true);
        // the shadow map only changes while the buildings are still rising
        if (Math.abs(rise - lastRise) > 1e-4 || sk !== lastSun) {
          gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.viewport(0, 0, SM, SM);
          gl.clear(gl.DEPTH_BUFFER_BIT);
          gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 3);
          gl.useProgram(dprog); gl.uniformMatrix4fv(Dp.uVP, false, L); gl.uniform1f(Dp.uRise, rise);
          gl.bindVertexArray(vaos[0]); gl.drawElements(gl.TRIANGLES, nIdx, gl.UNSIGNED_INT, 0);
          gl.disable(gl.POLYGON_OFFSET_FILL);
          gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(...viewport);
          lastRise = rise; lastSun = sk;
        }
        gl.clear(gl.DEPTH_BUFFER_BIT);
        gl.useProgram(prog);
        gl.uniformMatrix4fv(U.uVP, false, vp); gl.uniformMatrix4fv(U.uLight, false, L); gl.uniform1f(U.uRise, rise);
        gl.uniform3fv(U.uCamL, camL); gl.uniform3fv(U.uSunL, sun); gl.uniform1f(U.uExposure, exposure); gl.uniform1f(U.uHaze, haze); gl.uniform2fv(U.uRes, res);
        // the map first (blended onto the satellite image, no depth), then the buildings over it
        if (nFlat) {
          gl.depthMask(false); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
          gl.bindVertexArray(vaos[2]); gl.drawElements(gl.TRIANGLES, nFlat, gl.UNSIGNED_INT, 0);
          gl.disable(gl.BLEND); gl.depthMask(true);
        }
        gl.bindVertexArray(vaos[0]); gl.drawElements(gl.TRIANGLES, nIdx, gl.UNSIGNED_INT, 0);
        // shadows on the ground, multiplied over the image (hidden where a building stands in front)
        gl.useProgram(gprog);
        gl.uniformMatrix4fv(G.uVP, false, vp); gl.uniformMatrix4fv(G.uLight, false, L); gl.uniform1f(G.uRise, rise);
        gl.uniform1f(G.uRadius, C.radius); gl.uniform1f(G.uShadowK, clamp(rise * 1.6));
        gl.depthMask(false); gl.enable(gl.BLEND); gl.blendFunc(gl.ZERO, gl.SRC_COLOR);
        gl.bindVertexArray(vaos[1]); gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_INT, 0);
        gl.disable(gl.BLEND); gl.depthMask(true); gl.disable(gl.DEPTH_TEST);
        gl.bindVertexArray(null);
      },
      destroy() {
        dead = true;
        vaos.forEach(v => gl.deleteVertexArray(v)); bufs.forEach(b => gl.deleteBuffer(b));
        gl.deleteTexture(shadow); gl.deleteFramebuffer(fbo); progs.forEach(p => gl.deleteProgram(p));
      }
    };
  }

  // rotation from view space (camera on +z) to earth space; column-major for WebGL
  function rotation(lon, lat, roll) {
    const [cy, sy, cx, sx, cz, sz] = [Math.cos(lon), Math.sin(lon), Math.cos(-lat), Math.sin(-lat), Math.cos(roll), Math.sin(roll)];
    const Ry = [[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]], Rx = [[1, 0, 0], [0, cx, -sx], [0, sx, cx]], Rz = [[cz, -sz, 0], [sz, cz, 0], [0, 0, 1]];
    const mul = (A, B) => A.map((r, i) => B[0].map((_, j) => r[0] * B[0][j] + r[1] * B[1][j] + r[2] * B[2][j]));
    return mul(mul(Ry, Rx), Rz);   // rows
  }
  const earthVec = (lon, lat) => [Math.cos(lat * D2R) * Math.sin(lon * D2R), Math.sin(lat * D2R), Math.cos(lat * D2R) * Math.cos(lon * D2R)];

  function mount({ pin, intro, reduce = false, dest = 1, story = "" }) {
    const D = DEST[dest] || DEST[1];
    const tall = () => intro.clientWidth < intro.clientHeight;
    let portrait = tall();
    let { alt: altAt, chapters: CHAPTERS, pins: PINS } = plan(D, story, portrait);
    const PIN_ORDER = PINS.map((p, i) => i).sort((a, b) => (PINS[b][6] || 0) - (PINS[a][6] || 0) || a - b);
    const END = D.end;
    const canvas = document.createElement("canvas");
    canvas.className = "globe";
    canvas.setAttribute("aria-hidden", "true");
    // a city needs a depth buffer and antialiased edges; the bare globe needs neither
    const CITY = D.city || null;
    const gl = canvas.getContext("webgl2", { antialias: !!CITY, alpha: false, depth: !!CITY, stencil: false, powerPreference: "high-performance", preserveDrawingBuffer: false });
    if (!gl) return null;

    // ---- program
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
    const link = (vs, fs) => {
      const p = gl.createProgram();
      gl.attachShader(p, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs));
      gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
      return p;
    };
    let prog;
    try { prog = link(VERT, FRAG); } catch (err) { console.warn("Globe disabled:", err.message); return null; }
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const aLoc = gl.getAttribLocation(prog, "a");
    gl.enableVertexAttribArray(aLoc); gl.vertexAttribPointer(aLoc, 2, gl.FLOAT, false, 0, 0);
    const U = {};
    ["uRes", "uCenter", "uScale", "uTan", "uD", "uC", "uPitch", "uTime", "uM", "uSun", "uGain", "uHas", "uCity", "uCloud", "uCloudAus", "uCloudRot", "uFly", "uWhite", "uStars", "uAtmo", "uHaze", "uS2", "uS2Native", "uExposure", "uSea", "uGlint", "bAus", "bMid", "bClose", "uDest", "uCityO", "tWorld", "tNight", "tClouds", "tAus", "tMid", "tClose"]
      .forEach(n => U[n] = gl.getUniformLocation(prog, n));
    gl.uniform3fv(U.uSun, SUN); gl.uniform3fv(U.uGain, D.gain); gl.uniform1f(U.uTan, TAN);
    gl.uniform4fv(U.bAus, BOX_AUS); gl.uniform4fv(U.bMid, D.mid); gl.uniform4fv(U.bClose, D.close); gl.uniform2fv(U.uDest, D.end);
    gl.uniform3fv(U.uCityO, D.city ? [D.city.origin[0], D.city.origin[1], D.city.radius / 111320] : [0, 0, 1]);   // a non-zero radius keeps smoothstep defined

    // ---- textures: 1×1 stand-ins until the real images arrive (largest first-needed first)
    const aniso = gl.getExtension("EXT_texture_filter_anisotropic");
    const maxAniso = aniso ? Math.min(8, gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT)) : 0;
    const TEX = [["tWorld", [11, 23, 48], true], ["tNight", [0, 0, 0], true], ["tClouds", [0, 0, 0], true], ["tAus", [0, 0, 0]], ["tMid", [0, 0, 0]], ["tClose", [0, 0, 0]]];
    const texs = TEX.map(([name, rgb, wrap], unit) => {
      const t = gl.createTexture();
      gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB8, 1, 1, 0, gl.RGB, gl.UNSIGNED_BYTE, new Uint8Array(rgb));
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap ? gl.REPEAT : gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.uniform1i(U[name], unit);
      return t;
    });
    const has = [0, 0, 0];
    let worldReady = false, dirty = true;
    const big = !matchMedia("(pointer: coarse)").matches && Math.max(screen.width, screen.height) * Math.min(devicePixelRatio || 1, 2) > 1600;
    const R = big ? "4k" : "2k";
    const FILES = [[0, `world-${R}`], [2, "clouds-2k", true], [1, "night-2k", true], [3, `aus-${R}`], [4, `${D.key}-mid-${R}`, 0, true], [5, `${D.key}-close-${R}`, 0, true]];
    const uploads = [];
    let dead = false;
    const decode = url => fetch(url).then(r => { if (!r.ok) throw new Error(r.status); return r.blob(); })
      .then(b => window.createImageBitmap ? createImageBitmap(b, { premultiplyAlpha: "none", colorSpaceConversion: "none" }) : new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = URL.createObjectURL(b); }));
    const city = CITY && !reduce ? cityStage(gl, D, link, () => { dirty = true; }) : null;
    (async () => {
      for (let k = 0; k < FILES.length; k++) {
        const [unit, name, mono, alpha] = FILES[k];
        try { const img = await decode(`img/globe/${name}.webp`); if (dead) return; uploads.push([unit, img, mono, alpha]); }
        catch (e) { if (unit === 0) console.warn("Globe imagery failed to load", e); }
      }
      if (city && !dead) city.load();   // the 3D model last: it's needed only at the very end
    })();
    function upload([unit, img, mono, alpha]) {
      gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, texs[unit]);
      gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
      if (mono) gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, img);
      else if (alpha) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, img);
      else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB8, gl.RGB, gl.UNSIGNED_BYTE, img);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      if (maxAniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, maxAniso);
      if (img.close) img.close();
      if (unit === 0) { worldReady = true; canvas.classList.add("ready"); }
      if (unit >= 3) has[unit - 3] = 1;
      dirty = true;
    }

    // ---- overlay: chapters, altitude, pins, credits, skip
    const hud = document.createElement("div");
    hud.className = "g-hud";
    hud.innerHTML = `
      <div class="g-pins">${PINS.map(p => `<a class="g-pin${p[6] ? " hot" : ""}${p[7] ? " ring" : ""}" href="${p[3]}" tabindex="-1" aria-hidden="true"><i></i><span>${p[0]}</span></a>`).join("")}</div>
      <div class="g-chaps" aria-hidden="true">${CHAPTERS.map(c => `<div class="g-chap"><small>${c[2]}</small><b>${c[3]}</b><p>${c[4]}</p></div>`).join("")}</div>
      <div class="g-alt" aria-hidden="true"><small>Altitude</small><b>—</b><span>—</span></div>
      <div class="g-rail" aria-hidden="true"><i></i></div>
      <button class="g-skip" type="button">Skip the flight ↓</button>
      <p class="g-credit">Imagery: NASA Blue Marble, Black Marble &amp; VIIRS · <a href="https://s2maps.eu" target="_blank" rel="noopener">Sentinel-2 cloudless 2016</a> by EOX IT Services GmbH (CC BY 4.0, contains modified Copernicus Sentinel data 2016)${CITY ? ` · Buildings © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors (ODbL)` : ""}</p>`;
    intro.prepend(canvas);
    intro.appendChild(hud);
    intro.classList.add("gl"); pin.classList.add("gl");
    if (reduce) intro.classList.add("still");
    const chapEls = [...hud.querySelectorAll(".g-chap")], pinEls = [...hud.querySelectorAll(".g-pin")];
    const altB = hud.querySelector(".g-alt b"), altS = hud.querySelector(".g-alt span"), railI = hud.querySelector(".g-rail i");
    const skip = hud.querySelector(".g-skip"), mega = intro.querySelector(".mega"), stub = intro.querySelector(".pass-stub");

    // ---- layout
    let W = 1, H = 1, dpr = 1, quality = 1, megaY = 0, pinH = 1, range = 1, boxes = [], altBox = null;
    function layout() {
      W = intro.clientWidth; H = intro.clientHeight;
      dpr = Math.min(devicePixelRatio || 1, 1.5) * quality;
      const cw = Math.max(1, Math.round(W * dpr)), ch = Math.max(1, Math.round(H * dpr));
      if (canvas.width !== cw || canvas.height !== ch) { canvas.width = cw; canvas.height = ch; }
      gl.viewport(0, 0, cw, ch);
      pinH = pin.offsetHeight; range = Math.max(1, pinH - 2 * H);
      if (mega) megaY = mega.offsetTop + mega.offsetHeight / 2 - H / 2;   // layout box: ignores the entrance animation
      if (tall() !== portrait) { portrait = !portrait; altAt = plan(D, story, portrait).alt; }
      // where the captions and the altitude readout sit, so pins never land on top of them
      const ir = intro.getBoundingClientRect(), rel = el => { const r = el.getBoundingClientRect(); return [r.left - ir.left, r.top - ir.top, r.right - ir.left, r.bottom - ir.top]; };
      // (captions slide up as they appear: measure them where they come to rest)
      boxes = chapEls.map(el => { const b = rel(el), ty = parseFloat((el.style.transform.match(/translateY\(([-\d.]+)px/) || [])[1]) || 0; return [b[0], b[1] - ty, b[2], b[3] - ty]; });
      altBox = rel(hud.querySelector(".g-alt"));
      pinEls.forEach(el => el._w = el.lastElementChild.offsetWidth || 90);
      dirty = true;
      if (reduce && !dead) draw();
    }
    const ro = new ResizeObserver(layout); ro.observe(intro);

    // ---- journey state
    let J = 0, spin = 270, time = 0, mx = 0, my = 0, tmx = 0, tmy = 0;
    const readJ = () => reduce ? .575 : -pin.getBoundingClientRect().top / range;
    const onMove = e => { if (e.pointerType === "mouse") { tmx = e.clientX / innerWidth - .5; tmy = e.clientY / innerHeight - .5; } };
    addEventListener("pointermove", onMove, { passive: true });

    // the steepest tilt that still keeps the horizon off the top of the screen
    const tiltMax = () => clamp(90 - Math.atan(TAN * H / Math.min(W, H)) / D2R - 14, 28, 56);
    function camera(J) {
      const h = altAt(J), D = 1 + h;
      const e1 = smoother(0, .5, J), e2 = smoother(.6, .86, J);
      // the camera sweeps east from the open Pacific: Americas, Africa, Indian Ocean — Australia only at the end
      let lon = mix(AUS[0] - spin, AUS[0], e1), lat = mix(14, AUS[1], e1);
      lon = mix(lon, END[0], e2); lat = mix(lat, END[1], e2);
      let roll = mix(-23, 0, smoother(0, .45, J)) * D2R, pitch, look = 0;
      if (CITY) {
        // into the city: tilt towards the skyline and slowly circle it (look = compass heading of the view)
        pitch = (30 * smoother(.84, .94, J) + (tiltMax() - 30) * smoother(.9, 1, J) + 3 * smooth(1, 1.2, J)) * D2R;
        look = mix(CITY.look[0], CITY.look[1], smoother(.9, 1.2, J)) * smoother(.8, .92, J);
        roll -= look * D2R;
      } else pitch = (30 * smoother(.84, 1.02, J) + 6 * smooth(1, 1.2, J)) * D2R;
      // step back along the heading so the tilted view still centres the target
      const back = h * Math.tan(pitch) / D2R, a = look * D2R;
      const camLat = lat - back * Math.cos(a), camLon = lon - back * Math.sin(a) / Math.cos(lat * D2R);
      return { h, D, lon, lat, camLon, camLat, roll, pitch };
    }
    let cam = camera(0), M = rotation(0, 0, 0), offX = 0, offY = 0;
    function project(lon, lat, hm = 0) {
      const e = earthVec(lon, lat).map(x => x * (1 + hm / (EARTH_KM * 1000)));
      // view = Mᵀ · e
      const v = [0, 1, 2].map(j => M[0][j] * e[0] + M[1][j] * e[1] + M[2][j] * e[2]);
      const rel = [v[0], v[1], v[2] - cam.D];
      if (v[0] * rel[0] + v[1] * rel[1] + v[2] * rel[2] > 0) return null;   // far side
      const cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch);
      const f = rel[1] * sp - rel[2] * cp; if (f <= 1e-6) return null;
      const sx = rel[0] / f, sy = (rel[1] * cp + rel[2] * sp) / f, half = Math.min(W, H) / 2;
      return [W / 2 + offX + sx / TAN * half, H / 2 + offY - sy / TAN * half];
    }
    const fmtPos = (lat, lon) => { lon = ((lon + 540) % 360) - 180; return `${Math.abs(lat).toFixed(2)}° ${lat < 0 ? "S" : "N"} · ${Math.abs(lon).toFixed(2)}° ${lon < 0 ? "W" : "E"}`; };
    const last = { t: -1, alt: "", pos: "", rail: -1, chap: [], pin: [] };

    // the city's camera: view-projection (local metres → clip space) and position, from the globe's own pose
    function cityPose(cx, cy) {
      const [lo, la] = CITY.origin, lr = lo * D2R, ar = la * D2R, RM = EARTH_KM * 1000;
      const up = earthVec(lo, la), east = [Math.cos(lr), 0, -Math.sin(lr)], north = [-Math.sin(ar) * Math.sin(lr), Math.cos(ar), -Math.sin(ar) * Math.cos(lr)];
      const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
      const ce = [0, 1, 2].map(i => M[i][2] * cam.D - up[i]);
      const camL = [dot(ce, east) * RM, dot(ce, north) * RM, dot(ce, up) * RM];
      const Q = [0, 1, 2].map(r => [east, north, up].map(b => M[0][r] * b[0] + M[1][r] * b[1] + M[2][r] * b[2]));   // local → view
      const cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch);
      const Rv = [Q[0], Q[1].map((x, i) => cp * x + sp * Q[2][i]), Q[1].map((x, i) => -sp * x + cp * Q[2][i])];
      const t = Rv.map(r => -dot(r, camL));
      const cw = canvas.width, ch = canvas.height, k = Math.min(W, H) / 2 * dpr / TAN, n = 40, f = 90000;
      const Pm = [[2 * k / cw, 0, 1 - 2 * cx / cw, 0], [0, 2 * k / ch, 1 - 2 * cy / ch, 0], [0, 0, -(f + n) / (f - n), -2 * f * n / (f - n)], [0, 0, -1, 0]];
      const Vm = [[...Rv[0], t[0]], [...Rv[1], t[1]], [...Rv[2], t[2]], [0, 0, 0, 1]];
      const vp = new Float32Array(16);
      for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) vp[c * 4 + r] = Pm[r][0] * Vm[0][c] + Pm[r][1] * Vm[1][c] + Pm[r][2] * Vm[2][c] + Pm[r][3] * Vm[3][c];
      return { vp, camL };
    }
    // a fixed sun for the model: behind the camera's right shoulder at the end of the flight, 40° up
    const citySun = CITY ? (() => { const az = (CITY.look[1] + 145) * D2R, el = 40 * D2R; return [Math.sin(az) * Math.cos(el), Math.cos(az) * Math.cos(el), Math.sin(el)]; })() : null;

    function draw() {
      cam = camera(J);
      M = rotation(cam.camLon * D2R, cam.camLat * D2R, cam.roll);
      gl.useProgram(prog); gl.bindVertexArray(null);
      const fade = 1 - smooth(0, .14, J), mfade = 1 - smooth(.2, .45, J);
      offX = mx * 18 * mfade; offY = megaY * fade + my * 12 * mfade;
      const half = Math.min(W, H) / 2;
      gl.uniform2f(U.uRes, canvas.width, canvas.height);
      gl.uniform2f(U.uCenter, (W / 2 + offX) * dpr, (H / 2 - offY) * dpr);
      gl.uniform1f(U.uScale, half * dpr);
      gl.uniform1f(U.uD, cam.D); gl.uniform1f(U.uC, cam.h * (2 + cam.h));
      gl.uniform1f(U.uPitch, cam.pitch); gl.uniform1f(U.uTime, time);
      gl.uniformMatrix3fv(U.uM, false, [M[0][0], M[1][0], M[2][0], M[0][1], M[1][1], M[2][1], M[0][2], M[1][2], M[2][2]]);
      gl.uniform3fv(U.uHas, has);
      gl.uniform1f(U.uCloud, mix(1, .28, smooth(.46, .6, J)) * (1 - smooth(.74, .86, J)));
      gl.uniform1f(U.uCloudAus, smooth(.34, .52, J));
      gl.uniform1f(U.uCloudRot, time * .0004);
      gl.uniform1f(U.uFly, clamp((J - .39) / .17));
      gl.uniform1f(U.uWhite, smooth(.44, .48, J) * (1 - smooth(.49, .54, J)) * .3);
      gl.uniform1f(U.uStars, 1 - smooth(.42, .56, J));
      gl.uniform1f(U.uAtmo, 1 - smooth(.78, .95, J) * .75);
      const haze = mix(smooth(.84, 1.05, J) * 4, 600, CITY ? smooth(.92, 1, J) : 0);   // in the city: distance fades into haze
      gl.uniform1f(U.uHaze, haze);
      gl.uniform1f(U.uS2, smooth(.64, .76, J));
      gl.uniform1f(U.uS2Native, smooth(.76, .94, J));
      gl.uniform1f(U.uExposure, 2.1);
      gl.uniform1f(U.uSea, smooth(.7, .9, J) * .9);
      gl.uniform1f(U.uGlint, 1 - smooth(.62, .74, J));
      const rise = clamp((J - .885) / .1) * 1.3, showCity = city && city.ready && J > .875;
      gl.uniform1f(U.uCity, showCity ? smooth(0, .8, rise) : 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (showCity) {
        const cx = (W / 2 + offX) * dpr, cy = (H / 2 - offY) * dpr, { vp, camL } = cityPose(cx, cy), w = canvas.width, h = canvas.height;
        city.draw({ vp, camL, sun: citySun, rise, haze, exposure: 2.1, res: [w, h], viewport: [0, 0, w, h] });
      }

      // overlay
      const t = reduce ? 0 : clamp(J / .075);
      if (Math.abs(t - last.t) > .002 || (t === 1) !== (last.t === 1)) { intro.style.setProperty("--t", t.toFixed(3)); intro.classList.toggle("t-done", t >= 1); last.t = t; }
      const km = cam.h * EARTH_KM, alt = km < 10 ? (Math.round(km * 100) * 10).toLocaleString("en-AU") + " m" : (km >= 1000 ? Math.round(km / 10) * 10 : Math.round(km)).toLocaleString("en-AU") + " km";
      if (alt !== last.alt) { altB.textContent = alt; last.alt = alt; }
      const pos = fmtPos(cam.lat, cam.lon); if (pos !== last.pos) { altS.textContent = pos; last.pos = pos; }
      const rl = clamp(J).toFixed(3); if (rl !== last.rail) { railI.style.transform = `scaleY(${rl})`; last.rail = rl; }
      hud.classList.toggle("on", J > .06 && J < 1.12);
      skip.classList.toggle("on", J > .06 && J < .9);
      CHAPTERS.forEach((c, i) => {
        const o = smooth(c[0], c[0] + .025, J) * (1 - smooth(c[1] - .025, c[1], J));
        const k = o.toFixed(3);
        if (k !== last.chap[i]) { const el = chapEls[i]; el.style.opacity = k; el.style.transform = `translateY(${((1 - o) * 24).toFixed(1)}px)`; el.classList.toggle("on", o > .5); last.chap[i] = k; }
      });
      // hot pins are placed first; each label takes its right side, else its left, else the pin is hidden,
      // so labels never sit on a caption, the altitude readout, the screen edge or another label
      const placed = [];
      PIN_ORDER.forEach(i => {
        const p = PINS[i], el = pinEls[i];
        const o = smooth(p[4], p[4] + .02, J) * (1 - smooth(p[5] - .02, p[5], J));
        const xy = o > 0 ? project(p[1], p[2], p[8]) : null;
        const vis = xy && xy[0] > -40 && xy[0] < W + 40 && xy[1] > 40 && xy[1] < H + 40;
        // rings frame the landform itself: its size in km, projected at the current altitude
        const ring = p[7] ? Math.max(30, p[7] / EARTH_KM / (TAN * cam.h) * Math.min(W, H) / 2 * 1.5) : 0;
        let ok = false, flip = false;
        if (vis) {
          const r = (ring || 10) / 2, y0 = xy[1] - Math.max(14, r), y1 = xy[1] + Math.max(14, r);
          const free = ([x0, x1], inside) => {
            const hit = (q, px = 10, py = 8) => q && x1 > q[0] - px && x0 < q[2] + px && y1 > q[1] - py && y0 < q[3] + py;
            return inside && !hit(altBox) && !CHAPTERS.some((c, k) => +last.chap[k] > .15 && hit(boxes[k])) && !placed.some(q => hit(q, 4, 0));
          };
          const right = [xy[0] - r, xy[0] + r + 9 + el._w], left = [xy[0] - r - 9 - el._w, xy[0] + r];
          if (free(right, right[1] < W - 8)) ok = true; else if (free(left, left[0] > 8)) ok = flip = true;
          const [x0, x1] = flip ? left : right;
          if (ok && o > .3) placed.push([x0, y0, x1, y1]);
        }
        const key = ok ? `${xy[0].toFixed(1)},${xy[1].toFixed(1)},${o.toFixed(2)},${ring.toFixed(0)},${flip}` : "0";
        if (key === last.pin[i]) return;
        last.pin[i] = key;
        if (!ok) { el.style.opacity = "0"; el.classList.remove("on"); return; }
        el.classList.toggle("flip", flip);
        el.style.transform = `translate3d(${xy[0].toFixed(1)}px, ${xy[1].toFixed(1)}px, 0)`;
        el.style.opacity = o.toFixed(2); el.classList.toggle("on", o > .5);
        if (ring) el.style.setProperty("--d", ring.toFixed(0) + "px");
      });
    }

    // ---- loop: smooth toward the scroll position; idle frames at half rate
    let raf = 0, visible = false, prev = 0, frameNo = 0, slow = 0, fast = 0;
    J = clamp(readJ(), 0, 1.2);
    function frame(now) {
      raf = 0;
      if (dead || !visible || document.hidden) return;
      raf = requestAnimationFrame(frame);
      const dt = prev ? Math.min(.1, (now - prev) / 1000) : .016; prev = now;
      if (uploads.length) upload(uploads.shift());   // one big texture per frame at most
      const target = clamp(readJ(), 0, 1.2);
      const before = J;
      J += (target - J) * (1 - Math.exp(-dt * 7));
      if (Math.abs(target - J) < 2e-5) J = target;
      mx += (tmx - mx) * (1 - Math.exp(-dt * 3)); my += (tmy - my) * (1 - Math.exp(-dt * 3));
      if (J < .003) { spin -= dt * 1.5; if (spin < 210) spin += 360; }   // idle drift on the title card
      time += dt;
      const moving = Math.abs(J - before) > 1e-5 || dirty;
      dirty = false;
      if (!moving && (frameNo++ & 1)) return;
      draw();
      // adapt resolution to the device: drop it if frames run long, restore when there's headroom
      if (moving) {
        if (dt > .03) { slow++; fast = 0; } else if (dt < .0175) { fast++; slow = 0; }
        if (slow > 30 && quality > .6) { quality = Math.max(.6, quality * .87); slow = 0; layout(); }
        if (fast > 240 && quality < 1) { quality = Math.min(1, quality / .85); fast = 0; layout(); }
      }
    }
    const start = () => { if (!raf && visible && !dead && !reduce) { prev = 0; raf = requestAnimationFrame(frame); } };
    const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; start(); }, { rootMargin: "100px" });
    io.observe(pin);
    const onVis = () => start();
    document.addEventListener("visibilitychange", onVis);

    // still mode (reduced motion): draw whenever something arrives, no flight
    let stillT = 0;
    if (reduce) {
      J = .575; let n = 0;
      const tick = () => { if (dead) return; while (uploads.length) upload(uploads.shift()); if (dirty) { dirty = false; draw(); } if (n++ < 300 && has.some(x => !x)) stillT = setTimeout(tick, 150); };
      tick();
    }

    // ---- autopilot: "Board now" flies the whole route; any input takes the controls back
    let fly = 0;
    const stopFly = () => { if (fly) { cancelAnimationFrame(fly); fly = 0; } };
    function autopilot(toEnd) {
      stopFly();
      const top0 = scrollY, base = pin.getBoundingClientRect().top + scrollY, end = base + pinH - H;
      const dist = end - top0; if (dist <= 2) return;
      const dur = toEnd ? 900 : clamp(dist / range * 9000, 1200, 10000), t0 = performance.now();
      const step = now => {
        const k = clamp((now - t0) / dur), e = k < .5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2;
        const ease = toEnd ? e : (1 - Math.cos(Math.PI * k)) / 2;
        scrollTo({ top: top0 + dist * ease, behavior: "instant" });
        fly = k < 1 ? requestAnimationFrame(step) : 0;
      };
      fly = requestAnimationFrame(step);
    }
    const onStub = e => { if (reduce) return; e.preventDefault(); e.stopPropagation(); autopilot(false); };
    if (stub) stub.addEventListener("click", onStub);
    skip.onclick = () => autopilot(true);
    const take = e => { if (fly && !(e.target && e.target.closest && e.target.closest(".pass-stub, .g-skip"))) stopFly(); };
    ["wheel", "touchstart", "keydown", "pointerdown"].forEach(t => addEventListener(t, take, { passive: true }));

    canvas.addEventListener("webglcontextlost", e => { e.preventDefault(); dead = true; intro.classList.remove("gl"); pin.classList.remove("gl"); });
    layout(); draw();

    canvas._q = () => quality;
    return {
      destroy() {
        dead = true; stopFly();
        cancelAnimationFrame(raf); clearTimeout(stillT);
        io.disconnect(); ro.disconnect();
        removeEventListener("pointermove", onMove);
        document.removeEventListener("visibilitychange", onVis);
        ["wheel", "touchstart", "keydown", "pointerdown"].forEach(t => removeEventListener(t, take));
        if (stub) stub.removeEventListener("click", onStub);
        uploads.forEach(u => u[1].close && u[1].close()); uploads.length = 0;
        if (city) city.destroy();
        texs.forEach(t => gl.deleteTexture(t)); gl.deleteBuffer(buf); gl.deleteProgram(prog);
        const lose = gl.getExtension("WEBGL_lose_context"); if (lose) lose.loseContext();
      }
    };
  }
  return { mount };
})();
