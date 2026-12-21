/* =========================================================================
   Southerly — extra suburbs, councils & regional areas for every state.
   Loaded after data.js; pushes into REGIONS. Same place tuple format:
   [name, category, rating, price, wikipediaTitle, amenities, description]
   `parent` nests a suburb/council under a metro area (drill-down on the map).
   ========================================================================= */
REGIONS.push(

/* =============================== VICTORIA =============================== */
{ id:"carlton", name:"Carlton", parent:"greater-melbourne", state:"vic", lat:-37.80, lon:144.967, council:"City of Melbourne", wiki:"Carlton, Victoria",
  blurb:"Melbourne's Little Italy — Lygon Street espresso, gelato and leafy university streets.", places:[
  ["Lygon Street","sight",4.4,"Free","Lygon Street","free,cafe,lunch,dinner,night,pt,out","Italian restaurants, pasticcerias and late-night gelato."],
  ["Brunetti Classico","food",4.4,"$","","cafe,bfast,lunch,out,kids","Iconic Italian café and cake counter on Faraday Street."],
  ["King & Godfree","food",4.5,"$$","","cafe,lunch,dinner,bar,view,night","Historic Italian deli with a rooftop bar overlooking Lygon St."],
  ["Carlton Baths","pool",4.3,"$","","swim,gym,kids,wc,out","Heated outdoor 25 m pool and community centre."],
  ["Princes Park","nature",4.6,"Free","Princes Park, Carlton North","free,walk,pets,picnic,bbq,wc","3.2 km running loop and sports ovals."]
]},
{ id:"southbank", name:"Southbank & Docklands", parent:"greater-melbourne", state:"vic", lat:-37.823, lon:144.955, council:"City of Melbourne", wiki:"Southbank, Victoria",
  blurb:"Riverside arts precinct, the Melbourne Star and waterfront dining.", places:[
  ["Arts Centre Melbourne","sight",4.7,"$$","Arts Centre Melbourne","event,tours,bar,cafe,acc,pt,shop","Theatres beneath the famous spire — opera, ballet and musicals."],
  ["Southbank Promenade","sight",4.5,"Free","Southbank Promenade","free,walk,rest,bar,night,view,acc,pt","Riverside walk with fire shows outside Crown each evening."],
  ["Melbourne Star Observation Wheel","sight",4.3,"$$","Melbourne Star","view,kids,acc,cafe","120 m giant wheel at Docklands."],
  ["ACCA","museum",4.4,"Free","Australian Centre for Contemporary Art","free,acc,shop","Rust-red sculptural gallery of contemporary art."],
  ["Rockpool Bar & Grill Melbourne","food",4.5,"$$$$","","dinner,lunch,bar,book","Dry-aged steaks and a legendary wine list at Crown."]
]},
{ id:"richmond-vic", name:"Richmond", parent:"greater-melbourne", state:"vic", lat:-37.82, lon:145.0, council:"City of Yarra", wiki:"Richmond, Victoria",
  blurb:"Little Saigon on Victoria Street, Bridge Road outlets and pub culture near the MCG.", places:[
  ["Victoria Street (Little Saigon)","sight",4.4,"Free","Victoria Street, Melbourne","free,lunch,dinner,veg,pt,night","Pho, bánh xèo and Vietnamese grocers galore."],
  ["Minamishima","food",4.8,"$$$$","","dinner,book","Intimate omakase counter — some of Australia's best sushi."],
  ["Burnley Gardens","garden",4.6,"Free","Burnley Gardens","free,walk,picnic,wc","Historic horticultural gardens by the Yarra."],
  ["Bridge Road","sight",4.2,"Free","Bridge Road, Melbourne","free,cafe,lunch,dinner,bar,pt","Fashion outlets, cafés and pubs."]
]},
{ id:"hawthorn", name:"Hawthorn, Kew & Camberwell", parent:"greater-melbourne", state:"vic", lat:-37.825, lon:145.04, council:"City of Boroondara", wiki:"Hawthorn, Victoria",
  blurb:"Leafy eastern suburbs — Sunday market, art deco cinema and a historic boathouse.", places:[
  ["Camberwell Sunday Market","market",4.5,"$","Camberwell Market","bfast,shop,park,kids,pets","Melbourne's best vintage & second-hand market."],
  ["Studley Park Boathouse","food",4.4,"$$","Studley Park Boathouse","bfast,lunch,dinner,cafe,out,view,kids,park","1863 boathouse café — hire a rowboat on the Yarra."],
  ["Rivoli Cinemas","sight",4.6,"$","Rivoli Cinemas","event,acc,cafe,night","Restored art deco cinema in Camberwell Junction."],
  ["Hawthorn Aquatic & Leisure Centre","pool",4.2,"$","","swim,gym,kids,acc,wc,park","Indoor pools, gym and kids' program."],
  ["Glenferrie Road","sight",4.3,"Free","","free,cafe,lunch,dinner,bar,pt","Café-lined shopping strip near Swinburne Uni."]
]},
{ id:"box-hill", name:"Box Hill", parent:"greater-melbourne", state:"vic", lat:-37.819, lon:145.122, council:"City of Whitehorse", wiki:"Box Hill, Victoria",
  blurb:"Melbourne's eastern Asian food hub with bushland sanctuaries nearby.", places:[
  ["Box Hill Central dining precinct","food",4.3,"$","","lunch,dinner,veg,pt,acc","Dumplings, hot pot and Malaysian hawker fare."],
  ["Blackburn Lake Sanctuary","nature",4.7,"Free","Blackburn Lake Sanctuary","free,walk,pets,picnic,wc","Bushland lake loop with birdlife."],
  ["Box Hill Gardens","garden",4.4,"Free","","free,walk,kids,picnic,wc","Playground and gardens beside the shopping centre."],
  ["Aqualink Box Hill","pool",4.2,"$","","swim,gym,spa,kids,acc,wc,park","50 m pool, leisure pool and water slides."]
]},
{ id:"glen-waverley", name:"Glen Waverley", parent:"greater-melbourne", state:"vic", lat:-37.878, lon:145.165, council:"City of Monash", wiki:"Glen Waverley, Victoria",
  blurb:"Kingsway's buzzing Asian eateries, Jells Park and Monash Aquatic.", places:[
  ["Kingsway dining strip","food",4.4,"$","","lunch,dinner,veg,night,pt","Dozens of Chinese, Korean and Malaysian restaurants."],
  ["Jells Park","nature",4.6,"Free","Jells Park","free,walk,picnic,bbq,kids,pets,cafe,wc","Lake, wetlands and cycle paths."],
  ["Monash Aquatic & Recreation Centre","pool",4.3,"$","","swim,gym,spa,kids,acc,wc,park","Indoor & outdoor pools with slides."],
  ["The Glen","sight",4.3,"Free","","free,lunch,dinner,cafe,acc,park","Revamped shopping centre with a large dining precinct."]
]},
{ id:"dandenong-city", name:"Dandenong", parent:"greater-melbourne", state:"vic", lat:-37.987, lon:145.215, council:"City of Greater Dandenong", wiki:"Dandenong, Victoria",
  blurb:"Melbourne's most multicultural hub — markets, Afghan bazaar and a brand-new aquatic centre.", places:[
  ["Dandenong Market","market",4.4,"Free","Dandenong Market","free,bfast,lunch,veg,park,wc","Huge produce market since 1866."],
  ["Afghan Bazaar Cultural Precinct","sight",4.4,"Free","","free,lunch,dinner,veg,shop","Afghan restaurants, bakeries and rug stores on Thomas St."],
  ["Dandenong Oasis","pool",4.5,"$","","swim,gym,spa,kids,acc,wc,park,cafe","Modern aquatic and wellness centre."],
  ["Dandenong Police Paddocks Reserve","nature",4.5,"Free","","free,walk,pets,picnic,wc","Large bushland reserve with trails."]
]},
{ id:"sunshine", name:"Sunshine & St Albans", parent:"greater-melbourne", state:"vic", lat:-37.788, lon:144.832, council:"Brimbank City Council", wiki:"Sunshine, Victoria",
  blurb:"Vietnamese eats on Hampshire Road and volcanic landscapes along the Maribyrnong.", places:[
  ["Hampshire Road eateries","food",4.3,"$","","lunch,dinner,veg,pt","Cheap and cheerful Vietnamese and African eats."],
  ["Brimbank Park","nature",4.5,"Free","Brimbank Park","free,walk,picnic,bbq,cafe,pets,wc","River valley park with a café and trails."],
  ["Organ Pipes National Park","nature",4.6,"Free","Organ Pipes National Park","free,walk,picnic,wc,park","Basalt columns formed by ancient lava flows."],
  ["Overnewton Castle","sight",4.4,"$","Overnewton Castle","tours,event,park","1849 gothic mansion in Keilor."]
]},
{ id:"werribee", name:"Werribee & Point Cook", parent:"greater-melbourne", state:"vic", lat:-37.90, lon:144.66, council:"City of Wyndham", wiki:"Werribee, Victoria",
  blurb:"African safari zoo, a grand mansion, rose gardens and the RAAF Museum.", places:[
  ["Werribee Open Range Zoo","zoo",4.5,"$$","Werribee Open Range Zoo","kids,tours,cafe,shop,acc,park,wc","Safari bus through rhinos, giraffes and zebras."],
  ["Werribee Park Mansion","sight",4.6,"$","Werribee Park","tours,walk,picnic,cafe,park,wc","60-room 1870s Italianate mansion."],
  ["Victoria State Rose Garden","garden",4.6,"Free","Victoria State Rose Garden","free,walk,picnic,park,wc","5,000 roses in a Tudor-rose layout."],
  ["Shadowfax Winery","wine",4.5,"$$","","wine,lunch,rest,park","Cellar door and pizza at Werribee Park."],
  ["RAAF Museum Point Cook","museum",4.7,"Free","RAAF Museum","free,kids,acc,park,shop,wc","Historic aircraft and flying displays."],
  ["Mansion Hotel & Spa","stay",4.3,"$$$","","pool,spa,gym,rest,bfast,dinner,bar,wifi,park","Hotel in the mansion grounds with day spa."]
]},
{ id:"frankston", name:"Frankston", parent:"greater-melbourne", state:"vic", lat:-38.14, lon:145.12, council:"Frankston City Council", wiki:"Frankston, Victoria",
  blurb:"Gateway to the peninsula — sandy beach, waterfront pier and a sculpture park.", places:[
  ["Frankston Beach & Pier","beach",4.5,"Free","Frankston, Victoria","free,swim,walk,cafe,kids,wc,park","Patrolled bay beach with a long pier."],
  ["McClelland Sculpture Park+Gallery","museum",4.7,"Free","McClelland Sculpture Park+Gallery","free,walk,cafe,acc,park,wc","16 ha of bushland with 100+ sculptures."],
  ["PARC Frankston","pool",4.3,"$","","swim,gym,spa,kids,acc,wc,park,cafe","Peninsula Aquatic Recreation Centre with wave pool."],
  ["Frankston Waterfront","sight",4.4,"Free","","free,walk,picnic,bbq,kids,cafe,wc","Foreshore with playgrounds and summer events."]
]},
{ id:"brighton-vic", name:"Brighton & Sandringham", parent:"greater-melbourne", state:"vic", lat:-37.906, lon:144.99, council:"Bayside City Council", wiki:"Brighton, Victoria",
  blurb:"Colourful bathing boxes, sea baths and clifftop coastal trails.", places:[
  ["Brighton Bathing Boxes","sight",4.6,"Free","Brighton Bathing Boxes","free,view,walk,swim,park","82 colourful Victorian-era beach huts."],
  ["Middle Brighton Sea Baths","pool",4.5,"$","","swim,cafe,rest,view,wc","Historic sea baths with a café and restaurant."],
  ["Ricketts Point Marine Sanctuary","beach",4.7,"Free","Ricketts Point Marine Sanctuary","free,swim,walk,cafe,view","Snorkelling reef and rock pools in Beaumaris."],
  ["Half Moon Bay","beach",4.6,"Free","Half Moon Bay, Victoria","free,swim,view,cafe,park","Sheltered bay with the scuttled HMVS Cerberus."]
]},
{ id:"northcote", name:"Northcote & Thornbury", parent:"greater-melbourne", state:"vic", lat:-37.77, lon:145.0, council:"City of Darebin", wiki:"Northcote, Victoria",
  blurb:"Live music, craft beer and parklands along Merri Creek and the Darebin.", places:[
  ["High Street Northcote","sight",4.4,"Free","","free,cafe,bar,night,lunch,dinner,veg,pt","Bars, vintage shops and multicultural eats."],
  ["Northcote Social Club","sight",4.6,"$","Northcote Social Club","event,bar,night,lunch","Beloved band room and beer garden."],
  ["Darebin Parklands","nature",4.6,"Free","Darebin Parklands","free,walk,pets,picnic,wc","Former quarry turned bushland reserve."],
  ["Northcote Aquatic & Recreation Centre","pool",4.3,"$","","swim,gym,spa,kids,acc,wc","Newly rebuilt indoor & outdoor pools."],
  ["Westgarth Cinema","sight",4.6,"$","Westgarth Theatre","event,bar,acc,night","1920s single-screen picture palace."]
]},
{ id:"heidelberg", name:"Heidelberg, Bulleen & Eltham", parent:"greater-melbourne", state:"vic", lat:-37.75, lon:145.08, council:"Banyule, Manningham & Nillumbik", wiki:"Heide Museum of Modern Art",
  blurb:"The Heidelberg School landscapes, Heide's modernist art and Montsalvat's artist colony.", places:[
  ["Heide Museum of Modern Art","museum",4.6,"$","Heide Museum of Modern Art","cafe,lunch,walk,garden,shop,acc,park","Modernist home, sculpture park and kitchen garden."],
  ["Montsalvat","sight",4.6,"$","Montsalvat","tours,cafe,event,garden,park","1930s artists' colony with mud-brick halls."],
  ["Yarra Flats Park","nature",4.6,"Free","","free,walk,pets,picnic,bbq,wc","Billabongs and river trails beloved of the Heidelberg painters."],
  ["Banyule Flats Reserve","nature",4.5,"Free","","free,walk,pets,wc","Wetlands with superb birdwatching."]
]},

{ id:"geelong", name:"Geelong & Bellarine", state:"vic", lat:-38.15, lon:144.36, council:"City of Greater Geelong", wiki:"Geelong",
  blurb:"Bay waterfront with painted bollards, a historic swimming enclosure and Bellarine wineries.", places:[
  ["Geelong Waterfront & Baywalk Bollards","sight",4.6,"Free","Geelong Waterfront","free,walk,kids,cafe,rest,view,acc","100+ painted bollards along the foreshore."],
  ["Eastern Beach Swimming Enclosure","pool",4.6,"Free","Eastern Beach, Geelong","free,swim,kids,cafe,wc,bbq","Art deco 1930s bay enclosure with a diving tower."],
  ["Geelong Botanic Gardens","garden",4.6,"Free","Geelong Botanic Gardens","free,walk,picnic,cafe,wc","Historic gardens on Eastern Park."],
  ["Geelong Gallery","museum",4.5,"Free","Geelong Gallery","free,acc,shop,cafe","One of Australia's oldest regional galleries."],
  ["Adventure Park Geelong","fun",4.3,"$$","Adventure Park Geelong","kids,swim,cafe,park,wc","Victoria's biggest water park."],
  ["Jack Rabbit Vineyard","wine",4.5,"$$","","wine,lunch,dinner,rest,view,park","Bay-view restaurant on the Bellarine."],
  ["Queenscliff","sight",4.6,"Free","Queenscliff, Victoria","free,walk,cafe,rest,stay,view","Grand Victorian hotels and the Fort Queenscliff."]
]},
{ id:"daylesford", name:"Daylesford & Macedon Ranges", state:"vic", lat:-37.34, lon:144.14, council:"Hepburn Shire", wiki:"Daylesford, Victoria",
  blurb:"Spa country — mineral springs, bathhouses, lakeside dining and Hanging Rock.", places:[
  ["Hepburn Bathhouse & Spa","pool",4.4,"$$","Hepburn Bathhouse & Spa","swim,spa,book,park,wc","Mineral spring bathing pools in a historic bathhouse."],
  ["Lake House Daylesford","food",4.6,"$$$$","","lunch,dinner,bfast,stay,bar,wine,view,book","Lakeside dining institution with spa suites."],
  ["Lake Daylesford","nature",4.6,"Free","Lake Daylesford","free,walk,picnic,cafe,pets","Lakeside loop, boathouse café and springs."],
  ["Wombat Hill Botanic Gardens","garden",4.6,"Free","Wombat Hill Botanic Gardens","free,walk,picnic,cafe,view","Hilltop gardens with a lookout tower."],
  ["Hanging Rock","nature",4.6,"$","Hanging Rock, Victoria","walk,view,picnic,cafe,park,wc","Volcanic formation made famous by the 1975 film."],
  ["Convent Gallery","museum",4.4,"$","","cafe,lunch,garden,shop","Restored convent with galleries and gardens."]
]},
{ id:"bright", name:"Bright & High Country", state:"vic", lat:-36.73, lon:146.96, council:"Alpine Shire", wiki:"Bright, Victoria",
  blurb:"Autumn colours, rail trails, Mount Buffalo and the King Valley's prosecco road.", places:[
  ["Mount Buffalo National Park","nature",4.8,"Free","Mount Buffalo National Park","free,walk,view,picnic,wc,park","Granite plateau with gorge lookouts."],
  ["Murray to Mountains Rail Trail","nature",4.8,"Free","Murray to Mountains Rail Trail","free,walk,view,cafe","100 km sealed cycle trail through valleys."],
  ["Bright Brewery","food",4.5,"$$","Bright Brewery","lunch,dinner,bar,kids,out,tours","Riverside brewpub at the foot of the mountains."],
  ["Brown Brothers Milawa","wine",4.6,"$$","Brown Brothers","wine,lunch,rest,garden,park","Family winery since 1889 with Patricia's Table."],
  ["Mount Hotham","nature",4.6,"$$","Mount Hotham","walk,view,stay,rest","Alpine village — skiing in winter, hiking in summer."]
]},
{ id:"echuca", name:"Echuca-Moama", state:"vic", lat:-36.13, lon:144.75, council:"Shire of Campaspe", wiki:"Echuca",
  blurb:"Paddle-steamer capital of the Murray River.", places:[
  ["Port of Echuca Discovery Centre","museum",4.5,"$","Port of Echuca","tours,kids,shop,acc","Historic red-gum wharf and steam engines."],
  ["Paddle Steamer Cruise","sight",4.6,"$$","PS Adelaide","tours,view,kids,lunch","Cruise the Murray on a century-old paddle steamer."],
  ["Murray River Beaches","beach",4.5,"Free","Murray River","free,swim,picnic,bbq,pets","Sandy river beaches and red-gum forests."]
]},
{ id:"mildura", name:"Mildura", state:"vic", lat:-34.19, lon:142.16, council:"Mildura Rural City Council", wiki:"Mildura",
  blurb:"Sunraysia's oasis — citrus groves, Murray cruises and outback Mungo nearby.", places:[
  ["Mungo National Park","nature",4.8,"$","Mungo National Park","tours,walk,view,wc","Walls of China dunes and 42,000-year-old human history."],
  ["Stefano's Restaurant","food",4.5,"$$$","","dinner,book,wine","Stefano de Pieri's Italian dining in the Grand Hotel cellar."],
  ["Mildura Arts Centre & Rio Vista","museum",4.5,"Free","Rio Vista","free,tours,garden,acc","Historic homestead and sculpture park."],
  ["Orange World","sight",4.4,"$","","tours,kids,shop,cafe","Citrus farm tours by tractor train."]
]},
{ id:"gippsland-lakes", name:"Gippsland Lakes", state:"vic", lat:-37.88, lon:147.98, council:"East Gippsland Shire", wiki:"Gippsland Lakes",
  blurb:"Australia's largest inland waterway, Ninety Mile Beach and the Buchan Caves.", places:[
  ["Lakes Entrance","beach",4.6,"Free","Lakes Entrance, Victoria","free,swim,walk,cafe,rest,kids,wc","Seaside town where the lakes meet Bass Strait."],
  ["Buchan Caves","nature",4.6,"$","Buchan Caves","tours,swim,picnic,wc,park","Limestone caves and a spring-fed pool."],
  ["Metung","sight",4.6,"Free","Metung, Victoria","free,rest,bar,view,swim","Waterfront village with the Metung Hotel."],
  ["Ninety Mile Beach","beach",4.7,"Free","Ninety Mile Beach","free,walk,view,swim","One of the world's longest uninterrupted beaches."]
]},

/* ============================ NEW SOUTH WALES =========================== */
{ id:"surry-hills", name:"Surry Hills & Darlinghurst", parent:"greater-sydney", state:"nsw", lat:-33.886, lon:151.212, council:"City of Sydney", wiki:"Surry Hills, New South Wales",
  blurb:"Terrace-lined streets packed with Sydney's best bakeries, bars and bistros.", places:[
  ["Bourke Street Bakery","food",4.5,"$","","bfast,lunch,cafe,veg","Cult sourdough and pork & fennel sausage rolls."],
  ["Porteño","food",4.6,"$$$","","dinner,bar,book,night","Argentinian wood-fired asado, lamb on the cross."],
  ["Brett Whiteley Studio","museum",4.6,"Free","Brett Whiteley Studio","free,shop","The artist's former studio and home."],
  ["Sydney Jewish Museum","museum",4.7,"$","Sydney Jewish Museum","tours,acc,cafe,shop","Moving Holocaust and Australian Jewish history."],
  ["Prince Alfred Park Pool","pool",4.5,"$","Prince Alfred Park Pool","swim,acc,cafe,wc,out","Outdoor 50 m pool under a grassy roof."],
  ["Crown Street","sight",4.4,"Free","Crown Street, Sydney","free,cafe,bar,lunch,dinner,night,pt","Boutiques, wine bars and restaurants."]
]},
{ id:"paddington-nsw", name:"Paddington & Watsons Bay", parent:"greater-sydney", state:"nsw", lat:-33.875, lon:151.24, council:"Woollahra Council", wiki:"Paddington, New South Wales",
  blurb:"Victorian terraces, Centennial Park, Saturday markets and harbourside fish & chips.", places:[
  ["Centennial Parklands","nature",4.8,"Free","Centennial Park, Sydney","free,walk,picnic,bbq,cafe,kids,pets,wc,event","360 ha of ponds, fig avenues and horse trails."],
  ["Paddington Markets","market",4.4,"Free","Paddington Markets","free,shop,lunch,veg","Saturday fashion, art and design market."],
  ["Paddington Reservoir Gardens","garden",4.6,"Free","Paddington Reservoir","free,walk","Sunken garden inside an 1866 reservoir."],
  ["Watsons Bay & The Gap","nature",4.7,"Free","Watsons Bay, New South Wales","free,walk,view,swim,rest,bar,pt","Clifftop walk and harbour-beach village."],
  ["Doyles on the Beach","food",4.3,"$$$","Doyles","lunch,dinner,view,out,kids","Fish & chips institution since 1885."],
  ["Camp Cove","beach",4.7,"Free","Camp Cove","free,swim,cafe,view","Calm harbour beach with city views."]
]},
{ id:"pyrmont", name:"Pyrmont, Ultimo & Glebe", parent:"greater-sydney", state:"nsw", lat:-33.873, lon:151.193, council:"City of Sydney", wiki:"Pyrmont, New South Wales",
  blurb:"Fish market, maritime museum, Powerhouse and bohemian Glebe.", places:[
  ["Sydney Fish Market","market",4.4,"$$","Sydney Fish Market","lunch,dinner,out,park,acc,wc","Southern hemisphere's largest seafood market."],
  ["Australian National Maritime Museum","museum",4.6,"$","Australian National Maritime Museum","kids,tours,cafe,shop,acc","Climb aboard a submarine and HMB Endeavour replica."],
  ["Powerhouse Museum","museum",4.5,"Free","Powerhouse Museum","free,kids,cafe,shop,acc,wc","Science, design and technology museum."],
  ["Glebe Markets","market",4.4,"Free","","free,lunch,shop,veg","Saturday vintage and food market."],
  ["Wentworth Park","nature",4.3,"Free","Wentworth Park","free,walk,pets,picnic","Park beside the greyhound track and light rail."]
]},
{ id:"cronulla", name:"Cronulla & Sutherland Shire", parent:"greater-sydney", state:"nsw", lat:-34.055, lon:151.154, council:"Sutherland Shire Council", wiki:"Cronulla, New South Wales",
  blurb:"Surf beaches, rock pools and the world's second-oldest national park.", places:[
  ["Royal National Park","nature",4.8,"$","Royal National Park","walk,swim,view,picnic,bbq,wc,park,cafe","Wedding Cake Rock, Figure Eight Pools and coastal track."],
  ["Cronulla Beach","beach",4.6,"Free","Cronulla Beach","free,swim,cafe,bar,wc,pt","Sydney's only beach reachable by train."],
  ["Cronulla Rock Pools","pool",4.6,"Free","","free,swim,wc,view","Ocean pools along the Esplanade walk."],
  ["Bundeena Ferry","sight",4.6,"$","Bundeena, New South Wales","view,pt,kids","Ferry ride to a village inside the national park."]
]},
{ id:"north-shore", name:"North Sydney & Chatswood", parent:"greater-sydney", state:"nsw", lat:-33.81, lon:151.2, council:"North Sydney & Willoughby Councils", wiki:"North Sydney",
  blurb:"Harbour views, a secret garden, Luna Park and Chatswood's food scene.", places:[
  ["Wendy Whiteley's Secret Garden","garden",4.8,"Free","Wendy Whiteley's Secret Garden","free,walk,picnic,view","Magical hand-built garden on Lavender Bay."],
  ["Luna Park Sydney","fun",4.3,"$$","Luna Park Sydney","kids,event,shop,view,wc,pt","1935 amusement park with harbour views."],
  ["Chatswood Mall Night Market","market",4.4,"Free","","free,dinner,veg,night,pt","Thursday night street food market."],
  ["Lane Cove National Park","nature",4.6,"$","Lane Cove National Park","walk,picnic,bbq,kids,wc,park","Riverside bushland, kayaking and camping."],
  ["The Concourse","sight",4.4,"Free","The Concourse","free,event,acc,cafe,pt","Concert hall, theatre and library."]
]},
{ id:"cabramatta", name:"Cabramatta", parent:"greater-sydney", state:"nsw", lat:-33.894, lon:150.937, council:"Fairfield City Council", wiki:"Cabramatta, New South Wales",
  blurb:"Sydney's Vietnamese food capital around Freedom Plaza.", places:[
  ["Freedom Plaza","sight",4.4,"Free","","free,lunch,dinner,veg,pt","Pailau gate, street food and Lunar New Year festivities."],
  ["Pho Tau Bay","food",4.4,"$","","lunch,dinner,bfast","Long-running pho institution."],
  ["Tan Viet Noodle House","food",4.4,"$","","lunch,dinner","Famous crispy chicken with egg noodles."],
  ["John Street food trail","food",4.3,"$","","lunch,dinner,veg,pt","Bánh mì, che desserts and fresh rice-paper rolls."]
]},
{ id:"penrith", name:"Penrith", parent:"greater-sydney", state:"nsw", lat:-33.751, lon:150.694, council:"Penrith City Council", wiki:"Penrith, New South Wales",
  blurb:"Olympic whitewater, river cruises and the foothills of the Blue Mountains.", places:[
  ["Penrith Whitewater Stadium","fun",4.6,"$$","Penrith Whitewater Stadium","swim,tours,kids,book,park","Raft the 2000 Olympic course."],
  ["Nepean Belle Paddlewheeler","sight",4.4,"$$","","tours,lunch,dinner,view","Cruise the Nepean Gorge."],
  ["Penrith Regional Gallery","museum",4.5,"Free","Penrith Regional Gallery","free,garden,cafe,acc","Gallery in a heritage homestead and garden."],
  ["Sydney International Regatta Centre","nature",4.5,"Free","Sydney International Regatta Centre","free,walk,picnic,bbq,park","Lakeside running loop and rowing."]
]},
{ id:"hornsby", name:"Hornsby & Ku-ring-gai", parent:"greater-sydney", state:"nsw", lat:-33.65, lon:151.17, council:"Hornsby Shire & Ku-ring-gai Councils", wiki:"Ku-ring-gai Chase National Park",
  blurb:"Bushland gorges, Aboriginal rock engravings and the Hawkesbury River.", places:[
  ["Ku-ring-gai Chase National Park","nature",4.8,"$","Ku-ring-gai Chase National Park","walk,view,swim,picnic,wc,park","West Head lookout and ancient rock engravings."],
  ["Berowra Waters Inn","food",4.6,"$$$$","Berowra Waters Inn","lunch,dinner,view,book","Riverside fine dining reached by boat."],
  ["Hornsby Aquatic Centre","pool",4.3,"$","","swim,gym,kids,acc,wc,park","Indoor pools and leisure facilities."],
  ["Brooklyn & Hawkesbury River","sight",4.6,"Free","Brooklyn, New South Wales","free,view,rest,tours","Oyster farms and the riverboat postman cruise."]
]},

{ id:"wollongong", name:"Wollongong & Illawarra", state:"nsw", lat:-34.42, lon:150.89, council:"City of Wollongong", wiki:"Wollongong",
  blurb:"Sea Cliff Bridge, ocean pools, the largest Buddhist temple in the southern hemisphere.", places:[
  ["Sea Cliff Bridge","sight",4.8,"Free","Sea Cliff Bridge","free,view,walk,park","Spectacular bridge hugging the escarpment."],
  ["Nan Tien Temple","sight",4.7,"Free","Nan Tien Temple","free,tours,cafe,veg,garden,park,wc","Peaceful temple with a vegetarian restaurant."],
  ["Bald Hill Lookout","sight",4.8,"Free","Bald Hill (New South Wales)","free,view,cafe,park","Hang-gliders and coastal panoramas."],
  ["Wollongong Continental Pool","pool",4.5,"Free","","free,swim,wc,view","Heated ocean-side pool by the lighthouse."],
  ["Wollongong Botanic Garden","garden",4.6,"Free","Wollongong Botanic Garden","free,walk,picnic,kids,wc","27 ha of themed gardens."],
  ["Symbio Wildlife Park","zoo",4.5,"$$","Symbio Wildlife Park","kids,cafe,picnic,acc,park,wc","Koala and kangaroo encounters."]
]},
{ id:"port-macquarie", name:"Port Macquarie", state:"nsw", lat:-31.43, lon:152.91, council:"Port Macquarie-Hastings Council", wiki:"Port Macquarie",
  blurb:"Koala hospital, rainforest boardwalks and a coastal walk linking eight beaches.", places:[
  ["Koala Hospital","zoo",4.7,"Free","Koala Hospital, Port Macquarie","free,tours,kids,shop,acc","See rescued koalas being cared for."],
  ["Port Macquarie Coastal Walk","nature",4.8,"Free","","free,walk,view,swim","9 km walk past beaches and headlands."],
  ["Sea Acres Rainforest Centre","nature",4.6,"$","Sea Acres National Park","walk,tours,cafe,acc","1.3 km elevated rainforest boardwalk."],
  ["Town Beach","beach",4.6,"Free","","free,swim,picnic,bbq,kids,wc","Patrolled town beach."],
  ["Cassegrain Wines","wine",4.5,"$","","wine,lunch,rest,park","Cellar door and restaurant."]
]},
{ id:"coffs-harbour", name:"Coffs Harbour", state:"nsw", lat:-30.30, lon:153.11, council:"City of Coffs Harbour", wiki:"Coffs Harbour",
  blurb:"The Big Banana, Dorrigo's rainforest skywalk and the Solitary Islands.", places:[
  ["Dorrigo National Park & Skywalk","nature",4.7,"Free","Dorrigo National Park","free,walk,view,cafe,wc,park","Rainforest walks and a canopy skywalk."],
  ["Muttonbird Island","nature",4.7,"Free","Muttonbird Island","free,walk,view","Breakwall walk to a shearwater colony."],
  ["Big Banana Fun Park","fun",4.3,"$","Big Banana","kids,cafe,shop,park,wc","Iconic big thing plus waterslides."],
  ["Jetty Beach","beach",4.6,"Free","Coffs Harbour Jetty","free,swim,walk,cafe,wc","Historic jetty and sheltered beach."]
]},
{ id:"orange-mudgee", name:"Orange & Mudgee", state:"nsw", lat:-33.0, lon:149.4, council:"Orange City & Mid-Western Councils", wiki:"Orange, New South Wales",
  blurb:"High-altitude wine, food trails and historic gold towns.", places:[
  ["Mount Canobolas","nature",4.6,"Free","Mount Canobolas","free,walk,view,picnic","Extinct volcano with 360° views."],
  ["Orange Botanic Gardens","garden",4.6,"Free","Orange Botanic Gardens","free,walk,picnic,wc","Cool-climate gardens and ponds."],
  ["Charred Kitchen & Bar","food",4.6,"$$$","","dinner,lunch,bar,book,wine","Hatted local-produce dining in Orange."],
  ["Robert Stein Winery","wine",4.6,"$$","","wine,lunch,rest,museum","Riesling, Pipeclay Lane restaurant and a motorbike museum."],
  ["Logan Wines","wine",4.6,"$","","wine,view,park","Modern cellar door with sweeping vineyard views."]
]},
{ id:"snowy-mountains", name:"Snowy Mountains", state:"nsw", lat:-36.43, lon:148.33, council:"Snowy Monaro Regional Council", wiki:"Snowy Mountains",
  blurb:"Australia's highest peak, alpine villages and thermal springs.", places:[
  ["Mount Kosciuszko Summit Walk","nature",4.8,"$$","Mount Kosciuszko","walk,view,wc","13 km return walk to the roof of Australia."],
  ["Thredbo","sight",4.6,"$$","Thredbo, New South Wales","stay,rest,bar,walk,view,kids","Year-round alpine village with chairlifts."],
  ["Yarrangobilly Caves & Thermal Pool","pool",4.6,"$","Yarrangobilly Caves","swim,tours,walk,wc,park","27°C spring-fed pool and limestone caves."],
  ["Lake Jindabyne","nature",4.6,"Free","Lake Jindabyne","free,walk,swim,picnic,bbq","Lakeside trails and trout fishing."]
]},
{ id:"broken-hill", name:"Broken Hill", state:"nsw", lat:-31.95, lon:141.47, council:"City of Broken Hill", wiki:"Broken Hill",
  blurb:"Heritage-listed outback mining city with sculptures and Mad Max country.", places:[
  ["Living Desert Sculptures","sight",4.7,"$","Living Desert State Park","view,walk,park","Sandstone sculptures glowing at sunset."],
  ["Pro Hart Gallery","museum",4.5,"$","Pro Hart","shop,acc","Works by Broken Hill's most famous artist."],
  ["Royal Flying Doctor Service Base","museum",4.6,"$","Royal Flying Doctor Service","tours,shop,kids","Working base and museum at the airport."],
  ["Silverton & Mad Max Museum","sight",4.6,"$","Silverton, New South Wales","tours,shop,bar","Ghost town and film-set museum."]
]},

/* ============================== QUEENSLAND ============================== */
{ id:"fortitude-valley", name:"Fortitude Valley", parent:"brisbane", state:"qld", lat:-27.457, lon:153.035, council:"City of Brisbane", wiki:"Fortitude Valley, Queensland",
  blurb:"Brisbane's nightlife and James Street boutique precinct.", places:[
  ["James Street","sight",4.5,"Free","James Street, Brisbane","free,cafe,lunch,dinner,bar,shop,pt","Designer shopping and leafy dining."],
  ["Chinatown Mall","sight",4.2,"Free","Chinatown, Brisbane","free,lunch,dinner,night,veg,pt","Asian eateries and night markets."],
  ["Valley Pool","pool",4.5,"$","Valley Pool","swim,gym,acc,wc,cafe","Heritage 1926 outdoor 50 m pool."],
  ["The Triffid","sight",4.6,"$$","The Triffid","event,bar,night,out","WWII hangar turned live music venue."]
]},
{ id:"west-end", name:"West End & South Brisbane", parent:"brisbane", state:"qld", lat:-27.482, lon:153.01, council:"City of Brisbane", wiki:"West End, Queensland",
  blurb:"Bohemian cafés, Saturday markets and riverside parks.", places:[
  ["Davies Park Market","market",4.6,"Free","","free,bfast,lunch,veg,pets","Saturday morning market under the fig trees."],
  ["Boundary Street","sight",4.4,"Free","","free,cafe,bar,lunch,dinner,veg,night","Eclectic dining and live music."],
  ["Kurilpa Bridge","sight",4.6,"Free","Kurilpa Bridge","free,walk,view,acc","World's largest hybrid tensegrity bridge."],
  ["Musgrave Park","nature",4.2,"Free","Musgrave Park","free,picnic,event","Significant Aboriginal gathering place."]
]},
{ id:"new-farm", name:"New Farm", parent:"brisbane", state:"qld", lat:-27.467, lon:153.05, council:"City of Brisbane", wiki:"New Farm, Queensland",
  blurb:"Jacaranda-lined park, an arts powerhouse and riverside dining.", places:[
  ["New Farm Park","garden",4.7,"Free","New Farm Park","free,walk,picnic,bbq,kids,pets,wc","Rose gardens and purple jacarandas in spring."],
  ["Brisbane Powerhouse","sight",4.6,"Free","Brisbane Powerhouse","free,event,rest,bar,market,view","Power station turned arts centre with a farmers' market."],
  ["Chouquette","food",4.7,"$","","bfast,lunch,cafe","Authentic French bakery and patisserie."],
  ["Merthyr Village","sight",4.3,"Free","","free,cafe,lunch,dinner,pt","Village dining strip."]
]},
{ id:"redcliffe", name:"Redcliffe & Moreton Bay", parent:"brisbane", state:"qld", lat:-27.23, lon:153.11, council:"City of Moreton Bay", wiki:"Redcliffe, Queensland",
  blurb:"Seaside peninsula, free lagoon pool and island day trips to feed dolphins.", places:[
  ["Settlement Cove Lagoon","pool",4.6,"Free","","free,swim,kids,picnic,bbq,wc,acc","Free beachside lagoon pool."],
  ["Redcliffe Jetty","sight",4.5,"Free","Redcliffe Jetty","free,walk,view,cafe,market","Historic jetty and Sunday markets."],
  ["Tangalooma Island Resort","stay",4.3,"$$$","Tangalooma","pool,rest,bfast,lunch,dinner,bar,tours,kids,swim","Moreton Island resort with wild dolphin feeding."],
  ["Bribie Island","beach",4.6,"Free","Bribie Island","free,swim,walk,picnic,bbq,pets","Calm passage beaches and surf on the ocean side."]
]},
{ id:"ipswich", name:"Ipswich", parent:"brisbane", state:"qld", lat:-27.61, lon:152.76, council:"City of Ipswich", wiki:"Ipswich, Queensland",
  blurb:"Heritage railway workshops, a free zoo and Japanese gardens.", places:[
  ["The Workshops Rail Museum","museum",4.6,"$","The Workshops Rail Museum","kids,cafe,shop,acc,park","Interactive museum in historic rail workshops."],
  ["Queens Park Nature Centre","zoo",4.5,"Free","Queens Park, Ipswich","free,kids,picnic,cafe,wc","Free native animal zoo in heritage park."],
  ["Nerima Gardens","garden",4.6,"Free","","free,walk,picnic","Tranquil Japanese garden."],
  ["Ipswich Art Gallery","museum",4.4,"Free","Ipswich Art Gallery","free,kids,acc,shop","Family-friendly regional gallery."]
]},
{ id:"broadbeach", name:"Broadbeach", parent:"gold-coast", state:"qld", lat:-28.03, lon:153.43, council:"City of Gold Coast", wiki:"Broadbeach, Queensland",
  blurb:"Dining, casino and the patrolled sands of Kurrawa Beach.", places:[
  ["Kurrawa Beach","beach",4.6,"Free","","free,swim,wc,cafe,bbq,kids","Wide patrolled beach and surf club."],
  ["The Star Gold Coast","stay",4.4,"$$$","The Star Gold Coast","pool,spa,gym,rest,bfast,lunch,dinner,bar,night,wifi,park,event","Resort and casino with lagoon pool."],
  ["Kurrawa Park","nature",4.4,"Free","","free,picnic,bbq,kids,wc","Foreshore park with playgrounds."]
]},
{ id:"burleigh", name:"Burleigh Heads", parent:"gold-coast", state:"qld", lat:-28.09, lon:153.45, council:"City of Gold Coast", wiki:"Burleigh Heads, Queensland",
  blurb:"Laid-back surf village with headland trails and beachfront dining.", places:[
  ["Burleigh Pavilion","food",4.4,"$$","","lunch,dinner,bar,view,out","Beachfront bar and restaurant."],
  ["Jellurgal Cultural Centre","museum",4.6,"$","","tours,walk,shop","Aboriginal-led walks around the headland."],
  ["David Fleay Wildlife Park","zoo",4.6,"$","David Fleay Wildlife Park","kids,walk,acc,park,wc","Platypus, cassowaries and nocturnal house."],
  ["Tallebudgera Creek","beach",4.8,"Free","Tallebudgera Creek","free,swim,picnic,bbq,kids,wc","Crystal creek swimming beside the national park."]
]},
{ id:"coolangatta", name:"Coolangatta & Kirra", parent:"gold-coast", state:"qld", lat:-28.17, lon:153.54, council:"City of Gold Coast", wiki:"Coolangatta",
  blurb:"Snapper Rocks surf, calm Greenmount and the state border at Point Danger.", places:[
  ["Snapper Rocks","beach",4.7,"Free","Snapper Rocks","free,view,swim","World-famous point break."],
  ["Greenmount Beach","beach",4.7,"Free","","free,swim,kids,cafe,wc","Calm, family-friendly beach."],
  ["Point Danger","sight",4.7,"Free","Point Danger","free,view,walk,park","Lighthouse on the QLD-NSW border; whale watching."],
  ["Kirra Beach","beach",4.6,"Free","Kirra, Queensland","free,swim,cafe,wc","Legendary barrel wave and beachfront cafés."]
]},
{ id:"tamborine", name:"Tamborine Mountain", parent:"gold-coast", state:"qld", lat:-27.92, lon:153.19, council:"Scenic Rim Regional Council", wiki:"Tamborine Mountain",
  blurb:"Rainforest skywalk, glow worms, galleries and hinterland wineries.", places:[
  ["Tamborine Rainforest Skywalk","nature",4.6,"$","","walk,view,cafe,kids","Elevated walk through the canopy."],
  ["Glow Worm Caves Tamborine","nature",4.4,"$","","tours,kids,book","Purpose-built cave with thousands of glow worms."],
  ["Gallery Walk","sight",4.4,"Free","","free,cafe,lunch,shop","Boutiques, fudge shops and cafés."],
  ["Witches Falls Winery","wine",4.6,"$","","wine,picnic,park,view","Small-batch cellar door."]
]},

{ id:"toowoomba", name:"Toowoomba", state:"qld", lat:-27.56, lon:151.95, council:"Toowoomba Regional Council", wiki:"Toowoomba",
  blurb:"Garden City on the Great Dividing Range — Carnival of Flowers every September.", places:[
  ["Queens Park Botanic Gardens","garden",4.7,"Free","Queens Park, Toowoomba","free,walk,picnic,kids,wc","Heart of the Carnival of Flowers."],
  ["Ju Raku En Japanese Garden","garden",4.7,"Free","Ju Raku En","free,walk,picnic","Australia's largest traditional Japanese garden."],
  ["Picnic Point Lookout","sight",4.6,"Free","Picnic Point, Toowoomba","free,view,cafe,rest,walk,picnic","Escarpment views and a café."],
  ["Cobb+Co Museum","museum",4.6,"$","Cobb+Co Museum","kids,cafe,shop,acc","Australia's largest horse-drawn vehicle collection."]
]},
{ id:"hervey-bay", name:"Hervey Bay", state:"qld", lat:-25.29, lon:152.85, council:"Fraser Coast Regional Council", wiki:"Hervey Bay",
  blurb:"World's first whale heritage site and gateway to K'gari.", places:[
  ["Whale Watching Cruise","zoo",4.8,"$$$","Whale watching in Australia","tours,lunch,kids,book","Humpbacks rest here Jul–Nov."],
  ["Urangan Pier","sight",4.6,"Free","Urangan Pier","free,walk,view","868 m heritage pier."],
  ["WetSide Water Education Park","pool",4.5,"Free","","free,swim,kids,wc","Free beachside water park."]
]},
{ id:"bundaberg", name:"Bundaberg", state:"qld", lat:-24.87, lon:152.35, council:"Bundaberg Regional Council", wiki:"Bundaberg",
  blurb:"Turtle nesting at Mon Repos, rum distillery tours and the southern reef.", places:[
  ["Mon Repos Turtle Centre","zoo",4.7,"$$","Mon Repos Conservation Park","tours,night,kids,book","Watch loggerhead turtles nest and hatch."],
  ["Bundaberg Rum Distillery","sight",4.4,"$$","Bundaberg Rum","tours,bar,shop","Distillery tour and tasting."],
  ["Lady Elliot Island","nature",4.8,"$$$$","Lady Elliot Island","swim,tours,stay,rest","Eco-island with manta rays and turtles."]
]},
{ id:"mission-beach", name:"Mission Beach", state:"qld", lat:-17.87, lon:146.1, council:"Cassowary Coast Regional Council", wiki:"Mission Beach, Queensland",
  blurb:"Where rainforest meets the reef — cassowaries and skydiving onto the sand.", places:[
  ["Mission Beach","beach",4.7,"Free","Mission Beach, Queensland","free,swim,walk,cafe","14 km of palm-fringed sand."],
  ["Dunk Island","nature",4.6,"$$","Dunk Island","swim,walk,tours","Island day trips by water taxi."],
  ["Licuala Rainforest Walk","nature",4.6,"Free","","free,walk","Fan-palm forest — spot wild cassowaries."]
]},

/* ============================ SOUTH AUSTRALIA =========================== */
{ id:"north-adelaide", name:"North Adelaide", parent:"greater-adelaide", state:"sa", lat:-34.906, lon:138.595, council:"City of Adelaide", wiki:"North Adelaide",
  blurb:"Bluestone villas, a gothic cathedral and the city's best lookout.", places:[
  ["St Peter's Cathedral","sight",4.7,"Free","St Peter's Cathedral, Adelaide","free,tours,acc","Gothic revival cathedral overlooking Adelaide Oval."],
  ["Light's Vision","sight",4.6,"Free","","free,view","Colonel Light's statue with city views."],
  ["O'Connell Street","sight",4.4,"Free","","free,cafe,lunch,dinner,bar,pt","Pubs, bakeries and bistros."],
  ["Bonython Park","nature",4.4,"Free","Bonython Park","free,picnic,bbq,kids,wc","Riverside parkland and playground."]
]},
{ id:"norwood", name:"Norwood & The Parade", parent:"greater-adelaide", state:"sa", lat:-34.92, lon:138.63, council:"City of Norwood Payneham & St Peters", wiki:"Norwood, South Australia",
  blurb:"Adelaide's favourite café and shopping strip.", places:[
  ["The Parade","sight",4.5,"Free","The Parade, Norwood","free,cafe,lunch,dinner,bar,shop,pt","Leafy strip of cafés, pubs and boutiques."],
  ["Norwood Concert Hall","sight",4.5,"$$","","event,bar,acc","Concerts and comedy in a heritage hall."],
  ["Payneham Swimming Centre","pool",4.3,"$","","swim,kids,wc,out","Outdoor pools and water slides."],
  ["River Torrens Linear Park","nature",4.6,"Free","River Torrens Linear Park","free,walk,pets,picnic","30 km trail from the hills to the sea."]
]},
{ id:"port-adelaide", name:"Port Adelaide", parent:"greater-adelaide", state:"sa", lat:-34.846, lon:138.505, council:"City of Port Adelaide Enfield", wiki:"Port Adelaide",
  blurb:"Heritage port with museums, street art and a dolphin sanctuary.", places:[
  ["SA Maritime Museum","museum",4.5,"$","South Australian Maritime Museum","kids,shop,acc","Ships, lighthouse and maritime history."],
  ["National Railway Museum","museum",4.6,"$","National Railway Museum, Port Adelaide","kids,cafe,shop,acc,park","Australia's largest railway museum."],
  ["Dolphin Sanctuary Cruise","zoo",4.5,"$","Adelaide Dolphin Sanctuary","tours,kids,view","Spot resident dolphins in the Port River."],
  ["Fishermen's Wharf Market","market",4.2,"Free","","free,lunch,shop","Sunday market in a heritage shed."]
]},
{ id:"henley-beach", name:"Henley & Grange", parent:"greater-adelaide", state:"sa", lat:-34.92, lon:138.49, council:"City of Charles Sturt", wiki:"Henley Beach, South Australia",
  blurb:"Sunset jetties, Henley Square dining and golden gulf beaches.", places:[
  ["Henley Square & Jetty","beach",4.6,"Free","Henley Beach, South Australia","free,swim,cafe,rest,bar,kids,wc","Lively square on the sand with gelato and sunsets."],
  ["Grange Jetty","beach",4.6,"Free","Grange, South Australia","free,swim,walk,cafe,view","Historic jetty and kiosk."],
  ["West Beach Parks","nature",4.4,"Free","","free,walk,bbq,kids,wc","Dunes, golf and the Adelaide Shores precinct."]
]},
{ id:"clare-valley", name:"Clare Valley", state:"sa", lat:-33.83, lon:138.61, council:"Clare & Gilbert Valleys Council", wiki:"Clare Valley",
  blurb:"Riesling country — ride or walk between cellar doors on the Riesling Trail.", places:[
  ["Riesling Trail","nature",4.8,"Free","Riesling Trail","free,walk,wine,view","33 km rail trail linking wineries."],
  ["Sevenhill Cellars","wine",4.6,"$","Sevenhill Cellars","wine,tours,picnic,park","Jesuit winery founded in 1851."],
  ["Skillogalee","wine",4.6,"$$","","wine,lunch,rest,stay,out","Cottage restaurant amid the vines."],
  ["Pikes Wines","wine",4.5,"$$","","wine,lunch,rest,bar,park","Cellar door, brewery and Slate restaurant."]
]},
{ id:"fleurieu", name:"Victor Harbor & Fleurieu", state:"sa", lat:-35.55, lon:138.62, council:"City of Victor Harbor", wiki:"Victor Harbor, South Australia",
  blurb:"Horse-drawn tram to Granite Island, whale watching and rugged coastal parks.", places:[
  ["Granite Island & Horse Tram","sight",4.6,"$","Granite Island (South Australia)","walk,kids,view,tours,cafe","Ride the horse-drawn tram across the causeway."],
  ["Horseshoe Bay, Port Elliot","beach",4.7,"Free","Port Elliot, South Australia","free,swim,cafe,wc,kids","Sheltered curving bay."],
  ["Deep Creek Conservation Park","nature",4.7,"$","Deep Creek Conservation Park","walk,view,picnic,wc","Coastal hikes and kangaroos at dusk."],
  ["SA Whale Centre","museum",4.3,"$","","kids,shop,acc","Learn about southern right whales."]
]},
{ id:"coober-pedy", name:"Coober Pedy", state:"sa", lat:-29.01, lon:134.75, council:"District Council of Coober Pedy", wiki:"Coober Pedy",
  blurb:"Opal capital of the world where people live underground.", places:[
  ["Umoona Opal Mine & Museum","museum",4.5,"$","","tours,shop,stay","Underground home, mine and museum."],
  ["The Breakaways","nature",4.7,"$","Breakaways Reserve","view,walk","Painted desert mesas at sunset."],
  ["Underground Churches","sight",4.5,"Free","Coober Pedy","free,tours","Serbian Orthodox and Catacomb churches."],
  ["Desert Cave Hotel","stay",4.2,"$$$","","pool,rest,bfast,dinner,bar,wifi","Underground hotel rooms."]
]},
{ id:"mount-gambier", name:"Mount Gambier & Limestone Coast", state:"sa", lat:-37.83, lon:140.78, council:"City of Mount Gambier", wiki:"Mount Gambier, South Australia",
  blurb:"The Blue Lake, sunken gardens and Coonawarra cabernet.", places:[
  ["Blue Lake","nature",4.7,"Free","Blue Lake (South Australia)","free,view,walk,tours","Crater lake that turns cobalt every summer."],
  ["Umpherston Sinkhole","garden",4.7,"Free","Umpherston Sinkhole","free,walk,night","Sunken garden — possums at night."],
  ["Wynns Coonawarra Estate","wine",4.6,"$","Wynns Coonawarra Estate","wine,tours,shop,park","Historic triple-gabled winery on terra rossa soil."],
  ["Naracoorte Caves","nature",4.6,"$","Naracoorte Caves National Park","tours,kids,cafe,wc","UNESCO fossil caves."]
]},
{ id:"port-lincoln", name:"Port Lincoln & Eyre Peninsula", state:"sa", lat:-34.72, lon:135.86, council:"City of Port Lincoln", wiki:"Port Lincoln",
  blurb:"Cage-dive with great whites, swim with sea lions, eat Coffin Bay oysters.", places:[
  ["Shark Cage Diving","zoo",4.6,"$$$$","","tours,swim,lunch,book","Australia's only great white shark cage dives."],
  ["Coffin Bay Oyster Farm Tour","food",4.7,"$$","Coffin Bay, South Australia","tours,lunch,out,book","Wade out and shuck oysters at the farm."],
  ["Coffin Bay National Park","nature",4.7,"$","Coffin Bay National Park","walk,swim,view,wc","Emus, dunes and secluded beaches."]
]},

/* ========================== WESTERN AUSTRALIA =========================== */
{ id:"northbridge", name:"Northbridge & Mount Lawley", parent:"greater-perth", state:"wa", lat:-31.94, lon:115.86, council:"City of Perth & City of Vincent", wiki:"Northbridge, Western Australia",
  blurb:"Perth's nightlife and culture precinct, Beaufort Street bars and Hyde Park.", places:[
  ["Perth Cultural Centre","sight",4.5,"Free","Perth Cultural Centre","free,event,kids,acc,pt","Plaza linking museums, library and theatres."],
  ["PICA","museum",4.4,"Free","Perth Institute of Contemporary Arts","free,bar,event,acc","Contemporary art in an old school."],
  ["Hyde Park","nature",4.6,"Free","Hyde Park, Perth","free,walk,picnic,kids,wc","Plane trees, lakes and a playground."],
  ["Beaufort Street","sight",4.4,"Free","Beaufort Street, Perth","free,cafe,bar,lunch,dinner,night,pt","Bars, wine rooms and the art deco Astor Theatre."]
]},
{ id:"subiaco", name:"Subiaco & Bold Park", parent:"greater-perth", state:"wa", lat:-31.947, lon:115.82, council:"City of Subiaco", wiki:"Subiaco, Western Australia",
  blurb:"Boutique Rokeby Road and bushland lookouts to the ocean.", places:[
  ["Rokeby Road","sight",4.3,"Free","","free,cafe,lunch,dinner,bar,pt","Cafés, pubs and boutiques."],
  ["Bold Park & Reabold Hill","nature",4.6,"Free","Bold Park","free,walk,view,wc","Bushland boardwalk with ocean-to-city views."],
  ["Lake Monger","nature",4.5,"Free","Lake Monger","free,walk,pets,picnic,bbq","Black swans and skyline views."]
]},
{ id:"scarborough", name:"Scarborough & Trigg", parent:"greater-perth", state:"wa", lat:-31.894, lon:115.757, council:"City of Stirling", wiki:"Scarborough, Western Australia",
  blurb:"Surf beaches, a beachfront pool and sunset bars.", places:[
  ["Scarborough Beach","beach",4.6,"Free","Scarborough Beach, Western Australia","free,swim,cafe,bar,wc,kids","Surf beach with a revamped foreshore."],
  ["Scarborough Beach Pool","pool",4.5,"$","","swim,kids,view,cafe,wc","Year-round heated ocean-view pool."],
  ["Trigg Beach","beach",4.7,"Free","Trigg, Western Australia","free,swim,view,cafe,rest,wc","Surf break and clifftop dining."]
]},
{ id:"swan-valley", name:"Swan Valley", parent:"greater-perth", state:"wa", lat:-31.80, lon:116.0, council:"City of Swan", wiki:"Swan Valley",
  blurb:"Perth's oldest wine region — chocolate, breweries and wildlife 25 minutes from the city.", places:[
  ["Sandalford Wines","wine",4.5,"$$","Sandalford Wines","wine,lunch,rest,tours,event,park","Historic estate with restaurant and concerts."],
  ["Mandoon Estate","wine",4.5,"$$","","wine,lunch,dinner,rest,bar,kids,park","Winery, brewery and fine dining."],
  ["Caversham Wildlife Park","zoo",4.6,"$$","Caversham Wildlife Park","kids,cafe,shop,acc,park,wc","Pat kangaroos, wombats and koalas."],
  ["Feral Brewing","food",4.5,"$$","Feral Brewing Company","lunch,dinner,bar,kids,out","Award-winning brewpub."],
  ["Margaret River Chocolate Co (Swan Valley)","food",4.4,"$","","cafe,shop,kids,free,park","Free chocolate tastings."]
]},
{ id:"rockingham", name:"Rockingham", parent:"greater-perth", state:"wa", lat:-32.28, lon:115.73, council:"City of Rockingham", wiki:"Rockingham, Western Australia",
  blurb:"Little penguins, sea lions and wild dolphins on Perth's southern coast.", places:[
  ["Penguin Island","zoo",4.7,"$$","Penguin Island (Western Australia)","tours,swim,walk,kids","WA's largest little penguin colony."],
  ["Shoalwater Islands Marine Park","nature",4.6,"$$","Shoalwater Islands Marine Park","tours,swim,view","Kayak among sea lions."],
  ["Rockingham Beach","beach",4.5,"Free","","free,swim,cafe,rest,kids,bbq,wc","Calm foreshore beach and jetty."],
  ["Point Peron","beach",4.7,"Free","Point Peron","free,swim,walk,view","Snorkelling reefs and WWII bunkers."]
]},

{ id:"albany", name:"Albany & Great Southern", state:"wa", lat:-35.02, lon:117.88, council:"City of Albany", wiki:"Albany, Western Australia",
  blurb:"Anzac history, granite coastlines and the giant tingle trees of Denmark & Walpole.", places:[
  ["National Anzac Centre","museum",4.8,"$","National Anzac Centre","acc,view,shop,park","Moving interactive museum overlooking King George Sound."],
  ["The Gap & Natural Bridge","nature",4.8,"Free","Torndirrup National Park","free,view,walk,park,wc","Cantilevered platform 40 m above the surging ocean."],
  ["Albany's Historic Whaling Station","museum",4.6,"$$","Discovery Bay","kids,tours,cafe,zoo,shop","Last whaling station in Australia, now a wildlife park."],
  ["Greens Pool, Denmark","beach",4.8,"Free","William Bay National Park","free,swim,view,wc","Crystal-clear natural rock pool."],
  ["Valley of the Giants Tree Top Walk","nature",4.6,"$","Valley of the Giants","walk,view,acc,shop","40 m high walkway through tingle trees."]
]},
{ id:"kalgoorlie", name:"Kalgoorlie-Boulder", state:"wa", lat:-30.75, lon:121.47, council:"City of Kalgoorlie-Boulder", wiki:"Kalgoorlie",
  blurb:"Gold rush town with the giant Super Pit.", places:[
  ["Super Pit Lookout","sight",4.6,"Free","Fimiston Open Pit","free,view,park","Look into a 600 m deep gold mine."],
  ["Museum of the Goldfields","museum",4.6,"Free","WA Museum Kalgoorlie-Boulder","free,kids,view,acc","Gold vault and headframe lookout."],
  ["Hannans North Tourist Mine","museum",4.4,"$","","tours,kids,shop","Underground mining experience."]
]},
{ id:"kununurra", name:"Kununurra & East Kimberley", state:"wa", lat:-15.77, lon:128.74, council:"Shire of Wyndham–East Kimberley", wiki:"Kununurra, Western Australia",
  blurb:"Bungle Bungles, Lake Argyle and El Questro's gorges.", places:[
  ["Purnululu (Bungle Bungles)","nature",4.9,"$$","Purnululu National Park","walk,view,tours","Striped sandstone domes — fly over or hike in."],
  ["Lake Argyle","nature",4.7,"$$","Lake Argyle","swim,tours,view,stay,pool","Vast inland sea with an infinity pool."],
  ["El Questro Wilderness Park","nature",4.6,"$$","El Questro","swim,walk,stay,rest,tours","Gorges and Zebedee thermal springs."],
  ["Ord River Cruise","sight",4.7,"$$","Ord River","tours,view,dinner","Sunset cruise past freshwater crocs."]
]},
{ id:"geraldton", name:"Geraldton & Abrolhos", state:"wa", lat:-28.77, lon:114.61, council:"City of Greater Geraldton", wiki:"Geraldton",
  blurb:"Windsurfing capital and gateway to the Abrolhos Islands.", places:[
  ["HMAS Sydney II Memorial","sight",4.8,"Free","HMAS Sydney II Memorial","free,view,tours,park","Dome of 645 seagulls honouring the lost crew."],
  ["Houtman Abrolhos Islands","nature",4.7,"$$$$","Houtman Abrolhos","tours,swim,view","Coral islands and the Batavia shipwreck."],
  ["WA Museum Geraldton","museum",4.6,"Free","Western Australian Museum Geraldton","free,kids,acc,shop","Shipwreck galleries."]
]},

/* =============================== TASMANIA =============================== */
{ id:"battery-point", name:"Battery Point & Salamanca", parent:"hobart", state:"tas", lat:-42.89, lon:147.333, council:"City of Hobart", wiki:"Battery Point, Tasmania",
  blurb:"Georgian cottages, sandstone warehouses and waterfront bakeries.", places:[
  ["Arthur Circus","sight",4.6,"Free","Arthur Circus","free,walk","Ring of 1840s cottages around a village green."],
  ["Salamanca Arts Centre","museum",4.5,"Free","Salamanca Arts Centre","free,event,cafe,bar,shop","Galleries and studios in sandstone warehouses."],
  ["Jackman & McRoss","food",4.6,"$","","bfast,lunch,cafe","Beloved Battery Point bakery."],
  ["Kelly's Steps","sight",4.4,"Free","","free,walk","1839 sandstone steps linking Salamanca and Battery Point."]
]},
{ id:"north-hobart", name:"North Hobart", parent:"hobart", state:"tas", lat:-42.87, lon:147.315, council:"City of Hobart", wiki:"North Hobart, Tasmania",
  blurb:"Hobart's restaurant row on Elizabeth Street.", places:[
  ["State Cinema","sight",4.7,"$","State Cinema (Hobart)","event,bar,view,acc","Indie cinema with a rooftop screen."],
  ["Elizabeth Street restaurants","food",4.5,"$$","","lunch,dinner,bar,veg,night","Thai, Italian and modern Tasmanian dining."],
  ["Republic Bar & Café","sight",4.5,"$","","event,bar,night,dinner","Live music most nights."]
]},
{ id:"glenorchy", name:"Glenorchy & Berriedale", parent:"hobart", state:"tas", lat:-42.82, lon:147.27, council:"City of Glenorchy", wiki:"Glenorchy, Tasmania",
  blurb:"MONA's home peninsula, sculpture parks and the Cadbury factory.", places:[
  ["Moorilla Estate","wine",4.5,"$$","Moorilla","wine,lunch,dinner,rest,stay,view,museum","Winery and pavilions at MONA."],
  ["GASP! Glenorchy Art & Sculpture Park","museum",4.6,"Free","","free,walk,view,acc,park","Boardwalk sculpture trail on Elwick Bay."],
  ["Cadbury Visitor Centre","sight",4.0,"$","Cadbury Claremont","kids,shop,cafe,park","Chocolate tastings at Australia's oldest Cadbury factory."]
]},
{ id:"richmond-tas", name:"Richmond & Coal River Valley", parent:"hobart", state:"tas", lat:-42.735, lon:147.44, council:"Clarence & Southern Midlands", wiki:"Richmond, Tasmania",
  blurb:"Australia's oldest bridge, a convict gaol and cool-climate vineyards.", places:[
  ["Richmond Bridge","sight",4.6,"Free","Richmond Bridge","free,walk,picnic,view","Australia's oldest stone bridge (1823)."],
  ["Richmond Gaol","museum",4.4,"$","Richmond Gaol","tours,kids","Oldest intact gaol in Australia."],
  ["Puddleduck Vineyard","wine",4.6,"$","","wine,lunch,picnic,kids,pets","Family vineyard with ducks and cheese platters."],
  ["Frogmore Creek","wine",4.6,"$$","","wine,lunch,rest,view,museum","Restaurant and gallery overlooking Barilla Bay."]
]},
{ id:"huon-valley", name:"Huon Valley", state:"tas", lat:-43.03, lon:147.05, council:"Huon Valley Council", wiki:"Huon Valley",
  blurb:"Apple orchards, cider, a forest airwalk and thermal springs.", places:[
  ["Tahune Airwalk","nature",4.4,"$$","Tahune Forest Reserve","walk,view,cafe,acc,park","Steel walkway 50 m above the Huon River."],
  ["Hastings Caves & Thermal Springs","pool",4.5,"$","Hastings Caves State Reserve","swim,tours,picnic,wc,park","28°C thermal pool and dolomite caves."],
  ["Willie Smith's Apple Shed","food",4.5,"$$","","lunch,bar,museum,kids,shop,out","Organic cidery and apple museum."],
  ["Peppermint Bay","food",4.4,"$$","","lunch,dinner,bar,view,kids","Waterfront restaurant reached by cruise."]
]},
{ id:"strahan", name:"Strahan & West Coast", state:"tas", lat:-42.15, lon:145.33, council:"West Coast Council", wiki:"Strahan, Tasmania",
  blurb:"Gordon River wilderness, convict Sarah Island and a heritage rainforest railway.", places:[
  ["Gordon River Cruise","nature",4.7,"$$$","Gordon River","tours,lunch,view","World Heritage rivers and Sarah Island."],
  ["West Coast Wilderness Railway","sight",4.7,"$$$","West Coast Wilderness Railway","tours,view,kids,cafe","Rack-and-pinion steam train through rainforest."],
  ["The Ship That Never Was","sight",4.7,"$","The Ship That Never Was","event,kids","Australia's longest-running play."],
  ["Ocean Beach","beach",4.6,"Free","","free,view,walk","40 km wild beach with epic sunsets."]
]},
{ id:"north-west-tas", name:"Stanley & North-West Coast", state:"tas", lat:-40.76, lon:145.29, council:"Circular Head Council", wiki:"Stanley, Tasmania",
  blurb:"The Nut, tulip fields and penguins along Bass Strait.", places:[
  ["The Nut","nature",4.8,"$","The Nut (Tasmania)","walk,view,tours","Ancient volcanic plug — chairlift or walk up."],
  ["Highfield Historic Site","museum",4.5,"$","Highfield House","tours,view,picnic","1835 Van Diemen's Land Company homestead."],
  ["Table Cape Tulip Farm","garden",4.6,"$","Table Cape","walk,view,shop","Rainbow tulip fields in spring."],
  ["Lillico Beach Penguins","zoo",4.6,"Free","","free,night,view","Free penguin viewing platform near Devonport."]
]},
{ id:"maria-island", name:"Maria Island", state:"tas", lat:-42.65, lon:148.08, council:"Glamorgan–Spring Bay Council", wiki:"Maria Island",
  blurb:"Car-free island of wombats, painted cliffs and convict ruins.", places:[
  ["Painted Cliffs","nature",4.8,"$","Maria Island National Park","walk,view","Swirling sandstone patterns at low tide."],
  ["Darlington Probation Station","museum",4.6,"$","Darlington, Tasmania","walk,tours","UNESCO convict site."],
  ["Wombat spotting","zoo",4.9,"$","Maria Island","kids,walk","Wild wombats graze everywhere."]
]},

/* =========================== NORTHERN TERRITORY ========================= */
{ id:"darwin-city", name:"Darwin City", parent:"darwin", state:"nt", lat:-12.463, lon:130.843, council:"City of Darwin", wiki:"Darwin City, Northern Territory",
  blurb:"Deckchair cinema, WWII tunnels and the Smith Street Mall.", places:[
  ["Deckchair Cinema","sight",4.7,"$","Deckchair Cinema","event,night,bar,dinner,out","Open-air cinema under the stars."],
  ["WWII Oil Storage Tunnels","museum",4.4,"$","Darwin WWII Oil Storage Tunnels","tours,kids","Walk through wartime tunnels."],
  ["Bicentennial Park","nature",4.5,"Free","Bicentennial Park, Darwin","free,walk,view,picnic","Esplanade park with war memorials."],
  ["Smith Street Mall","sight",4.1,"Free","","free,cafe,lunch,shop,pt","Pedestrian mall with galleries and cafés."]
]},
{ id:"fannie-bay", name:"Fannie Bay & Parap", parent:"darwin", state:"nt", lat:-12.43, lon:130.835, council:"City of Darwin", wiki:"Fannie Bay, Northern Territory",
  blurb:"Saturday markets, sunset bars and the historic gaol.", places:[
  ["Parap Village Markets","market",4.6,"Free","","free,bfast,lunch,veg","Saturday laksa and tropical fruit smoothies."],
  ["East Point Reserve","nature",4.7,"Free","East Point Reserve","free,walk,picnic,bbq,swim,view","Wallabies, sunsets and a saltwater lake."],
  ["Darwin Ski Club","food",4.5,"$$","","dinner,bar,view,out,kids","Iconic beachside sunset bar."],
  ["Fannie Bay Gaol","museum",4.4,"Free","Fannie Bay Gaol","free,tours","Darwin's main prison 1883–1979."]
]},
{ id:"nightcliff", name:"Nightcliff & Casuarina", parent:"darwin", state:"nt", lat:-12.38, lon:130.85, council:"City of Darwin", wiki:"Nightcliff, Northern Territory",
  blurb:"Seaside jetty, Sunday markets and coastal trails.", places:[
  ["Nightcliff Jetty","sight",4.6,"Free","","free,view,walk","Sunset gathering spot."],
  ["Nightcliff Pool","pool",4.5,"$","","swim,kids,wc,view","Seaside 50 m outdoor pool."],
  ["Nightcliff Markets","market",4.4,"Free","","free,bfast,lunch,veg","Sunday morning market."],
  ["Casuarina Coastal Reserve","beach",4.5,"Free","Casuarina Coastal Reserve","free,walk,view,picnic","Long beach (swim only in dry season, stinger-free)."]
]},
{ id:"palmerston", name:"Palmerston", parent:"darwin", state:"nt", lat:-12.48, lon:130.98, council:"City of Palmerston", wiki:"Palmerston, Northern Territory",
  blurb:"Family water park, lagoons and croc encounters.", places:[
  ["Palmerston Water Park","pool",4.4,"Free","","free,swim,kids,wc","Free water slides and lagoon."],
  ["Crocodylus Park","zoo",4.4,"$$","Crocodylus Park","kids,tours,shop,park","Crocodile research and feeding shows."],
  ["Marlow Lagoon","nature",4.5,"Free","","free,picnic,bbq,kids,pets","Parkland with a water playground."]
]},
{ id:"mataranka", name:"Mataranka", state:"nt", lat:-14.93, lon:133.07, council:"Roper Gulf Region", wiki:"Mataranka, Northern Territory",
  blurb:"Crystal thermal springs in palm forest.", places:[
  ["Bitter Springs","pool",4.7,"Free","Bitter Springs, Northern Territory","free,swim,wc","Float down a turquoise thermal creek."],
  ["Mataranka Thermal Pool","pool",4.4,"Free","Mataranka Thermal Pool","free,swim,wc,park","34°C spring pool in palms."],
  ["Elsey National Park","nature",4.5,"Free","Elsey National Park","free,walk,swim,picnic","Roper River trails and camping."]
]},
{ id:"tennant-creek", name:"Tennant Creek & Karlu Karlu", state:"nt", lat:-20.0, lon:134.2, council:"Barkly Region", wiki:"Karlu Karlu / Devils Marbles Conservation Reserve",
  blurb:"Balancing granite boulders and Barkly gold-rush history.", places:[
  ["Karlu Karlu / Devils Marbles","nature",4.8,"Free","Karlu Karlu / Devils Marbles Conservation Reserve","free,view,walk,wc","Sacred balancing boulders — magical at sunrise."],
  ["Nyinkka Nyunyu Art & Culture Centre","museum",4.5,"$","","tours,shop,cafe","Warumungu art and stories."],
  ["Battery Hill Mining Centre","museum",4.4,"$","","tours,kids,shop","Gold stamp battery and minerals museum."]
]},

/* ====================== AUSTRALIAN CAPITAL TERRITORY ==================== */
{ id:"braddon", name:"Civic & Braddon", parent:"canberra", state:"act", lat:-35.277, lon:149.133, council:"ACT Government", wiki:"Braddon, Australian Capital Territory",
  blurb:"Lonsdale Street's café culture and Canberra's city centre.", places:[
  ["Lonsdale Street","sight",4.5,"Free","","free,cafe,lunch,dinner,bar,night,veg","Canberra's hippest dining strip."],
  ["Akiba","food",4.6,"$$","","lunch,dinner,bar,night","Pan-Asian share plates and raw bar."],
  ["Glebe Park","nature",4.4,"Free","Glebe Park","free,walk,picnic,event","City park hosting Enlighten festival."],
  ["Canberra Centre","sight",4.3,"Free","Canberra Centre","free,lunch,cafe,acc,park","Main shopping and dining centre."]
]},
{ id:"kingston-act", name:"Kingston & Manuka", parent:"canberra", state:"act", lat:-35.315, lon:149.145, council:"ACT Government", wiki:"Kingston, Australian Capital Territory",
  blurb:"Foreshore dining, Sunday markets and a heritage outdoor pool.", places:[
  ["Old Bus Depot Markets","market",4.5,"Free","Old Bus Depot Markets","free,lunch,shop,veg,acc","Sunday craft and food market."],
  ["Manuka Pool","pool",4.6,"$","Manuka Swimming Pool","swim,wc,out,kids","Heritage 1931 outdoor pool."],
  ["Kingston Foreshore","sight",4.5,"Free","Kingston Foreshore","free,rest,cafe,bar,walk,view","Lakefront dining precinct."],
  ["Otis Dining Hall","food",4.6,"$$$","","lunch,dinner,bar,book","Modern Australian dining in Kingston."]
]},
{ id:"belconnen", name:"Belconnen & Bruce", parent:"canberra", state:"act", lat:-35.24, lon:149.065, council:"ACT Government", wiki:"Belconnen",
  blurb:"Lake Ginninderra and the Australian Institute of Sport.", places:[
  ["Australian Institute of Sport Tours","sight",4.5,"$","Australian Institute of Sport","tours,kids,acc,park","Athlete-led tours and Sportex."],
  ["Lake Ginninderra","nature",4.5,"Free","Lake Ginninderra","free,walk,picnic,bbq,kids,pets","Lakeside paths and playgrounds."],
  ["Belconnen Arts Centre","museum",4.5,"Free","","free,cafe,event,view","Lakeside arts hub."],
  ["Belconnen Fresh Food Markets","market",4.4,"Free","","free,lunch,cafe,veg,park","Produce and deli market."]
]},
{ id:"tuggeranong", name:"Tuggeranong & Namadgi", parent:"canberra", state:"act", lat:-35.42, lon:149.07, council:"ACT Government", wiki:"Namadgi National Park",
  blurb:"Gateway to Namadgi's alpine wilderness and historic homesteads.", places:[
  ["Namadgi National Park","nature",4.8,"Free","Namadgi National Park","free,walk,view,picnic,wc,park","Kangaroos, rock art and Yankee Hat walk."],
  ["Lanyon Homestead","museum",4.5,"$","Lanyon Homestead","tours,cafe,garden,park","1850s homestead and gardens."],
  ["Lake Tuggeranong","nature",4.4,"Free","Lake Tuggeranong","free,walk,picnic,kids","Lake loop and playgrounds."]
]},
{ id:"yarralumla", name:"Yarralumla & Molonglo", parent:"canberra", state:"act", lat:-35.29, lon:149.07, council:"ACT Government", wiki:"National Arboretum Canberra",
  blurb:"The National Arboretum, embassies and lakeside parks.", places:[
  ["National Arboretum Canberra","garden",4.7,"Free","National Arboretum Canberra","free,walk,view,cafe,rest,kids,park,wc","100 forests and the Pod Playground."],
  ["Weston Park","nature",4.5,"Free","","free,picnic,bbq,kids,swim,wc","Lakeside park with a miniature railway."],
  ["Embassy Drive","sight",4.3,"Free","Yarralumla, Australian Capital Territory","free,walk","Architectural embassies from around the world."]
]},
{ id:"gungahlin", name:"Gungahlin & Hall", parent:"canberra", state:"act", lat:-35.18, lon:149.13, council:"ACT Government", wiki:"Gungahlin",
  blurb:"Miniature gardens, a predator-free woodland sanctuary and historic Hall village.", places:[
  ["Cockington Green Gardens","garden",4.4,"$$","Cockington Green Gardens","kids,cafe,walk,shop,park","Miniature buildings and English gardens."],
  ["Mulligans Flat Woodland Sanctuary","zoo",4.6,"Free","Mulligans Flat Woodland Sanctuary","free,walk,tours,night","Bettongs and quolls in a fenced sanctuary."],
  ["Hall Village Markets","market",4.4,"Free","Hall, Australian Capital Territory","free,lunch,shop,park","Monthly handmade market."]
]}
);

/* Names for each city's own "central" pin when it also has suburbs */
Object.assign(REGIONS.find(r => r.id === "brisbane"),   { centralName: "Central Brisbane & South Bank" });
Object.assign(REGIONS.find(r => r.id === "gold-coast"), { centralName: "Surfers Paradise & theme parks" });
Object.assign(REGIONS.find(r => r.id === "hobart"),     { centralName: "Central Hobart & waterfront" });
Object.assign(REGIONS.find(r => r.id === "darwin"),     { centralName: "Darwin highlights" });
Object.assign(REGIONS.find(r => r.id === "canberra"),   { centralName: "Central Canberra & Parliamentary Triangle" });
