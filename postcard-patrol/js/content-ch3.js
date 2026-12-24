/* Postcard Patrol — Chapter 3: The Northeast (Where the Constitution Was Written).
   Every fact here is listed with a source in FACT_CHECK.md. Pip, Professor Pelican, Detective Sam, the pen pals
   (Emma, Jayden, Sofia), the poem, and the food-truck orders are made up. Map shapes come from Natural Earth
   (public domain) in js/maps-ch3.js. Photos are public domain or CC0 (see CREDITS.md). */
(function () {
  "use strict";

  ART.ch3hub = { src: "assets/img/art/ch3_hub.webp", alt: "A painted wooden post-office room in winter. A big map of the northeastern United States hangs on the wall, and a table holds old postcards, letters, a feather, and a compass. Snow falls outside the window." };
  ART.independencehall = { src: "assets/img/archive/independence_hall.webp", alt: "Photo of Independence Hall in Philadelphia, a red-brick building with a white clock tower and steeple, with a green lawn and trees in front." };
  ART.ch3truck = { src: "assets/img/art/ch3_foodtruck_bg.webp", alt: "A painted cream and navy food truck with a red-and-white striped awning parked on a brick street in autumn, with Independence Hall's clock tower behind it." };

  var PH = "assets/img/archive/";
  var NE_STATES = "Connecticut, Maine, Massachusetts, New Hampshire, New Jersey, New York, Pennsylvania, Rhode Island, and Vermont";

  var CHAPTER3 = {
    id: "ch3", num: 3, title: "Chapter 3: The Northeast", short: "The Northeast", place: "Philadelphia, Washington, D.C., and the Northeast",
    hubName: "Northeast Trail", hubTitle: "The Northeast Trail", badge: "Northeast Explorer",
    intro: [
      { t: "story", art: "ch3hub", speaker: "pip", mood: "happy", title: "North to the Northeast!",
        text: ["The sandy feather pointed north, <b>{name}</b>! We followed it all the way from Florida to the <b>Northeast</b> region.",
               "Look at this old post office. Someone left a postcard on the desk. It shows a red-brick building with a tall clock tower, and a note: <i>\u201cWhere the Constitution was written.\u201d</i>"] },
      { t: "story", art: "independencehall", photo: true, speaker: "pelican", mood: "happy", title: "Independence Hall, Philadelphia",
        text: ["That building is <b>Independence Hall</b> in Philadelphia, Pennsylvania. This is a real photo of it!",
               "In 1776, leaders adopted the Declaration of Independence here. In 1787, leaders met here again to write the <b>United States Constitution</b>.",
               "Nine lost postcards are hidden along the Northeast Trail. Let's find them!"] },
      { t: "story", art: "ch3truck", speaker: "sam", mood: "happy", title: "Clues and Local Flavor",
        text: ["I'm ready, partner! We'll learn about the Northeast states, land, landmarks, seasons, and the government that started here.",
               "And look, the <b>Postcard Patrol Food Truck</b> is parked outside! At our Local Flavor stop, we'll cook Northeast dishes and learn where the food comes from.",
               "Tap a <span class=\"vocab-demo\">glowing word</span> to see what it means. Let's go!"] }
    ],
    stations: [
      /* ======================= Stop 1: Northeast States ======================= */
      { id: "ne_states", n: 1, title: "Northeast States", icon: "🗺️", where: "the region map", bench: ["SS.3.G.2.2", "SS.3.G.2.3"], postcard: "pc3_states",
        steps: [
          { t: "teach", id: "c3_t_states", title: "States of the Northeast", art: { kind: "ne", labels: true },
            text: ["The <b>Northeast</b> is one of the five regions of the United States. It is in the northeastern part of the country.",
                   "In our class, the Northeast has <b>9 states</b>: " + NE_STATES + ".",
                   "Six of these states are called <b>New England</b>: Maine, New Hampshire, Vermont, Massachusetts, Rhode Island, and Connecticut.",
                   "Rhode Island is the smallest state in the country. Maine is the farthest northeast state."],
            words: [["region", "a large area with things in common, like land, weather, or history"], ["New England", "the six states in the northeast corner of the United States"]] },
          { t: "mini", id: "c3_m_states", game: "label3", bench: ["SS.3.G.2.3"], title: "Label It: Northeast States",
            rounds: [
              { map: "ne", opts: { blank: 1 }, targets: ["ME", "PA", "NY"], what: "biggest Northeast states",
                hint: { ME: "Maine is the big state in the far northeast corner.", PA: "Pennsylvania is the big state in the southwest of the region.", NY: "New York is the big state between Pennsylvania and New England." } },
              { map: "ne", opts: { blank: 1 }, targets: ["VT", "NH", "MA"], what: "northern New England states",
                hint: { VT: "Vermont is west of New Hampshire.", NH: "New Hampshire is between Vermont and Maine.", MA: "Massachusetts is south of New Hampshire and Vermont." } },
              { map: "ne", opts: { blank: 1 }, targets: ["CT", "RI", "NJ"], what: "smaller Northeast states",
                hint: { CT: "Connecticut is south of Massachusetts.", RI: "Rhode Island is the tiny state east of Connecticut.", NJ: "New Jersey is south of New York, across from New York City." } }
            ] },
          { t: "q", id: "c3_q_states1", bench: ["SS.3.G.2.3", "SS.3.G.2.2"], art: { kind: "ne", labels: true },
            prompt: "Which of these states is in the <b>Northeast</b> region?",
            choices: [
              { label: "Pennsylvania", correct: true, fb: "Yes! Pennsylvania is a Northeast state. Philadelphia is in Pennsylvania." },
              { label: "Florida", fb: "Florida is in the Southeast region." },
              { label: "Texas", fb: "Texas is in the Southwest region." }],
            hint: "Look at the Northeast map. Which of these states is on it?" },
          { t: "q", id: "c3_q_states2", bench: ["SS.3.G.2.3"], art: { kind: "ne", labels: true },
            prompt: "Which state is the <b>smallest</b> state in the United States?",
            choices: [
              { label: "Rhode Island", correct: true, fb: "Yes! Rhode Island is the smallest state. It is in New England." },
              { label: "Maine", fb: "Maine is the largest New England state, not the smallest." },
              { label: "New York", fb: "New York is one of the bigger Northeast states." }],
            hint: "Look for the tiny state east of Connecticut." }
        ] },

      /* ======================= Stop 2: Land & Water ======================= */
      { id: "ne_land", n: 2, title: "Land & Water", icon: "⛰️", where: "the physical map", bench: ["SS.3.G.2.4"], postcard: "pc3_land",
        steps: [
          { t: "teach", id: "c3_t_land", title: "Physical Features of the Northeast", art: { kind: "ne", phys: 1, labels: 1 },
            text: ["The <b>Appalachian Mountains</b> run through the Northeast. In Vermont they are called the Green Mountains.",
                   "<b>Mount Washington</b> in New Hampshire is the highest peak in the Northeast.",
                   "Two of the <b>Great Lakes</b>, Lake Erie and Lake Ontario, touch New York and Pennsylvania. <b>Niagara Falls</b> is a huge waterfall between these two lakes.",
                   "The <b>Hudson River</b> flows south through New York. The <b>Atlantic Ocean</b> is on the east coast of the Northeast."],
            words: [["physical feature", "a part of the land or water made by nature, like a mountain, river, or lake"], ["waterfall", "a place where a river falls down over rocks"]] },
          { t: "mini", id: "c3_m_land", game: "label3", bench: ["SS.3.G.2.4"], title: "Find the Features",
            rounds: [
              { map: "ne", opts: { phys: 1, labels: 0 }, targets: ["APP", "NIAG", "HUD", "ONT"], what: "physical features",
                hint: { APP: "Look for the mountain symbols across Pennsylvania.", NIAG: "Niagara Falls is the waterfall symbol between Lake Erie and Lake Ontario.", HUD: "The Hudson River is the blue river line in eastern New York.", ONT: "Lake Ontario is the big lake north of New York.", } }
            ] },
          { t: "q", id: "c3_q_land1", bench: ["SS.3.G.2.4", "SS.3.A.1.3"], art: { kind: "photo", src: PH + "niagara.webp", cap: "Niagara Falls, on the border of New York and Canada" },
            prompt: "Look at the photo. What kind of <b>physical feature</b> is Niagara Falls?",
            choices: [
              { label: "A waterfall, where water falls down over rocks", correct: true, fb: "Yes! Niagara Falls is a huge waterfall between Lake Erie and Lake Ontario." },
              { label: "A mountain range", fb: "Mountains are tall land. This photo shows water falling over rocks." },
              { label: "A desert", fb: "A desert is very dry. Niagara Falls has lots of water." }],
            hint: "Look at what the water is doing in the photo." },
          { t: "q", id: "c3_q_land2", bench: ["SS.3.G.2.4"], art: { kind: "ne", phys: 1, labels: 1 },
            prompt: "Which ocean is on the <b>east coast</b> of the Northeast?",
            choices: [
              { label: "The Atlantic Ocean", correct: true, fb: "Yes! The Atlantic Ocean is on the east coast of the Northeast." },
              { label: "The Pacific Ocean", fb: "The Pacific Ocean is on the west coast of the United States." },
              { label: "The Arctic Ocean", fb: "The Arctic Ocean is far north, near Alaska." }],
            hint: "Read the water label on the right side of the map." }
        ] },

      /* ======================= Stop 3: Landmarks ======================= */
      { id: "ne_landmarks", n: 3, title: "Northeast Landmarks", icon: "🗽", where: "the landmark photos", bench: ["SS.3.G.2.5"], postcard: "pc3_landmarks",
        steps: [
          { t: "teach", id: "c3_t_lm", title: "Natural and Man-Made Landmarks", art: { kind: "photos", list: [
              { src: PH + "independence_hall.webp", cap: "Independence Hall, Philadelphia (man-made)" },
              { src: PH + "liberty_bell.webp", cap: "The Liberty Bell, Philadelphia (man-made)" },
              { src: PH + "niagara.webp", cap: "Niagara Falls (natural)" },
              { src: PH + "washington_monument.webp", cap: "Washington Monument, Washington, D.C. (man-made)" }] },
            text: ["A <b>landmark</b> is an important or well-known place.",
                   "<b>Natural landmarks</b> are made by nature, like Niagara Falls.",
                   "<b>Man-made landmarks</b> are built by people, like Independence Hall, the Liberty Bell, and the Washington Monument.",
                   "<b>Washington, D.C.</b> is the capital of the United States. It is not a state. It sits between Maryland and Virginia."] },
          { t: "mini", id: "c3_m_lm", game: "pins3", bench: ["SS.3.G.2.5"], title: "Place the Landmarks",
            rounds: [{ map: "ne", opts: { cities: 1, phys: 1, labels: 0 }, pins: [
              { id: "PHL", name: "Independence Hall (Philadelphia)", kind: "man-made" },
              { id: "DC", name: "Washington Monument (Washington, D.C.)", kind: "man-made" },
              { id: "NIAG", name: "Niagara Falls", kind: "natural" },
              { id: "BOS", name: "Boston Harbor (Boston)", kind: "man-made" }],
              hint: { PHL: "Philadelphia is in southeastern Pennsylvania.", DC: "Washington, D.C. is the star south of Pennsylvania, between Maryland and Virginia.", NIAG: "Niagara Falls is between Lake Erie and Lake Ontario, in western New York.", BOS: "Boston is on the coast of Massachusetts." } }] },
          { t: "q", id: "c3_q_lm1", bench: ["SS.3.G.2.5"], art: { kind: "photo", src: PH + "liberty_bell.webp", cap: "The Liberty Bell in Philadelphia, Pennsylvania" },
            prompt: "The Liberty Bell is a famous landmark in Philadelphia. What kind of landmark is it?",
            choices: [
              { label: "A man-made landmark", correct: true, fb: "Yes! People made the Liberty Bell, so it is man-made." },
              { label: "A natural landmark", fb: "Natural landmarks are made by nature. People made this bell." },
              { label: "A kind of river", fb: "A river is a natural feature. The Liberty Bell is a bell." }],
            hint: "Did nature make it, or did people make it?" },
          { t: "q", id: "c3_q_lm2", bench: ["SS.3.G.2.5", "SS.3.CG.2.4"], art: { kind: "photo", src: PH + "washington_monument.webp", cap: "The Washington Monument in Washington, D.C." },
            prompt: "The Washington Monument is a tall stone tower that honors George Washington. In which city is it?",
            choices: [
              { label: "Washington, D.C.", correct: true, fb: "Yes! The Washington Monument stands in Washington, D.C., the nation's capital." },
              { label: "Tampa, Florida", fb: "Tampa is in Florida, in the Southeast." },
              { label: "Boston, Massachusetts", fb: "The monument is in the nation's capital, Washington, D.C." }],
            hint: "The monument is named for George Washington, and so is the nation's capital." },
          { t: "q", id: "c3_q_lm3", bench: ["SS.3.G.2.5", "ELA.K12.EE.1.1", "ELA.3.R.2.1"], art: { kind: "photo", src: PH + "niagara.webp", cap: "Niagara Falls, New York" },
            prompt: "The <b>caption</b> under this photo names the place. Which detail in the photo shows that Niagara Falls is a <b>natural</b> landmark?",
            choices: [
              { label: "A wide river of water pours over tall rock cliffs.", correct: true, fb: "Yes! The falling water and rock cliffs were made by nature." },
              { label: "The caption is printed under the photo.", fb: "The caption is a text feature. Look inside the photo for the water and rocks." },
              { label: "The photo is in color.", fb: "Color does not tell us who made the landmark. Look at the water and rocks." }],
            hint: "Look for things in the picture that nature made." }
        ] },

      /* ======================= Stop 4: Seasons & Resources ======================= */
      { id: "ne_climate", n: 4, title: "Seasons & Resources", icon: "🍂", where: "the seasons chart", bench: ["SS.3.G.3.1", "SS.3.G.3.2", "SS.3.G.1.1"], postcard: "pc3_climate",
        steps: [
          { t: "teach", id: "c3_t_climate", title: "Four Seasons in the Northeast", art: { kind: "seasons" },
            text: ["The Northeast has <b>four seasons</b>: cold, snowy winters, mild springs, warm summers, and cool falls.",
                   "This <b>bar graph</b> shows the average high temperature each month in Boston, Massachusetts, and Miami, Florida.",
                   "In January, Boston's average high is about <b>37°F</b>. Miami's average high is about <b>76°F</b>. Boston is much colder in winter!",
                   "In fall, many Northeast trees turn red, orange, and yellow. Forests of maple, oak, and pine trees cover much of the region."],
            words: [["season", "one of the four parts of the year: spring, summer, fall, or winter"], ["bar graph", "a chart that uses bars to compare amounts"]] },
          { t: "q", id: "c3_q_clim1", bench: ["SS.3.G.1.1", "SS.3.G.3.1"], art: { kind: "seasons" },
            prompt: "Look at the bar graph. Which city has <b>colder</b> winters?",
            choices: [
              { label: "Boston, Massachusetts", correct: true, fb: "Yes! Boston's winter bars are much shorter, so Boston is colder in winter." },
              { label: "Miami, Florida", fb: "Miami's winter bars are tall, around 76°F. Miami is warm in winter." },
              { label: "They are the same", fb: "Compare the bars for January. One is much shorter." }],
            hint: "Find the bars for January (J). Which bar is shorter?" },
          { t: "teach", id: "c3_t_fall", title: "Fall Colors and Resources", art: { kind: "photo", src: PH + "vermont_fall.webp", cap: "Fall colors in Brattleboro, Vermont" },
            text: ["A <b>natural resource</b> is something from nature that people use.",
                   "Northeast <b>forests</b> give us wood, paper, and maple syrup from maple trees.",
                   "The cold Atlantic Ocean is home to <b>fish, lobsters, and clams</b>. Fishing has been an important job in New England for hundreds of years.",
                   "Farms in the Northeast grow apples, potatoes, cranberries, and corn, and dairy farms give us milk."] },
          { t: "mini", id: "c3_m_res", game: "sort3", bench: ["SS.3.G.3.2"], title: "Northeast Resources Sort",
            prompt: "Sort each card. Is it a <b>natural resource</b> from nature, or was it <b>made by people</b>?",
            bins: [{ id: "nat", label: "Natural resource", icon: "🌲" }, { id: "made", label: "Made by people", icon: "🏭" }],
            cards: [
              { id: "trees", icon: "🌲", text: "Trees in a Northeast forest", ans: "nat", why: "Trees grow in nature. People use wood and paper from trees.", hint: "Do trees grow in nature?" },
              { id: "lobster", icon: "🦞", text: "Lobsters in the Atlantic Ocean", ans: "nat", why: "Lobsters live in the ocean. They are a natural resource.", hint: "Do lobsters live in nature?" },
              { id: "maple", icon: "🍁", text: "Maple sap from maple trees", ans: "nat", why: "Maple sap comes from trees. People boil it to make maple syrup.", hint: "Where does maple sap come from?" },
              { id: "truck", icon: "🚚", text: "A food truck", ans: "made", why: "People build food trucks from metal and other materials.", hint: "Is a truck built by people?" },
              { id: "water", icon: "💧", text: "Fresh water from rivers and lakes", ans: "nat", why: "Fresh water comes from nature. People drink it and use it on farms.", hint: "Does water come from nature?" },
              { id: "bell", icon: "🔔", text: "The Liberty Bell", ans: "made", why: "People made the Liberty Bell from metal.", hint: "Did people make the bell?" }
            ] },
          { t: "q", id: "c3_q_clim2", bench: ["SS.3.G.3.1", "SS.3.G.3.2"],
            prompt: "Why do many Northeast trees lose their leaves in the <b>fall</b>?",
            choices: [
              { label: "The weather gets cooler as winter comes.", correct: true, fb: "Yes! Cooler fall weather makes many trees change color and drop their leaves before winter." },
              { label: "The weather gets hotter every day.", fb: "Fall gets cooler, not hotter." },
              { label: "It never gets cold in the Northeast.", fb: "The Northeast has cold, snowy winters." }],
            hint: "Think about which season comes after fall." }
        ] },

      /* ======================= Stop 5: We the People ======================= */
      { id: "ne_constitution", n: 5, title: "We the People", icon: "📜", where: "Independence Hall", bench: ["SS.3.CG.1.1", "SS.3.CG.1.2", "SS.3.CG.2.4"], postcard: "pc3_constitution",
        steps: [
          { t: "teach", id: "c3_t_const", title: "Writing the Constitution", art: { kind: "photo", src: PH + "signing_constitution.webp", cap: "Scene at the Signing of the Constitution, painted by Howard Chandler Christy" },
            text: ["In the summer of <b>1787</b>, leaders from the states met at Independence Hall in Philadelphia. This meeting is called the <b>Constitutional Convention</b>.",
                   "They wrote the <b>United States Constitution</b>. A constitution is a plan for how a government works.",
                   "Why do people need a <b>government</b>? Government protects our <b>rights</b>, keeps us <b>safe</b>, makes <b>rules</b> and order, and provides <b>services</b> like roads, schools, and mail delivery.",
                   "<b>James Madison</b> helped write the Constitution. He is sometimes called the \"Father of the Constitution.\""] ,
            words: [["Constitution", "the written plan for how the United States government works"], ["government", "the group of people and rules that run a country, state, or town"], ["rights", "freedoms that every person should have"]] },
          { t: "mini", id: "c3_m_jobs", game: "sort3", bench: ["SS.3.CG.1.1"], title: "Jobs of Government Sort",
            prompt: "Sort each card by the <b>job of government</b> it shows: protecting rights, keeping us safe, keeping order with rules, or providing services.",
            bins: [{ id: "rights", label: "Protect rights", icon: "🗽" }, { id: "safe", label: "Keep us safe", icon: "🛡️" }, { id: "order", label: "Rules & order", icon: "⚖️" }, { id: "serve", label: "Provide services", icon: "🏫" }],
            cards: [
              { id: "speech", icon: "🗣️", text: "Protecting our freedom to speak", ans: "rights", why: "Freedom of speech is a right. The government protects our rights.", hint: "Freedom of speech is a right." },
              { id: "army", icon: "🪖", text: "Having an army to defend the country", ans: "safe", why: "An army helps keep the country safe. Security is a job of government.", hint: "An army defends and protects." },
              { id: "laws", icon: "🚦", text: "Making traffic laws so roads are safe", ans: "order", why: "Laws and rules keep order.", hint: "Traffic laws are rules." },
              { id: "school", icon: "🏫", text: "Running public schools", ans: "serve", why: "Schools are a service the government provides.", hint: "Schools help people. That is a service." },
              { id: "mail", icon: "📬", text: "Delivering mail with the Postal Service", ans: "serve", why: "Mail delivery is a government service. Pip knows this well!", hint: "Delivering mail is a service." },
              { id: "religion", icon: "⛪", text: "Protecting freedom of religion", ans: "rights", why: "Freedom of religion is a right the government protects.", hint: "Freedom of religion is a right." }
            ] },
          { t: "teach", id: "c3_t_preamble", title: "We the People", art: { kind: "photo", src: PH + "constitution_p1.webp", cap: "Page 1 of the United States Constitution (1787)" },
            text: ["The first part of the Constitution is called the <b>Preamble</b>. It begins with three famous words: <b>\u201cWe the People\u201d</b>.",
                   "\u201cWe the People\u201d means the government gets its <b>power from the people</b>. This idea is called <b>consent of the governed</b>.",
                   "People choose leaders called <b>representatives</b> to speak for them. People vote to choose their representatives."] ,
            words: [["Preamble", "the introduction at the beginning of the Constitution"], ["consent of the governed", "the idea that the government gets its power from the people"], ["representative", "a person chosen to speak and make decisions for a group of people"]] },
          { t: "q", id: "c3_q_preamble", bench: ["SS.3.CG.1.2", "ELA.3.R.2.3"],
            passage: ["We the People of the United States, in Order to form a more perfect Union, establish Justice, insure domestic Tranquility, provide for the common defence, promote the general Welfare, and secure the Blessings of Liberty to ourselves and our Posterity, do ordain and establish this Constitution for the United States of America."],
            prompt: "The Preamble begins with <b>\u201cWe the People.\u201d</b> What does this tell us about where the government gets its power?",
            choices: [
              { label: "The government gets its power from the people.", correct: true, fb: "Yes! \"We the People\" shows that the people give the government its power." },
              { label: "The government gets its power from one king.", fb: "The Preamble does not mention a king. It says \"We the People.\"" },
              { label: "The government gets its power from other countries.", fb: "The Preamble says the power comes from the people of the United States." }],
            hint: "Who are \"the People\"?" },
          { t: "q", id: "c3_q_purpose", label: "Text Detective", bench: ["ELA.3.R.2.3", "SS.3.CG.1.1", "ELA.K12.EE.3.1"],
            passage: ["We the People of the United States, in Order to form a more perfect Union, establish Justice, insure domestic Tranquility, provide for the common defence, promote the general Welfare, and secure the Blessings of Liberty to ourselves and our Posterity, do ordain and establish this Constitution for the United States of America."],
            prompt: "What is the <b>author's purpose</b> of the Preamble?",
            choices: [
              { label: "To explain why the Constitution was written", correct: true, fb: "Yes! The Preamble lists the goals of the Constitution, like justice, peace, and liberty. It explains why." },
              { label: "To tell a funny story", fb: "The Preamble is serious. It lists the goals of the new government." },
              { label: "To give directions for cooking", fb: "There are no cooking directions here. Read the goals it lists." }],
            hint: "An author's purpose can be to inform, to persuade, or to entertain. What does the Preamble explain?" },
          { t: "q", id: "c3_q_const1", bench: ["SS.3.CG.1.1", "SS.3.CG.2.4"], art: { kind: "photo", src: PH + "independence_hall.webp", cap: "Independence Hall, Philadelphia, Pennsylvania" },
            prompt: "In which city was the United States Constitution written in 1787?",
            choices: [
              { label: "Philadelphia, Pennsylvania", correct: true, fb: "Yes! The Constitution was written at Independence Hall in Philadelphia in 1787." },
              { label: "Miami, Florida", fb: "Miami is in Florida. The Constitution was written in Philadelphia." },
              { label: "Tallahassee, Florida", fb: "Tallahassee is Florida's capital. The Constitution was written in Philadelphia." }],
            hint: "This building is Independence Hall. In which city is it?" }
        ] },

      /* ======================= Stop 6: Branches & Symbols ======================= */
      { id: "ne_branches", n: 6, title: "Branches & Symbols", icon: "🏛️", where: "the government house", bench: ["SS.3.CG.3.1", "SS.3.CG.2.4", "SS.3.CG.2.3"], postcard: "pc3_branches",
        steps: [
          { t: "teach", id: "c3_t_branches", title: "Three Branches of Government", art: { kind: "branches" },
            text: ["The Constitution set up <b>three branches</b> of government. Think of them as three rooms in a government house.",
                   "The <b>legislative branch</b> is Congress. It <b>makes the laws</b>. Congress meets in the U.S. Capitol.",
                   "The <b>executive branch</b> is led by the <b>President</b>. It <b>carries out the laws</b>.",
                   "The <b>judicial branch</b> is the courts, led by the Supreme Court. It <b>explains the laws</b> and decides if laws follow the Constitution.",
                   "Each branch has its own job, so no one part of government gets too much power. These are called <b>limits</b> on power. Florida has three branches too: the Florida Legislature, the Governor, and Florida courts."],
            words: [["branch", "one of the three parts of government"], ["Congress", "the group of lawmakers who make laws for the United States"], ["limit", "a rule that stops someone from having too much power"]] },
          { t: "mini", id: "c3_m_branches", game: "sort3", bench: ["SS.3.CG.3.1"], title: "Three Branches Sort",
            prompt: "Sort each card into the branch it describes: <b>legislative</b>, <b>executive</b>, or <b>judicial</b>.",
            bins: [{ id: "leg", label: "Legislative", icon: "🏛️" }, { id: "exe", label: "Executive", icon: "🖊️" }, { id: "jud", label: "Judicial", icon: "⚖️" }],
            cards: [
              { id: "congress", icon: "🏛️", text: "Congress", ans: "leg", why: "Congress is the legislative branch. It makes the laws.", hint: "Congress makes laws." },
              { id: "makes", icon: "📝", text: "Makes the laws", ans: "leg", why: "Making laws is the job of the legislative branch.", hint: "Which branch makes laws?" },
              { id: "president", icon: "🖊️", text: "The President", ans: "exe", why: "The President leads the executive branch.", hint: "The President leads one branch." },
              { id: "carries", icon: "📣", text: "Carries out the laws", ans: "exe", why: "Carrying out laws is the job of the executive branch.", hint: "Which branch carries out laws?" },
              { id: "courts", icon: "⚖️", text: "The Supreme Court and other courts", ans: "jud", why: "The courts are the judicial branch.", hint: "Courts belong to one branch." },
              { id: "explains", icon: "📖", text: "Explains the laws", ans: "jud", why: "Explaining laws is the job of the judicial branch.", hint: "Which branch explains laws?" }
            ] },
          { t: "teach", id: "c3_t_symbols", title: "Symbols, Documents, and Holidays", art: { kind: "photo", src: PH + "us_capitol.webp", cap: "The United States Capitol, Washington, D.C., where Congress meets" },
            text: ["The Constitution is one of the most important <b>documents</b> of the United States.",
                   "National <b>symbols</b> stand for our country. The U.S. Capitol and the Washington Monument are symbols. <b>Uncle Sam</b> is a made-up character who stands for the United States.",
                   "<b>Independence Day</b> is July 4. It celebrates the day in 1776 when the Declaration of Independence was adopted in Philadelphia.",
                   "<b>Constitution Day</b> is September 17. It celebrates the day in 1787 when the Constitution was signed."] ,
            words: [["document", "a written paper that gives important information"], ["holiday", "a special day to remember or celebrate something"]] },
          { t: "mini", id: "c3_m_symbols", game: "match3", bench: ["SS.3.CG.2.4", "SS.3.CG.2.3"], title: "Match the Symbols and Holidays",
            rounds: [[
              ["U.S. Constitution", "The plan for how our government works, signed in 1787"],
              ["Independence Day", "July 4, celebrating independence in 1776"],
              ["Constitution Day", "September 17, celebrating the signing of the Constitution"],
              ["U.S. Capitol", "The building in Washington, D.C., where Congress meets"],
              ["Uncle Sam", "A made-up character who stands for the United States"]
            ]] },
          { t: "q", id: "c3_q_branch1", bench: ["SS.3.CG.3.1"], art: { kind: "branches" },
            prompt: "Which branch of government <b>makes</b> the laws?",
            choices: [
              { label: "The legislative branch (Congress)", correct: true, fb: "Yes! Congress, the legislative branch, makes the laws." },
              { label: "The judicial branch (the courts)", fb: "The courts explain the laws. Congress makes them." },
              { label: "The executive branch (the President)", fb: "The executive branch carries out the laws. Congress makes them." }],
            hint: "Think about the job of Congress." },
          { t: "q", id: "c3_q_holiday", bench: ["SS.3.CG.2.3"],
            prompt: "Which holiday celebrates the signing of the Constitution on September 17, 1787?",
            choices: [
              { label: "Constitution Day", correct: true, fb: "Yes! Constitution Day is September 17." },
              { label: "Independence Day", fb: "Independence Day is July 4. It celebrates independence in 1776." },
              { label: "Martin Luther King Jr. Day", fb: "That holiday honors Martin Luther King Jr. in January." }],
            hint: "The holiday is named after the document that was signed." }
        ] },

      /* ======================= Stop 7: Heroes & Many Views ======================= */
      { id: "ne_heroes", n: 7, title: "Heroes & Many Views", icon: "⭐", where: "the heroes gallery", bench: ["SS.3.AA.1.1", "SS.3.G.2.6", "SS.3.G.4.2"], postcard: "pc3_heroes",
        steps: [
          { t: "teach", id: "c3_t_heroes", title: "Heroes and Patriots", art: { kind: "photo", src: PH + "tuskegee_airmen.webp", cap: "Pilots of the Tuskegee Airmen, photographed by Toni Frissell" },
            text: ["Some African Americans showed great <b>heroism</b> and <b>patriotism</b> while serving their country.",
                   "<b>1st Lt. Vernon Baker</b> was a soldier in World War II. In 1997, he received the <b>Medal of Honor</b>, the nation's highest award for bravery in battle.",
                   "<b>Sgt. 1st Class Melvin Morris</b> served in the Vietnam War and also received the Medal of Honor.",
                   "<b>Booker T. Washington</b> was born enslaved. He became a famous teacher and started the Tuskegee Institute, a school for African Americans in Alabama.",
                   "<b>Medal of Honor Day</b> is March 25. <b>Veterans Day</b> (November 11) and <b>Memorial Day</b> (the last Monday in May) honor people who served in the military."] ,
            words: [["heroism", "great courage"], ["patriotism", "love for and loyalty to one's country"], ["Medal of Honor", "the highest United States award for bravery in battle"]] },
          { t: "mini", id: "c3_m_heroes", game: "match3", bench: ["SS.3.AA.1.1", "SS.3.CG.2.3"], title: "Heroes Gallery Match",
            rounds: [[
              ["1st Lt. Vernon Baker", "World War II soldier who received the Medal of Honor in 1997"],
              ["Sgt. 1st Class Melvin Morris", "Vietnam War soldier who received the Medal of Honor"],
              ["Booker T. Washington", "Teacher who started the Tuskegee Institute"],
              ["Medal of Honor Day", "March 25, honoring Medal of Honor recipients"],
              ["Veterans Day", "November 11, honoring all who served in the military"]
            ]] },
          { t: "q", id: "c3_q_hero1", bench: ["SS.3.AA.1.1"],
            prompt: "Who started the Tuskegee Institute, a school for African Americans?",
            choices: [
              { label: "Booker T. Washington", correct: true, fb: "Yes! Booker T. Washington started the Tuskegee Institute in Alabama." },
              { label: "James Madison", fb: "James Madison helped write the Constitution." },
              { label: "Uncle Sam", fb: "Uncle Sam is a made-up character who stands for the United States." }],
            hint: "He was a famous teacher." },
          { t: "teach", id: "c3_t_views", title: "People See Places Differently", art: { kind: "ne", labels: true, cities: 1 },
            text: ["Many different <b>cultures</b> have settled in the Northeast. Native nations, such as the Haudenosaunee (also called the Iroquois), lived here long before Europeans came.",
                   "Later, people came from England, Ireland, Italy, and many other places. Each group brought foods, music, and traditions.",
                   "People see the same region in different ways. Let's read what two pen pals say about their homes."] ,
            words: [["culture", "the way of life of a group of people"]] },
          { t: "q", id: "c3_q_view1", label: "Pen Pal Letters", bench: ["SS.3.G.2.6", "ELA.3.R.3.3"],
            accounts: [
              { h: "Emma, from Vermont (made up)", t: "I love the Northeast in the fall. The hills turn orange and red, and we visit the maple farm to watch sap become syrup. Winters are snowy, and I go sledding." },
              { h: "Jayden, from Boston (made up)", t: "I love living near the ocean. We watch fishing boats come into the harbor, and my family eats clam chowder. The city is full of old brick buildings and history." }],
            prompt: "How are Emma's and Jayden's views of the Northeast <b>different</b>?",
            choices: [
              { label: "Emma describes fall colors and maple farms. Jayden describes the ocean, fishing boats, and a historic city.", correct: true, fb: "Yes! They live in different parts of the Northeast, so they describe it differently." },
              { label: "Both of them describe hot deserts.", fb: "Neither pen pal talks about deserts. Read what each one loves." },
              { label: "They both live in Vermont.", fb: "Emma lives in Vermont, and Jayden lives in Boston." }],
            hint: "Compare the places each pen pal describes." },
          { t: "q", id: "c3_q_roots", label: "Word Detective", bench: ["ELA.3.V.1.2"],
            prompt: "The word <b>autobiography</b> has the Greek root <b>graph</b>. What does <b>graph</b> mean?",
            choices: [
              { label: "To write or draw", correct: true, fb: "Yes! The root graph means to write or draw. An autobiography is a story someone writes about their own life." },
              { label: "Star", fb: "The root for star is astro. Graph means to write or draw." },
              { label: "Water", fb: "The root for water is hydr. Graph means to write or draw." }],
            hint: "Think about a photograph or a paragraph." },
          { t: "q", id: "c3_q_culture", bench: ["SS.3.G.4.2", "SS.3.G.4.4"],
            prompt: "Which group lived in the Northeast <b>long before</b> Europeans came?",
            choices: [
              { label: "Native nations, such as the Haudenosaunee", correct: true, fb: "Yes! Native nations lived in the Northeast long before Europeans arrived." },
              { label: "People from Italy", fb: "People from Italy came to the Northeast much later." },
              { label: "People from Ireland", fb: "People from Ireland came to the Northeast much later." }],
            hint: "Which group was here first?" }
        ] },

      /* ======================= Stop 8: Local Flavor Food Truck ======================= */
      { id: "ne_foodtruck", n: 8, title: "Local Flavor Food Truck", icon: "🚚", where: "the food truck", bench: ["SS.3.G.3.1", "SS.3.G.3.2", "SS.3.G.4.2", "SS.3.G.4.4"], postcard: "pc3_food",
        steps: [
          { t: "teach", id: "c3_t_food", title: "Local Flavor: Food and Place", art: { kind: "img", key: "ch3truck" },
            text: ["The food people eat often comes from the <b>land, water, and climate</b> around them.",
                   "New England's cold Atlantic waters are full of <b>clams</b> and <b>lobsters</b>. That is why New England clam chowder and Maine lobster rolls are famous there.",
                   "Philadelphia's <b>cheesesteak</b> became famous in the 1900s. Many cooks in Philadelphia came from Italian families, and the long Italian bread roll is part of the sandwich.",
                   "At the Postcard Patrol Food Truck, you'll build each dish, then match it to its <b>crops</b>, <b>climate</b>, and <b>cultural roots</b>!"] ,
            words: [["crop", "a plant that farmers grow for food"], ["cultural roots", "the traditions a food or custom comes from"]] },
          { t: "mini", id: "c3_m_foodtruck", game: "foodtruck", bench: ["SS.3.G.3.1", "SS.3.G.3.2", "SS.3.G.4.2", "SS.3.G.4.4"], title: "Postcard Patrol Regional Food Truck" },
          { t: "q", id: "c3_q_food1", bench: ["SS.3.G.3.2", "SS.3.G.4.4"],
            prompt: "Why is <b>clam chowder</b> a famous food in New England?",
            choices: [
              { label: "Clams live in the cold Atlantic Ocean along the New England coast.", correct: true, fb: "Yes! Local natural resources, like clams from the ocean, shape local foods." },
              { label: "Clams grow on maple trees.", fb: "Clams live in the ocean, not on trees." },
              { label: "New England is a hot desert.", fb: "New England has cold winters and is on the ocean coast." }],
            hint: "Where do clams live?" }
        ] },

      /* ======================= Stop 9: Write Back Home ======================= */
      { id: "ne_writehome", n: 9, title: "Write Back Home", icon: "✉️", where: "the writing desk", bench: ["ELA.3.C.4.1", "ELA.3.R.3.2", "ELA.3.C.3.1", "ELA.3.V.1.1"], postcard: "pc3_write",
        steps: [
          { t: "teach", id: "c3_t_research", title: "Research from Two Sources", art: { kind: "photos", list: [
              { src: PH + "constitution_p1.webp", cap: "Source 1: Page 1 of the Constitution (a primary source)" },
              { src: PH + "independence_hall.webp", cap: "Source 2: Independence Hall today (a photo)" }] },
            text: ["When we <b>research</b>, we gather information from more than one <b>source</b>.",
                   "Source 1 is the first page of the Constitution. It begins \"We the People.\"",
                   "Source 2 is a photo of Independence Hall, where the Constitution was written in 1787.",
                   "Together, these sources tell us <b>what</b> was written and <b>where</b>."] ,
            words: [["research", "to study sources to learn about something"], ["source", "something that gives information, like a document, photo, or book"]] },
          { t: "q", id: "c3_q_research", label: "Research Detective", bench: ["ELA.3.C.4.1", "SS.3.A.1.1"],
            prompt: "Using <b>both</b> sources, which sentence puts the information together correctly?",
            choices: [
              { label: "The Constitution, which begins \"We the People,\" was written at Independence Hall.", correct: true, fb: "Yes! Source 1 shows \"We the People,\" and Source 2 shows where it was written." },
              { label: "The Constitution was written in Florida.", fb: "Neither source says Florida. The photo shows Independence Hall in Philadelphia." },
              { label: "Independence Hall is a waterfall.", fb: "The photo shows a brick building with a clock tower." }],
            hint: "Take one fact from each source." },
          { t: "q", id: "c3_q_summary", label: "Text Detective", bench: ["ELA.3.R.3.2"],
            passage: ["The Northeast is a region in the northeastern United States. It has nine states, including Pennsylvania, New York, and the New England states. The region has mountains, lakes, and a coast on the Atlantic Ocean. It has four seasons, with cold, snowy winters. In 1787, leaders wrote the Constitution in Philadelphia."],
            prompt: "Which sentence is the best <b>summary</b> of this passage?",
            choices: [
              { label: "The Northeast has nine states, mountains, lakes, an ocean coast, four seasons, and is where the Constitution was written.", correct: true, fb: "Yes! A summary tells the central idea and the key details in a short way." },
              { label: "The Northeast has snowy winters.", fb: "That is only one detail. A summary includes the central idea too." },
              { label: "Philadelphia is in Florida.", fb: "Philadelphia is in Pennsylvania, in the Northeast." }],
            hint: "A summary needs the central idea plus a couple of key details." },
          { t: "mini", id: "c3_m_edit", game: "edit2", bench: ["ELA.3.C.3.1"], title: "Postcard Editor",
            rounds: [
              { text: "the constitution was written in philadelphia.", prompt: "Which choice fixes the mistakes?", ans: "The Constitution was written in Philadelphia.", choices: ["The Constitution was written in Philadelphia.", "the Constitution was written in Philadelphia.", "The Constitution was written in philadelphia"], why: "A sentence starts with a capital letter, names like Constitution and Philadelphia are capitalized, and a sentence ends with a period." },
              { text: "is maine the farthest northeast state?", prompt: "Which choice fixes the mistakes?", ans: "Is Maine the farthest northeast state?", choices: ["Is Maine the farthest northeast state?", "Is maine the farthest northeast state?", "is Maine the farthest northeast state."], why: "A question starts with a capital letter and ends with a question mark. Place names like Maine are capitalized." },
              { text: "Niagara Falls is a watterfall", prompt: "Which choice is spelled and punctuated correctly?", ans: "Niagara Falls is a waterfall.", choices: ["Niagara Falls is a waterfall.", "Niagara Falls is a watterfall.", "niagara Falls is a waterfall"], why: "Waterfall is spelled w-a-t-e-r-f-a-l-l, and the sentence needs a capital letter and a period." }
            ] },
          { t: "mini", id: "c3_m_writehome", game: "writehome3", bench: ["ELA.3.V.1.1", "ELA.3.C.4.1"], title: "Write Back Home: Northeast Postcard" }
        ] }
    ],
    ending: [
      { t: "story", art: "independencehall", speaker: "pip", mood: "happy", title: "Nine Northeast Postcards!",
        text: ["You did it, <b>{name}</b>! You found all nine Northeast postcards!",
               "You explored the Northeast states, mountains, lakes, and landmarks. You learned why we have a government, how it gets power from the people, and what the three branches do.",
               "And your Write Back Home postcard is safe in the album."] },
      { t: "story", art: "ch3truck", speaker: "pelican", mood: "happy", title: "Northeast Explorer",
        text: ["Wonderful detective work! You earned the <b>Northeast Explorer</b> badge.",
               "Look! A postcard from the food truck has a new clue. It shows a tall stalk of golden wheat and wide, flat fields.",
               "The next stop is the <b>Midwest</b>, the land of plains, lakes, and prairies!"] }
    ]
  };

  var POSTCARDS3 = {
    pc3_states: { title: "Greetings from the Northeast!", art: "ne", bench: "SS.3.G.2.3",
      fact: "In our class, the Northeast region has 9 states. Rhode Island is the smallest state in the country.", src: "National Geographic Education: \u201cUnited States Regions\u201d" },
    pc3_land: { title: "Greetings from Niagara Falls!", art: "niagara", bench: "SS.3.G.2.4",
      fact: "Niagara Falls is a huge waterfall between Lake Erie and Lake Ontario, on the border of New York and Canada.", src: "National Park Service; Niagara Falls State Park" },
    pc3_landmarks: { title: "Greetings from Philadelphia!", art: "independence", bench: "SS.3.G.2.5",
      fact: "Independence Hall in Philadelphia is where the Declaration of Independence was adopted in 1776 and the Constitution was written in 1787.", src: "National Park Service: Independence National Historical Park" },
    pc3_climate: { title: "Greetings from Fall in Vermont!", art: "vermont", bench: "SS.3.G.3.1",
      fact: "The Northeast has four seasons, including cold, snowy winters. Boston's average January high is about 37°F.", src: "NOAA National Centers for Environmental Information, 1991\u20132020 Climate Normals" },
    pc3_constitution: { title: "Greetings from We the People!", art: "constitution", bench: "SS.3.CG.1.2",
      fact: "The Constitution's Preamble begins \"We the People,\" showing that the government gets its power from the people.", src: "U.S. Constitution, Preamble (National Archives)" },
    pc3_branches: { title: "Greetings from the U.S. Capitol!", art: "capitol", bench: "SS.3.CG.3.1",
      fact: "Congress, the legislative branch, meets in the U.S. Capitol in Washington, D.C. Congress makes the nation's laws.", src: "United States Senate; Architect of the Capitol" },
    pc3_heroes: { title: "Greetings from the Heroes Gallery!", art: "tuskegee", bench: "SS.3.AA.1.1",
      fact: "1st Lt. Vernon Baker received the Medal of Honor in 1997 for his bravery in World War II.", src: "U.S. Army: Medal of Honor recipients" },
    pc3_food: { title: "Greetings from the Food Truck!", art: "ch3truck", bench: "SS.3.G.4.4",
      fact: "New England clam chowder uses clams from the cold Atlantic Ocean. Local resources and cultures shape regional foods.", src: "National Park Service; regional food histories" },
    pc3_write: { title: "Greetings from the Northeast Writing Desk!", art: "ch3hub", bench: "ELA.3.C.4.1",
      fact: "Researchers use more than one source to learn about a topic.", src: "Florida B.E.S.T. ELA.3.C.4.1" }
  };
  Object.keys(POSTCARDS3).forEach(function (k) { POSTCARDS[k] = POSTCARDS3[k]; });

  var GLOSSARY3 = {
    "region": "a large area with things in common, like land, weather, or history",
    "new england": "the six states in the northeast corner of the United States: Maine, New Hampshire, Vermont, Massachusetts, Rhode Island, and Connecticut",
    "physical feature": "a part of the land or water made by nature, like a mountain, river, or lake",
    "physical features": "parts of the land or water made by nature, like mountains, rivers, or lakes",
    "waterfall": "a place where a river falls down over rocks",
    "landmark": "an important or well-known place", "landmarks": "important or well-known places",
    "natural landmarks": "landmarks made by nature", "man-made landmarks": "landmarks built by people",
    "season": "one of the four parts of the year: spring, summer, fall, or winter", "seasons": "the four parts of the year: spring, summer, fall, and winter",
    "bar graph": "a chart that uses bars to compare amounts",
    "natural resource": "something from nature that people use", "natural resources": "things from nature that people use",
    "constitution": "the written plan for how the United States government works",
    "constitutional convention": "the meeting in Philadelphia in 1787 where leaders wrote the U.S. Constitution",
    "government": "the group of people and rules that run a country, state, or town",
    "rights": "freedoms that every person should have",
    "preamble": "the introduction at the beginning of the Constitution",
    "consent of the governed": "the idea that the government gets its power from the people",
    "representative": "a person chosen to speak and make decisions for a group of people", "representatives": "people chosen to speak and make decisions for a group of people",
    "branch": "one of the three parts of government", "branches": "the three parts of government",
    "congress": "the group of lawmakers who make laws for the United States",
    "limit": "a rule that stops someone from having too much power", "limits": "rules that stop someone from having too much power",
    "legislative branch": "the branch of government that makes laws; Congress",
    "executive branch": "the branch of government that carries out laws; led by the President",
    "judicial branch": "the branch of government that explains laws; the courts",
    "document": "a written paper that gives important information", "documents": "written papers that give important information",
    "symbols": "things that stand for something else", "symbol": "something that stands for something else",
    "holiday": "a special day to remember or celebrate something",
    "heroism": "great courage", "patriotism": "love for and loyalty to one's country",
    "medal of honor": "the highest United States award for bravery in battle",
    "culture": "the way of life of a group of people", "cultures": "ways of life of groups of people",
    "crop": "a plant that farmers grow for food", "crops": "plants that farmers grow for food",
    "cultural roots": "the traditions a food or custom comes from",
    "climate": "the usual weather of a place over many years",
    "research": "to study sources to learn about something",
    "source": "something that gives information, like a document, photo, or book", "sources": "things that give information, like documents, photos, or books",
    "primary source": "a source from the time of an event, like a letter, photo, or document",
    "summary": "a short retelling of the most important ideas",
    "caption": "the words printed under a picture that tell about it",
    "author's purpose": "the reason an author writes, such as to inform, persuade, or entertain"
  };

  window.CHAPTER3 = CHAPTER3;
  window.POSTCARDS3 = POSTCARDS3;
  window.GLOSSARY3 = GLOSSARY3;
})();
