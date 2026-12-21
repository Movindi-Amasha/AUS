/* =========================================================================
   Southerly — content data
   -------------------------------------------------------------------------
   STATES   : outline polygons (lon/lat) used to draw the interactive map
   REGIONS  : cities / councils / tourism regions. `parent` nests councils
              under a metro area (e.g. Footscray -> Greater Melbourne).
   places   : [name, category, rating, price, wikipediaTitle, amenities, description]
              rating = indicative score (out of 5). Live Google ratings are
              pulled in when a Google Places API key is set in js/config.js.
              wikipediaTitle is used to fetch a real photo of the place.
   ========================================================================= */

const CATEGORIES = {
  sight:   { label: "Sights & landmarks", icon: "🏛️" },
  food:    { label: "Restaurants",        icon: "🍽️" },
  drink:   { label: "Bars & pubs",        icon: "🍺" },
  stay:    { label: "Stays",              icon: "🏨" },
  pool:    { label: "Swimming pools",     icon: "🏊" },
  garden:  { label: "Gardens",            icon: "🌿" },
  zoo:     { label: "Zoos & wildlife",    icon: "🦘" },
  museum:  { label: "Museums & galleries",icon: "🖼️" },
  planet:  { label: "Planetariums & science", icon: "🔭" },
  wine:    { label: "Wineries",           icon: "🍷" },
  beach:   { label: "Beaches",            icon: "🏖️" },
  nature:  { label: "Nature & parks",     icon: "⛰️" },
  market:  { label: "Markets",            icon: "🛍️" },
  fun:     { label: "Theme parks & fun",  icon: "🎢" }
};

const AMENITIES = {
  rest:   { label: "Restaurant",        icon: "🍽️", service: true },
  bfast:  { label: "Breakfast",         icon: "🥐", service: true },
  lunch:  { label: "Lunch",             icon: "🥗", service: true },
  dinner: { label: "Dinner",            icon: "🍷", service: true },
  cafe:   { label: "Café",              icon: "☕", service: true },
  bar:    { label: "Bar",               icon: "🍸", service: true },
  pool:   { label: "Pool",              icon: "🏊", service: true },
  spa:    { label: "Spa",               icon: "💆", service: true },
  gym:    { label: "Gym",               icon: "🏋️", service: true },
  tours:  { label: "Guided tours",      icon: "🧭", service: true },
  shop:   { label: "Gift shop",         icon: "🛍️", service: true },
  wine:   { label: "Cellar door",       icon: "🍇", service: true },
  event:  { label: "Events & shows",    icon: "🎭", service: true },
  swim:   { label: "Swimming",          icon: "🏖️", service: true },
  stay:   { label: "Accommodation",     icon: "🛏️", service: true },
  museum: { label: "Gallery / museum",  icon: "🖼️", service: true },
  garden: { label: "Gardens",           icon: "🌷", service: true },
  zoo:    { label: "Wildlife viewing",  icon: "🐨", service: true },
  market: { label: "Market",            icon: "🧺", service: true },
  tickets:{ label: "Tickets required",  icon: "🎫" },
  wifi:   { label: "Free Wi-Fi",        icon: "📶" },
  park:   { label: "Parking",           icon: "🅿️" },
  kids:   { label: "Family friendly",   icon: "👨‍👩‍👧" },
  acc:    { label: "Wheelchair access", icon: "♿" },
  pets:   { label: "Pet friendly",      icon: "🐕" },
  veg:    { label: "Vegetarian / vegan",icon: "🌱" },
  out:    { label: "Outdoor seating",   icon: "☀️" },
  free:   { label: "Free entry",        icon: "🎟️" },
  picnic: { label: "Picnic area",       icon: "🧺" },
  bbq:    { label: "BBQs",              icon: "🔥" },
  wc:     { label: "Toilets",           icon: "🚻" },
  view:   { label: "Great views",       icon: "🌅" },
  book:   { label: "Bookings advised",  icon: "📅" },
  walk:   { label: "Walking trails",    icon: "🥾" },
  pt:     { label: "Public transport",  icon: "🚆" },
  night:  { label: "Open late",         icon: "🌙" }
};

/* ---- States: polygons are [lon, lat] ---------------------------------- */
const STATES = [
  {
    code: "wa", name: "Western Australia", abbr: "WA", capital: "Perth", wiki: "Kings Park, Western Australia",
    tagline: "Turquoise bays, red outback and world-class wine",
    facts: ["Largest state — 2.5M km²", "Home of the quokka", "Ningaloo whale sharks"],
    label: [121.5, -25.5],
    poly: [[129,-31.68],[127.5,-32.2],[126,-32.3],[124.5,-33],[123.6,-33.9],[122,-33.9],[120,-33.9],[118,-35],[116.5,-35],[115,-34.3],[115.1,-33.6],[115.7,-33.3],[115.75,-32],[115.2,-30.5],[114.9,-29],[114.2,-27.7],[113.5,-26.5],[113.7,-24.8],[113.4,-24],[113.8,-23],[114.1,-21.8],[115.5,-21.5],[116.7,-20.6],[118.6,-20.3],[120,-19.8],[121.5,-19],[122.2,-18],[122.9,-16.5],[123.6,-16.3],[124.4,-15.4],[125.2,-14.6],[126.1,-14.1],[127,-13.9],[128.1,-15],[128.6,-14.9],[129,-14.9],[129,-26]]
  },
  {
    code: "nt", name: "Northern Territory", abbr: "NT", capital: "Darwin", wiki: "Uluru",
    tagline: "Ancient culture, sacred rock and tropical wilds",
    facts: ["Uluru-Kata Tjuta UNESCO site", "Kakadu — Australia's largest NP", "Sunset markets in Darwin"],
    label: [133.4, -20],
    poly: [[129,-14.9],[129.6,-14.9],[130.1,-13.3],[130.3,-12.6],[130.8,-12.4],[131,-12.2],[132,-11.4],[132.6,-11.3],[133.5,-11.8],[134.5,-12],[135.5,-12.2],[136.3,-11.9],[136.9,-12.3],[136.5,-13.2],[135.9,-13.6],[135.5,-14.7],[136.2,-15.4],[137,-15.9],[138,-16.6],[138,-26],[129,-26]]
  },
  {
    code: "qld", name: "Queensland", abbr: "QLD", capital: "Brisbane", wiki: "Whitehaven Beach",
    tagline: "The Great Barrier Reef, rainforests and endless sun",
    facts: ["Great Barrier Reef — 2,300 km", "Daintree: world's oldest rainforest", "Theme park capital"],
    label: [144.5, -22],
    poly: [[138,-16.6],[139,-17.1],[140,-17.7],[140.8,-17.4],[141.4,-16.2],[141.6,-15],[141.6,-13.5],[141.9,-12.6],[142.2,-11.5],[142.5,-10.7],[143,-11.5],[143.5,-12.5],[143.6,-13.8],[144.5,-14.3],[145.3,-15],[145.4,-16.4],[145.9,-16.9],[146.1,-18.2],[146.8,-19.2],[148,-19.9],[148.7,-20.4],[149.5,-21.5],[150.2,-22.3],[150.8,-22.9],[151.3,-23.8],[152.5,-24.8],[153.1,-25.8],[153.1,-26.8],[153.2,-27.5],[153.55,-28.17],[152,-28.5],[151,-28.9],[150,-28.6],[149,-29],[141,-29],[141,-26],[138,-26]]
  },
  {
    code: "sa", name: "South Australia", abbr: "SA", capital: "Adelaide", wiki: "Barossa Valley",
    tagline: "Wine country, wild islands and festival city",
    facts: ["Produces ~50% of Australia's wine", "Kangaroo Island wildlife", "Adelaide: festival capital"],
    label: [135, -29.5],
    poly: [[141,-38.05],[140.4,-37.8],[139.7,-37],[139.5,-36.2],[138.9,-35.6],[138.5,-35.6],[138.5,-34.9],[138.1,-34.2],[137.8,-34.8],[137.5,-35.2],[137,-34.9],[137.6,-33.9],[137.8,-32.6],[137.2,-33.5],[136.4,-34],[135.9,-34.8],[135.2,-34.5],[134.5,-33.2],[134,-32.6],[133,-32.1],[131.5,-31.5],[129,-31.68],[129,-26],[141,-26],[141,-29],[141,-34]]
  },
  {
    code: "nsw", name: "New South Wales", abbr: "NSW", capital: "Sydney", wiki: "Sydney Opera House",
    tagline: "Harbour icons, mountain escarpments and surf towns",
    facts: ["Sydney Harbour & Opera House", "Blue Mountains World Heritage", "Byron Bay & Hunter Valley"],
    label: [146.5, -32.3],
    poly: [[153.55,-28.17],[153.6,-28.6],[153.3,-29.6],[153,-31],[152.5,-32.2],[151.8,-32.9],[151.3,-33.6],[151.25,-33.9],[150.9,-34.5],[150.6,-35.3],[150.2,-36.2],[149.98,-37.5],[148.2,-36.8],[147,-36.1],[146,-36],[144.8,-36.1],[143.6,-35.4],[142.5,-34.7],[141,-34],[141,-29],[149,-29],[150,-28.6],[151,-28.9],[152,-28.5]]
  },
  {
    code: "act", name: "Australian Capital Territory", abbr: "ACT", capital: "Canberra", wiki: "Parliament House, Canberra",
    tagline: "National treasures, galleries and space science",
    facts: ["Australia's capital since 1913", "Free national museums", "Deep Space tracking station"],
    label: [151.6, -36.4],
    poly: [[148.9,-35.12],[149.4,-35.3],[149.25,-35.92],[148.8,-35.6]]
  },
  {
    code: "vic", name: "Victoria", abbr: "VIC", capital: "Melbourne", wiki: "Flinders Street railway station",
    tagline: "Laneway coffee, coastal drives and cool-climate wine",
    facts: ["Great Ocean Road", "World's most liveable city (often)", "Yarra Valley wineries"],
    label: [144, -36.9],
    poly: [[149.98,-37.5],[149,-37.8],[148,-37.9],[147,-38.4],[146.4,-39.1],[145.5,-38.6],[145,-38.4],[144.6,-38.3],[143.5,-38.8],[142.5,-38.4],[141.6,-38.3],[141,-38.05],[141,-34],[142.5,-34.7],[143.6,-35.4],[144.8,-36.1],[146,-36],[147,-36.1],[148.2,-36.8]]
  },
  {
    code: "tas", name: "Tasmania", abbr: "TAS", capital: "Hobart", wiki: "Cradle Mountain",
    tagline: "Wilderness, MONA and the freshest produce",
    facts: ["40% protected wilderness", "MONA — subversive art", "Cleanest air on earth (Cape Grim)"],
    label: [146.5, -42.1],
    poly: [[144.6,-40.7],[145.5,-40.9],[146.6,-41.1],[147.9,-40.8],[148.3,-41],[148.3,-42.1],[147.9,-43.2],[147.3,-43.3],[146.6,-43.6],[146,-43.5],[145.3,-42.5],[144.9,-41.8],[144.6,-41]]
  }
];

/* ---- Regions & places -------------------------------------------------- */
const REGIONS = [
/* =============================== VICTORIA =============================== */
{ id:"greater-melbourne", name:"Melbourne", state:"vic", lat:-37.81, lon:144.96, council:"Metropolitan Melbourne", wiki:"Melbourne",
  blurb:"Australia's culture capital — laneways, galleries, sport and the country's best coffee.", places:[] },

{ id:"melbourne-cbd", name:"Central Melbourne (CBD)", parent:"greater-melbourne", state:"vic", lat:-37.814, lon:144.963, council:"City of Melbourne", wiki:"Melbourne central business district",
  blurb:"Laneway cafés, rooftop bars, world-class galleries and the Royal Botanic Gardens.", places:[
  ["Federation Square","sight",4.5,"Free","Federation Square","free,acc,pt,event,cafe,bar,wc,wifi","Melbourne's civic heart — events, galleries and riverside bars."],
  ["Shrine of Remembrance","sight",4.8,"Free","Shrine of Remembrance","free,tours,acc,view,wc,walk,shop","Monumental war memorial with sweeping city views from the balcony."],
  ["State Library Victoria","sight",4.8,"Free","State Library Victoria","free,acc,wifi,cafe,pt,tours,wc","The stunning domed La Trobe Reading Room — free and open to all."],
  ["Hosier Lane","sight",4.4,"Free","Hosier Lane","free,pt,walk","Melbourne's most famous street-art laneway, ever-changing."],
  ["Melbourne Skydeck (Eureka Tower)","sight",4.5,"$$","Eureka Tower","view,acc,kids,shop,cafe,tickets,pt","Southern hemisphere's highest viewing platform, with The Edge glass cube."],
  ["Royal Exhibition Building","sight",4.7,"$","Royal Exhibition Building","tours,acc,picnic,walk,pt","UNESCO-listed 1880 exhibition hall set in the Carlton Gardens."],
  ["Flower Drum","food",4.6,"$$$$","Flower Drum","dinner,lunch,book,acc,bar","Legendary Cantonese fine dining since 1975 — the Peking duck is iconic."],
  ["Vue de monde","food",4.6,"$$$$","Vue de monde","dinner,lunch,view,book,bar,veg","Fine dining on level 55 of the Rialto with panoramic views."],
  ["Gimlet at Cavendish House","food",4.7,"$$$","","dinner,lunch,bar,book,night","Glamorous 1920s-style dining room — seafood, steaks and martinis."],
  ["Tipo 00","food",4.7,"$$","","lunch,dinner,book,veg,bar","Tiny pasta bar with some of the best handmade pasta in Australia."],
  ["Chin Chin","food",4.5,"$$","","lunch,dinner,bar,veg,night","Buzzing South-East Asian canteen on Flinders Lane."],
  ["Supernormal","food",4.5,"$$","","lunch,dinner,bar,veg","Andrew McConnell's pan-Asian favourite — get the lobster roll."],
  ["Park Hyatt Melbourne","stay",4.6,"$$$$","Park Hyatt Melbourne","pool,spa,gym,rest,bfast,lunch,dinner,bar,wifi,park,acc","Luxury hotel by St Patrick's Cathedral with an indoor pool and spa."],
  ["The Langham, Melbourne","stay",4.6,"$$$$","","pool,spa,gym,rest,bfast,lunch,dinner,bar,wifi,park,view,acc","Riverside luxury on Southbank; famous high tea at Aria Bar."],
  ["Hotel Windsor","stay",4.4,"$$$","Hotel Windsor (Melbourne)","rest,bfast,lunch,bar,wifi,acc","Grand 1883 hotel opposite Parliament — classic afternoon tea."],
  ["Crown Towers Melbourne","stay",4.6,"$$$$","Crown Melbourne","pool,spa,gym,rest,bfast,lunch,dinner,bar,night,wifi,park,event,acc","Five-star tower in the Crown complex with dozens of restaurants."],
  ["Melbourne City Baths","pool",4.4,"$","Melbourne City Baths","swim,gym,spa,acc,pt,wc","Heritage 1904 baths with a 30 m indoor pool, spa and sauna."],
  ["Royal Botanic Gardens Victoria","garden",4.8,"Free","Royal Botanic Gardens, Melbourne","free,walk,picnic,cafe,tours,kids,acc,wc,shop","38 hectares of lawns, lakes and 8,500 plant species beside the Yarra."],
  ["Fitzroy Gardens","garden",4.7,"Free","Fitzroy Gardens","free,walk,picnic,kids,cafe,wc","Elm avenues, Cooks' Cottage and the Fairies Tree."],
  ["Carlton Gardens","garden",4.7,"Free","Carlton Gardens","free,walk,picnic,kids,wc","Victorian-era gardens surrounding the Royal Exhibition Building."],
  ["Melbourne Zoo","zoo",4.5,"$$","Melbourne Zoo","kids,cafe,shop,acc,wc,picnic,tours,pt","Australia's oldest zoo — gorillas, elephants and the butterfly house."],
  ["SEA LIFE Melbourne Aquarium","zoo",4.3,"$$","Sea Life Melbourne Aquarium","kids,shop,cafe,acc,wc,tours","Penguins, sharks and a giant saltwater crocodile on the Yarra."],
  ["National Gallery of Victoria","museum",4.7,"Free","National Gallery of Victoria","free,cafe,shop,acc,tours,wc,event,rest","Australia's oldest and most-visited art gallery — the stained-glass ceiling!"],
  ["Melbourne Museum","museum",4.6,"$","Melbourne Museum","kids,cafe,shop,acc,wc,tours","Phar Lap, dinosaurs, the Forest Gallery and First Peoples exhibits."],
  ["ACMI","museum",4.6,"Free","Australian Centre for the Moving Image","free,kids,cafe,shop,acc,wc,event","Interactive museum of film, TV, video games and digital culture."],
  ["Queen Victoria Market","market",4.5,"Free","Queen Victoria Market","free,lunch,bfast,cafe,veg,night,pt,wc","Historic open-air market — produce, deli hall and summer night market."],
  ["Melbourne Cricket Ground","sight",4.8,"$","Melbourne Cricket Ground","tours,event,acc,bar,shop,pt","The 'G' — sport's cathedral; take the tour and Australian Sports Museum."]
]},

{ id:"footscray", name:"Footscray", parent:"greater-melbourne", state:"vic", lat:-37.80, lon:144.90, council:"City of Maribyrnong", wiki:"Footscray Park",
  blurb:"Melbourne's multicultural food capital — Vietnamese, Ethiopian and African eats, river trails and arts.", places:[
  ["Hien Vuong Pasteur","food",4.5,"$","","lunch,dinner,bfast,veg","Cult pho shop — rich broth and generous bowls for under $20."],
  ["Ras Dashen","food",4.5,"$","","lunch,dinner,veg","Long-running Ethiopian restaurant; share platters on injera."],
  ["Sapa Hills","food",4.5,"$","","lunch,dinner,veg","Northern Vietnamese specialties — bun cha and crispy spring rolls."],
  ["Navi","food",4.8,"$$$$","","dinner,book,veg","Julian Hills' acclaimed tasting-menu restaurant in nearby Yarraville."],
  ["Footscray Market","market",4.3,"Free","Footscray Market","bfast,lunch,veg,pt,wc","Bustling market for Asian & African produce, seafood and bánh mì."],
  ["Footscray Community Arts","museum",4.6,"Free","Footscray Community Arts Centre","free,event,cafe,acc,out,wc","Riverside arts hub with gigs, exhibitions and open-air events."],
  ["Footscray Park","garden",4.6,"Free","Footscray Park","free,walk,picnic,bbq,kids,wc","1911 Edwardian gardens tumbling down to the Maribyrnong River."],
  ["Maribyrnong River Trail","nature",4.6,"Free","Maribyrnong River","free,walk,pets,picnic,bbq,cafe","Riverside walking & cycling path — cafés, boathouses and wetlands."],
  ["Maribyrnong Aquatic Centre","pool",4.4,"$","Maribyrnong Aquatic Centre","swim,gym,spa,kids,acc,park,cafe,wc","50 m outdoor, 25 m indoor pools, water play and a gym."],
  ["Sun Theatre Yarraville","sight",4.7,"$","Sun Theatre (Yarraville)","event,bar,acc,night","Art deco cinema with eight screens and a bookshop next door."],
  ["Scienceworks (nearby)","planet",4.5,"$","Scienceworks (Melbourne)","kids,cafe,shop,acc,park,wc","Hands-on science museum and the Melbourne Planetarium in Spotswood."]
]},

{ id:"st-kilda", name:"St Kilda", parent:"greater-melbourne", state:"vic", lat:-37.867, lon:144.98, council:"City of Port Phillip", wiki:"St Kilda, Victoria",
  blurb:"Beachside bohemia — palm-lined foreshore, Luna Park, little penguins and Acland Street cake shops.", places:[
  ["St Kilda Beach","beach",4.5,"Free","St Kilda Beach","free,swim,walk,cafe,bar,out,pets,wc","Melbourne's best-known beach with sunsets over Port Phillip Bay."],
  ["St Kilda Pier & Penguins","zoo",4.6,"Free","St Kilda Pier","free,walk,view,kids","Watch the little penguin colony return at dusk on the breakwater."],
  ["Luna Park Melbourne","fun",4.4,"$$","Luna Park Melbourne","kids,event,shop,wc,pt","Historic 1912 amusement park with the oldest operating roller coaster."],
  ["Attica (Ripponlea)","food",4.7,"$$$$","Attica (restaurant)","dinner,book,veg","Ben Shewry's world-renowned native-Australian tasting menu."],
  ["Stokehouse","food",4.4,"$$$","Stokehouse","lunch,dinner,bar,view,out,book","Beachfront seafood with uninterrupted bay views."],
  ["Melbourne Sports & Aquatic Centre","pool",4.4,"$","Melbourne Sports and Aquatic Centre","swim,gym,spa,kids,acc,park,cafe,wc","Commonwealth Games pools, wave pool and water slides in Albert Park."],
  ["St Kilda Botanical Gardens","garden",4.6,"Free","St Kilda Botanical Gardens","free,walk,picnic,kids,wc","Rose garden, conservatory and lily pond — a tranquil local gem."],
  ["Albert Park Lake","nature",4.6,"Free","Albert Park Lake","free,walk,picnic,bbq,pets,cafe,view","5 km lake circuit, black swans and the Grand Prix track."],
  ["Acland Street","sight",4.4,"Free","Acland Street","free,cafe,bfast,lunch,dinner,bar,night,pt","Famous for European cake shops, bars and Sunday Esplanade Market."]
]},

{ id:"fitzroy", name:"Fitzroy & Collingwood", parent:"greater-melbourne", state:"vic", lat:-37.80, lon:144.98, council:"City of Yarra", wiki:"Fitzroy, Victoria",
  blurb:"Vintage stores, live music, street art and the inner north's best bars and restaurants.", places:[
  ["Brunswick Street","sight",4.5,"Free","Brunswick Street, Melbourne","free,cafe,bar,night,lunch,dinner,veg,pt","Melbourne's bohemian strip — bookshops, bars and vintage fashion."],
  ["Cutler & Co","food",4.6,"$$$$","","dinner,lunch,bar,book","Elegant modern Australian dining in a former metal works."],
  ["Smith & Daughters","food",4.5,"$$","","dinner,lunch,veg,bar,night","Fully vegan Latin-inspired kitchen that converts carnivores."],
  ["Fitzroy Swimming Pool","pool",4.6,"$","Fitzroy Swimming Pool","swim,kids,acc,cafe,wc,out","Beloved heated outdoor 50 m pool — 'Aqua Profonda'."],
  ["Abbotsford Convent","sight",4.7,"Free","Abbotsford Convent","free,cafe,lunch,event,walk,tours,acc,out","Historic convent turned arts precinct with gardens and cafés."],
  ["Collingwood Children's Farm","zoo",4.6,"$","Collingwood Children's Farm","kids,cafe,bfast,picnic,wc,market","Working farm by the Yarra — feed animals, monthly farmers' market."],
  ["Rose Street Artists' Market","market",4.5,"Free","","free,shop,cafe,veg","Weekend design & craft market with a rooftop café."]
]},

{ id:"south-yarra", name:"South Yarra & Prahran", parent:"greater-melbourne", state:"vic", lat:-37.84, lon:144.99, council:"City of Stonnington", wiki:"South Yarra, Victoria",
  blurb:"Chapel Street fashion, Prahran Market produce and leafy heritage mansions.", places:[
  ["Prahran Market","market",4.6,"Free","Prahran Market","free,bfast,lunch,cafe,veg,park,acc,wc","Australia's oldest continuously-running market, a foodie favourite."],
  ["Chapel Street","sight",4.3,"Free","Chapel Street, Melbourne","free,cafe,bar,night,lunch,dinner,pt","Fashion, cafés and nightlife along a 3 km strip."],
  ["Como House & Garden","garden",4.6,"$","Como House","tours,walk,picnic,cafe,wc","1847 mansion with sweeping lawns overlooking the Yarra."],
  ["Prahran Aquatic Centre","pool",4.3,"$","","swim,kids,out,wc","Outdoor 50 m heated pool with summer lounge vibes."],
  ["Entrecôte","food",4.5,"$$$","","lunch,dinner,bar,out,book","Parisian bistro famous for steak frites and secret sauce."],
  ["Lucy Liu","food",4.5,"$$","","lunch,dinner,bar,veg,night","Lively pan-Asian share plates off Flinders Lane-style alleyway."]
]},

{ id:"williamstown", name:"Williamstown & Spotswood", parent:"greater-melbourne", state:"vic", lat:-37.86, lon:144.90, council:"City of Hobsons Bay", wiki:"Williamstown, Victoria",
  blurb:"Maritime village with bay beaches, botanic gardens and Melbourne's planetarium.", places:[
  ["Melbourne Planetarium at Scienceworks","planet",4.6,"$","Melbourne Planetarium","kids,acc,shop,cafe,park,wc,event","16 m domed theatre with full-dome star shows — perfect for kids."],
  ["Scienceworks","planet",4.5,"$","Scienceworks (Melbourne)","kids,acc,shop,cafe,park,wc,tours","Lightning room, sportsworks and the historic pumping station."],
  ["Williamstown Beach","beach",4.5,"Free","Williamstown Beach","free,swim,cafe,park,wc,pets,bbq","Sheltered bay beach with a lifesaving club and kiosk."],
  ["Williamstown Botanic Gardens","garden",4.6,"Free","Williamstown Botanic Gardens","free,walk,picnic,kids,wc","Heritage gardens with palm-lined walks near the beach."],
  ["Seaworks Maritime Precinct","museum",4.3,"$","","event,cafe,kids,tours","Maritime museum, boats and weekend markets on the waterfront."]
]},

{ id:"brunswick", name:"Brunswick", parent:"greater-melbourne", state:"vic", lat:-37.767, lon:144.96, council:"Merri-bek City Council", wiki:"Brunswick, Victoria",
  blurb:"Sydney Road's Middle Eastern bakeries, live music and sustainable living at CERES.", places:[
  ["CERES Community Environment Park","garden",4.7,"Free","CERES Community Environment Park","free,cafe,bfast,lunch,veg,market,kids,walk,wc","Urban farm & eco-park with an organic market and café."],
  ["Sydney Road","sight",4.3,"Free","Sydney Road, Melbourne","free,cafe,lunch,dinner,bar,night,pt,veg","Lebanese bakeries, Turkish pide and eclectic bars."],
  ["Brunswick Baths","pool",4.3,"$","","swim,gym,kids,acc,wc,out","Indoor & outdoor pools, gym and kids' area."],
  ["Very Good Falafel","food",4.7,"$","","lunch,dinner,veg","Cult falafel wraps and plates — fresh, crispy and cheap."]
]},

{ id:"great-ocean-road", name:"Great Ocean Road", state:"vic", lat:-38.68, lon:143.39, council:"Surf Coast & Colac Otway Shires", wiki:"Great Ocean Road",
  blurb:"One of the world's great coastal drives — limestone stacks, rainforest waterfalls and surf beaches.", places:[
  ["The Twelve Apostles","sight",4.7,"Free","The Twelve Apostles","free,view,walk,park,wc,tours,acc","Iconic limestone stacks rising from the Southern Ocean."],
  ["Loch Ard Gorge","sight",4.8,"Free","Loch Ard Gorge","free,view,walk,park,wc,swim","Dramatic gorge named after an 1878 shipwreck."],
  ["Great Otway National Park","nature",4.8,"Free","Great Otway National Park","free,walk,picnic,view,wc,park","Rainforest, Californian redwoods and cascading falls."],
  ["Erskine Falls","nature",4.6,"Free","Erskine Falls","free,walk,view,park","30 m waterfall in tree-fern gully near Lorne."],
  ["Cape Otway Lightstation","sight",4.5,"$$","Cape Otway Lighthouse","tours,kids,cafe,view,shop,park","Mainland Australia's oldest surviving lighthouse."],
  ["Bells Beach","beach",4.7,"Free","Bells Beach, Victoria","free,view,walk,park,wc","Legendary surf break — home of the Rip Curl Pro."],
  ["Lorne Beach","beach",4.6,"Free","Lorne, Victoria","free,swim,cafe,park,wc,kids,bbq","Patrolled family beach with a lively café strip."],
  ["Brae (Birregurra)","food",4.8,"$$$$","Brae (restaurant)","dinner,lunch,book,veg,stay,wine","Dan Hunter's farm restaurant — one of the world's best."],
  ["Great Ocean Road Chocolaterie","food",4.5,"$","","cafe,bfast,lunch,shop,kids,park,acc","Chocolate factory & café with tastings and workshops."],
  ["Cumberland Lorne Resort","stay",4.3,"$$$","","pool,spa,gym,rest,bfast,dinner,bar,view,wifi,park","Beachfront apartments with indoor pool and tennis courts."]
]},

{ id:"yarra-valley", name:"Yarra Valley", state:"vic", lat:-37.65, lon:145.45, council:"Shire of Yarra Ranges", wiki:"Yarra Valley",
  blurb:"Cool-climate wine, hot-air balloons at dawn and a world-class wildlife sanctuary.", places:[
  ["Domaine Chandon","wine",4.6,"$$","Domaine Chandon Australia","wine,lunch,tours,view,park,acc,shop","Sparkling wine cellar door with vineyard views."],
  ["Yering Station","wine",4.6,"$$","Yering Station","wine,lunch,dinner,rest,view,park,market,shop","Victoria's first vineyard (1838) — restaurant & farmers' market."],
  ["Oakridge Wines","wine",4.7,"$$$","","wine,lunch,rest,view,book,park","Award-winning restaurant among the vines."],
  ["TarraWarra Museum of Art","museum",4.6,"$","TarraWarra Museum of Art","wine,cafe,lunch,view,park,acc","Contemporary Australian art paired with an estate winery."],
  ["Healesville Sanctuary","zoo",4.6,"$$","Healesville Sanctuary","kids,cafe,shop,acc,wc,picnic,tours,park","Native wildlife — platypus, koalas, birds of prey shows."],
  ["Yarra Valley Chocolaterie","food",4.4,"$","","cafe,shop,kids,park,acc,free","Free tastings, ice cream and café with valley views."],
  ["Chateau Yering Hotel","stay",4.6,"$$$$","Chateau Yering","rest,bfast,lunch,dinner,bar,pool,wifi,park,view","1854 mansion hotel with fine dining and croquet lawns."],
  ["Hot-air Ballooning","sight",4.8,"$$$","Hot air balloon","tours,view,bfast,book","Sunrise flights over vineyards followed by champagne breakfast."]
]},

{ id:"mornington", name:"Mornington Peninsula", state:"vic", lat:-38.35, lon:144.95, council:"Mornington Peninsula Shire", wiki:"Mornington Peninsula",
  blurb:"Hot springs, rugged back beaches, pinot noir and strawberry farms.", places:[
  ["Peninsula Hot Springs","pool",4.4,"$$","Peninsula Hot Springs","swim,spa,cafe,rest,lunch,park,book,view","Geothermal pools on a hilltop — magical at dusk."],
  ["Arthurs Seat Eagle","sight",4.6,"$$","Arthurs Seat Eagle","view,cafe,kids,acc,park,shop","Gondola ride with sweeping bay views."],
  ["Point Nepean National Park","nature",4.8,"$","Point Nepean National Park","walk,view,tours,wc,park,picnic","Forts, quarantine station and wild coastline."],
  ["Montalto","wine",4.6,"$$","Montalto","wine,lunch,rest,picnic,view,out,park","Vineyard with sculpture trail, restaurant and piazza."],
  ["Ten Minutes by Tractor","wine",4.6,"$$$","","wine,lunch,dinner,rest,book,park","Acclaimed fine dining and pinot from single vineyards."],
  ["Sorrento Back Beach","beach",4.7,"Free","Sorrento, Victoria","free,swim,walk,view,park,wc","Rock pools and wild ocean views."],
  ["Ashcombe Maze & Lavender Gardens","garden",4.5,"$","","kids,cafe,walk,shop,park,acc","Australia's oldest hedge maze plus lavender labyrinth."],
  ["Mornington Peninsula Regional Gallery","museum",4.5,"$","","acc,shop,park,kids","Leading regional gallery with Australian art."]
]},

{ id:"phillip-island", name:"Phillip Island", state:"vic", lat:-38.48, lon:145.23, council:"Bass Coast Shire", wiki:"Phillip Island",
  blurb:"The Penguin Parade, koalas, surf beaches and the MotoGP circuit.", places:[
  ["Penguin Parade","zoo",4.7,"$$","Penguin Parade","tours,kids,cafe,shop,acc,park,wc","Thousands of little penguins waddle ashore at sunset."],
  ["Koala Conservation Reserve","zoo",4.5,"$","","kids,walk,cafe,acc,park,wc","Treetop boardwalks to see koalas at eye level."],
  ["Phillip Island Grand Prix Circuit","fun",4.6,"$$","Phillip Island Grand Prix Circuit","tours,event,kids,cafe,park","Go-karts on a replica track and the MotoGP circuit."],
  ["Churchill Island","sight",4.5,"$","Churchill Island","tours,cafe,kids,walk,picnic,park","Heritage working farm with sheep-shearing demos."],
  ["The Nobbies","sight",4.6,"Free","The Nobbies","free,view,walk,cafe,park","Boardwalks to blowholes and Seal Rocks."],
  ["Cape Woolamai Beach","beach",4.6,"Free","Cape Woolamai","free,walk,view,park,wc","Surf beach and stunning granite pinnacles walk."]
]},

{ id:"dandenong-ranges", name:"Dandenong Ranges", state:"vic", lat:-37.86, lon:145.36, council:"Shire of Yarra Ranges", wiki:"Dandenong Ranges",
  blurb:"Misty mountain ash forests, historic steam train and English-style gardens.", places:[
  ["Puffing Billy Railway","sight",4.7,"$$","Puffing Billy Railway","kids,tours,cafe,shop,view,park","Century-old steam train winding through fern gullies."],
  ["1000 Steps Kokoda Track","nature",4.6,"Free","1000 Steps","free,walk,picnic,bbq,wc,park","Steep rainforest climb with Kokoda memorials."],
  ["SkyHigh Mount Dandenong","sight",4.4,"$","SkyHigh Mount Dandenong","view,rest,lunch,dinner,cafe,kids,park","Lookout and restaurant with views over Melbourne."],
  ["National Rhododendron Gardens","garden",4.6,"Free","National Rhododendron Gardens","free,walk,picnic,cafe,wc,park","Spectacular spring blooms in mountain-ash forest."],
  ["Alfred Nicholas Memorial Gardens","garden",4.6,"Free","Alfred Nicholas Gardens","free,walk,picnic,wc,park","Ornamental lake, boathouse and autumn colour."],
  ["William Ricketts Sanctuary","museum",4.6,"Free","William Ricketts Sanctuary","free,walk,park","Clay sculptures woven into a forest."]
]},

{ id:"grampians", name:"Grampians", state:"vic", lat:-37.15, lon:142.45, council:"Northern Grampians Shire", wiki:"Grampians National Park",
  blurb:"Sandstone peaks, waterfalls, Aboriginal rock art and kangaroos everywhere.", places:[
  ["Grampians National Park (Gariwerd)","nature",4.8,"Free","Grampians National Park","free,walk,view,picnic,wc,park","Rugged ranges with 150 km of walking trails."],
  ["MacKenzie Falls","nature",4.8,"Free","MacKenzie Falls","free,walk,view,park,wc","Year-round waterfall dropping into a deep pool."],
  ["The Pinnacle","nature",4.8,"Free","The Pinnacle (Grampians)","free,walk,view","Clifftop lookout over Halls Gap."],
  ["Brambuk Cultural Centre","museum",4.4,"Free","Brambuk","free,tours,cafe,shop,acc","Aboriginal culture and Gariwerd history."],
  ["Halls Gap Zoo","zoo",4.5,"$$","Halls Gap Zoo","kids,cafe,picnic,park,wc","Regional zoo with native and exotic animals."],
  ["Royal Mail Hotel (Dunkeld)","food",4.6,"$$$$","Royal Mail Hotel, Dunkeld","dinner,lunch,stay,bar,wine,book,view","Hatted restaurant and boutique hotel beneath Mt Sturgeon."],
  ["Best's Wines","wine",4.6,"$","Best's Wines","wine,tours,park,picnic","Historic 1866 winery with original underground cellars."]
]},

{ id:"ballarat", name:"Ballarat", state:"vic", lat:-37.56, lon:143.85, council:"City of Ballarat", wiki:"Ballarat",
  blurb:"Gold-rush grandeur, Sovereign Hill and lakeside botanic gardens.", places:[
  ["Sovereign Hill","museum",4.6,"$$","Sovereign Hill","kids,tours,cafe,rest,shop,event,acc,park,wc","Living 1850s gold-rush town — pan for real gold."],
  ["Ballarat Botanical Gardens","garden",4.7,"Free","Ballarat Botanical Gardens","free,walk,picnic,kids,cafe,wc,park","Begonias, statuary and Lake Wendouree views."],
  ["Ballarat Wildlife Park","zoo",4.6,"$$","Ballarat Wildlife Park","kids,cafe,picnic,acc,park,wc","Hand-feed kangaroos and meet wombats and crocs."],
  ["Art Gallery of Ballarat","museum",4.6,"Free","Art Gallery of Ballarat","free,acc,shop,cafe","Australia's oldest and largest regional gallery."],
  ["Lake Wendouree","nature",4.7,"Free","Lake Wendouree","free,walk,picnic,bbq,cafe,pets,view","6 km lakeside loop, rowing and black swans."]
]},

{ id:"bendigo", name:"Bendigo", state:"vic", lat:-36.76, lon:144.28, council:"City of Greater Bendigo", wiki:"Bendigo",
  blurb:"Ornate gold-boom architecture, world-class gallery and a historic gold mine.", places:[
  ["Bendigo Art Gallery","museum",4.7,"$","Bendigo Art Gallery","acc,shop,cafe,tours","Punches above its weight with international exhibitions."],
  ["Central Deborah Gold Mine","museum",4.6,"$$","Central Deborah Gold Mine","tours,kids,shop,book","Descend 61 m underground into a real gold mine."],
  ["Golden Dragon Museum","museum",4.6,"$","Golden Dragon Museum","tours,shop,acc,garden","Chinese heritage and the world's oldest imperial dragon."],
  ["Bendigo Talking Tram","sight",4.6,"$","Bendigo Tramways","kids,tours,acc","Vintage trams with commentary through the city."],
  ["Rosalind Park","garden",4.6,"Free","Rosalind Park","free,walk,picnic,view,kids,wc","Heritage parkland with a lookout tower and conservatory."]
]},

{ id:"wilsons-prom", name:"Wilsons Promontory", state:"vic", lat:-39.03, lon:146.32, council:"South Gippsland Shire", wiki:"Wilsons Promontory National Park",
  blurb:"Mainland Australia's southernmost tip — granite headlands, white beaches and wombats.", places:[
  ["Squeaky Beach","beach",4.8,"Free","Squeaky Beach","free,swim,walk,view,park","Quartz sand that squeaks underfoot, framed by boulders."],
  ["Mount Oberon Summit","nature",4.8,"Free","Mount Oberon","free,walk,view","Sunrise hike with 360° views of the Prom."],
  ["Tidal River","nature",4.7,"$","Tidal River, Victoria","walk,swim,picnic,kids,wc,park,cafe","Campground hub with wombats and river swimming."],
  ["Whisky Bay","beach",4.7,"Free","","free,swim,view,walk,park","Orange lichen-covered rocks and calm water."]
]},

/* ============================ NEW SOUTH WALES =========================== */
{ id:"greater-sydney", name:"Sydney", state:"nsw", lat:-33.87, lon:151.21, council:"Metropolitan Sydney", wiki:"Sydney",
  blurb:"The harbour city — Opera House, Bondi, ferries and a dazzling food scene.", places:[] },

{ id:"sydney-cbd", name:"Central Sydney & The Rocks", parent:"greater-sydney", state:"nsw", lat:-33.86, lon:151.21, council:"City of Sydney", wiki:"The Rocks, Sydney",
  blurb:"Harbour icons, galleries, cobblestone laneways and harbourside fine dining.", places:[
  ["Sydney Opera House","sight",4.7,"$$","Sydney Opera House","tours,event,rest,dinner,bar,cafe,shop,acc,view,pt","UNESCO masterpiece — take the tour or catch a performance."],
  ["Sydney Harbour Bridge & BridgeClimb","sight",4.8,"$$$","Sydney Harbour Bridge","tours,view,book,walk,pt","Walk across for free or climb the arch at sunset."],
  ["Darling Harbour","sight",4.5,"Free","Darling Harbour","free,rest,bar,kids,event,acc,pt,night","Waterfront precinct with restaurants, museums and fireworks."],
  ["Quay","food",4.6,"$$$$","Quay (restaurant)","dinner,lunch,view,book,veg,bar","Peter Gilmore's iconic restaurant overlooking the Opera House."],
  ["Bennelong","food",4.6,"$$$$","","dinner,lunch,view,bar,book","Dine beneath the sails of the Opera House."],
  ["Tetsuya's","food",4.6,"$$$$","Tetsuya's","dinner,book,bar","Japanese-French degustation by Tetsuya Wakuda."],
  ["Mr Wong","food",4.5,"$$$","","lunch,dinner,bar,veg,night","Atmospheric Cantonese dining hall in Bridge Lane."],
  ["Park Hyatt Sydney","stay",4.7,"$$$$","Park Hyatt Sydney","pool,spa,gym,rest,bfast,lunch,dinner,bar,view,wifi,acc","Rooftop pool facing the Opera House across the water."],
  ["Shangri-La Sydney","stay",4.6,"$$$$","Shangri-La Hotel, Sydney","pool,spa,gym,rest,bfast,lunch,dinner,bar,view,wifi,park,acc","Harbour-view rooms and Altitude restaurant on level 36."],
  ["Royal Botanic Garden Sydney","garden",4.7,"Free","Royal Botanic Garden, Sydney","free,walk,picnic,cafe,tours,acc,wc,view","Harbourside garden with Mrs Macquarie's Chair lookout."],
  ["Chinese Garden of Friendship","garden",4.5,"$","Chinese Garden of Friendship","cafe,walk,acc,wc","Tranquil walled garden with waterfalls and pavilions."],
  ["Art Gallery of New South Wales","museum",4.7,"Free","Art Gallery of New South Wales","free,cafe,rest,shop,acc,tours,event","Plus the new Sydney Modern building and Tank gallery."],
  ["Australian Museum","museum",4.5,"Free","Australian Museum","free,kids,cafe,shop,acc,wc","Australia's oldest museum — dinosaurs and First Nations collections."],
  ["Museum of Contemporary Art","museum",4.5,"Free","Museum of Contemporary Art Australia","free,cafe,view,shop,acc","Contemporary art on Circular Quay with a rooftop café."],
  ["Sydney Observatory","planet",4.6,"$","Sydney Observatory","tours,kids,view,night,book,shop","Historic observatory with night telescope sessions."],
  ["SEA LIFE Sydney Aquarium","zoo",4.4,"$$","Sea Life Sydney Aquarium","kids,shop,acc,wc","Dugongs, sharks and Great Barrier Reef tanks."],
  ["Andrew (Boy) Charlton Pool","pool",4.4,"$","Andrew (Boy) Charlton Pool","swim,cafe,view,acc,wc","Heated harbourside saltwater pool in the Domain."],
  ["The Rocks Markets","market",4.5,"Free","The Rocks, Sydney","free,lunch,shop,veg,pt","Weekend artisan and street food market in historic laneways."]
]},

{ id:"bondi", name:"Bondi & Eastern Beaches", parent:"greater-sydney", state:"nsw", lat:-33.89, lon:151.27, council:"Waverley & Randwick Councils", wiki:"Bondi Beach",
  blurb:"Golden sand, ocean pools and one of the world's best coastal walks.", places:[
  ["Bondi Beach","beach",4.6,"Free","Bondi Beach","free,swim,cafe,bar,walk,pt,wc,out","Australia's most famous beach — surf, sun and people-watching."],
  ["Bondi to Coogee Coastal Walk","nature",4.8,"Free","Bondi to Coogee Walk","free,walk,view,swim,cafe","6 km clifftop walk past bays and ocean pools."],
  ["Bondi Icebergs Pool","pool",4.6,"$","Bondi Icebergs Club","swim,spa,gym,bar,rest,view,wc","Iconic ocean pool where waves crash over the wall."],
  ["Icebergs Dining Room & Bar","food",4.4,"$$$$","","lunch,dinner,bar,view,book","Italian-inspired dining suspended above the waves."],
  ["Wylie's Baths","pool",4.7,"$","Wylie's Baths","swim,cafe,view,wc","Heritage tidal pool on the rocks at Coogee."],
  ["Bronte Beach","beach",4.7,"Free","Bronte Beach","free,swim,picnic,bbq,cafe,wc,kids","Family beach with a rock-pool 'Bogey Hole' and park."],
  ["Tamarama Beach","beach",4.6,"Free","Tamarama Beach","free,swim,cafe,view","Small, glamorous cove known as 'Glamarama'."]
]},

{ id:"manly", name:"Manly & Northern Beaches", parent:"greater-sydney", state:"nsw", lat:-33.80, lon:151.29, council:"Northern Beaches Council", wiki:"Manly, New South Wales",
  blurb:"'Seven miles from Sydney, a thousand miles from care' — ferries, surf and snorkelling.", places:[
  ["Manly Beach","beach",4.6,"Free","Manly Beach","free,swim,cafe,bar,walk,pt,wc","Norfolk pine-lined surf beach a ferry ride from the city."],
  ["Shelly Beach","beach",4.7,"Free","Shelly Beach (Manly)","free,swim,cafe,rest,picnic,bbq,wc","Sheltered aquatic reserve — snorkel with blue gropers."],
  ["Manly Ferry","sight",4.8,"$","Manly ferry services","view,pt,acc,cafe","30-minute harbour cruise past the Heads."],
  ["North Head Sanctuary","nature",4.7,"Free","North Head, New South Wales","free,walk,view,picnic,cafe,tours","Clifftop lookouts and the Fairfax Walk."],
  ["Q Station","stay",4.4,"$$$","Q Station","rest,bfast,lunch,dinner,bar,tours,view,park,wifi","Historic quarantine station hotel with ghost tours."],
  ["Palm Beach","beach",4.7,"Free","Palm Beach, New South Wales","free,swim,walk,view,cafe,park,wc","'Summer Bay' with Barrenjoey Lighthouse walk."]
]},

{ id:"mosman", name:"Mosman", parent:"greater-sydney", state:"nsw", lat:-33.83, lon:151.24, council:"Mosman Council", wiki:"Mosman, New South Wales",
  blurb:"Harbourside beaches and Taronga Zoo with skyline views.", places:[
  ["Taronga Zoo","zoo",4.6,"$$","Taronga Zoo","kids,cafe,shop,acc,wc,view,tours,pt","Wildlife with harbour views; arrive by ferry and Sky Safari."],
  ["Balmoral Beach","beach",4.7,"Free","Balmoral, New South Wales","free,swim,picnic,cafe,rest,kids,wc,park","Calm netted harbour beach with a fig-shaded promenade."],
  ["The Bathers' Pavilion","food",4.4,"$$$","","bfast,lunch,dinner,cafe,view,book","Art deco beachfront restaurant and café at Balmoral."]
]},

{ id:"parramatta", name:"Parramatta", parent:"greater-sydney", state:"nsw", lat:-33.815, lon:151.0, council:"City of Parramatta", wiki:"Parramatta",
  blurb:"Sydney's second CBD — colonial history, riverside parks and Olympic Park.", places:[
  ["Parramatta Park & Old Government House","sight",4.6,"$","Old Government House, Parramatta","tours,walk,picnic,cafe,kids,wc","UNESCO-listed vice-regal residence in sprawling parkland."],
  ["Parramatta Aquatic Centre","pool",4.6,"$","Parramatta Aquatic Centre","swim,gym,spa,kids,acc,cafe,wc","Striking new aquatic centre with 50 m and leisure pools."],
  ["Sydney Olympic Park Aquatic Centre","pool",4.4,"$","Sydney Olympic Park Aquatic Centre","swim,gym,kids,acc,park,cafe,wc","Swim in the 2000 Olympic pool plus water slides."],
  ["Featherdale Wildlife Park","zoo",4.5,"$$","Featherdale Wildlife Park","kids,cafe,shop,acc,park,wc","Get close to koalas, wombats and kangaroos."],
  ["Elizabeth Farm","museum",4.5,"$","Elizabeth Farm","tours,garden,kids,wc","One of Australia's oldest surviving European buildings."]
]},

{ id:"newtown", name:"Newtown & Inner West", parent:"greater-sydney", state:"nsw", lat:-33.897, lon:151.18, council:"Inner West Council", wiki:"Newtown, New South Wales",
  blurb:"Street art, vintage shops, live music and a Thai restaurant on every corner.", places:[
  ["King Street","sight",4.4,"Free","King Street, Newtown","free,cafe,bar,night,lunch,dinner,veg,pt","Eclectic shops, bookshops and bars."],
  ["Enmore Theatre","sight",4.6,"$$","Enmore Theatre","event,bar,night,acc","Sydney's oldest continually operating live venue."],
  ["Camperdown Memorial Rest Park","garden",4.5,"Free","Camperdown Cemetery","free,picnic,pets,walk","Local favourite park beside a historic cemetery."],
  ["Thai Pothong","food",4.4,"$$","","lunch,dinner,veg","Newtown's legendary Thai institution."]
]},

{ id:"blue-mountains", name:"Blue Mountains", state:"nsw", lat:-33.71, lon:150.31, council:"City of Blue Mountains", wiki:"Blue Mountains (New South Wales)",
  blurb:"Eucalyptus-blue valleys, sandstone cliffs, waterfalls and limestone caves.", places:[
  ["Three Sisters","sight",4.7,"Free","Three Sisters (Australia)","free,view,walk,park,wc,cafe","The famous rock formation at Echo Point, Katoomba."],
  ["Scenic World","sight",4.5,"$$","Scenic World","view,kids,cafe,rest,shop,acc,park","World's steepest railway, skyway and cableway."],
  ["Wentworth Falls","nature",4.8,"Free","Wentworth Falls (waterfall)","free,walk,view,picnic,wc,park","187 m tiered waterfall and the National Pass walk."],
  ["Jenolan Caves","nature",4.7,"$$","Jenolan Caves","tours,cafe,stay,park,wc","World's oldest open cave system — 340 million years."],
  ["Blue Mountains Botanic Garden","garden",4.7,"Free","Blue Mountains Botanic Garden","free,walk,picnic,cafe,rest,view,wc,park","Cool-climate garden at Mount Tomah."],
  ["Hydro Majestic Hotel","stay",4.5,"$$$","Hydro Majestic Hotel","rest,bfast,lunch,dinner,bar,view,wifi,park","Restored 1904 cliff-edge hotel with legendary high tea."],
  ["Lilianfels Blue Mountains","stay",4.5,"$$$$","Lilianfels","pool,spa,gym,rest,bfast,dinner,bar,view,wifi,park","Luxury resort at Echo Point with indoor pool."]
]},

{ id:"hunter-valley", name:"Hunter Valley", state:"nsw", lat:-32.77, lon:151.30, council:"City of Cessnock", wiki:"Hunter Region",
  blurb:"Australia's oldest wine region — semillon, shiraz and balloon flights.", places:[
  ["Tyrrell's Wines","wine",4.7,"$","Tyrrell's Wines","wine,tours,picnic,park,shop","Fifth-generation family winery since 1858."],
  ["Audrey Wilkinson","wine",4.7,"$","Audrey Wilkinson Vineyard","wine,view,picnic,park,stay","Hilltop cellar door with the valley's best views."],
  ["Brokenwood Wines","wine",4.6,"$","Brokenwood Wines","wine,lunch,rest,park","Graveyard shiraz and Cellar Door restaurant."],
  ["Hunter Valley Gardens","garden",4.4,"$$","Hunter Valley Gardens","kids,walk,cafe,event,shop,park,acc","25 ha of themed gardens and Christmas lights."],
  ["Margan Restaurant","food",4.7,"$$$","","lunch,dinner,wine,book,veg,view","Hatted estate-grown dining among the vines."],
  ["Balloon Aloft","sight",4.8,"$$$","","tours,view,bfast,book","Sunrise balloon over the vineyards."]
]},

{ id:"byron-bay", name:"Byron Bay", state:"nsw", lat:-28.64, lon:153.61, council:"Byron Shire", wiki:"Byron Bay, New South Wales",
  blurb:"Australia's most easterly point — surf, hinterland waterfalls and laid-back luxury.", places:[
  ["Cape Byron Lighthouse","sight",4.8,"Free","Cape Byron Light","free,walk,view,cafe,shop","Whale watching from mainland Australia's easternmost point."],
  ["Wategos Beach","beach",4.8,"Free","Wategos Beach","free,swim,view,picnic,bbq,wc","Sheltered north-facing beach famous for sunsets."],
  ["Main Beach Byron","beach",4.6,"Free","","free,swim,cafe,wc,kids","Patrolled town beach with buskers."],
  ["The Farm Byron Bay","food",4.5,"$$","","bfast,lunch,cafe,kids,shop,park,veg","Working farm with Three Blue Ducks restaurant."],
  ["Raes on Wategos","stay",4.6,"$$$$","","pool,spa,rest,bfast,lunch,dinner,bar,view,wifi","Boutique Mediterranean-style hotel above the sand."],
  ["Crystal Castle","garden",4.5,"$$","","garden,walk,cafe,shop,kids,park","Crystal caves and gardens in the hinterland."],
  ["Minyon Falls","nature",4.7,"Free","Minyon Falls","free,walk,view,picnic,wc","100 m waterfall in Nightcap National Park."]
]},

{ id:"newcastle", name:"Newcastle", state:"nsw", lat:-32.93, lon:151.78, council:"City of Newcastle", wiki:"Newcastle, New South Wales",
  blurb:"Ocean baths, surf breaks and a reinvented harbourside dining scene.", places:[
  ["Newcastle Ocean Baths","pool",4.6,"Free","Newcastle Ocean Baths","free,swim,wc,view,kids","Art deco 1922 ocean baths — free and iconic."],
  ["Merewether Ocean Baths","pool",4.7,"Free","Merewether Ocean Baths","free,swim,park,wc,bbq","Largest ocean baths in the southern hemisphere."],
  ["The Bogey Hole","pool",4.6,"Free","Bogey Hole","free,swim,view","Convict-carved 1820 pool in the rocks."],
  ["Nobbys Beach & Lighthouse","beach",4.7,"Free","Nobbys Head","free,swim,walk,view,park,cafe","Breakwall walk out to Nobbys Lighthouse."],
  ["Fort Scratchley","museum",4.6,"Free","Fort Scratchley","free,tours,view,kids","Historic fort that returned fire on a Japanese submarine in 1942."],
  ["Blackbutt Reserve","zoo",4.6,"Free","Blackbutt Reserve","free,kids,walk,picnic,bbq,wc,park","Bushland with koalas, wombats and picnic areas."]
]},

{ id:"south-coast", name:"Jervis Bay & South Coast", state:"nsw", lat:-35.05, lon:150.69, council:"Shoalhaven City Council", wiki:"Jervis Bay",
  blurb:"Squeaky white sand, dolphins and the Kiama Blowhole.", places:[
  ["Hyams Beach","beach",4.7,"Free","Hyams Beach","free,swim,cafe,walk","Reputedly some of the whitest sand in the world."],
  ["Booderee National Park","nature",4.8,"$","Booderee National Park","walk,swim,picnic,bbq,wc,park,view","Jointly managed with the Wreck Bay Aboriginal community."],
  ["Jervis Bay Dolphin Cruise","zoo",4.7,"$$","","tours,kids,view,book","Year-round dolphins and seasonal whale watching."],
  ["Kiama Blowhole","sight",4.6,"Free","Kiama Blowhole","free,view,walk,park,cafe,wc","Ocean spray erupting up to 25 m."],
  ["Bawley Point & Murramarang","beach",4.7,"Free","Murramarang National Park","free,swim,walk,view","Kangaroos on the beach at Pebbly Beach."]
]},

/* ============================== QUEENSLAND ============================== */
{ id:"brisbane", name:"Brisbane", state:"qld", lat:-27.47, lon:153.03, council:"City of Brisbane", wiki:"Brisbane",
  blurb:"Sunny river city with a man-made beach, koalas and riverside dining.", places:[
  ["South Bank Parklands","sight",4.7,"Free","South Bank Parklands","free,swim,picnic,bbq,kids,cafe,rest,acc,wc,pt","Riverside parklands with Streets Beach and the Wheel of Brisbane."],
  ["Streets Beach","pool",4.6,"Free","Streets Beach","free,swim,kids,wc,acc,cafe","Free man-made lagoon beach in the heart of the city."],
  ["Spring Hill Baths","pool",4.5,"$","Spring Hill Baths","swim,wc","Oldest public baths in the southern hemisphere (1886)."],
  ["Lone Pine Koala Sanctuary","zoo",4.6,"$$","Lone Pine Koala Sanctuary","kids,cafe,shop,acc,wc,park,picnic","World's first and largest koala sanctuary."],
  ["Brisbane Botanic Gardens Mt Coot-tha","garden",4.7,"Free","Brisbane Botanic Gardens, Mount Coot-tha","free,walk,picnic,cafe,tours,kids,acc,wc,park","Japanese garden, tropical dome and bonsai house."],
  ["Sir Thomas Brisbane Planetarium","planet",4.6,"$","Sir Thomas Brisbane Planetarium","kids,shop,acc,wc,park","Dome shows and space exhibits at Mt Coot-tha."],
  ["Queensland Museum","museum",4.6,"Free","Queensland Museum","free,kids,cafe,shop,acc,wc","Dinosaurs, Sciencentre and wild Queensland."],
  ["QAGOMA","museum",4.7,"Free","Queensland Art Gallery","free,cafe,rest,shop,acc,kids,event","Queensland Art Gallery & Gallery of Modern Art."],
  ["Story Bridge Adventure Climb","sight",4.8,"$$$","Story Bridge","tours,view,book","Climb Brisbane's iconic bridge at dawn or night."],
  ["Kangaroo Point Cliffs","nature",4.7,"Free","Kangaroo Point Cliffs","free,view,picnic,bbq,walk,wc","Abseiling, rock climbing and skyline views."],
  ["Howard Smith Wharves","sight",4.6,"Free","Howard Smith Wharves","free,rest,lunch,dinner,bar,night,view,acc","Riverside precinct under the Story Bridge."],
  ["Agnes","food",4.7,"$$$","","dinner,lunch,bar,book","Wood-fired restaurant — some of Australia's best cooking."],
  ["Gerard's Bistro","food",4.6,"$$$","","dinner,lunch,bar,book,veg","Middle Eastern-inspired dining in Fortitude Valley."],
  ["The Calile Hotel","stay",4.7,"$$$","","pool,gym,spa,rest,bfast,lunch,dinner,bar,wifi,park","Resort-style urban hotel on James Street."],
  ["Eat Street Northshore","market",4.4,"$","Eat Street Northshore","dinner,night,bar,veg,kids,event,park","Shipping-container food market with live music."]
]},

{ id:"gold-coast", name:"Gold Coast", state:"qld", lat:-28.0, lon:153.43, council:"City of Gold Coast", wiki:"Gold Coast, Queensland",
  blurb:"57 km of surf beaches, theme parks and hinterland rainforest.", places:[
  ["Surfers Paradise Beach","beach",4.5,"Free","Surfers Paradise, Queensland","free,swim,cafe,bar,night,wc,pt","Iconic high-rise backed surf beach."],
  ["Burleigh Heads","beach",4.8,"Free","Burleigh Heads, Queensland","free,swim,walk,picnic,bbq,cafe,view,wc","Point break and national park headland walk."],
  ["SkyPoint Observation Deck","sight",4.5,"$$","Q1 (building)","view,cafe,bar,acc,kids","230 m views from the top of the Q1 tower."],
  ["Currumbin Wildlife Sanctuary","zoo",4.6,"$$","Currumbin Wildlife Sanctuary","kids,cafe,shop,acc,park,wc,tours","Lorikeet feeding, koalas and a wildlife hospital."],
  ["Dreamworld","fun",4.2,"$$$","Dreamworld","kids,rest,cafe,shop,park,acc,wc","Rides, tigers and WhiteWater World."],
  ["Sea World","fun",4.3,"$$$","Sea World (Australia)","kids,rest,cafe,shop,park,acc,wc","Marine park with dolphins, polar bears and rides."],
  ["Warner Bros. Movie World","fun",4.4,"$$$","Warner Bros. Movie World","kids,rest,cafe,shop,park,acc,wc","Hollywood-themed coasters and shows."],
  ["Springbrook National Park","nature",4.7,"Free","Springbrook National Park","free,walk,view,picnic,wc","Natural Bridge glow-worm cave and waterfalls."],
  ["HOTA, Home of the Arts","museum",4.6,"Free","HOTA, Home of the Arts","free,event,cafe,rest,acc,picnic","Gallery, theatres and outdoor stage by the lake."],
  ["Rick Shores","food",4.5,"$$$","","lunch,dinner,bar,view,book","Pan-Asian dining with waves at your feet."],
  ["Gold Coast Aquatic Centre","pool",4.5,"$","Gold Coast Aquatic Centre","swim,gym,kids,acc,park,cafe,wc","2018 Commonwealth Games pool by the Broadwater."],
  ["The Langham, Gold Coast","stay",4.6,"$$$$","","pool,spa,gym,rest,bfast,lunch,dinner,bar,view,wifi,park","Beachfront luxury with a lagoon-style pool."]
]},

{ id:"sunshine-coast", name:"Sunshine Coast & Noosa", state:"qld", lat:-26.65, lon:153.06, council:"Sunshine Coast & Noosa Councils", wiki:"Sunshine Coast, Queensland",
  blurb:"Australia Zoo, Noosa's coastal trails, Glass House Mountains and Eumundi markets.", places:[
  ["Australia Zoo","zoo",4.6,"$$$","Australia Zoo","kids,cafe,rest,shop,acc,park,wc,event","The Irwin family zoo with the Crocoseum show."],
  ["Noosa National Park","nature",4.8,"Free","Noosa National Park","free,walk,view,swim,wc","Coastal walk to Hell's Gates, koalas and dolphins."],
  ["Noosa Main Beach","beach",4.7,"Free","Noosa Heads, Queensland","free,swim,cafe,rest,kids,wc","North-facing patrolled beach off Hastings Street."],
  ["Eumundi Markets","market",4.6,"Free","Eumundi Markets","free,lunch,bfast,shop,veg,park,wc","Huge artisan market every Wednesday and Saturday."],
  ["Glass House Mountains","nature",4.7,"Free","Glass House Mountains","free,walk,view,picnic","Volcanic plugs with summit trails and lookouts."],
  ["SEA LIFE Sunshine Coast","zoo",4.3,"$$","Sea Life Sunshine Coast","kids,shop,acc,wc,cafe","Seal shows and shark tunnel at Mooloolaba."],
  ["Spirit House","food",4.6,"$$$","","lunch,dinner,book,veg,garden","Thai restaurant and cooking school in rainforest gardens."],
  ["Maleny Botanic Gardens","garden",4.7,"$$","","walk,cafe,view,park,acc","Cascading gardens and bird aviaries facing the Glass House Mtns."]
]},

{ id:"cairns", name:"Cairns & Great Barrier Reef", state:"qld", lat:-16.92, lon:145.77, council:"Cairns Regional Council", wiki:"Cairns",
  blurb:"Gateway to the reef and rainforest, with a free swimming lagoon on the esplanade.", places:[
  ["Great Barrier Reef Day Trip","nature",4.8,"$$$","Great Barrier Reef","tours,swim,lunch,book,kids","Snorkel or dive on the outer reef from Cairns."],
  ["Skyrail Rainforest Cableway","sight",4.6,"$$","Skyrail Rainforest Cableway","view,tours,kids,shop,acc,park","7.5 km gondola over World Heritage rainforest."],
  ["Kuranda Scenic Railway","sight",4.6,"$$","Kuranda Scenic Railway","view,tours,kids,shop","Historic train through Barron Gorge."],
  ["Cairns Esplanade Lagoon","pool",4.6,"Free","Cairns Esplanade","free,swim,kids,picnic,bbq,wc,acc","Free saltwater lagoon pool with lifeguards."],
  ["Cairns Botanic Gardens","garden",4.6,"Free","Cairns Botanic Gardens","free,walk,cafe,tours,wc,park","Tropical plants, boardwalks and Flecker Garden."],
  ["Cairns Aquarium","zoo",4.6,"$$","Cairns Aquarium","kids,shop,cafe,acc,wc","Reef and rainforest river ecosystems."],
  ["Ochre Restaurant","food",4.5,"$$$","","lunch,dinner,bar,veg,book","Native Australian flavours — try the wattleseed pavlova."],
  ["Crystal Cascades","nature",4.6,"Free","Crystal Cascades","free,swim,walk,picnic,wc","Freshwater swimming holes in the rainforest."]
]},

{ id:"port-douglas", name:"Port Douglas & Daintree", state:"qld", lat:-16.48, lon:145.46, council:"Douglas Shire", wiki:"Port Douglas",
  blurb:"Where two World Heritage sites meet — the reef and the ancient Daintree.", places:[
  ["Daintree Rainforest","nature",4.8,"Free","Daintree Rainforest","free,walk,tours,view","180-million-year-old rainforest — cassowaries and crocs."],
  ["Mossman Gorge","nature",4.7,"$","Mossman Gorge","walk,swim,tours,cafe,shop,wc","Dreamtime walks with Kuku Yalanji guides."],
  ["Four Mile Beach","beach",4.7,"Free","Four Mile Beach","free,swim,walk,cafe,wc","Palm-fringed beach with a stinger net."],
  ["Wildlife Habitat","zoo",4.6,"$$","Wildlife Habitat Port Douglas","kids,bfast,cafe,shop,acc","'Breakfast with the Birds' in huge walk-through habitats."],
  ["Cape Tribulation","beach",4.8,"Free","Cape Tribulation, Queensland","free,walk,view,swim","Where the rainforest meets the reef."],
  ["Silky Oaks Lodge","stay",4.7,"$$$$","","pool,spa,rest,bfast,lunch,dinner,bar,view,wifi","Treehouses on the Mossman River."]
]},

{ id:"whitsundays", name:"Whitsundays", state:"qld", lat:-20.27, lon:148.72, council:"Whitsunday Regional Council", wiki:"Whitsunday Islands",
  blurb:"74 tropical islands, pure silica sand and Heart Reef from the air.", places:[
  ["Whitehaven Beach","beach",4.8,"$$","Whitehaven Beach","swim,tours,view,book","7 km of 98% pure silica sand."],
  ["Hill Inlet Lookout","sight",4.9,"$$","Hill Inlet","view,walk,tours","Swirling sand and turquoise water patterns."],
  ["Heart Reef Scenic Flight","sight",4.9,"$$$$","Heart Reef","tours,view,book","Fly over the famous heart-shaped coral reef."],
  ["Airlie Beach Lagoon","pool",4.6,"Free","Airlie Beach, Queensland","free,swim,kids,picnic,bbq,wc,acc","Free stinger-safe lagoon by the marina."],
  ["qualia Hamilton Island","stay",4.8,"$$$$","Qualia (resort)","pool,spa,gym,rest,bfast,lunch,dinner,bar,view,wifi","Ultra-luxury adults-only resort with infinity pools."],
  ["Hamilton Island","sight",4.6,"$$","Hamilton Island (Queensland)","swim,rest,kids,tours,view","Car-free island with buggies, beaches and wildlife park."]
]},

{ id:"kgari", name:"K'gari (Fraser Island)", state:"qld", lat:-25.25, lon:153.13, council:"Fraser Coast Regional Council", wiki:"K'gari",
  blurb:"The world's largest sand island — perched lakes, shipwrecks and dingoes.", places:[
  ["Lake McKenzie","nature",4.9,"$","Lake McKenzie","swim,picnic,walk,wc","Crystal-clear perched lake with white silica sand."],
  ["75 Mile Beach","beach",4.7,"$","Seventy-Five Mile Beach","tours,view,walk","Beach highway with scenic flights and wrecks."],
  ["SS Maheno Wreck","sight",4.6,"$","SS Maheno","view,tours","Rusting 1935 shipwreck on the beach."],
  ["Eli Creek","nature",4.7,"$","Eli Creek","swim,picnic,wc,kids","Float down a crystal freshwater creek."],
  ["Kingfisher Bay Resort","stay",4.3,"$$$","Kingfisher Bay Resort","pool,rest,bfast,lunch,dinner,bar,tours,kids,wifi","Eco-resort with ranger-guided activities."]
]},

{ id:"townsville", name:"Townsville & Magnetic Island", state:"qld", lat:-19.26, lon:146.82, council:"City of Townsville", wiki:"Townsville",
  blurb:"Tropical city with The Strand, Castle Hill and koala-filled Magnetic Island.", places:[
  ["The Strand & Rockpool","pool",4.7,"Free","The Strand, Townsville","free,swim,picnic,bbq,kids,cafe,wc,acc","2.2 km beachfront with a huge free ocean rockpool."],
  ["Magnetic Island Forts Walk","nature",4.8,"Free","Magnetic Island","free,walk,view","Spot wild koalas on WWII fort ruins."],
  ["Castle Hill","nature",4.8,"Free","Castle Hill (Queensland)","free,walk,view,park","Pink granite monolith with sunrise views."],
  ["Billabong Sanctuary","zoo",4.6,"$$","Billabong Sanctuary","kids,cafe,swim,shop,park,wc","Hold koalas and see crocodile feeding."]
]},

/* ============================ SOUTH AUSTRALIA =========================== */
{ id:"greater-adelaide", name:"Adelaide", state:"sa", lat:-34.93, lon:138.60, council:"Metropolitan Adelaide", wiki:"Adelaide",
  blurb:"Festival city ringed by parklands, beaches and wine regions.", places:[] },

{ id:"adelaide-cbd", name:"Central Adelaide (CBD)", parent:"greater-adelaide", state:"sa", lat:-34.928, lon:138.60, council:"City of Adelaide", wiki:"Adelaide city centre",
  blurb:"Grand boulevards, the Central Market and a cultural strip on North Terrace.", places:[
  ["Adelaide Central Market","market",4.7,"Free","Adelaide Central Market","free,bfast,lunch,cafe,veg,acc,park,wc","Over 70 traders — one of the largest undercover markets in the southern hemisphere."],
  ["Adelaide Botanic Garden","garden",4.7,"Free","Adelaide Botanic Garden","free,walk,picnic,cafe,rest,tours,acc,wc","Bicentennial Conservatory and Palm House."],
  ["Restaurant Botanic","food",4.7,"$$$$","","dinner,lunch,book,veg","Native-ingredient degustation inside the Botanic Garden."],
  ["Shobosho","food",4.6,"$$","","lunch,dinner,bar,veg,night","Japanese yakitori and charcoal grill on Leigh Street."],
  ["Art Gallery of South Australia","museum",4.7,"Free","Art Gallery of South Australia","free,cafe,shop,acc,tours","Major collection of Australian and Aboriginal art."],
  ["South Australian Museum","museum",4.6,"Free","South Australian Museum","free,kids,cafe,shop,acc,wc","World's largest collection of Aboriginal cultural artefacts."],
  ["Adelaide Zoo","zoo",4.5,"$$","Adelaide Zoo","kids,cafe,shop,acc,wc,picnic","Australia's second-oldest zoo in botanic surroundings."],
  ["Adelaide Oval RoofClimb","sight",4.8,"$$","Adelaide Oval","tours,view,event,bar,rest,acc","Climb the roof of one of the world's prettiest stadiums."],
  ["Adelaide Aquatic Centre","pool",4.3,"$","Adelaide Aquatic Centre","swim,gym,kids,acc,park,wc","Leisure pools, 50 m pool and slides in North Adelaide."],
  ["The Mayfair Hotel","stay",4.6,"$$$","","rest,bfast,lunch,dinner,bar,gym,wifi,acc","Boutique heritage hotel with a rooftop bar."]
]},

{ id:"glenelg", name:"Glenelg", parent:"greater-adelaide", state:"sa", lat:-34.98, lon:138.51, council:"City of Holdfast Bay", wiki:"Glenelg, South Australia",
  blurb:"Adelaide's favourite beach — tram from the city, jetty sunsets and dolphins.", places:[
  ["Glenelg Beach & Jetty","beach",4.6,"Free","Glenelg, South Australia","free,swim,cafe,rest,bar,kids,wc,pt","Sunset beach with a historic jetty and tram to the city."],
  ["Swim with Dolphins","zoo",4.7,"$$$","","tours,swim,book","Swim with wild bottlenose dolphins in Holdfast Bay."],
  ["The Beachouse","fun",4.3,"$$","","kids,swim,cafe,wc","Waterslides, dodgem cars and arcade on the foreshore."]
]},

{ id:"barossa", name:"Barossa Valley", state:"sa", lat:-34.53, lon:138.95, council:"The Barossa Council", wiki:"Barossa Valley",
  blurb:"Old-vine shiraz, German heritage and one of the world's great wine regions.", places:[
  ["Seppeltsfield","wine",4.7,"$$","Seppeltsfield","wine,tours,lunch,rest,museum,park,shop","Taste a 100-year-old tawny from your birth year."],
  ["Penfolds Barossa Valley","wine",4.6,"$$","Penfolds","wine,tours,shop,park","Home of Grange — blending experiences and tastings."],
  ["Hentley Farm","food",4.8,"$$$$","","lunch,dinner,wine,book","Award-winning degustation in an 1840s stable."],
  ["Maggie Beer's Farm Shop","food",4.5,"$","","lunch,cafe,shop,kids,park,acc","Pheasant farm shop with cooking demos and tastings."],
  ["Jacob's Creek Visitor Centre","wine",4.5,"$","Jacob's Creek","wine,lunch,rest,tours,park,acc","Iconic brand with creekside picnics and masterclasses."],
  ["Whispering Wall","sight",4.5,"Free","Barossa Reservoir","free,view,walk,park","Dam wall where whispers carry 140 m."],
  ["The Louise","stay",4.8,"$$$$","","rest,bfast,dinner,pool,spa,wifi,view","Luxury vineyard retreat with acclaimed Appellation restaurant."]
]},

{ id:"mclaren-vale", name:"McLaren Vale", state:"sa", lat:-35.22, lon:138.54, council:"City of Onkaparinga", wiki:"McLaren Vale, South Australia",
  blurb:"Vines run to the sea — Mediterranean climate, grenache and the d'Arenberg Cube.", places:[
  ["d'Arenberg Cube","wine",4.6,"$$","D'Arenberg","wine,lunch,rest,view,museum,park,acc","Rubik's-cube-inspired cellar door and art space."],
  ["Coriole Vineyards","wine",4.6,"$","Coriole Vineyards","wine,lunch,out,view,park","Cottage gardens and Italian varieties."],
  ["Willunga Farmers Market","market",4.7,"Free","","free,bfast,veg,park,pets","Award-winning Saturday farmers' market."],
  ["Port Willunga Beach","beach",4.7,"Free","Port Willunga, South Australia","free,swim,view,rest,park","Jetty ruins and caves — and the Star of Greece restaurant."]
]},

{ id:"adelaide-hills", name:"Adelaide Hills", state:"sa", lat:-34.98, lon:138.78, council:"Adelaide Hills Council", wiki:"Adelaide Hills",
  blurb:"German village Hahndorf, cool-climate wine and koala cuddles.", places:[
  ["Hahndorf","sight",4.6,"Free","Hahndorf, South Australia","free,cafe,lunch,bar,shop,walk,park","Australia's oldest surviving German settlement."],
  ["Cleland Wildlife Park","zoo",4.6,"$","Cleland Wildlife Park","kids,cafe,acc,park,picnic,wc","Wander among kangaroos and hold a koala."],
  ["Mount Lofty Summit","nature",4.7,"Free","Mount Lofty","free,view,walk,cafe,rest,park,wc","Panoramic views over Adelaide and the gulf."],
  ["Mount Lofty Botanic Garden","garden",4.7,"Free","Mount Lofty Botanic Garden","free,walk,picnic,park,wc","Cool-climate gardens with stunning autumn colour."],
  ["Bird in Hand","wine",4.6,"$$","Bird in Hand (winery)","wine,lunch,dinner,rest,event,view,park","Sparkling wine and a lovely terrace restaurant."]
]},

{ id:"kangaroo-island", name:"Kangaroo Island", state:"sa", lat:-35.80, lon:137.25, council:"Kangaroo Island Council", wiki:"Kangaroo Island",
  blurb:"Australia's Galápagos — sea lions, koalas and wild coastal sculptures.", places:[
  ["Seal Bay","zoo",4.8,"$$","Seal Bay Conservation Park","tours,walk,kids,shop,acc","Walk among a colony of Australian sea lions."],
  ["Remarkable Rocks","sight",4.8,"$","Remarkable Rocks","view,walk,park","Wind-sculpted granite boulders on a dome."],
  ["Admirals Arch","sight",4.7,"$","Admirals Arch","view,walk,park","Natural arch with New Zealand fur seals."],
  ["Flinders Chase National Park","nature",4.7,"$","Flinders Chase National Park","walk,view,picnic,wc,park","Recovering wilderness with abundant wildlife."],
  ["Vivonne Bay","beach",4.7,"Free","Vivonne Bay","free,swim,walk,view","Once named Australia's best beach."],
  ["Southern Ocean Lodge","stay",4.9,"$$$$","Southern Ocean Lodge","rest,bfast,lunch,dinner,bar,spa,pool,view,tours,wifi","Clifftop luxury lodge, all-inclusive."]
]},

{ id:"flinders-ranges", name:"Flinders Ranges", state:"sa", lat:-31.53, lon:138.60, council:"Flinders Ranges Council", wiki:"Flinders Ranges",
  blurb:"Ancient mountains, the vast natural amphitheatre of Wilpena Pound and outback pubs.", places:[
  ["Wilpena Pound (Ikara)","nature",4.8,"$","Wilpena Pound","walk,view,tours,cafe,stay,wc,park","Natural amphitheatre — hike, drive or fly over."],
  ["Ikara-Flinders Ranges National Park","nature",4.8,"$","Ikara-Flinders Ranges National Park","walk,view,picnic,wc,park","Gorges, rock art and yellow-footed rock-wallabies."],
  ["Prairie Hotel","food",4.5,"$$","Prairie Hotel","lunch,dinner,bar,stay,wifi,park","Outback pub famous for its 'feral mixed grill'."],
  ["Arkaroola Wilderness Sanctuary","planet",4.7,"$$","Arkaroola","tours,stay,view,night,book","Ridgetop tours and astronomy at the observatory."]
]},

/* ========================== WESTERN AUSTRALIA =========================== */
{ id:"greater-perth", name:"Perth", state:"wa", lat:-31.95, lon:115.86, council:"Metropolitan Perth", wiki:"Perth",
  blurb:"The world's sunniest capital — Kings Park, Indian Ocean sunsets and Fremantle.", places:[] },

{ id:"perth-cbd", name:"Central Perth", parent:"greater-perth", state:"wa", lat:-31.953, lon:115.857, council:"City of Perth", wiki:"Perth city centre",
  blurb:"Kings Park views, Elizabeth Quay and a booming culture strip.", places:[
  ["Kings Park and Botanic Garden","garden",4.8,"Free","Kings Park, Western Australia","free,walk,picnic,bbq,cafe,rest,view,tours,kids,wc,acc","One of the world's largest inner-city parks with treetop walkway."],
  ["Elizabeth Quay","sight",4.5,"Free","Elizabeth Quay","free,rest,bar,kids,view,acc,pt","Waterfront precinct with the Spanda sculpture."],
  ["The Perth Mint","museum",4.6,"$","Perth Mint","tours,shop,acc","Watch a live gold pour and see a 1-tonne coin."],
  ["WA Museum Boola Bardip","museum",4.6,"$","WA Museum Boola Bardip","kids,cafe,shop,acc,wc","Flagship museum with a blue whale skeleton."],
  ["Art Gallery of Western Australia","museum",4.5,"Free","Art Gallery of Western Australia","free,cafe,shop,acc,bar","Rooftop bar and important Aboriginal art."],
  ["Perth Zoo","zoo",4.5,"$$","Perth Zoo","kids,cafe,shop,acc,wc,picnic,pt","Lush zoo across the river by ferry."],
  ["Scitech & Horizon Planetarium","planet",4.5,"$","Scitech","kids,shop,cafe,acc,wc","Interactive science centre and dome theatre."],
  ["Wildflower","food",4.7,"$$$$","","dinner,lunch,view,book,veg,bar","Rooftop native-ingredient dining at COMO The Treasury."],
  ["Long Chim","food",4.4,"$$","","lunch,dinner,bar,veg","David Thompson's Thai street food in State Buildings."],
  ["COMO The Treasury","stay",4.8,"$$$$","State Buildings","pool,spa,gym,rest,bfast,lunch,dinner,bar,wifi,acc","Heritage luxury hotel in the restored State Buildings."],
  ["HBF Stadium Pool","pool",4.4,"$","HBF Stadium","swim,gym,kids,acc,park,wc,cafe","Olympic-standard pools and water slides."]
]},

{ id:"fremantle", name:"Fremantle", parent:"greater-perth", state:"wa", lat:-32.056, lon:115.745, council:"City of Fremantle", wiki:"Fremantle",
  blurb:"Port city with convict history, craft breweries and a weekend market.", places:[
  ["Fremantle Prison","museum",4.6,"$$","Fremantle Prison","tours,shop,cafe,kids,night,acc","UNESCO convict site with tunnel and torchlight tours."],
  ["Fremantle Markets","market",4.5,"Free","Fremantle Markets","free,lunch,shop,veg,wc,pt","Historic 1897 market hall with buskers and food."],
  ["WA Shipwrecks Museum","museum",4.6,"Free","Western Australian Shipwrecks Museum","free,kids,acc,shop","Remains of the 1629 Batavia shipwreck."],
  ["Little Creatures Brewery","food",4.5,"$$","Little Creatures","lunch,dinner,bar,kids,view,tours,out","Harbourside brewery hall with wood-fired pizza."],
  ["Bathers Beach","beach",4.5,"Free","","free,swim,bar,rest,out","City beach with a beach bar and sunset views."],
  ["Fremantle Arts Centre","museum",4.6,"Free","Fremantle Arts Centre","free,cafe,event,out,acc","Gothic former asylum hosting exhibitions and summer music."]
]},

{ id:"cottesloe", name:"Cottesloe & Northern Beaches", parent:"greater-perth", state:"wa", lat:-31.99, lon:115.75, council:"Town of Cottesloe & City of Joondalup", wiki:"Cottesloe Beach",
  blurb:"Perth's iconic sunset beach, Sculpture by the Sea and the Aquarium of WA.", places:[
  ["Cottesloe Beach","beach",4.7,"Free","Cottesloe Beach","free,swim,cafe,rest,bar,wc,pt,view","Norfolk pines, turquoise water and Indian Ocean sunsets."],
  ["Indiana","food",4.3,"$$$","","bfast,lunch,dinner,bar,view","Edwardian-style pavilion restaurant right on the sand."],
  ["AQWA – Aquarium of Western Australia","zoo",4.5,"$$","Aquarium of Western Australia","kids,cafe,shop,acc,park,wc","Australia's largest aquarium with a 98 m shark tunnel."],
  ["Hillarys Boat Harbour","sight",4.6,"Free","Hillarys Boat Harbour","free,swim,rest,cafe,kids,park,wc","Sheltered beach, restaurants and Rottnest ferries."]
]},

{ id:"margaret-river", name:"Margaret River", state:"wa", lat:-33.95, lon:115.07, council:"Shire of Augusta–Margaret River", wiki:"Margaret River, Western Australia",
  blurb:"Premium chardonnay and cabernet, giant surf, caves and karri forests.", places:[
  ["Leeuwin Estate","wine",4.7,"$$","Leeuwin Estate","wine,lunch,rest,event,view,park,book","Art Series wines and summer concerts on the lawn."],
  ["Vasse Felix","wine",4.6,"$$","Vasse Felix","wine,lunch,rest,museum,view,park","Margaret River's founding winery (1967) with art gallery."],
  ["Cullen Wines","wine",4.7,"$$","Cullen Wines","wine,lunch,rest,veg,garden,park","Biodynamic estate with produce-driven kitchen."],
  ["Voyager Estate","wine",4.7,"$$$","Voyager Estate","wine,lunch,rest,garden,book,park","Cape Dutch architecture and rose gardens."],
  ["Mammoth Cave","nature",4.5,"$","Mammoth Cave (Western Australia)","tours,kids,park,wc","Self-guided cave with fossil discoveries."],
  ["Lake Cave","nature",4.7,"$$","Lake Cave","tours,park,wc","Reflective underground lake and suspended table formation."],
  ["Busselton Jetty","sight",4.7,"$","Busselton Jetty","walk,tours,kids,view,cafe,shop,swim","1.8 km timber jetty with an underwater observatory."],
  ["Cape Leeuwin Lighthouse","sight",4.6,"$","Cape Leeuwin Lighthouse","tours,view,cafe,park","Where the Indian and Southern Oceans meet."],
  ["Surfer's Point","beach",4.7,"Free","Surfers Point","free,view,park,wc,bbq","World-class surf break and pro tour venue."]
]},

{ id:"rottnest", name:"Rottnest Island", state:"wa", lat:-32.0, lon:115.50, council:"Rottnest Island Authority", wiki:"Rottnest Island",
  blurb:"Car-free island of turquoise bays and the world's happiest animal — the quokka.", places:[
  ["Quokka Spotting","zoo",4.9,"$","Quokka","kids,walk,free","Take a quokka selfie (no touching or feeding!)."],
  ["The Basin","beach",4.8,"Free","","free,swim,wc,kids","Crystal shallow reef pool perfect for snorkelling."],
  ["Wadjemup Lighthouse","sight",4.6,"$","Wadjemup Lighthouse","tours,view","1849 lighthouse with island-wide views."],
  ["Discovery Rottnest Island","stay",4.4,"$$$","","pool,rest,bfast,dinner,bar,view,wifi","Glamping eco-tents behind Pinky Beach."]
]},

{ id:"broome", name:"Broome & the Kimberley", state:"wa", lat:-17.96, lon:122.24, council:"Shire of Broome", wiki:"Broome, Western Australia",
  blurb:"Pearling town with Cable Beach camel rides and the Staircase to the Moon.", places:[
  ["Cable Beach","beach",4.7,"Free","Cable Beach","free,swim,tours,cafe,bar,wc,view","22 km of white sand — sunset camel rides."],
  ["Gantheaume Point","sight",4.7,"Free","Gantheaume Point","free,view,walk","Red cliffs and 130-million-year-old dinosaur footprints."],
  ["Sun Pictures","sight",4.7,"$","Sun Pictures","event,night,bar","World's oldest operating open-air picture garden (1916)."],
  ["Matso's Broome Brewery","food",4.4,"$$","Matso's Broome Brewery","lunch,dinner,bar,out,kids","Brewery famous for its mango beer."],
  ["Cable Beach Club Resort","stay",4.5,"$$$","Cable Beach Club Resort","pool,spa,rest,bfast,lunch,dinner,bar,wifi,kids","Tropical resort steps from Cable Beach."]
]},

{ id:"ningaloo", name:"Exmouth & Ningaloo", state:"wa", lat:-21.93, lon:114.13, council:"Shire of Exmouth", wiki:"Ningaloo Coast",
  blurb:"World Heritage fringing reef — swim with whale sharks and manta rays.", places:[
  ["Whale Shark Swim","zoo",4.9,"$$$$","Ningaloo Reef","tours,swim,lunch,book","Swim beside the world's biggest fish (Mar–Jul)."],
  ["Turquoise Bay","beach",4.8,"Free","Turquoise Bay","free,swim,view,wc","Drift snorkel over coral straight from the beach."],
  ["Cape Range National Park","nature",4.7,"$","Cape Range National Park","walk,view,picnic,wc,park","Gorges and red canyons meeting the reef."],
  ["Sal Salis Ningaloo Reef","stay",4.8,"$$$$","Sal Salis","rest,bfast,lunch,dinner,bar,tours,view","Luxury wilderness camp in the dunes."]
]},

{ id:"kalbarri", name:"Kalbarri & Coral Coast", state:"wa", lat:-27.71, lon:114.16, council:"Shire of Northampton", wiki:"Kalbarri National Park",
  blurb:"Gorges, coastal cliffs, the Kalbarri Skywalk and the Pinnacles Desert.", places:[
  ["Kalbarri Skywalk","sight",4.7,"$","Kalbarri Skywalk","view,acc,cafe,wc,park","Two platforms jutting 100 m above the Murchison gorge."],
  ["Nature's Window","nature",4.8,"$","Kalbarri National Park","walk,view,park","Rock arch framing the river gorge."],
  ["Pinnacles Desert","nature",4.7,"$","Nambung National Park","walk,view,tours,wc,park,night","Thousands of limestone spires — stunning for stargazing."],
  ["Shark Bay & Monkey Mia","zoo",4.6,"$","Monkey Mia","kids,swim,tours,rest,stay","Wild dolphin visits each morning."]
]},

{ id:"esperance", name:"Esperance", state:"wa", lat:-33.86, lon:121.89, council:"Shire of Esperance", wiki:"Esperance, Western Australia",
  blurb:"Blindingly white beaches with kangaroos lazing on the sand.", places:[
  ["Lucky Bay","beach",4.8,"$","Lucky Bay (Western Australia)","swim,view,wc,park,bbq","Whitest sand in Australia — complete with kangaroos."],
  ["Cape Le Grand National Park","nature",4.8,"$","Cape Le Grand National Park","walk,view,swim,picnic,wc,park","Frenchman Peak climb and granite headlands."],
  ["Twilight Beach","beach",4.7,"Free","","free,swim,view,wc","Turquoise water and the Great Ocean Drive."],
  ["Lake Hillier (Pink Lake) Flight","sight",4.7,"$$$$","Lake Hillier","tours,view,book","Fly over a bubble-gum pink lake."]
]},

/* =============================== TASMANIA =============================== */
{ id:"hobart", name:"Hobart", state:"tas", lat:-42.88, lon:147.33, council:"City of Hobart", wiki:"Hobart",
  blurb:"Harbour city beneath kunanyi / Mt Wellington, with MONA and a legendary food scene.", places:[
  ["MONA – Museum of Old and New Art","museum",4.6,"$$","Museum of Old and New Art","rest,lunch,dinner,bar,wine,cafe,view,shop,acc,event","Subterranean art museum reached by camo ferry."],
  ["Salamanca Market","market",4.6,"Free","Salamanca Market","free,bfast,lunch,veg,shop,pt,wc","300 stalls every Saturday in sandstone Salamanca Place."],
  ["kunanyi / Mount Wellington","nature",4.8,"Free","Mount Wellington (Tasmania)","free,view,walk,wc,park","Summit lookout 1,271 m above Hobart."],
  ["Royal Tasmanian Botanical Gardens","garden",4.6,"Free","Royal Tasmanian Botanical Gardens","free,walk,picnic,rest,cafe,acc,wc","Subantarctic plant house and Japanese garden."],
  ["Tasmanian Museum and Art Gallery","museum",4.5,"Free","Tasmanian Museum and Art Gallery","free,kids,cafe,shop,acc","Colonial history and Antarctic exhibits."],
  ["Bonorong Wildlife Sanctuary","zoo",4.7,"$$","Bonorong Wildlife Sanctuary","kids,cafe,shop,tours,acc,park,night","Tasmanian devils, wombats and night tours."],
  ["Cascade Brewery","food",4.4,"$$","Cascade Brewery","lunch,bar,tours,garden,park","Australia's oldest operating brewery (1824)."],
  ["Franklin","food",4.6,"$$$","","dinner,book,bar,veg","Wood-fired dining in a former newspaper office."],
  ["MACq 01 Hotel","stay",4.7,"$$$","MACq 01","rest,bfast,lunch,dinner,bar,view,wifi,acc","Storytelling hotel on the Hobart waterfront."],
  ["Hobart Aquatic Centre","pool",4.3,"$","","swim,gym,spa,kids,acc,park,wc","Indoor pools, wave pool and spa."]
]},

{ id:"launceston", name:"Launceston & Tamar Valley", state:"tas", lat:-41.43, lon:147.14, council:"City of Launceston", wiki:"Launceston, Tasmania",
  blurb:"Cataract Gorge, a planetarium, and sparkling wine along the Tamar.", places:[
  ["Cataract Gorge Reserve","nature",4.7,"Free","Cataract Gorge","free,walk,swim,view,cafe,rest,picnic,wc,park","Gorge walks, chairlift and the free First Basin pool."],
  ["First Basin Swimming Pool","pool",4.6,"Free","","free,swim,wc,kids","Free outdoor pool inside the gorge."],
  ["Launceston Planetarium (QVMAG)","planet",4.6,"$","Queen Victoria Museum and Art Gallery","kids,acc,shop,cafe,wc","Planetarium at Queen Victoria Museum, Inveresk."],
  ["City Park","garden",4.6,"Free","","free,walk,picnic,kids,wc","Japanese macaque enclosure and Victorian conservatory."],
  ["Josef Chromy Wines","wine",4.7,"$$","Josef Chromy Wines","wine,lunch,rest,view,park","Elegant sparkling and restaurant by a lake."],
  ["Stillwater","food",4.6,"$$$","","bfast,lunch,dinner,bar,view,book","Hatted restaurant in an 1830s flour mill."]
]},

{ id:"cradle-mountain", name:"Cradle Mountain", state:"tas", lat:-41.68, lon:145.95, council:"Kentish Council", wiki:"Cradle Mountain",
  blurb:"Glacial lakes, jagged peaks and wombats in Tasmania's World Heritage wilderness.", places:[
  ["Dove Lake Circuit","nature",4.9,"$","Dove Lake","walk,view,wc,park","6 km lakeside walk with Cradle Mountain reflections."],
  ["Cradle Mountain Lodge","stay",4.4,"$$$","","spa,rest,bfast,dinner,bar,wifi,park","Wilderness cabins with a riverside spa retreat."],
  ["Devils@Cradle","zoo",4.6,"$$","","tours,kids,night,shop","Tasmanian devil conservation and night feeding."]
]},

{ id:"freycinet", name:"Freycinet & East Coast", state:"tas", lat:-42.13, lon:148.30, council:"Glamorgan–Spring Bay Council", wiki:"Freycinet National Park",
  blurb:"Wineglass Bay, pink granite peaks and the freshest oysters.", places:[
  ["Wineglass Bay Lookout","beach",4.8,"$","Wineglass Bay","walk,view,swim,park,wc","One of the world's most beautiful beaches."],
  ["Freycinet Marine Farm","food",4.7,"$$","","lunch,out,shop,park","Oysters straight from the water."],
  ["Saffire Freycinet","stay",4.9,"$$$$","Saffire Freycinet","rest,bfast,lunch,dinner,bar,spa,pool,view,tours,wifi","All-inclusive luxury overlooking the Hazards."],
  ["Bay of Fires","beach",4.8,"Free","Bay of Fires","free,swim,walk,view","Orange lichen boulders and pure white sand."]
]},

{ id:"port-arthur", name:"Port Arthur & Tasman Peninsula", state:"tas", lat:-43.15, lon:147.85, council:"Tasman Council", wiki:"Port Arthur, Tasmania",
  blurb:"Haunting convict ruins and the tallest sea cliffs in the southern hemisphere.", places:[
  ["Port Arthur Historic Site","museum",4.7,"$$","Port Arthur Historic Site","tours,cafe,rest,shop,night,acc,park,wc","UNESCO convict site with harbour cruise and ghost tours."],
  ["Tasman National Park","nature",4.8,"$","Tasman National Park","walk,view,tours","Three Capes Track and 300 m dolerite cliffs."],
  ["Tasmanian Devil Unzoo","zoo",4.6,"$$","Tasmanian Devil Unzoo","kids,cafe,tours,shop,park","Open habitat with devil feeding."],
  ["Remarkable Cave","sight",4.6,"Free","Remarkable Cave","free,view,walk,park","Sea cave shaped like the map of Tasmania."]
]},

{ id:"bruny", name:"Bruny Island", state:"tas", lat:-43.28, lon:147.33, council:"Kingborough Council", wiki:"Bruny Island",
  blurb:"Gourmet island of cheese, oysters, whisky and white wallabies.", places:[
  ["The Neck Lookout","sight",4.8,"Free","Bruny Island","free,view,walk,zoo","Isthmus lookout and penguin rookery."],
  ["Get Shucked Oyster Bar","food",4.6,"$$","","lunch,out,shop","Fresh Bruny oysters at the farm gate."],
  ["Bruny Island Cheese & Beer Co","food",4.6,"$$","","lunch,cafe,shop,out","Artisan cheese and craft beer tastings."],
  ["Cape Bruny Lighthouse","sight",4.7,"$","Cape Bruny Lighthouse","tours,view,walk","1838 lighthouse at the island's wild southern tip."]
]},

/* =========================== NORTHERN TERRITORY ========================= */
{ id:"darwin", name:"Darwin", state:"nt", lat:-12.46, lon:130.84, council:"City of Darwin", wiki:"Darwin, Northern Territory",
  blurb:"Tropical capital of sunset markets, crocodiles and WWII history.", places:[
  ["Mindil Beach Sunset Market","market",4.6,"Free","Mindil Beach","free,dinner,night,veg,kids,shop,wc","Dry-season market with satay, sunsets and buskers."],
  ["Crocosaurus Cove","zoo",4.4,"$$","Crocosaurus Cove","kids,shop,cafe,acc,book","Swim in the 'Cage of Death' beside giant crocs."],
  ["Darwin Waterfront Wave Lagoon","pool",4.4,"$","Darwin Waterfront Precinct","swim,kids,rest,cafe,acc,wc","Wave pool and free recreation lagoon."],
  ["Parap Pool","pool",4.5,"$","","swim,kids,wc,cafe","Palm-shaded 50 m outdoor pool."],
  ["MAGNT","museum",4.6,"Free","Museum and Art Gallery of the Northern Territory","free,cafe,acc,shop,view","Cyclone Tracy exhibit and 'Sweetheart' the croc."],
  ["George Brown Darwin Botanic Gardens","garden",4.5,"Free","George Brown Darwin Botanic Gardens","free,walk,picnic,cafe,wc","Tropical gardens with a rainforest gully."],
  ["Darwin Military Museum","museum",4.6,"$","Darwin Military Museum","kids,acc,shop","Story of the 1942 bombing of Darwin."],
  ["Territory Wildlife Park","zoo",4.6,"$$","Territory Wildlife Park","kids,walk,cafe,acc,park","Bird of prey shows and nocturnal house at Berry Springs."],
  ["Hanuman","food",4.4,"$$","","lunch,dinner,bar,veg","Thai-Indian fusion favourite since 1992."]
]},

{ id:"uluru", name:"Uluru–Kata Tjuta", state:"nt", lat:-25.34, lon:131.04, council:"MacDonnell Region", wiki:"Uluru",
  blurb:"Australia's spiritual heart — the great red monolith and the domes of Kata Tjuta.", places:[
  ["Uluru Base Walk","nature",4.9,"$$","Uluru","walk,view,tours,wc,park","10 km walk around the sacred monolith."],
  ["Kata Tjuta – Valley of the Winds","nature",4.8,"$$","Kata Tjuta","walk,view,wc,park","36 red domes and one of Australia's best walks."],
  ["Field of Light","sight",4.7,"$$","Field of Light","night,tours,book,view","50,000 solar-powered stems glowing in the desert."],
  ["Sounds of Silence Dinner","food",4.6,"$$$$","","dinner,view,night,book,tours","Outback dinner under the stars with astronomer."],
  ["Uluru-Kata Tjuta Cultural Centre","museum",4.6,"Free","Uluru-Kata Tjuta Cultural Centre","free,shop,cafe,acc,wc","Anangu culture, art and Tjukurpa stories."],
  ["Longitude 131°","stay",4.8,"$$$$","Longitude 131°","rest,bfast,lunch,dinner,bar,pool,spa,view,tours","Luxury tented pavilions facing Uluru."],
  ["Sails in the Desert","stay",4.4,"$$$","","pool,spa,rest,bfast,dinner,bar,wifi,park","Ayers Rock Resort's top hotel with a big pool."]
]},

{ id:"kakadu", name:"Kakadu", state:"nt", lat:-12.67, lon:132.83, council:"West Arnhem Region", wiki:"Kakadu National Park",
  blurb:"65,000 years of culture, rock art, waterfalls and wetlands full of birds and crocs.", places:[
  ["Ubirr Rock Art","sight",4.9,"$$","Ubirr","walk,view,tours,wc,park","Ancient rock art and sunset over the floodplains."],
  ["Yellow Water Cruise","zoo",4.8,"$$$","Yellow Water","tours,view,book,bfast","Crocodiles and birdlife at sunrise."],
  ["Burrungkuy (Nourlangie)","sight",4.8,"$$","Nourlangie Rock","walk,view,tours,wc","Lightning Man rock art gallery."],
  ["Jim Jim Falls","nature",4.8,"$$","Jim Jim Falls","walk,swim,view","200 m plunge waterfall (4WD, dry season)."],
  ["Gunlom Falls","nature",4.8,"$$","Gunlom Falls","swim,walk,view,wc,picnic","Infinity pool at the top of the falls."]
]},

{ id:"alice-springs", name:"Alice Springs & Red Centre", state:"nt", lat:-23.70, lon:133.88, council:"Alice Springs Town Council", wiki:"Alice Springs",
  blurb:"Outback town with Aboriginal art, gorges, the Flying Doctor and Kings Canyon.", places:[
  ["Alice Springs Desert Park","zoo",4.7,"$$","Alice Springs Desert Park","kids,walk,cafe,shop,acc,wc,night","Desert habitats, birds of prey and nocturnal house."],
  ["West MacDonnell Ranges","nature",4.8,"Free","West MacDonnell National Park","free,walk,swim,view,picnic,wc","Ormiston Gorge, Ellery Creek and the Larapinta Trail."],
  ["Standley Chasm","nature",4.6,"$","Standley Chasm","walk,cafe,view,wc,park","Glowing red cleft at midday."],
  ["Royal Flying Doctor Service Base","museum",4.6,"$","Royal Flying Doctor Service","tours,cafe,shop,kids,acc","Story of the outback's air ambulance."],
  ["Kings Canyon Rim Walk","nature",4.9,"$$","Kings Canyon (Northern Territory)","walk,view,wc","Lost City domes and the Garden of Eden."]
]},

{ id:"katherine", name:"Katherine & Litchfield", state:"nt", lat:-14.47, lon:132.26, council:"Katherine Town Council", wiki:"Nitmiluk National Park",
  blurb:"Gorges, hot springs and waterfall plunge pools.", places:[
  ["Nitmiluk Gorge Cruise","nature",4.8,"$$","Nitmiluk National Park","tours,swim,cafe,view,book","13 sandstone gorges by boat or canoe."],
  ["Katherine Hot Springs","pool",4.5,"Free","Katherine Hot Springs","free,swim,wc,picnic","Warm natural thermal pools by the river."],
  ["Leliyn (Edith Falls)","nature",4.8,"Free","Edith Falls","free,swim,walk,cafe,wc","Huge plunge pool with a kiosk."],
  ["Wangi Falls (Litchfield)","nature",4.7,"Free","Wangi Falls","free,swim,walk,cafe,picnic,wc","Twin falls into a swimming hole."],
  ["Buley Rockhole","nature",4.7,"Free","Litchfield National Park","free,swim,walk,wc","Cascading rock pools for lazy dips."]
]},

/* ====================== AUSTRALIAN CAPITAL TERRITORY ==================== */
{ id:"canberra", name:"Canberra", state:"act", lat:-35.28, lon:149.13, council:"ACT Government", wiki:"Canberra",
  blurb:"Free national institutions, lake trails and deep-space tracking.", places:[
  ["Australian War Memorial","museum",4.8,"Free","Australian War Memorial","free,tours,cafe,shop,acc,park,wc","Moving memorial and museum — Last Post Ceremony daily."],
  ["Parliament House","sight",4.6,"Free","Parliament House, Canberra","free,tours,cafe,acc,view,park,shop","Walk on the grass roof above Australia's parliament."],
  ["National Gallery of Australia","museum",4.6,"Free","National Gallery of Australia","free,cafe,shop,acc,garden,tours","Blue Poles, Aboriginal Memorial and sculpture garden."],
  ["Questacon","planet",4.6,"$$","Questacon","kids,cafe,shop,acc,wc,park","National science centre with 200+ hands-on exhibits."],
  ["National Museum of Australia","museum",4.5,"Free","National Museum of Australia","free,kids,cafe,acc,shop,park","Peninsula museum on Lake Burley Griffin."],
  ["Australian National Botanic Gardens","garden",4.7,"Free","Australian National Botanic Gardens","free,walk,cafe,picnic,tours,acc,wc","The world's largest living collection of native flora."],
  ["National Zoo & Aquarium","zoo",4.5,"$$","National Zoo & Aquarium","kids,cafe,shop,tours,stay,acc,park","Big cat encounters and the Jamala Wildlife Lodge."],
  ["Canberra Deep Space Communication Complex","planet",4.7,"Free","Canberra Deep Space Communication Complex","free,cafe,kids,acc,park,view","NASA tracking station — real moon rock on display."],
  ["Mount Stromlo Observatory","planet",4.5,"Free","Mount Stromlo Observatory","free,cafe,view,walk,park","Historic observatory and mountain-bike trails."],
  ["Tidbinbilla Nature Reserve","zoo",4.7,"$","Tidbinbilla Nature Reserve","walk,kids,picnic,bbq,wc,park","Platypus, koalas and emus in the wild."],
  ["Lake Burley Griffin","nature",4.6,"Free","Lake Burley Griffin","free,walk,picnic,bbq,swim,view,pets","Cycle the 40 km lake loop or hire a paddleboat."],
  ["Canberra Olympic Pool","pool",4.4,"$","","swim,kids,acc,wc,out","Heated outdoor 50 m pool in Civic."],
  ["Aubergine","food",4.7,"$$$$","","dinner,book,veg,bar","Canberra's top degustation restaurant."],
  ["Pialligo Estate","wine",4.5,"$$$","","wine,lunch,dinner,rest,garden,view,park","Farmhouse restaurant, smokehouse and vineyard."],
  ["Ovolo Nishi","stay",4.6,"$$$","","rest,bfast,bar,wifi,gym,acc","Design hotel with a sculptural timber staircase."]
]}
];
