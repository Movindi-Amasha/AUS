/* Sub-categories. OpenStreetMap venues get `sub` from tools/fetch-osm.mjs;
   hand-picked places get one here from their name + description. */
const SUB_RULES = {
  food: [
    [p => p.price === "$$$$" || /degustation|tasting|fine dining|hatted|omakase|world's best|world-renowned/i.test(p.desc), "Fine dining & degustation"],
    [/vietnam|pho\b|bánh|banh|bun cha|saigon/i, "Vietnamese"], [/\bthai\b/i, "Thai"],
    [/chinese|cantonese|dumpling|dim sum|peking|hot pot|szechuan/i, "Chinese"], [/japan|sushi|ramen|yakitori|omakase/i, "Japanese"],
    [/korean/i, "Korean"], [/malaysia|indonesia|laksa|singapore/i, "Malaysian & Indonesian"], [/indian|nepal|sri lanka|curry/i, "Indian & South Asian"],
    [/pizza/i, "Pizza"], [/italian|pasta|gelato|trattoria/i, "Italian"], [/greek/i, "Greek"],
    [/lebanese|turkish|middle eastern|afghan|falafel|kebab|persian/i, "Middle Eastern"], [/ethiopia|african/i, "African"],
    [/argentin|latin|mexican|asado|spanish|tapas/i, "Latin & Spanish"], [/french|bistro|parisian/i, "French"],
    [/steak|grill/i, "Steak & grill"], [/seafood|oyster|fish/i, "Seafood & fish 'n' chips"], [/vegan|vegetarian/i, "Vegetarian & vegan"],
    [/bakery|patisserie|cake|pastr|sourdough/i, "Bakeries & patisseries"], [/chocolat|dessert|gelato|ice cream/i, "Desserts & gelato"],
    [/café|cafe|coffee|brunch|breakfast/i, "Cafés & brunch"], [/brew|beer|cider|pub\b/i, "Breweries & pubs"],
    [/.*/, "Modern Australian & fusion"]
  ],
  pool: [
    [/thermal|hot spring|hot springs|geothermal|bathhouse|mineral spring/i, "Hot springs & thermal pools"],
    [/indoor/i, "Indoor pools"],
    [/ocean|sea baths|rock ?pool|tidal|icebergs|bogey|baths.*sea|wylie|merewether|newcastle ocean|continental pool/i, "Ocean & rock pools"],
    [/lagoon|water park|wave pool|beach\b.*man-made|man-made/i, "Water parks & lagoons"],
    [/swimming hole|creek|spring|natural|rockhole|falls|river/i, "Natural swimming spots"],
    [/aquatic|leisure|centre|slides|commonwealth games|olympic/i, "Aquatic & leisure centres"],
    [/.*/, "Outdoor pools"]
  ],
  garden: [[/botanic/i, "Botanic gardens"], [/japanese|chinese garden|friendship/i, "Japanese & Chinese gardens"], [/community|farm|urban farm/i, "Community gardens"], [/.*/, "Gardens"]],
  nature: [
    [/national park|\bnp\b/i, "National parks"], [/falls|waterfall|cascade/i, "Waterfalls"], [/cave/i, "Caves"],
    [/reef|island|snorkel|dive/i, "Reefs & islands"], [/gorge|summit|mount|peak|rock|canyon|lookout|pinnacle|chasm/i, "Mountains, gorges & lookouts"],
    [/lake|river|trail|walk|track|rail trail/i, "Lakes, rivers & trails"], [/reserve|bushland|wetland|sanctuary|forest|rainforest/i, "Nature reserves & bushland"],
    [/.*/, "Parks"]
  ],
  beach: [[/surf|break|wild|ocean beach/i, "Surf beaches"], [/calm|sheltered|family|netted|patrolled|lagoon|bay/i, "Calm & family beaches"], [/.*/, "Beaches"]],
  zoo: [
    [/aquarium/i, "Aquariums"], [/farm/i, "Farms & petting zoos"],
    [/cruise|swim with|dive|cage|watching|spotting|tour|parade|turtle centre/i, "Wildlife encounters & tours"],
    [/wildlife|sanctuary|koala|reserve|habitat|croc|devil|park/i, "Wildlife parks & sanctuaries"], [/.*/, "Zoos"]
  ],
  museum: [[/gallery|art|sculpture|mona|studio/i, "Art galleries"], [/science|railway|aviation|maritime|motor|moving image|technology/i, "Science, transport & tech"], [/.*/, "History & heritage"]],
  planet: [[/observator|deep space|telescope/i, "Observatories"], [/planetarium/i, "Planetariums"], [/.*/, "Science centres"]],
  sight: [
    [/lookout|view|summit|skydeck|tower|wheel|eagle|skywalk/i, "Lookouts"], [/theatre|arts centre|opera|music|live|concert|club/i, "Theatres & live venues"],
    [/cinema|picture|film/i, "Cinemas"], [/flight|cruise|balloon|climb|railway|ferry|tram|tour/i, "Tours & experiences"],
    [/historic|heritage|gaol|convict|memorial|castle|cathedral|church|temple|parliament|mansion|homestead|fort|lighthouse|bridge/i, "Historic sites"],
    [/street|lane|road|mall|precinct|square|wharves|quay|harbour|village/i, "Streets & precincts"], [/.*/, "Attractions"]
  ],
  stay: [[/lodge|resort|island|wilderness|tented|camp|retreat|all-inclusive/i, "Resorts & lodges"], [/.*/, "Hotels"]],
  wine: [[/.*/, "Wineries & cellar doors"]],
  market: [[/night/i, "Night markets"], [/farmers/i, "Farmers' markets"], [/.*/, "Markets"]],
  fun: [[/water|slide|wave/i, "Water parks"], [/kart|circuit|raft|whitewater/i, "Adventure & thrill"], [/.*/, "Theme parks"]],
  drink: [[/.*/, "Bars"]]
};
function subFor(p) {
  if (p.sub) return p.sub;
  const hay = p.name + " " + (p.desc || "");
  const hit = (SUB_RULES[p.cat] || []).find(([test]) => typeof test === "function" ? test(p) : test.test(hay));
  return hit ? hit[1] : "Other";
}
