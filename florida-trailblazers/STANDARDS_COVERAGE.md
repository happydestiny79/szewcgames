# Florida Trailblazers — Grade 4 standards coverage (v13, 13.0-preview)

Florida Trailblazers is a **Grade 4 only** game. Every benchmark tag on a question, map, story scene, or riddle is a Grade 4 Social Studies or Grade 4 B.E.S.T. ELA benchmark (plus ELA.K12.EE.1.1). Grade 3 tags were removed in v12; Grade 3 is covered by the separate game *Postcard Patrol*.

This file is generated from the game data by `tools/v13/make_coverage.js`, so it matches what the Teacher view shows. Re-run it after changing tags.

## Sources (read for v12)

- Social Studies: *Florida's State Academic Standards – Social Studies, 2026* (Rule 6A-1.09401, F.A.C., Ref-19653) — <https://flrules.org/gateway/reference.asp?No=Ref-19653>; CPALMS copy of the same PDF: <https://cpalmsmediaprod.blob.core.windows.net/uploads/docs/standards/best/ss/ssstandards202607.pdf> (Grade 4 = PDF pp. 30–37). CPALMS course page: Social Studies Grade 4 (#5021060), <https://www.cpalms.org/PreviewCourse/Preview/5021060>.
- ELA: *Florida's State Academic Standards – B.E.S.T. English Language Arts, 2025* (Rule 6A-1.09401, F.A.C., Ref-18865) — <https://flrules.org/gateway/reference.asp?No=Ref-18865> (Grade 4 Reading = PDF pp. 63–64, Vocabulary = p. 67, EE.1.1 = p. 10); CPALMS copy: <https://cpalmsmediaprod.blob.core.windows.net/uploads/docs/standards/best/la/bestela202511.pdf>.
- Wording in `js/benchmarks.js` (`GRADE4_SS`, `GRADE4_ELA`) was copied from these PDFs by `src/v12/extract.py` and is checked word for word by `tools/test_grade4_v12.py`.

**Status key:** ✅ covered in a playable chapter · 📝 drafted for Case 2 chapters 3–5 (not playable yet) · ⬜ not covered yet.

## Summary

- **Social Studies (Grade 4, 70 benchmarks):** 26 covered in playable chapters, 2 only in Case 2 drafts, 42 not covered yet.
- **ELA (Grade 4 Reading + Vocabulary, 14 benchmarks, plus ELA.K12.EE.1.1):** 9 covered (including EE.1.1), 0 only in drafts, 6 not covered yet.
- Writing (C), Communication, and Foundations strands are not targeted by this reading-and-history game and are not listed.

## Grade 4 Social Studies

### American History

| Benchmark | Official wording (2026) | PDF p. | Status | Where in the game |
|---|---|---|---|---|
| SS.4.A.1.1 | Analyze primary and secondary resources to identify significant individuals and events throughout Florida history. | 30 | ✅ | Case 1 · Ch. 1 St. Augustine · `sa7` A Note Under the Case (mc)<br>Case 1 · Ch. 2 Fort Mose · `fm1museum` The People of Mose (story)<br>Case 1 · Ch. 2 Fort Mose · `fm2read` Reading Room: Claim and Evidence (evidence)<br>Case 1 · Ch. 2 Fort Mose · `fm6match` Clue Board: Match Clues to Places (match)<br>Case 1 · Ch. 3 Tallahassee / Mission San Luis · `tl2` Reading Room: Compare Two Texts (multi)<br>Case 1 · Ch. 3 Tallahassee / Mission San Luis · `tl3` Reading Room: Old Words (typed)<br>Case 1 · Ch. 3 Tallahassee / Mission San Luis · `sl5` Old Writings (typed)<br>Case 1 · Ch. 3 Tallahassee / Mission San Luis · `deduce` Arrest Warrant (warrant)<br>Case 1 · Penny's riddle `r2` (at tl1)<br>Case 2 · Ch. 1 Weedon Island · `wi1mound` Stories in the Shells (story)<br>Case 2 · Ch. 1 Weedon Island · `wi1read` Reading Room: Central Idea (mc)<br>Case 2 · Ch. 2 Fort Brooke · `fb1read` Reading Room: Claim and Evidence (evidence)<br>Case 2 · Ch. 3 Plant Hotel · `ph2today` Photo Detective: Then and Now (mc)<br>Case 2 · Ch. 3 Plant Hotel · `ph4camp` Primary Source: A Camp in Tampa, 1898 (typed)<br>Case 2 · Ch. 4 Ybor City (draft) · `yc3` Reading Room: The Lector (evidence) — draft<br>Case 2 · Ch. 5 Port of Tampa (draft) · `pt2` 1898: Soldiers at the Docks (typed) — draft |
| SS.4.A.1.2 | Synthesize information related to Florida history through print and electronic media. | 30 | ⬜ | — |
| SS.4.A.2.1 | Compare Native American tribes in Florida. | 30 | ✅ | Case 1 · Ch. 1 St. Augustine · `sa4` The Timucua People (mc)<br>Case 1 · Ch. 3 Tallahassee / Mission San Luis · `sl4` Compare Two Peoples (multi)<br>Case 2 · Ch. 1 Weedon Island · `wi1mound` Stories in the Shells (story)<br>Case 2 · Ch. 1 Weedon Island · `wi1tocobaga` The Tocobaga of Safety Harbor (story)<br>Case 2 · Ch. 1 Weedon Island · `wi1compare` Not One Story — Many Peoples (match)<br>Case 2 · Ch. 1 Weedon Island · `wi1read` Reading Room: Central Idea (mc)<br>Case 2 · Ch. 1 Weedon Island · `wi1word` Word Work: Midden (mc) |
| SS.4.A.3.1 | Identify explorers who came to Florida and the motivations for their expeditions. | 31 | ✅ | Case 1 · Ch. 1 St. Augustine · `sa2` Why Did Explorers Come? (mc)<br>Case 2 · Ch. 1 Weedon Island · `wi1explorers` Explorers on This Bay (mc) |
| SS.4.A.3.2 | Describe causes and effects of European colonization on the Native American tribes of Florida. | 31 | ✅ | Case 1 · Ch. 1 St. Augustine · `sa4` The Timucua People (mc)<br>Case 1 · Ch. 3 Tallahassee / Mission San Luis · `sl4` Compare Two Peoples (multi)<br>Case 1 · Ch. 3 Tallahassee / Mission San Luis · `sl6` 1704: The End of the Mission (mc)<br>Case 2 · Ch. 1 Weedon Island · `wi1effects` A Homeland Changed (mc) |
| SS.4.A.3.3 | Identify the significance of St. Augustine as the oldest permanent European settlement in the United States. | 31 | ✅ | Case 1 · Ch. 1 St. Augustine · `sa3` The Oldest City (mc)<br>Case 1 · Ch. 3 Tallahassee / Mission San Luis · `stone` Clean the Founding Stone (dust)<br>Case 1 · v3 layer · `stone` Clean the Founding Stone<br>Case 1 · Penny's riddle `r1` (at fm1) |
| SS.4.A.3.4 | Explain the purpose of and daily life on missions (San Luis de Talimali in present-day Tallahassee). | 31 | ✅ | Case 1 · Ch. 3 Tallahassee / Mission San Luis · `sl1` Mission San Luis (story)<br>Case 1 · Ch. 3 Tallahassee / Mission San Luis · `sl2` Why Build a Mission? (mc)<br>Case 1 · Ch. 3 Tallahassee / Mission San Luis · `sl3` Explore the Mission (hub)<br>Case 1 · Ch. 3 Tallahassee / Mission San Luis · `sl3match` Match Each Place to Its Purpose (match)<br>Case 1 · Ch. 3 Tallahassee / Mission San Luis · `sl4read` Reading Room: How Is It Organized? (mc)<br>Case 1 · Ch. 3 Tallahassee / Mission San Luis · `sl6order` The San Luis Timeline (order) |
| SS.4.A.3.5 | Identify the significance of Fort Mose as the first free African community in the United States. | 31 | ✅ | Case 1 · Ch. 2 Fort Mose · `fm1` Fort Mose (story)<br>Case 1 · Ch. 2 Fort Mose · `fm2` Why Fort Mose Matters (mc)<br>Case 1 · Ch. 2 Fort Mose · `fm2read` Reading Room: Claim and Evidence (evidence)<br>Case 1 · Ch. 2 Fort Mose · `fm2purpose` Reading Room: Sum It Up (mc) |
| SS.4.A.3.6 | Identify the effects of Spanish rule in Florida. | 31 | ✅ | Case 1 · Ch. 1 St. Augustine · `sa1` The Castillo de San Marcos (story)<br>Case 1 · Ch. 1 St. Augustine · `sa1wall` The Wall That Wouldn't Break (story)<br>Case 1 · Ch. 1 St. Augustine · `sa2read` Reading Room: The Rock That Saved St. Augustine (mc)<br>Case 1 · Ch. 1 St. Augustine · `sa6` Flags Over Florida (multi) |
| SS.4.A.3.7 | Identify nations (Spain, France, England) that controlled Florida before it became a United States territory. | 31 | ✅ | Case 1 · Ch. 1 St. Augustine · `sa3` The Oldest City (mc)<br>Case 1 · Ch. 1 St. Augustine · `sa3order` Put It in Order (order)<br>Case 1 · Ch. 1 St. Augustine · `sa6` Flags Over Florida (multi)<br>Case 1 · Ch. 2 Fort Mose · `fm3` Hard Times at Mose (typed)<br>Case 1 · Ch. 3 Tallahassee / Mission San Luis · `tl2` Reading Room: Compare Two Texts (multi)<br>Case 1 · Penny's riddle `r3` (at deduce) |
| SS.4.A.3.8 | Explain how the Seminole tribe formed and the purpose for their migration. | 31 | ✅ | Case 2 · Ch. 2 Fort Brooke · `fb1origins` Who Are the Seminoles? (mc) |
| SS.4.A.3.9 | Explain how Florida (Adams-Onis Treaty) became a United States territory. | 31 | ✅ | Case 1 · Ch. 3 Tallahassee / Mission San Luis · `tl2` Reading Room: Compare Two Texts (multi)<br>Case 1 · Ch. 3 Tallahassee / Mission San Luis · `tl2b` Reading Room: Text Features (mc)<br>Case 1 · Ch. 3 Tallahassee / Mission San Luis · `tl3` Reading Room: Old Words (typed)<br>Case 2 · Ch. 2 Fort Brooke · `fb1founding` 1824: A Post on the Harbor (mc) |
| SS.4.A.3.10 | Identify the causes and effects of the Seminole Wars. | 31 | ✅ | Case 2 · Ch. 2 Fort Brooke · `fb1seminole` The Seminole Wars (multi) |
| SS.4.A.4.1 | Explain the effects of technological advances on Florida. | 31 | ✅ | Case 2 · Ch. 3 Plant Hotel · `ph1` The Railroad Comes to Tampa (mc)<br>Case 2 · Ch. 3 Plant Hotel · `ph1grow` How the Railroad Changed Tampa (multi)<br>Case 2 · Ch. 3 Plant Hotel · `ph3` Reading Room: What Changed? (evidence) |
| SS.4.A.4.2 | Describe pioneer life in Florida. | 31 | ✅ | Case 2 · Ch. 2 Fort Brooke · `fb1founding` 1824: A Post on the Harbor (mc)<br>Case 2 · Ch. 2 Fort Brooke · `fb1town` A Town Beside the Fort (typed) |
| SS.4.A.5.1 | Describe Florida’s involvement (secession, blockades of ports, the battles of Ft. Pickens, Olustee, Ft. Brooke, Natural Bridge, food supply) in the Civil War. | 31 | ✅ | Case 2 · Ch. 2 Fort Brooke · `fb1civilwar` The Civil War Comes to the Harbor (mc)<br>Case 2 · Ch. 2 Fort Brooke · `fb1read` Reading Room: Claim and Evidence (evidence) |
| SS.4.A.5.2 | Summarize challenges that Floridians faced during Reconstruction. | 31 | ⬜ | — |
| SS.4.A.6.1 | Describe the economic development of Florida’s major industries. | 32 | ✅ | Case 2 · Ch. 3 Plant Hotel · `ph2` A Palace of Silver Minarets (typed)<br>Case 2 · Ch. 4 Ybor City (draft) · `yc1` A City of Brick and Work (mc) — draft<br>Case 2 · Ch. 5 Port of Tampa (draft) · `pt1` Where Trains Met Ships (mc) — draft<br>Case 2 · Ch. 5 Port of Tampa (draft) · `pt4` Reading Room: A Harbor That Changed a City (mc) — draft |
| SS.4.A.6.2 | Summarize contributions that immigrant groups made to Florida. | 32 | 📝 | Case 2 · Ch. 4 Ybor City (draft) · `yc1` A City of Brick and Work (mc) — draft<br>Case 2 · Ch. 4 Ybor City (draft) · `yc2` Many Homelands, One Neighborhood (multi) — draft<br>Case 2 · Ch. 4 Ybor City (draft) · `yc3` Reading Room: The Lector (evidence) — draft<br>Case 2 · Ch. 4 Ybor City (draft) · `yc4` Bread, Sandwiches, and Chickens (mc) — draft |
| SS.4.A.6.3 | Describe the contributions of significant individuals to Florida. | 32 | ✅ | Case 2 · Ch. 3 Plant Hotel · `ph1` The Railroad Comes to Tampa (mc)<br>Case 2 · Ch. 3 Plant Hotel · `ph2` A Palace of Silver Minarets (typed)<br>Case 2 · Ch. 4 Ybor City (draft) · `yc1` A City of Brick and Work (mc) — draft |
| SS.4.A.6.4 | Describe effects of the Spanish American War on Florida. | 32 | ✅ | Case 2 · Ch. 3 Plant Hotel · `ph4` The Rocking-Chair War (multi)<br>Case 2 · Ch. 3 Plant Hotel · `ph4camp` Primary Source: A Camp in Tampa, 1898 (typed)<br>Case 2 · Ch. 5 Port of Tampa (draft) · `pt2` 1898: Soldiers at the Docks (typed) — draft |
| SS.4.A.7.1 | Describe the causes and effects of the 1920's Florida land boom and bust. | 32 | ⬜ | — |
| SS.4.A.7.2 | Summarize challenges Floridians faced during the Great Depression. | 32 | ⬜ | — |
| SS.4.A.7.3 | Identify Florida’s role in World War II. | 32 | ⬜ | — |
| SS.4.A.8.1 | Identify Florida’s role in the Civil Rights Movement. | 32 | ⬜ | — |
| SS.4.A.8.2 | Describe how and why immigration impacts Florida today. | 32 | ⬜ | — |
| SS.4.A.8.3 | Describe the effect of the United States’ space program on Florida’s economy and growth. | 32 | ⬜ | — |
| SS.4.A.8.4 | Explain how tourism affects Florida’s economy and growth. | 32 | ⬜ | — |
| SS.4.A.9.1 | Utilize timelines to sequence key events in Florida history. | 32 | ✅ | Case 1 · Ch. 1 St. Augustine · `sa3order` Put It in Order (order)<br>Case 1 · Ch. 3 Tallahassee / Mission San Luis · `sl6order` The San Luis Timeline (order)<br>Case 1 · Ch. 3 Tallahassee / Mission San Luis · `timeline` The Timeline Lock (timeline)<br>Case 2 · Ch. 2 Fort Brooke · `fb1order` Put Tampa's Early Years in Order (order)<br>Case 2 · Ch. 3 Plant Hotel · `ph4order` Put Plant's Tampa in Order (order) |

### African American History

| Benchmark | Official wording (2026) | PDF p. | Status | Where in the game |
|---|---|---|---|---|
| SS.4.AA.1.1 | Identify African American community leaders who made positive contributions in the state of Florida (e.g., Zora Neale Hurston, Florida Highwaymen, Mary McLeod Bethune, Evan B. Forde, Bessie Coleman, Gen. Daniel “Chappie” James, Bob Hayes, Sylvia Fowles). | 32 | ⬜ | — |

### Civics and Government

| Benchmark | Official wording (2026) | PDF p. | Status | Where in the game |
|---|---|---|---|---|
| SS.4.CG.1.1 | Explain why the Florida government has a written Constitution. | 33 | ⬜ | — |
| SS.4.CG.2.1 | Identify and describe how citizens work with local and state governments to solve problems. | 33 | ⬜ | — |
| SS.4.CG.2.2 | Explain the importance of voting, public service, and volunteerism to the state and nation. | 33 | ⬜ | — |
| SS.4.CG.2.3 | Identify individuals who represent the citizens of Florida at the state level. | 33 | ⬜ | — |
| SS.4.CG.3.1 | Explain the structure and functions of the legislative, executive, and judicial branches of government in Florida. | 33 | ⬜ | — |
| SS.4.CG.3.2 | Compare the structure, functions, and processes of local and state government. | 33 | ⬜ | — |

### Economics

| Benchmark | Official wording (2026) | PDF p. | Status | Where in the game |
|---|---|---|---|---|
| SS.4.E.1.1 | Identify entrepreneurs from various demographic backgrounds who have influenced Florida and local economy. | 34 | ✅ | Case 2 · Ch. 3 Plant Hotel · `ph1` The Railroad Comes to Tampa (mc)<br>Case 2 · Ch. 3 Plant Hotel · `ph1grow` How the Railroad Changed Tampa (multi)<br>Case 2 · Ch. 3 Plant Hotel · `ph3word` Word Work: Entrepreneur (mc)<br>Case 2 · Ch. 4 Ybor City (draft) · `yc1` A City of Brick and Work (mc) — draft |
| SS.4.E.1.2 | Explain Florida’s role in the national and international economy and the conditions that attract businesses to the state. | 34 | 📝 | Case 2 · Ch. 5 Port of Tampa (draft) · `pt1` Where Trains Met Ships (mc) — draft<br>Case 2 · Ch. 5 Port of Tampa (draft) · `pt4` Reading Room: A Harbor That Changed a City (mc) — draft |

### Financial Literacy

| Benchmark | Official wording (2026) | PDF p. | Status | Where in the game |
|---|---|---|---|---|
| SS.4.FL.1.1 | People have many different types of jobs from which to choose. Identify different jobs requiring people to have different skills. | 34 | ⬜ | — |
| SS.4.FL.1.2 | People earn an income when they are hired by an employer to work at a job. Explain why employers are willing to pay people to do their work. | 34 | ⬜ | — |
| SS.4.FL.1.3 | Workers are paid for their labor in different ways such as wages, salaries, or commissions. Explain the ways in which workers are paid. | 34 | ⬜ | — |
| SS.4.FL.1.4 | People can earn interest income from letting other people borrow their money. Explain why banks and financial institutions pay people interest when they deposit their money at those institutions. | 34 | ⬜ | — |
| SS.4.FL.1.5 | People can earn income by renting their property to other people. Identify different types of property (such as apartments, automobiles, or tools) that people own and on which rent is paid. | 34 | ⬜ | — |
| SS.4.FL.1.6 | Describe ways that people who own a business can earn a profit, which is a source of income. | 35 | ⬜ | — |
| SS.4.FL.1.7 | Entrepreneurs are people who start new businesses. Entrepreneurs do not know if their new businesses will be successful and earn a profit. Identify ways in which starting a business is risky for entrepreneurs. | 35 | ⬜ | — |
| SS.4.FL.1.8 | Income earned from working and most other sources of income are taxed. Describe ways that the revenue from these taxes is used to pay for government provided goods and services. | 35 | ⬜ | — |
| SS.4.FL.2.1 | Explain that economic wants are desires that can be satisfied by consuming a good, a service, or a leisure activity. | 35 | ⬜ | — |
| SS.4.FL.2.2 | Explain that people make choices about what goods and services they buy because they can’t have everything they want. This requires individuals to prioritize their wants. | 35 | ✅ | Case 1 · Ch. 1 St. Augustine · `shop` Pack Your Detective Backpack (shop) |
| SS.4.FL.2.3 | Identify some of the ways that people spend a portion of their income on goods and services in order to increase their personal satisfaction or happiness. | 35 | ⬜ | — |
| SS.4.FL.2.4 | Discuss that whenever people buy something, they incur an opportunity cost. Opportunity cost is the value of the next best alternative that is given up when a person makes a choice. | 35 | ✅ | Case 1 · Ch. 1 St. Augustine · `oppcost` What Did You Give Up? (oppcost)<br>Case 1 · Ch. 2 Fort Mose · `travel` Plan Your Trip West (travel) |
| SS.4.FL.2.5 | Explain that costs are things that a decision maker gives up; benefits are things that a decision maker gains. Make an informed decision by comparing the costs and benefits of spending alternatives. | 35 | ✅ | Case 1 · Ch. 2 Fort Mose · `travel` Plan Your Trip West (travel) |
| SS.4.FL.2.6 | Predict how people’s spending choices are influenced by prices as well as many other factors, including advertising, the spending choices of others, and peer pressure. | 35 | ⬜ | — |
| SS.4.FL.2.7 | Planning for spending can help people make informed choices. Develop a budget plan for spending, saving, and managing income. | 35 | ⬜ | — |
| SS.4.FL.3.1 | Identify ways that income is saved, spent on goods and services, or used to pay taxes. | 35 | ⬜ | — |
| SS.4.FL.3.2 | Explain that when people save money, they give up the opportunity to buy things now in order to buy things later. | 36 | ⬜ | — |
| SS.4.FL.3.3 | Identify ways that people can choose to save money in many places - for example, at home in a piggy bank or at a commercial bank, credit union, or savings and loan. | 36 | ⬜ | — |
| SS.4.FL.3.4 | Identify savings goals that people set as incentives to save. One savings goal might be to buy goods and services in the future. | 36 | ⬜ | — |
| SS.4.FL.3.5 | Explain that when people deposit money into a bank (or other financial institution), the bank may pay them interest. Banks attract savings by paying interest. People also deposit money into banks because banks are safe places to keep their savings. | 36 | ⬜ | — |
| SS.4.FL.4.1 | Discuss that interest is the price the borrower pays for using someone else’s money. | 36 | ⬜ | — |
| SS.4.FL.4.2 | Identify instances when people use credit, that they receive something of value now and agree to repay the lender over time, or at some date in the future, with interest. | 36 | ⬜ | — |
| SS.4.FL.5.1 | Explain that after people have saved some of their income, they must decide how to invest their savings so that it can grow over time. | 36 | ⬜ | — |
| SS.4.FL.5.2 | Explain that a financial investment is the purchase of a financial asset, such as a stock, with the expectation of an increase in the value of the asset and/or increase in future income. | 36 | ⬜ | — |
| SS.4.FL.6.1 | Explain that risk is the chance of loss or harm. | 36 | ⬜ | — |
| SS.4.FL.6.2 | Explain that risk from accidents and unexpected events is an unavoidable part of daily life. | 36 | ⬜ | — |
| SS.4.FL.6.3 | Describe ways that individuals can either choose to accept risk or take steps to protect themselves by avoiding or reducing risk. | 36 | ⬜ | — |
| SS.4.FL.6.4 | Discuss that one method to cope with unexpected losses is to save for emergencies. | 37 | ⬜ | — |

### Geography

| Benchmark | Official wording (2026) | PDF p. | Status | Where in the game |
|---|---|---|---|---|
| SS.4.G.1.1 | Identify physical features of Florida. | 37 | ✅ | Case 2 · Ch. 1 Weedon Island · `wi1` Welcome to Weedon Island (story)<br>Case 2 · Ch. 1 Weedon Island · `wi1bay` A Bay with a Story (story)<br>Case 2 · Ch. 2 Fort Brooke · `fb1town` A Town Beside the Fort (typed)<br>Case 2 · Ch. 5 Port of Tampa (draft) · `pt3` Warm Water, Gentle Giants (mc) — draft |
| SS.4.G.1.2 | Locate and label cultural features on a Florida map. | 37 | ✅ | Case 1 · Ch. 1 St. Augustine · `mapToMose` Travel: Where Next? (map)<br>Case 1 · Ch. 2 Fort Mose · `fm5` Find the State Capital (mapq)<br>Case 1 · Ch. 2 Fort Mose · `fm6match` Clue Board: Match Clues to Places (match)<br>Case 1 · Ch. 2 Fort Mose · `mapToSanLuis` Travel: Where Next? (map)<br>Case 1 · Ch. 3 Tallahassee / Mission San Luis · `tl1` Tallahassee: Florida's Capital (story)<br>Case 2 · Ch. 1 Weedon Island · `wi1map` Travel: Across the Bay (map)<br>Case 2 · Ch. 2 Fort Brooke · `fb1` Where a Fort Once Stood (story)<br>Case 2 · Ch. 2 Fort Brooke · `fb1map` Travel: To the Silver Minarets (map)<br>Case 2 · Ch. 3 Plant Hotel · `ph5map` Travel: To Ybor City (map)<br>Case 2 · Ch. 4 Ybor City (draft) · `yc5map` Travel: To the Port (map) — draft |
| SS.4.G.1.3 | Explain how weather impacts Florida. | 37 | ⬜ | — |
| SS.4.G.1.4 | Interpret political and physical maps using map elements (title, compass rose, cardinal directions, intermediate directions, symbols, legend, scale, longitude, latitude). | 37 | ✅ | Case 1 · Ch. 1 St. Augustine · `sa8` Where Did the Thief Go? (inset)<br>Case 1 · Ch. 1 St. Augustine · `mapToMose` Travel: Where Next? (map)<br>Case 1 · Ch. 2 Fort Mose · `fm5` Find the State Capital (mapq)<br>Case 1 · Ch. 2 Fort Mose · `fm6` How Far West? (scaleq)<br>Case 1 · Ch. 2 Fort Mose · `fm4map` A Torn-Up Map! (tornmap)<br>Case 1 · v3 layer · `fm4map` A Torn-Up Map!<br>Case 2 · Ch. 1 Weedon Island · `wi1map` Travel: Across the Bay (map)<br>Case 2 · Ch. 2 Fort Brooke · `fb1map` Travel: To the Silver Minarets (map)<br>Case 2 · Ch. 3 Plant Hotel · `ph5map` Travel: To Ybor City (map)<br>Case 2 · Ch. 4 Ybor City (draft) · `yc5map` Travel: To the Port (map) — draft |

## Grade 4 ELA (B.E.S.T. Reading and Vocabulary)

| Benchmark | Official wording (2025) | PDF p. | Status | Where in the game |
|---|---|---|---|---|
| ELA.4.R.1.1 | Explain how setting, events, conflict, and character development contribute to the plot in a literary text. | 63 | ⬜ | — |
| ELA.4.R.1.2 | Explain a stated or implied theme and how it develops, using details, in a literary text. | 63 | ⬜ | — |
| ELA.4.R.1.3 | Identify the narrator’s point of view and explain the difference between a narrator’s point of view and character perspective in a literary text. | 63 | ⬜ | — |
| ELA.4.R.1.4 | Explain how rhyme and structure create meaning in a poem. | 63 | ⬜ | — |
| ELA.4.R.2.1 | Explain how text features contribute to the meaning and identify the text structures of problem/solution, sequence, and description in texts. | 63 | ✅ | Case 1 · Ch. 3 Tallahassee / Mission San Luis · `tl2b` Reading Room: Text Features (mc)<br>Case 1 · Ch. 3 Tallahassee / Mission San Luis · `sl4read` Reading Room: How Is It Organized? (mc) |
| ELA.4.R.2.2 | Explain how relevant details support the central idea, implied or explicit. | 63 | ✅ | Case 1 · Ch. 1 St. Augustine · `sa2read` Reading Room: The Rock That Saved St. Augustine (mc)<br>Case 1 · Ch. 3 Tallahassee / Mission San Luis · `sl4main` Reading Room: Central Idea (evidence)<br>Case 2 · Ch. 1 Weedon Island · `wi1read` Reading Room: Central Idea (mc)<br>Case 2 · Ch. 3 Plant Hotel · `ph3` Reading Room: What Changed? (evidence)<br>Case 2 · Ch. 5 Port of Tampa (draft) · `pt4` Reading Room: A Harbor That Changed a City (mc) — draft |
| ELA.4.R.2.3 | Explain an author’s perspective toward a topic in an informational text. | 63 | ✅ | Case 1 · Ch. 2 Fort Mose · `fm2author` Reading Room: The Author's Point of View (mc) |
| ELA.4.R.2.4 | Explain an author’s claim and the reasons and evidence used to support the claim. | 63 | ✅ | Case 1 · Ch. 2 Fort Mose · `fm2read` Reading Room: Claim and Evidence (evidence)<br>Case 2 · Ch. 2 Fort Brooke · `fb1read` Reading Room: Claim and Evidence (evidence)<br>Case 2 · Ch. 4 Ybor City (draft) · `yc3` Reading Room: The Lector (evidence) — draft |
| ELA.4.R.3.1 | Explain how figurative language contributes to meaning in text(s). | 64 | ⬜ | — |
| ELA.4.R.3.2 | Summarize a text to enhance comprehension. a. Include plot and theme for a literary text. b. Include the central idea and relevant details for an informational text. | 64 | ✅ | Case 1 · Ch. 2 Fort Mose · `fm2purpose` Reading Room: Sum It Up (mc) |
| ELA.4.R.3.3 | Compare and contrast accounts of the same event using primary and/or secondary sources. | 64 | ✅ | Case 1 · Ch. 3 Tallahassee / Mission San Luis · `tl2` Reading Room: Compare Two Texts (multi)<br>Case 2 · Ch. 5 Port of Tampa (draft) · `pt2` 1898: Soldiers at the Docks (typed) — draft |
| ELA.4.V.1.1 | Use grade-level academic vocabulary appropriately in speaking and writing. | 67 | ⬜ | — |
| ELA.4.V.1.2 | Apply knowledge of common Greek and Latin roots, base words, and affixes to determine the meaning of unfamiliar words in grade-level content. | 67 | ✅ | Case 2 · Ch. 1 Weedon Island · `wi1transport` Word Work: Word Parts (mc) |
| ELA.4.V.1.3 | Use context clues, figurative language, word relationships, reference materials, and/or background knowledge to determine the meaning of multiple-meaning and unknown words and phrases, appropriate to grade level. | 67 | ✅ | Case 1 · Ch. 1 St. Augustine · `sa2word` Reading Room: Word Detective (mc)<br>Case 1 · Ch. 3 Tallahassee / Mission San Luis · `tl3` Reading Room: Old Words (typed)<br>Case 2 · Ch. 1 Weedon Island · `wi1word` Word Work: Midden (mc)<br>Case 2 · Ch. 3 Plant Hotel · `ph3word` Word Work: Entrepreneur (mc) |
| ELA.K12.EE.1.1 | Cite evidence to explain and justify reasoning. | 10 | ✅ | Case 1 · Ch. 2 Fort Mose · `fm2read` Reading Room: Claim and Evidence (evidence)<br>Case 2 · Ch. 1 Weedon Island · `wi1read` Reading Room: Central Idea (mc)<br>Case 2 · Ch. 2 Fort Brooke · `fb1read` Reading Room: Claim and Evidence (evidence)<br>Case 2 · Ch. 3 Plant Hotel · `ph3` Reading Room: What Changed? (evidence)<br>Case 2 · Ch. 4 Ybor City (draft) · `yc3` Reading Room: The Lector (evidence) — draft |

## Parts of the game that are not tagged

- **Mini-games** (Marsh Canoe Dash; Place the Landmarks): optional and skippable. Place the Landmarks has players drop St. Augustine, Fort Mose, the Historic Capitol, and the council house onto a Florida map, so it supports SS.4.G.1.2 informally, but it is not logged as benchmark evidence. The canoe game is a reward with no standard.
- **Field Journal cards** (Case 1: 9 cards; Case 2: 7) and **Local Flavor** postcards (22 per case): short sourced facts and photos that reward exploring. They repeat facts from tagged scenes and are not scored, so they carry no tags.
- **Swamp Fox bonus layer:** fiction (made-up replicas); no tags.
- **Story scenes** with a `teaches` tag (for example `wi1`, `fb1`) only introduce content; the questions after them are where students show the skill.

## Targets for Case 2 chapters 3–5 (not covered yet, fits the Tampa story)

- **SS.4.A.4.1** technological advances (railroad, steamships) and **SS.4.E.1.1** entrepreneurs (Henry B. Plant, Vicente Martinez Ybor) — drafted in ch. 3–4.
- **SS.4.A.6.1 / A.6.2 / A.6.3** industries, immigrant groups (Cuban, Spanish, Italian, Afro-Cuban), individuals — drafted in ch. 3–4.
- **SS.4.A.6.4** Spanish American War (Tampa as port of embarkation, 1898) and **SS.4.E.1.2** Florida in the national/international economy (port, phosphate) — drafted in ch. 3 and 5.
- **SS.4.G.1.3** how weather impacts Florida — not drafted yet; good fit for ch. 5 (winter manatees at warm water, hurricanes and the port, the warm climate that drew cigar makers).
- **SS.4.A.8.2** how and why immigration impacts Florida today, and **SS.4.A.8.4** tourism (the Tampa Bay Hotel as a winter resort) — not drafted yet.
- **SS.4.AA.1.1** African American community leaders — not covered; consider La Unión Martí-Maceo (Afro-Cuban mutual-aid society) only with a cited leader, or leave for a later case.
- **SS.4.A.1.2** synthesize information through print and electronic media — not covered; could pair a primary-source photo with the museum label text in ch. 4.
- **ELA.4.R.2.1** is covered by Case 1 only (description structure, text features). A **problem/solution** passage for ch. 3 (Plant brings the railroad to solve slow travel) would add the missing Grade 4 structure, and **ELA.4.R.3.2** (summary) is a good capstone for ch. 5.
- **ELA.4.R.1.x** (literary text), **ELA.4.R.3.1** (figurative language), **ELA.4.V.1.1** (academic vocabulary in speaking and writing) are not covered. R.3.1 could use a lector reading in ch. 4.
- **SS.4.A.5.2** Reconstruction, **A.7.x** (land boom, Depression, WWII), **A.8.1/8.3**, all **CG** (civics) and most **FL** (financial literacy) benchmarks are outside the Tampa Bay story; Case 1 covers FL.2.2, FL.2.4, and FL.2.5 through its supplies budget.
