# Postcard Patrol v1.1-preview: Fact check (Chapter 1)

Checked Dec 8, 2026 (ET). Each fact the game teaches is listed below with its source. **⚑ = flagged for Elston's review.**

## Standards
| Claim | Source |
|---|---|
| Grade 3 has 35 benchmarks. Chapter 1 teaches SS.3.G.1.2–1.6, SS.3.G.2.1, SS.3.G.2.2, and SS.3.A.1.1–1.3. The wording in `js/standards.js` is exact. | Florida's State Academic Standards – Social Studies, 2026 (Rule 6A-1.09401, F.A.C.), `ssstandards202607.pdf`, Grade 3 pages; compared word for word, 0 mismatches |

## Map skills (Stations 1–2, 5, 6)
| Claim | Source |
|---|---|
| A compass rose shows directions. N, E, S, W are the cardinal directions. The "Never Eat Soggy Waffles" memory trick. | National Geographic Education, "Cardinal Directions and Maps" (grades 2–3): https://education.nationalgeographic.org/resource/cardinal-directions-and-maps/ |
| The intermediate directions are NE, SE, SW, NW. The term "intermediate directions" comes from the benchmark. | SS.3.G.1.2 wording; widely used definition |
| Maps use symbols, and a legend or key explains them. Maps have scale and grids. | National Geographic Education, "Map": https://education.nationalgeographic.org/resource/map/ |
| Physical, political, elevation, and population maps and what each one is for | SS.3.G.1.4 wording; NatGeo "Map" (shading for elevation; symbols); NatGeo MapMaker "Elevation and Depth" and "Population Density". ⚑ The kid-level one-line definitions are written by us. NatGeo has no single "types of maps" page that covers all four. |
| Pelican Bay (town map) and Pelican Isle (island) | Made up for the game and labeled as made up on screen |

## Continents and oceans (Station 3)
| Claim | Source |
|---|---|
| Seven continents: North America, South America, Europe, Asia, Africa, Australia, Antarctica | NatGeo "Cardinal Directions and Maps" lesson; common U.S. elementary convention. ⚑ The map labels Oceania as "Australia" for grade 3. |
| Five named oceans, including the Southern Ocean | NOAA, "How many oceans are there?": https://oceanservice.noaa.gov/facts/howmanyoceans.html (there is one global ocean; the U.S. recognizes five named oceans) |
| The Pacific is the largest and deepest. The Atlantic is second. The Arctic is the smallest. | NOAA, "What is the largest ocean basin on Earth?": https://oceanservice.noaa.gov/facts/biggestocean.html |
| Florida's east coast touches the Atlantic | Natural Earth coastline; basic geography |

## Globe vs. flat map (Station 4)
| Claim | Source |
|---|---|
| Globes show shape and size close to true. Flat maps distort, and Mercator enlarges land near the poles. | Britannica, "Why Does Greenland Look So Big on Some Maps?": https://kids.britannica.com/scholars/article/Why-Does-Greenland-Look-So-Big-on-Some-Maps/702394 |
| Africa is "about 14 times bigger" than Greenland | Britannica: Greenland 2,166,086 sq km; Africa about 30,365,000 sq km; ratio 14.0. Reuters, "The true size of Africa" (Sept 3, 2025) also says "about 14 times larger". |
| The game's flat map uses the Mercator projection and the globe uses the orthographic projection | Both computed in `tools/make_maps.py` from Natural Earth |

## Scale (Station 6)
Straight-line (great-circle) distances were computed from U.S. Census Bureau 2023 Gazetteer place points (`2023_gaz_place_12.txt`). The on-screen maps are drawn to scale from Natural Earth.

| Pair | Census points | Map city-center points | Game says |
|---|---|---|---|
| Tampa–Miami | 206.1 mi | 205.8 mi | about 200 (4 blocks × 50) |
| Jacksonville–Miami | 327.4 mi | 328.2 mi | about 300 (3 blocks × 100) |
| Tampa–Clearwater | 17.9 mi | 21.0 mi | about 20 (4 blocks × 5) |

⚑ All three answers are rounded "about" numbers for grade 3. Tampa–Clearwater depends on which point in each city you use (18–21 mi). Road distances are longer, and the postcard says so.

## North America and the Caribbean (Station 7)
| Claim | Source |
|---|---|
| Canada is north of the U.S. and Mexico is south | Natural Earth |
| Counting land and water, Canada is the largest country in North America and the U.S. is second | Britannica list of countries by area (Canada about 9.98M sq km, U.S. about 9.83M sq km total). ⚑ By land area alone, the U.S. is slightly larger, so the postcard says "counting land and water". The CIA World Factbook was the original planned source, but CIA retired it on Feb 4, 2026, so Britannica is used instead. |
| Cuba, the Bahamas, Jamaica, Haiti, and the Dominican Republic are countries. Haiti (west) and the Dominican Republic (east) share Hispaniola. Cuba is the largest Caribbean island. | Natural Earth admin-0 data; Britannica country articles |
| Puerto Rico is a U.S. commonwealth (territory), not a state, and people born there are U.S. citizens | 8 U.S.C. § 1402: https://uscode.house.gov/ ; CRS, "Puerto Rico: Political Status and Background" (IF10241): https://www.congress.gov/crs-product/IF10241 ; DOI OIA: https://www.doi.gov/oia/islands/puertorico. ⚑ CRS notes that the legal weight of "commonwealth" is debated. The game's wording, "belongs to the U.S. but is not a state", is the safe kid version. |

## Five regions (Station 8)
| Claim | Source |
|---|---|
| Five regions and the states in each: NE (CT, ME, MA, NH, NJ, NY, PA, RI, VT); SE (AL, AR, DE, FL, GA, KY, LA, MD, MS, NC, SC, TN, VA, WV); MW (IL, IN, IA, KS, MI, MN, MO, OH, ND, NE, SD, WI); SW (AZ, NM, OK, TX); W (AK, CA, CO, HI, ID, NV, MT, OR, UT, WA, WY) | National Geographic Education, "United States Regions": https://education.nationalgeographic.org/resource/united-states-regions/ (checked state by state against `make_maps.py`) |
| Florida is in the Southeast. Alaska and Hawaii are in the West. | Same |

⚑ The Florida standard does not name which states go in each region. Some Florida textbooks group states differently, for example putting Delaware or Maryland in the Northeast. The teach text says "In our class…" to soften this.

## Sources and the Digital Archive (Station 9)
| Item | Facts used | Verified against |
|---|---|---|
| Fort Brook, Tampa, Fla. postcard | 1902; Newberry Library, Curt Teich Postcard Archives; public domain | Wikimedia Commons metadata (date 1902; credit CARLI `nby_teich` id 429367). ⚑ The maker is not recorded, so the game says "name not recorded". An earlier draft said "Detroit Photographic Company", which was not supported, and it was removed. |
| Tampa Bay on the Gulf of Mexico | 1837 hand-colored lithograph, Gray & James, Library of Congress | Commons and LoC metadata (LCCN 96507236): date 1837. ⚑ **FT v11 credits call this "A picture from 1835", and the FT file is named `fort_brooke_1835`. The LoC date is 1837. FT should be corrected too.** |
| The steamer Florida leaving Port Tampa for Cuba | June 1, 1898; The Times (Richmond, VA), p. 1; Library of Congress Chronicling America | Commons metadata and credit line (LoC sn85034438/1898-06-01) |
| Skyline, Tampa, Florida | 2007 photo by Carol M. Highsmith, Library of Congress | Commons/EXIF (Oct 31, 2007); LoC LCCN 2010630347 |
| "Tampa: A City on the Bay" article | Written for the game (secondary-source example) | Labeled on screen as made by the game team |
| Primary source = made by someone who was there at the time; secondary = made later by someone who was not | Standard grade-3 definition (Library of Congress "Using Primary Sources"); SS.3.A.1.1 |

Source Sort cards (the letter to grandma, the diary, and so on) are made-up examples.

## ELA (B.E.S.T.) additions in v1.1
**Standards wording:** `js/ela-standards.js` is generated by `tools/make_ela_standards.py` from the official PDF text (`ela-src/best2025.txt`), and the test suite checks each row against that text. Source: Florida's State Academic Standards (B.E.S.T.) English Language Arts, 2025, Rule 6A-1.09401, F.A.C., effective December 2025: https://flrules.org/gateway/readRefFile.asp?filename=B.E.S.T.+ELA+Standards+2025_Clean+6A-1.09401.pdf&refId=18865 (reference page https://flrules.org/gateway/reference.asp?No=Ref-18865). Grade 3 section is pp. 51–59; ELA Expectations are in Appendix A; the Greek/Latin roots list is in Appendix D. ⚑ The FDOE copy of the older 2021 file returned a 403 to our downloader, so the 2025 rule copy on flrules.org was used. If the district uses a different edition, the codes and text should be re-checked.

| Claim or design choice | Source / note |
|---|---|
| ELA.3.R.2.1 (text features; chronology, comparison, cause/effect), R.2.2 (central idea and details), R.3.2 (summarize), R.3.3 (compare two authors), V.1.1 (academic vocabulary), V.1.2 (roots), V.1.3 (context clues, multiple-meaning words), C.1.4 (expository writing with sources), C.4.1 (research, organize information from multiple sources), EE.1.1 (cite evidence), EE.3.1 (make inferences) | Exact benchmark wording, B.E.S.T. ELA 2025, Grade 3 and K-12 ELA Expectations |
| "Chronology, comparison, cause and effect" with clue words (first/next/then; both/but/on the other hand; because/so/as a result) | Named in ELA.3.R.2.1; clue-word lists are common grade-3 teaching language, not from the standard |
| geo = earth, graph = write, chron = time | B.E.S.T. Appendix D, Greek and Latin roots, 3rd–5th sample list. "Geography" and "chronology" are shown only as examples built from those roots |
| "Key" has more than one meaning (a tool for a lock, part of a map, a piano key) | Dictionary meanings; the question uses clue words in the sentence |
| Central idea, summary, and caption definitions | Grade-appropriate wording; a caption "explains a picture or map" |
| Regions passage: five regions; Florida is in the Southeast; Alaska and Hawaii are in the West | Same as the Station 8 facts above (National Geographic five-region grouping) |
| Neighbors passage: Canada is north of the U.S., Mexico is south; Cuba, Jamaica, and the Bahamas are Caribbean island countries | Same as the Station 7 facts above |
| Time Order uses the 1837 print, the 1898 newspaper picture, and the 2007 photo | Dates verified in the Station 9 table above |
| ⚑ **Account A (a diary) and Account B (an encyclopedia-style article) about the steamer *Florida* are made up for the game** and are labeled "(made up)" on screen. They only use the event in the verified 1898 newspaper record (the ship left Port Tampa for Cuba in 1898). The exact date is not stated in them. | Made up for teaching R.3.3; compare with the Station 9 record |
| ⚑ The Research step (C.4.1) uses the 1837 print and 2007 photo records from the Digital Archive. The correct answer is the sentence that uses both sources. | Station 9 table |
| ⚑ **Write Back to Pip (C.1.4, V.1.1) is a short writing sample, not a scored item.** The game only checks for 2+ sentences and 2+ Word Bank words, gives one kind nudge, and then accepts the text. Teachers read it in the Teacher view. It does not show mastery of C.1.4 (the benchmark asks for an introduction, facts, transitions, and a conclusion). | Design note |
| ⚑ **Read to me** supports ELA.3.F.1.4 (fluency/expression) by modeling reading aloud. The game does not score fluency. | Design note |
| ELA Expectations EE.1.1 and EE.3.1 are tagged lightly (two or three items). They are overarching skills, not separate lessons. | Design note |
| Not targeted on purpose: ELA.3.F.1.3 (decoding), ELA.3.C.1.1 (cursive), ELA.3.C.5.2 (digital writing tools) | Do not fit a map-and-sources game |

## Story
Pip, Professor Pelican, Detective Sam, the mailbag, the feather, and the Florida History Detective Agency are fictional.

## Chapter 2: The Southeast
| Fact used in game | Note |
|---|---|
| Southeast region states in our class: AL, AR, DE, FL, GA, KY, LA, MD, MS, NC, SC, TN, VA, WV (14) | Matches the Chapter 1 regions map. Some sources group Delaware and Maryland with the Northeast or Mid-Atlantic; the game says "In our class" to flag the grouping. |
| Florida is a peninsula; the Everglades is a wetland often called a "river of grass" | National Park Service |
| Castillo de San Marcos: Spanish fort in St. Augustine, building began 1672; St. Augustine settled by the Spanish in 1565 | National Park Service |
| Florida became the 27th state on March 3, 1845; state tree sabal palm; nickname Sunshine State | Florida Department of State |
| Tallahassee to Jacksonville about 155 miles straight line | Computed from U.S. Census Bureau 2023 Gazetteer city points |
| Gulf label reads "Gulf of America" to match the Chapter 2 maps; Chapter 1 archive titles keep the historical name "Gulf of Mexico" | Naming note |
| SS.3.G.4.3 (compare a U.S. region's cultures with Canada, Mexico, or the Caribbean) is not taught in Chapter 2 | Planned for a later chapter (pitch: Ch 8), so it is not tagged as Chapter 2 |
| Write Back Home is a writing sample for teacher review, not auto-scored | Design note |
| Airboat Mail Run is just for fun and does not affect standards scores | Design note |
