/* Postcard Patrol — Chapter 2: The Southeast (Florida and Neighbors).
   Every fact here is listed with a source in FACT_CHECK.md. Pip, Professor Pelican, Detective Sam, the pen pals
   (Lily, Marcus, Rosa, Ben), the poems, songs, and the orange-grove flyer are made up. Map shapes come from
   Natural Earth and U.S. Census Bureau data (public domain) in js/maps-ch2.js. */
(function () {
  "use strict";

  ART.ch2hub = { src: "assets/img/art/ch2_hub.webp", alt: "A painted wooden post-office room. A big map of Florida hangs on the wall, and a table holds old postcards, letters, and a feather." };
  ART.ch2trail = { src: "assets/img/art/ch2_trail.webp", alt: "Pip, a girl in a headscarf, a boy, and a mail carrier on a sunny beach road, holding up a feather and postcards while seagulls fly overhead." };
  ART.ch2storm = { src: "assets/img/art/ch2_storm.webp", alt: "A painted stormy evening on a Florida street of wooden houses. Pip points ahead while a mail carrier carries a box of letters." };
  ART.ch2grove = { src: "assets/img/art/ch2_grove.webp", alt: "A painted orange grove. A mail carrier and a boy hold a crate of oranges under trees full of fruit." };
  ART.ch2wetland = { src: "assets/img/art/ch2_wetland.webp", alt: "A painted wetland with sawgrass, palm trees, a wooden boardwalk, and two kids watching white egrets in the shallow water." };
  ART.maproom = ART.maproom;

  var PH = "assets/img/archive/";

  var CHAPTER2 = {
    id: "ch2", num: 2, title: "Chapter 2: The Southeast", short: "The Southeast", place: "Florida and the Southeast",
    hubName: "Southeast Trail", hubTitle: "The Southeast Trail", badge: "Southeast Explorer",
    intro: [
      { t: "story", art: "maproom", speaker: "pip", mood: "happy", title: "Next Stop: The Southeast!",
        text: ["Remember the sandy feather stuck to the last postcard, <b>{name}</b>? The note said, <i>\u201cNext stop: the Southeast!\u201d</i>",
               "I packed my mailbag. Let's follow the feather across the <b>Southeast</b> region, starting right here in <b>Florida</b>!"] },
      { t: "story", art: "ch2hub", speaker: "pelican", mood: "happy", title: "The Southeast Trail",
        text: ["Welcome to the Southeast Trail! Look at this old map on the wall. It shows Florida and its neighbor states.",
               "Nine lost postcards are hidden along the trail. Each stop teaches something about the land, weather, people, and places of the Southeast.",
               "Finish a stop, and you will find a postcard. Then the next stop opens."] },
      { t: "story", art: "ch2trail", speaker: "sam", mood: "happy", title: "Feather Clues",
        text: ["I'm ready, partner! We'll meet pen pals along the way. They will tell us what their home is like.",
               "Read each lesson, look closely at the maps and pictures, and tap a <span class=\"vocab-demo\">glowing word</span> to see what it means. Let's go!"] }
    ],
    stations: [
      /* ======================= Stop 1 ======================= */
      { id: "se_states", n: 1, title: "Southeast States", icon: "🗺️", where: "the region map", bench: ["SS.3.G.2.2", "SS.3.G.2.3"], postcard: "pc2_states",
        steps: [
          { t: "teach", id: "c2_t_states", title: "States of the Southeast", art: { kind: "se", labels: true },
            text: ["Florida is in the <b>Southeast</b> region of the United States.",
                   "In our class, the Southeast has <b>14 states</b>: Alabama, Arkansas, Delaware, Florida, Georgia, Kentucky, Louisiana, Maryland, Mississippi, North Carolina, South Carolina, Tennessee, Virginia, and West Virginia.",
                   "Florida is a <b>peninsula</b>. A peninsula is land with water on three sides.",
                   "Some states, like Kentucky and West Virginia, do not touch the ocean. Other states, like Florida and Georgia, have long coasts."],
            words: [["region", "an area where places share something in common"], ["peninsula", "land with water on three sides"], ["coast", "the land along the edge of an ocean or sea"]] },
          { t: "mini", id: "c2_m_states", game: "label2", bench: ["SS.3.G.2.3"], title: "Label It: Southeast States",
            rounds: [
              { map: "se", opts: { blank: 1, smallLabels: 1 }, targets: ["FL", "GA", "AL", "SC", "NC"], what: "states closest to Florida",
                hint: { FL: "Florida is the long peninsula at the bottom.", GA: "Georgia is just north of Florida.", AL: "Alabama is west of Georgia, on the Gulf coast.", SC: "South Carolina is north of Georgia, on the Atlantic coast.", NC: "North Carolina is north of South Carolina." } },
              { map: "se", opts: { blank: 1, smallLabels: 1 }, targets: ["TN", "KY", "VA", "WV", "MD", "DE"], what: "northern Southeast states",
                hint: { TN: "Tennessee is a long state north of Alabama and Georgia.", KY: "Kentucky is north of Tennessee.", VA: "Virginia is on the Atlantic coast, north of North Carolina.", WV: "West Virginia is a small state west of Virginia.", MD: "Maryland is a small state near the top right.", DE: "Delaware is the thin state at the far top right." } },
              { map: "se", opts: { blank: 1, smallLabels: 1 }, targets: ["MS", "LA", "AR"], what: "western Southeast states",
                hint: { MS: "Mississippi is west of Alabama.", LA: "Louisiana is the westernmost state on the Gulf coast.", AR: "Arkansas is north of Louisiana." } }
            ] },
          { t: "q", id: "c2_q_states1", bench: ["SS.3.G.2.3", "SS.3.G.2.2"], art: { kind: "se", labels: true },
            prompt: "Which state is directly <b>north</b> of Florida?",
            choices: [
              { label: "Georgia", correct: true, fb: "Yes! Georgia is right above Florida." },
              { label: "Louisiana", fb: "Louisiana is far to the west, on the Gulf coast." },
              { label: "Virginia", fb: "Virginia is much farther north. Look at the state right above Florida." }],
            hint: "Find Florida, then look at the state right above it." },
          { t: "q", id: "c2_q_states2", bench: ["SS.3.G.2.3"], art: { kind: "se", labels: true },
            prompt: "Which of these states is <b>not</b> in the Southeast region?",
            choices: [
              { label: "Ohio", correct: true, fb: "Right! Ohio is in the Midwest region." },
              { label: "Tennessee", fb: "Tennessee is in the Southeast. It is north of Alabama." },
              { label: "Mississippi", fb: "Mississippi is in the Southeast. It is west of Alabama." }],
            hint: "Two of these are on the Southeast map. Which one is missing?" }
        ] },

      /* ======================= Stop 2 ======================= */
      { id: "se_land", n: 2, title: "Land & Water", icon: "⛰️", where: "the physical map", bench: ["SS.3.G.2.4"], postcard: "pc2_land",
        steps: [
          { t: "teach", id: "c2_t_land", title: "Physical Features of the Southeast", art: { kind: "se", phys: 1, labels: 1 },
            text: ["A <b>physical feature</b> is a part of the land or water made by nature, like a mountain, river, lake, or swamp.",
                   "The <b>Appalachian Mountains</b> run through the northern Southeast. <b>Mount Mitchell</b> in North Carolina is the highest peak east of the Mississippi River.",
                   "The <b>Mississippi River</b> flows south along the western edge of the region to the Gulf.",
                   "The Southeast has big <b>wetlands</b>. A wetland is land that is wet most of the time. The <b>Everglades</b> in Florida and the <b>Okefenokee Swamp</b> in Georgia are wetlands.",
                   "The <b>Atlantic Ocean</b> is east of the Southeast. The <b>Gulf of America</b> is to the south and west of Florida."],
            words: [["physical feature", "a part of the land or water made by nature"], ["wetland", "land that is wet most of the time, like a swamp or marsh"], ["mountain range", "a long row of mountains"]] },
          { t: "mini", id: "c2_m_land", game: "label2", bench: ["SS.3.G.2.4"], title: "Find the Features",
            rounds: [
              { map: "se", opts: { phys: 1, rivers: 1 }, targets: ["APP", "MISS", "EVER", "OKEF"], what: "physical features", names: { APP: "Appalachian Mountains", MISS: "Mississippi River", EVER: "Everglades", OKEF: "Okefenokee Swamp" },
                hint: { APP: "Look for the brown mountain symbols in the north.", MISS: "The Mississippi River is the long blue river on the left.", EVER: "The Everglades are at the southern tip of Florida.", OKEF: "The Okefenokee Swamp is in southern Georgia, near Florida." } },
              { map: "fl2", opts: { water: 0 }, targets: ["OKEE", "STJ", "KEYS", "GULF", "ATL"], what: "Florida waters", names: { OKEE: "Lake Okeechobee", STJ: "St. Johns River", KEYS: "Florida Keys", GULF: "Gulf of America", ATL: "Atlantic Ocean" },
                hint: { OKEE: "Lake Okeechobee is the big round lake in southern Florida.", STJ: "The St. Johns River flows north in northeast Florida.", KEYS: "The Florida Keys are the chain of small islands at the bottom.", GULF: "The Gulf is the water on the west side of Florida.", ATL: "The Atlantic Ocean is on the east side of Florida." } }
            ] },
          { t: "teach", id: "c2_t_flshape", title: "The Shape of Florida", art: { kind: "fl2", water: 1, landforms: 1, arrows: 1 },
            text: ["Florida has two main parts.",
                   "The <b>peninsula</b> is the long part that points south. Water is on its west, east, and south sides.",
                   "The <b>panhandle</b> is the thin strip in the northwest. It looks like the handle of a pan.",
                   "<b>Lake Okeechobee</b> is the largest lake in Florida. The <b>St. Johns River</b> is unusual because it flows <b>north</b>."],
            words: [["panhandle", "a thin strip of land, like the handle of a pan"], ["lake", "a body of water with land all around it"]] },
          { t: "q", id: "c2_q_land1", bench: ["SS.3.G.2.4", "SS.3.A.1.3"],
            prompt: "Why is Florida's peninsula called a <b>peninsula</b>?",
            choices: [
              { label: "It is land with water on three sides", correct: true, fb: "Yes! The Gulf is on the west, the Atlantic Ocean is on the east, and water is on the south." },
              { label: "It is land with water all around it", fb: "Land with water all around it is an island. Florida's peninsula is joined to the mainland in the north." },
              { label: "It is the highest land in the Southeast", fb: "Florida is mostly flat. The highest mountains are in the Appalachians." }],
            hint: "Look at the arrows on the Florida map. How many sides have water?" },
          { t: "q", id: "c2_q_land2", bench: ["SS.3.G.2.4"],
            prompt: "Which physical feature is a wetland in southern Florida?",
            choices: [
              { label: "The Everglades", correct: true, fb: "Yes! The Everglades is a huge wetland of sawgrass and slow-moving water." },
              { label: "Mount Mitchell", fb: "Mount Mitchell is a mountain peak in North Carolina." },
              { label: "The Appalachian Mountains", fb: "The Appalachians are mountains in the northern Southeast." }],
            hint: "Think of the wetland with sawgrass and alligators." }
        ] },

      /* ======================= Stop 3 ======================= */
      { id: "landmarks", n: 3, title: "Landmarks", icon: "🏰", where: "the landmark photos", bench: ["SS.3.G.2.5"], postcard: "pc2_landmarks",
        steps: [
          { t: "teach", id: "c2_t_landmarks", title: "Natural and Man-made Landmarks", art: { kind: "photos", list: [
              { src: PH + "everglades_sawgrass.webp", cap: "Everglades sawgrass (natural)" }, { src: PH + "smokies.webp", cap: "Great Smoky Mountains (natural)" },
              { src: PH + "castillo.webp", cap: "Castillo de San Marcos (man-made)" }, { src: PH + "ksc_vab.webp", cap: "Kennedy Space Center (man-made)" }] },
            text: ["A <b>landmark</b> is a well-known place that helps people know where they are.",
                   "A <b>natural landmark</b> is made by nature. The Everglades and the Great Smoky Mountains are natural landmarks.",
                   "A <b>man-made landmark</b> is built by people. The Castillo de San Marcos, a Spanish stone fort in St. Augustine, and the Kennedy Space Center are man-made landmarks.",
                   "Florida's state capital is <b>Tallahassee</b>. The Historic Capitol building is there."],
            words: [["landmark", "a well-known place that helps people know where they are"], ["natural", "made by nature, not by people"], ["man-made", "built by people"]] },
          { t: "mini", id: "c2_m_landmarks", game: "pins", bench: ["SS.3.G.2.5"], title: "Place the Landmarks",
            rounds: [
              { map: "se", opts: { phys: 1 }, pins: [
                  { id: "EVER", name: "Everglades", kind: "natural" }, { id: "SMOKY", name: "Great Smoky Mountains", kind: "natural" },
                  { id: "STAUG", name: "Castillo de San Marcos", kind: "man-made" }, { id: "KSC", name: "Kennedy Space Center", kind: "man-made" }, { id: "BRITTON", name: "Britton Hill", kind: "natural" }],
                hint: { EVER: "The Everglades are at the southern tip of Florida.", SMOKY: "The Great Smoky Mountains are on the border of Tennessee and North Carolina.", STAUG: "St. Augustine is on Florida's northeast coast.", KSC: "Kennedy Space Center is on Florida's east coast, south of St. Augustine.", BRITTON: "Britton Hill is in the Florida Panhandle, near Alabama." } }
            ] },
          { t: "q", id: "c2_q_lm1", bench: ["SS.3.G.2.5"], art: { kind: "photo", src: PH + "castillo_aerial.webp", cap: "Castillo de San Marcos from above, St. Augustine, Florida" },
            prompt: "The Castillo de San Marcos is a stone fort built by people. What kind of landmark is it?",
            choices: [
              { label: "A man-made landmark", correct: true, fb: "Yes! People built the fort, so it is man-made." },
              { label: "A natural landmark", fb: "Natural landmarks are made by nature, like mountains. People built this fort." },
              { label: "A kind of map key", fb: "A map key explains symbols. This is a real place you can visit." }],
            hint: "Was it made by nature or built by people?" },
          { t: "q", id: "c2_q_lm2", bench: ["SS.3.G.2.5", "SS.3.G.2.4"], art: { kind: "photo", src: PH + "smokies.webp", cap: "Great Smoky Mountains National Park" },
            prompt: "Look at the photo. Which words best describe this natural landmark?",
            choices: [
              { label: "Forested mountains with mist that looks like smoke", correct: true, fb: "Yes! The Great Smoky Mountains are covered in forest, and the mist looks like smoke." },
              { label: "A flat, wet grassland", fb: "That sounds like the Everglades. This photo shows mountains." },
              { label: "A sandy beach by the ocean", fb: "There is no beach here. Look at the tall, tree-covered ridges." }],
            hint: "Look at the shapes and colors in the photo." },
          { t: "q", id: "c2_q_lm3", bench: ["SS.3.G.2.5", "ELA.K12.EE.1.1", "ELA.3.R.2.1"], art: { kind: "photo", src: PH + "historic_capitol.webp", cap: "The Historic Capitol in Tallahassee, Florida" },
            prompt: "The <b>caption</b> under this photo names the building. In which city would you find Florida's Historic Capitol?",
            choices: [
              { label: "Tallahassee", correct: true, fb: "Yes! Tallahassee is Florida's capital city." },
              { label: "Miami", fb: "Miami is a big city in southern Florida, but the capital is Tallahassee." },
              { label: "Atlanta", fb: "Atlanta is the capital of Georgia. Florida's capital is Tallahassee." }],
            hint: "The capital is the city where the state government meets." }
        ] },

      /* ======================= Stop 4 ======================= */
      { id: "fl_maps", n: 4, title: "Florida Map Tools", icon: "📏", where: "the Florida map", bench: ["SS.3.G.1.1", "SS.3.G.1.2", "SS.3.G.1.4", "SS.3.G.1.6"], postcard: "pc2_maps",
        steps: [
          { t: "teach", id: "c2_t_grid", title: "A Grid on Florida", art: { kind: "fl2", grid: 1, cities: ["Tallahassee", "Jacksonville", "Pensacola", "Orlando", "Tampa", "Miami", "Key West"], capStar: 1 },
            text: ["A <b>coordinate grid</b> helps us find places on a map. Letters go across the top. Numbers go down the side.",
                   "To name a box, say the <b>letter first</b>, then the number.",
                   "Find Tallahassee, Florida's capital. It is in box <b>C1</b>.",
                   "Pensacola is in the panhandle, in box <b>A1</b>. Miami is near the bottom, in box <b>E4</b>."],
            words: [["coordinate grid", "rows and columns of boxes named with letters and numbers"]] },
          { t: "mini", id: "c2_m_grid", game: "grid2", bench: ["SS.3.G.1.2"], title: "Grid Hunt: Florida",
            rounds: [
              { kind: "tap", cell: "C1", prompt: "Tap the box where <b>Tallahassee</b> is." },
              { kind: "tap", cell: "A1", prompt: "Tap the box where <b>Pensacola</b> is." },
              { kind: "pick", prompt: "Which box is <b>Miami</b> in?", ans: "E4", choices: ["E4", "D4", "E1"] },
              { kind: "pick", prompt: "Which city is in box <b>D4</b>?", ans: "Key West", choices: ["Key West", "Miami", "Orlando"] },
              { kind: "pick", prompt: "Key West is in D4. Miami is in E4. Which direction is Miami from Key West?", ans: "East", choices: ["East", "West", "North"] }
            ] },
          { t: "teach", id: "c2_t_scale", title: "Measuring with the Scale", art: { kind: "fl2", bar: 50, cities: ["Tallahassee", "Jacksonville", "Pensacola"], hl: ["Tallahassee", "Jacksonville"], capStar: 1 },
            text: ["The <b>scale</b> shows how far apart places really are.",
                   "On this map, each block of the scale stands for <b>50 miles</b>.",
                   "To measure, count how many blocks fit between two cities. Then multiply by 50.",
                   "Tallahassee and Jacksonville are a little more than 3 blocks apart, so they are about <b>150 miles</b> apart."],
            words: [["scale", "the part of a map that shows how distance on the map compares to real distance"]] },
          { t: "mini", id: "c2_m_scale", game: "scale2", bench: ["SS.3.G.1.6"], title: "Scale Ruler: Florida",
            rounds: [
              { a: "Tallahassee", b: "Jacksonville", miles: 50, prompt: "Lay blocks along the line from <b>Tallahassee</b> to <b>Jacksonville</b>.", q: "About how far is it from Tallahassee to Jacksonville?", choices: ["About 150 miles", "About 50 miles", "About 300 miles"], ans: 0 },
              { a: "Pensacola", b: "Tallahassee", miles: 50, prompt: "Now measure from <b>Pensacola</b> to <b>Tallahassee</b>.", q: "About how far is it from Pensacola to Tallahassee?", choices: ["About 200 miles", "About 100 miles", "About 350 miles"], ans: 0 }
            ] },
          { t: "teach", id: "c2_t_pop", title: "A Population Map", art: { kind: "fl2", pop: 1 },
            text: ["A <b>thematic map</b> shows one kind of information about a place.",
                   "A <b>population map</b> is a thematic map. It shows where people live.",
                   "On this map, each circle is a city. A <b>bigger circle</b> means <b>more people</b>.",
                   "<b>Tables</b>, <b>charts</b>, and <b>graphs</b> also help us study places. You will read a graph at the next stop."],
            words: [["thematic map", "a map that shows one kind of information, like population or rainfall"], ["population", "the number of people who live in a place"]] },
          { t: "q", id: "c2_q_pop1", bench: ["SS.3.G.1.1", "SS.3.G.1.4"], art: { kind: "fl2", pop: 1 },
            prompt: "Look at the population map. Which city has the <b>biggest circle</b>, showing the most people?",
            choices: [
              { label: "Jacksonville", correct: true, fb: "Yes! Jacksonville has the biggest circle on this map." },
              { label: "Tallahassee", fb: "Tallahassee's circle is smaller. Look in the northeast corner for the biggest circle." },
              { label: "Orlando", fb: "Orlando's circle is big, but one circle is bigger. Look at the northeast." }],
            hint: "Compare the sizes of the circles. Bigger means more people." },
          { t: "q", id: "c2_q_pop2", bench: ["SS.3.G.1.4"],
            prompt: "You want to know <b>where most people live</b> in Florida. Which map should you use?",
            choices: [
              { label: "A population map", correct: true, fb: "Yes! A population map shows where people live." },
              { label: "An elevation map", fb: "An elevation map shows how high the land is, not where people live." },
              { label: "A physical map", fb: "A physical map shows land and water, not where people live." }],
            hint: "Which map type has the word for 'number of people' in its name?" }
        ] },

      /* ======================= Stop 5 ======================= */
      { id: "climate", n: 5, title: "Climate & Resources", icon: "🍊", where: "the orange grove", bench: ["SS.3.G.3.1", "SS.3.G.3.2", "SS.3.G.1.1"], postcard: "pc2_climate",
        steps: [
          { t: "teach", id: "c2_t_climate", title: "Weather, Climate, and Plants", art: { kind: "chart", seasons: 1 },
            text: ["<b>Weather</b> is what the air is like right now. <b>Climate</b> is the usual weather of a place over many years.",
                   "Much of the Southeast has a <b>humid subtropical</b> climate. That means hot, wet summers and mild winters.",
                   "This <b>bar graph</b> shows the average rain in Miami each month. The tallest bars are in summer, from June to September.",
                   "The warm, wet climate helps plants grow. Florida has pine forests, wetlands, and orange groves. The Smoky Mountains have thick forests."],
            words: [["weather", "what the air is like right now"], ["climate", "the usual weather of a place over many years"], ["vegetation", "the plants that grow in a place"], ["bar graph", "a chart that uses bars to compare amounts"]] },
          { t: "q", id: "c2_q_rain1", bench: ["SS.3.G.1.1", "SS.3.G.3.1"], art: { kind: "chart", seasons: 1 },
            prompt: "Look at the bar graph. In which season does Miami usually get the <b>most rain</b>?",
            choices: [
              { label: "Summer", correct: true, fb: "Yes! The tallest bars are June, July, August, and September." },
              { label: "Winter", fb: "The winter bars (December, January, February) are short. Look for the tallest bars." },
              { label: "It rains the same every month", fb: "The bars have different heights, so the rain changes by month." }],
            hint: "The taller the bar, the more rain. Which months have the tallest bars?" },
          { t: "q", id: "c2_q_temp1", bench: ["SS.3.G.1.1", "SS.3.G.3.1"], art: { kind: "temp" },
            prompt: "Read the table. Which city is usually <b>warmest</b> in January?",
            choices: [
              { label: "Miami, Florida", correct: true, fb: "Yes! Miami's average January high is 76°F, the warmest of the three." },
              { label: "Atlanta, Georgia", fb: "Atlanta is the farthest north, and it has the lowest number, 54°F." },
              { label: "Tallahassee, Florida", fb: "Tallahassee is 64°F. One city is warmer than that." }],
            hint: "Compare the numbers. The biggest number is the warmest." },
          { t: "teach", id: "c2_t_resources", title: "Natural Resources", art: { kind: "img", key: "ch2grove" },
            text: ["A <b>natural resource</b> is something from nature that people use, like water, trees, soil, or sunlight.",
                   "Florida's warm climate and sandy soil help <b>oranges</b> grow. Florida grows more oranges than any other state.",
                   "Forests in the Southeast give us <b>wood</b>. Rivers, lakes, and the ocean give us <b>water</b> and fish.",
                   "People use natural resources to make goods, like orange juice, paper, and lumber."],
            words: [["natural resource", "something from nature that people use"], ["goods", "things that people make or grow to sell"]] },
          { t: "mini", id: "c2_m_resources", game: "sort2", bench: ["SS.3.G.3.2"], title: "Natural Resource Sort",
            bins: [{ id: "nat", label: "Natural resource", icon: "🌳" }, { id: "made", label: "Made by people", icon: "🏭" }],
            cards: [
              { id: "water", icon: "💧", text: "Fresh water from a lake or river", ans: "nat", why: "Water comes from nature.", hint: "Does this come from nature?" },
              { id: "juice", icon: "🧃", text: "A bottle of orange juice from a store", ans: "made", why: "People make juice from oranges and put it in bottles.", hint: "Did people make this in a factory?" },
              { id: "trees", icon: "🌲", text: "Trees in a forest", ans: "nat", why: "Trees grow in nature. People use wood from trees.", hint: "Do trees grow by themselves in nature?" },
              { id: "paper", icon: "📄", text: "A sheet of paper", ans: "made", why: "People make paper from wood.", hint: "Paper starts as wood, but people make it." },
              { id: "soil", icon: "🪴", text: "Soil that farmers use to grow crops", ans: "nat", why: "Soil is part of the land. It is a natural resource.", hint: "Is soil made by nature?" },
              { id: "chair", icon: "🪑", text: "A wooden chair", ans: "made", why: "People build chairs from wood.", hint: "Did someone build this?" }
            ] },
          { t: "q", id: "c2_q_claim", label: "Claim & Evidence", bench: ["ELA.3.R.2.4"],
            passage: ["<b>Visit Sunny Grove Oranges!</b>", "Florida is a great place to grow oranges. Our winters are mild, so frost rarely hurts the trees. Florida also gets plenty of sunshine and summer rain. That is why our oranges are so juicy!"],
            prompt: "What is the author's <b>claim</b> in this flyer?",
            choices: [
              { label: "Florida is a great place to grow oranges.", correct: true, fb: "Yes! That is the claim. The mild winters, sunshine, and rain are the evidence that supports it." },
              { label: "Florida gets summer rain.", fb: "That is evidence that supports the claim. The claim is the main point the author wants you to believe." },
              { label: "Oranges grow only in winter.", fb: "The flyer does not say that. Look for the main point in the first sentence." }],
            hint: "A claim is the main point the author wants you to believe. Evidence gives reasons." },
          { t: "q", id: "c2_q_claim2", label: "Claim & Evidence", bench: ["ELA.3.R.2.4", "ELA.K12.EE.1.1"],
            passage: ["<b>Visit Sunny Grove Oranges!</b>", "Florida is a great place to grow oranges. Our winters are mild, so frost rarely hurts the trees. Florida also gets plenty of sunshine and summer rain. That is why our oranges are so juicy!"],
            prompt: "Which sentence is <b>evidence</b> that supports the claim?",
            choices: [
              { label: "Our winters are mild, so frost rarely hurts the trees.", correct: true, fb: "Right! This is a reason that supports the claim. Use evidence like this to explain your thinking." },
              { label: "Visit Sunny Grove Oranges!", fb: "That is the title. It invites you to visit, but it does not give a reason." },
              { label: "Florida is a great place to grow oranges.", fb: "That is the claim itself. Evidence is a reason that supports the claim." }],
            hint: "Evidence is a reason or fact that supports the claim." }
        ] },

      /* ======================= Stop 6 ======================= */
      { id: "settle", n: 6, title: "People & Settlement", icon: "🏘️", where: "the coast", bench: ["SS.3.G.4.1", "SS.3.G.4.2"], postcard: "pc2_settle",
        steps: [
          { t: "teach", id: "c2_t_settle", title: "Why People Settle Near Water", art: { kind: "fl2", water: 1, pop: 1 },
            text: ["A <b>settlement</b> is a place where people live, like a town or city.",
                   "The <b>environment</b> is everything around us, like land, water, and climate. It can affect where people settle.",
                   "Many cities in Florida grew near water. People used rivers, bays, and the ocean for travel, fishing, and trade.",
                   "Look at the population map. Most big circles are near the coast."],
            words: [["settlement", "a place where people live, like a town or city"], ["environment", "everything around us, like land, water, air, and living things"], ["port", "a place on the water where ships load and unload"]] },
          { t: "q", id: "c2_q_settle1", bench: ["SS.3.G.4.1"],
            prompt: "Why did many towns in the Southeast grow along rivers and coasts?",
            choices: [
              { label: "Water helped people travel, fish, and trade", correct: true, fb: "Yes! Rivers and coasts gave people ways to travel, find food, and trade goods." },
              { label: "Rivers and coasts have no water", fb: "Rivers and coasts are full of water. That water is useful." },
              { label: "People could not live near water", fb: "Many people did live near water. Look at where the big cities are." }],
            hint: "Think about how people moved goods before cars and trains." },
          { t: "teach", id: "c2_t_cultures", title: "Cultures of the Southeast", art: { kind: "photo", src: PH + "castillo.webp", cap: "Castillo de San Marcos, built by the Spanish in St. Augustine" },
            text: ["<b>Culture</b> is the way of life of a group of people. It includes food, music, language, holidays, and traditions.",
                   "<b>Native American</b> peoples, like the Seminole and Miccosukee in Florida, lived in the Southeast long before others came.",
                   "The <b>Spanish</b> settled St. Augustine in 1565. It is the oldest city in the United States started by Europeans that is still lived in today.",
                   "People from many places, including <b>Cuba</b>, Haiti, and other countries, have made their homes in Florida and the Southeast."],
            words: [["culture", "the way of life of a group of people"], ["tradition", "a belief or custom passed down over time"]] },
          { t: "q", id: "c2_q_cult1", bench: ["SS.3.G.4.2"], art: { kind: "photo", src: PH + "castillo.webp", cap: "Castillo de San Marcos, St. Augustine" },
            prompt: "Which group built the Castillo de San Marcos in St. Augustine?",
            choices: [
              { label: "The Spanish", correct: true, fb: "Yes! The Spanish built the fort, starting in 1672." },
              { label: "The ancient Egyptians", fb: "The Egyptians lived far away in Africa. The Spanish built this fort." },
              { label: "People from Canada", fb: "This fort was built by the Spanish in 1672." }],
            hint: "St. Augustine was settled by people from Spain." },
          { t: "q", id: "c2_q_cult2", bench: ["SS.3.G.4.2"],
            prompt: "Which peoples lived in Florida long before the Spanish arrived?",
            choices: [
              { label: "Native American peoples", correct: true, fb: "Yes! Native American peoples lived in Florida for thousands of years before the Spanish came." },
              { label: "Astronauts", fb: "Astronauts came much later, when rockets launched from Florida." },
              { label: "Vikings from Norway", fb: "The first people in Florida were Native Americans." }],
            hint: "Who lived on this land first?" },
          { t: "q", id: "c2_q_infer", label: "Read & Infer", bench: ["ELA.K12.EE.3.1", "SS.3.G.4.1"],
            passage: ["Rosa's family runs a small fish market in a town on the Gulf coast. Every morning, fishing boats bring in fresh fish. Many people in her town work on boats or at the docks."],
            prompt: "What can you <b>infer</b> about why Rosa's town grew near the water?",
            choices: [
              { label: "The water gives people jobs like fishing.", correct: true, fb: "Yes! The passage says many people work on boats or at the docks. You used clues to infer." },
              { label: "The town is in the mountains.", fb: "The town is on the Gulf coast, next to the water." },
              { label: "Nobody in the town likes fish.", fb: "The town has a fish market and fishing boats, so fishing matters there." }],
            hint: "An inference uses clues from the text plus what you know." }
        ] },

      /* ======================= Stop 7 ======================= */
      { id: "symbols", n: 7, title: "Florida Symbols", icon: "🌴", where: "the state symbols wall", bench: ["SS.3.CG.2.5"], postcard: "pc2_symbols",
        steps: [
          { t: "teach", id: "c2_t_symbols", title: "Symbols of Florida", art: { kind: "symbols" },
            text: ["A <b>symbol</b> is something that stands for something else. States have symbols that show what makes them special.",
                   "Florida became the <b>27th state</b> on <b>March 3, 1845</b>.",
                   "Florida's nickname is the <b>Sunshine State</b>. The state bird is the <b>mockingbird</b>. The state flower is the <b>orange blossom</b>. The state tree is the <b>sabal palm</b>.",
                   "The state motto is <b>\u201cIn God We Trust.\u201d</b> It is written on the Great Seal of Florida."],
            words: [["state symbol", "something chosen to stand for a state"], ["motto", "a short saying that stands for the beliefs of a person, group, or state"]] },
          { t: "mini", id: "c2_m_symbols", game: "match2", bench: ["SS.3.CG.2.5"], title: "Florida Symbol Match",
            rounds: [
              [["Florida's nickname", "The Sunshine State"], ["Florida's state bird", "The mockingbird"], ["Florida's state flower", "The orange blossom"], ["Florida's state tree", "The sabal palm"]]
            ] },
          { t: "q", id: "c2_q_sym1", bench: ["SS.3.CG.2.5"],
            prompt: "When did Florida become a state?",
            choices: [
              { label: "March 3, 1845", correct: true, fb: "Yes! Florida became the 27th state on March 3, 1845." },
              { label: "July 4, 1776", fb: "That is when the Declaration of Independence was adopted. Florida became a state later." },
              { label: "March 3, 1945", fb: "Close, but Florida became a state 100 years earlier, in 1845." }],
            hint: "Florida became a state in the 1800s." },
          { t: "q", id: "c2_q_root", label: "Word Detective", bench: ["ELA.3.V.1.2", "SS.3.A.1.3"],
            prompt: "The Latin root <b>terra</b> means \u201cearth\u201d or \u201cland.\u201d What is a <b>territory</b> most likely to be?",
            choices: [
              { label: "An area of land", correct: true, fb: "Yes! Terra means land, so a territory is an area of land." },
              { label: "A kind of storm", fb: "A storm is weather. Think about the root terra, which means land." },
              { label: "A type of boat", fb: "Think about the root terra, which means land." }],
            hint: "Use the root meaning: terra = land." },
          { t: "q", id: "c2_q_sym2", bench: ["SS.3.CG.2.5"],
            prompt: "Which tree is Florida's state tree?",
            choices: [
              { label: "The sabal palm", correct: true, fb: "Yes! The sabal palm is Florida's state tree." },
              { label: "The giant sequoia", fb: "Giant sequoias grow in California. Florida's state tree is the sabal palm." },
              { label: "The sugar maple", fb: "The sugar maple is a northern tree. Florida's state tree is the sabal palm." }],
            hint: "It is a kind of palm tree." }
        ] },

      /* ======================= Stop 8 ======================= */
      { id: "views", n: 8, title: "Many Views", icon: "💬", where: "the pen-pal letters", bench: ["SS.3.G.2.6"], postcard: "pc2_views",
        steps: [
          { t: "teach", id: "c2_t_views", title: "People See Places Differently", art: { kind: "img", key: "ch2wetland" },
            text: ["People can see the same <b>region</b> in different ways.",
                   "We can learn how people see a place by reading <b>interviews</b>, <b>poems</b>, <b>legends</b>, <b>songs</b>, and news stories.",
                   "A child who lives in the mountains may think of the Southeast as cool and green. A child who lives by the beach may think of sunshine and waves.",
                   "Let's read what three pen pals say about their homes."],
            words: [["interview", "a talk where one person asks another person questions"], ["legend", "an old story passed down over time"], ["point of view", "the way a person thinks about something"]] },
          { t: "q", id: "c2_q_view1", label: "Pen Pal Interview", bench: ["SS.3.G.2.6", "ELA.3.R.3.3"],
            accounts: [
              { h: "Lily, from the Great Smoky Mountains (made up)", t: "I love the cool, misty mornings. The mountains are covered with trees, and we hike on the trails." },
              { h: "Marcus, from Miami (made up)", t: "I love the warm sunshine and the beach. In summer, afternoon storms roll in, and the rain comes down fast!" }],
            prompt: "How are Lily's and Marcus's views of the Southeast <b>different</b>?",
            choices: [
              { label: "Lily describes cool, misty mountains. Marcus describes warm sunshine and beaches.", correct: true, fb: "Yes! They live in different parts of the Southeast, so they describe it differently." },
              { label: "Both of them describe snowy winters.", fb: "Neither pen pal talks about snow. Read what each one loves." },
              { label: "They both live in the same town.", fb: "Lily lives in the mountains, and Marcus lives in Miami." }],
            hint: "Compare the places and weather each pen pal describes." },
          { t: "q", id: "c2_q_view2", label: "Poem", bench: ["SS.3.G.2.6", "ELA.3.R.3.1"],
            passage: ["<i>A River of Grass</i> (made-up poem)", "The sawgrass stretches a million miles,<br>and the water moves slower than a sleepy snail.<br>White birds stand still like statues,<br>waiting for the sun to sail."],
            prompt: "The poem says the sawgrass stretches <b>\u201ca million miles.\u201d</b> What is this an example of?",
            choices: [
              { label: "Hyperbole, an exaggeration to make a point", correct: true, fb: "Yes! Hyperbole is an exaggeration that is not meant to be taken literally. The Everglades is big, but not a million miles." },
              { label: "A fact from a map", fb: "A poem can exaggerate. Maps give measurements, not exaggerations." },
              { label: "The title of the poem", fb: "The title is \u201cA River of Grass.\u201d" }],
            hint: "Is \u201ca million miles\u201d exactly true, or is it an exaggeration?" },
          { t: "q", id: "c2_q_context", label: "Word Detective", bench: ["ELA.3.V.1.3"],
            passage: ["The river was <b>placid</b>. The water was calm and still, and not even a ripple moved across it."],
            prompt: "What does <b>placid</b> mean? Use the context clues.",
            choices: [
              { label: "Calm and still", correct: true, fb: "Yes! The next sentence says the water was calm and still. Those are context clues." },
              { label: "Loud and wild", fb: "The next sentence says the water was calm and still." },
              { label: "Very deep", fb: "The clues talk about how calm the water was, not how deep." }],
            hint: "Read the sentence after the word. It explains placid." },
          { t: "q", id: "c2_q_view3", label: "Song", bench: ["SS.3.G.2.6"],
            passage: ["<i>Down in the Orange Grove</i> (made-up song)", "Down in the orange grove, the sun shines bright,<br>picking sweet oranges from morning to night.<br>Smell the blossoms, hear the bees,<br>Florida sunshine through the trees!"],
            prompt: "What does this song tell you about how the singer sees Florida?",
            choices: [
              { label: "As a sunny place where oranges grow", correct: true, fb: "Yes! Songs can show how people feel about a place." },
              { label: "As a cold, snowy place", fb: "The song talks about sunshine and oranges." },
              { label: "As a place with no plants", fb: "The song is about an orange grove full of trees." }],
            hint: "Look at the words about the sun and the trees." },
          { t: "story", art: "ch2storm", speaker: "pip", mood: "worried", title: "Pip and the Storm",
            text: ["One evening, dark clouds rolled in over the coast. Thunder boomed, and rain poured down.",
                   "Pip hugged the mailbag close. \u201cI don't like storms,\u201d Pip whispered. \u201cWhat if the postcards get wet?\u201d",
                   "Then Pip saw an old mail carrier struggling to carry a heavy box of letters through the rain."] },
          { t: "story", art: "ch2storm", speaker: "pip", mood: "happy", title: "Pip Helps Out",
            text: ["Pip took a deep breath and ran over to help. Together they carried the box under the porch.",
                   "\u201cThank you, Pip!\u201d said the mail carrier. \u201cYou were brave.\u201d",
                   "Pip smiled. \u201cI was still nervous, but helping someone made me feel braver.\u201d The storm passed, and a sandy feather blew onto the porch."] },
          { t: "q", id: "c2_q_char1", label: "Story Detective", bench: ["ELA.3.R.1.1"],
            prompt: "How does Pip <b>change</b> during the storm?",
            choices: [
              { label: "Pip starts out scared but becomes brave enough to help.", correct: true, fb: "Yes! At first Pip is nervous. By helping, Pip acts bravely. Characters can change in a story." },
              { label: "Pip starts out brave but becomes scared at the end.", fb: "It happens the other way around. Look at how Pip feels at the start and at the end." },
              { label: "Pip does not change at all.", fb: "Pip's feelings and actions change from the start to the end." }],
            hint: "Compare how Pip feels at the beginning and at the end." },
          { t: "q", id: "c2_q_char2", label: "Story Detective", bench: ["ELA.3.R.1.1", "ELA.K12.EE.1.1"],
            prompt: "Which words from the story are <b>evidence</b> that Pip was nervous at first?",
            choices: [
              { label: "\u201cI don't like storms,\u201d Pip whispered.", correct: true, fb: "Right! Those words show Pip was nervous. Quote the text as evidence." },
              { label: "\u201cYou were brave.\u201d", fb: "That is said at the end, after Pip helped." },
              { label: "\u201cThe storm passed.\u201d", fb: "That tells what the weather did, not how Pip felt." }],
            hint: "Look for words Pip said near the beginning of the storm." }
        ] },

      /* ======================= Stop 9 ======================= */
      { id: "writehome", n: 9, title: "Write Back Home", icon: "✉️", where: "the writing desk", bench: ["ELA.3.C.3.1", "ELA.3.C.1.3", "ELA.3.V.1.1"], postcard: "pc2_write",
        steps: [
          { t: "teach", id: "c2_t_edit", title: "Editing a Postcard", art: { kind: "img", key: "ch2hub" },
            text: ["Before we mail a postcard, we <b>edit</b> it. Editing means checking for mistakes.",
                   "Every sentence starts with a <b>capital letter</b> and ends with a punctuation mark, like a period.",
                   "Names of places, like <b>Florida</b> and <b>Tampa</b>, start with capital letters.",
                   "We also check <b>spelling</b>."],
            words: [["edit", "to check writing and fix mistakes"], ["capital letter", "a big letter, like A, B, or C"]] },
          { t: "q", id: "c2_q_summary", label: "Text Detective", bench: ["ELA.3.R.3.2"],
            passage: ["The Southeast is a region in the southern United States. Florida is part of the Southeast. The region has mountains, rivers, wetlands, and long coasts. Its warm climate helps plants like orange trees grow."],
            prompt: "Which sentence is the best <b>summary</b> of this passage?",
            choices: [
              { label: "The Southeast, which includes Florida, has mountains, rivers, wetlands, coasts, and a warm climate.", correct: true, fb: "Yes! A summary tells the central idea and the key details in a short way." },
              { label: "Orange trees grow in Florida.", fb: "That is only one detail. A summary includes the central idea too." },
              { label: "The Southeast is in the northern United States.", fb: "The passage says the Southeast is in the southern United States." }],
            hint: "A summary needs the central idea plus a couple of key details." },
          { t: "mini", id: "c2_m_edit", game: "edit2", bench: ["ELA.3.C.3.1"], title: "Postcard Editor",
            rounds: [
              { text: "we found a postcard in florida.", prompt: "Which choice fixes the mistakes?", ans: "We found a postcard in Florida.", choices: ["We found a postcard in Florida.", "we found a postcard in Florida.", "We found a postcard in florida"], why: "A sentence starts with a capital letter, place names like Florida are capitalized, and a sentence ends with a period." },
              { text: "is tallahassee the capital of florida?", prompt: "Which choice fixes the mistakes?", ans: "Is Tallahassee the capital of Florida?", choices: ["Is Tallahassee the capital of Florida?", "Is tallahassee the capital of florida?", "is Tallahassee the capital of Florida."], why: "A question starts with a capital letter and ends with a question mark. Place names are capitalized." },
              { text: "the everglades is a wetland", prompt: "Which choice is spelled and punctuated correctly?", ans: "The Everglades is a wetland.", choices: ["The Everglades is a wetland.", "The Everglades is a wetlend.", "the Everglades is a wetland"], why: "Wetland is spelled w-e-t-l-a-n-d, and the sentence needs a capital letter and a period." }
            ] },
          { t: "mini", id: "c2_m_writehome", game: "writehome", bench: ["ELA.3.C.1.3", "ELA.3.V.1.1"], title: "Write Back Home: Postcard Entry" }
        ] }
    ],
    ending: [
      { t: "story", art: "ch2wetland", speaker: "pip", mood: "happy", title: "Nine More Postcards!",
        text: ["You did it, <b>{name}</b>! You found all nine Southeast postcards!",
               "You explored the Southeast states, mountains, rivers, and wetlands. You learned about Florida's landmarks, climate, resources, people, and symbols.",
               "And your Write Back Home postcard is safe in the album."] },
      { t: "story", art: "ch2trail", speaker: "pelican", mood: "happy", title: "Southeast Explorer",
        text: ["Wonderful detective work! You earned the <b>Southeast Explorer</b> badge.",
               "Look! The sandy feather is pointing north now. The next clue leads to the <b>Northeast</b> region.",
               "Before you go, celebrate with the <b>Everglades Airboat Mail Run</b>!"] }
    ]
  };

  var POSTCARDS2 = {
    pc2_states: { title: "Greetings from the Southeast!", art: "se", bench: "SS.3.G.2.3",
      fact: "In our class, the Southeast region has 14 states, including Florida, Georgia, Alabama, and the Carolinas.", src: "National Geographic Education: \u201cUnited States Regions\u201d" },
    pc2_land: { title: "Greetings from the Everglades!", art: "everglades", bench: "SS.3.G.2.4",
      fact: "The Everglades is a huge wetland in southern Florida. It is often called a \u201criver of grass.\u201d", src: "National Park Service: Everglades National Park" },
    pc2_landmarks: { title: "Greetings from St. Augustine!", art: "castillo", bench: "SS.3.G.2.5",
      fact: "The Castillo de San Marcos is a Spanish stone fort in St. Augustine. Building began in 1672.", src: "National Park Service: Castillo de San Marcos" },
    pc2_maps: { title: "Greetings from Tallahassee to Jacksonville!", art: "fl2", bench: "SS.3.G.1.6",
      fact: "Tallahassee and Jacksonville are about 155 miles apart in a straight line.", src: "Straight-line distance computed from U.S. Census Bureau 2023 Gazetteer city points" },
    pc2_climate: { title: "Greetings from Sunny Florida!", art: "grove", bench: "SS.3.G.3.2",
      fact: "Florida grows more oranges than any other state. Its warm climate helps orange trees grow.", src: "USDA National Agricultural Statistics Service: citrus reports" },
    pc2_settle: { title: "Greetings from the Gulf Coast!", art: "fl2pop", bench: "SS.3.G.4.1",
      fact: "Many Florida cities grew near coasts, bays, and rivers, where people could travel, fish, and trade.", src: "National Geographic Education: settlement and environment" },
    pc2_symbols: { title: "Greetings from the Sunshine State!", art: "symbols", bench: "SS.3.CG.2.5",
      fact: "Florida became the 27th state on March 3, 1845. Its nickname is the Sunshine State.", src: "Florida Department of State: state symbols and history" },
    pc2_views: { title: "Greetings from the Smoky Mountains!", art: "smokies", bench: "SS.3.G.2.6",
      fact: "The Great Smoky Mountains are on the border of Tennessee and North Carolina. Mist over the forests looks like smoke.", src: "National Park Service: Great Smoky Mountains National Park" },
    pc2_write: { title: "Greetings from the Writing Desk!", art: "ch2hub", bench: "ELA.3.C.1.3",
      fact: "A good opinion postcard gives an opinion and reasons that support it.", src: "Florida B.E.S.T. ELA.3.C.1.3" }
  };
  Object.keys(POSTCARDS2).forEach(function (k) { POSTCARDS[k] = POSTCARDS2[k]; });

  /* Clickable vocabulary: tap a glowing word to see what it means. */
  var GLOSSARY2 = {
    "region": "an area where places share something in common", "southeast": "the region in the bottom right part of the United States, where Florida is",
    "placid": "calm and peaceful",
    "territory": "land that is ruled by a country but is not yet a state",
    "terra": "a Latin root that means land or earth",
    "humid subtropical": "a climate with hot, wet summers and mild winters",
    "everglades": "a huge wetland in southern Florida, often called a river of grass",
    "sabal palm": "Florida's state tree, also called the cabbage palm", "regions": "areas where places share something in common",
    "peninsula": "land with water on three sides", "panhandle": "a thin strip of land, like the handle of a pan",
    "coast": "the land along the edge of an ocean or sea", "coasts": "land along the edge of an ocean or sea",
    "physical feature": "a part of the land or water made by nature", "physical features": "parts of the land or water made by nature",
    "wetland": "land that is wet most of the time, like a swamp or marsh", "wetlands": "land that is wet most of the time, like swamps or marshes",
    "landmark": "a well-known place that helps people know where they are", "landmarks": "well-known places that help people know where they are",
    "natural landmark": "a well-known place made by nature", "man-made landmark": "a well-known place built by people",
    "natural": "made by nature, not by people", "man-made": "built by people",
    "coordinate grid": "rows and columns of boxes named with letters and numbers", "scale": "shows how distance on the map compares to real distance",
    "thematic map": "a map that shows one kind of information, like population or rainfall", "population map": "a map that shows where people live",
    "population": "the number of people who live in a place",
    "weather": "what the air is like right now", "climate": "the usual weather of a place over many years", "vegetation": "the plants that grow in a place",
    "bar graph": "a chart that uses bars to compare amounts", "natural resource": "something from nature that people use", "natural resources": "things from nature that people use",
    "goods": "things that people make or grow to sell", "claim": "the main point an author wants you to believe", "evidence": "facts or reasons that support an idea",
    "settlement": "a place where people live, like a town or city", "environment": "everything around us, like land, water, air, and living things", "port": "a place on the water where ships load and unload",
    "culture": "the way of life of a group of people", "cultures": "ways of life of groups of people", "tradition": "a belief or custom passed down over time",
    "symbol": "something that stands for something else", "symbols": "things that stand for something else", "motto": "a short saying that stands for beliefs",
    "interview": "a talk where one person asks another person questions", "interviews": "talks where one person asks another person questions",
    "legend": "an old story passed down over time", "legends": "old stories passed down over time", "point of view": "the way a person thinks about something",
    "hyperbole": "an exaggeration that is not meant to be taken literally", "infer": "to figure something out from clues",
    "edit": "to check writing and fix mistakes", "editing": "checking writing and fixing mistakes", "capital letter": "a big letter, like A, B, or C",
    "opinion": "what someone thinks or feels about something", "summary": "a short retelling of the most important ideas"
  };

  window.CHAPTER2 = CHAPTER2;
  window.POSTCARDS2 = POSTCARDS2;
  window.GLOSSARY2 = GLOSSARY2;
})();
