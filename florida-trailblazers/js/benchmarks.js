/* Florida Trailblazers is a GRADE 4 game (v12+). Grade 3 is covered by the separate game Postcard Patrol.
   Every benchmark below was copied programmatically from the official documents and checked by tools/test_grade4_v12.py:
   - Social Studies: "Florida's State Academic Standards – Social Studies, 2026" (Rule 6A-1.09401, F.A.C., Ref-19653),
     https://flrules.org/gateway/reference.asp?No=Ref-19653  (same PDF on CPALMS:
     https://cpalmsmediaprod.blob.core.windows.net/uploads/docs/standards/best/ss/ssstandards202607.pdf); page = PDF page.
   - ELA: "B.E.S.T. English Language Arts, 2025" (Rule 6A-1.09401, F.A.C., Ref-18865),
     https://flrules.org/gateway/reference.asp?No=Ref-18865  (CPALMS copy:
     https://cpalmsmediaprod.blob.core.windows.net/uploads/docs/standards/best/la/bestela202511.pdf); page = PDF page of the flrules file.
   GRADE4_SS / GRADE4_ELA list ALL Grade 4 benchmarks (Reading + Vocabulary strands for ELA) so the Teacher view can show
   which ones the game covers and which are not covered yet. */
var GRADE = 4;
var GRADE4_PATTERN = /^(SS\.4\.|ELA\.4\.|ELA\.K12\.)/;
var SS_SOURCE = { title: "Florida's State Academic Standards – Social Studies, 2026 (Rule 6A-1.09401, F.A.C., Ref-19653)", url: "https://flrules.org/gateway/reference.asp?No=Ref-19653", pdf: "https://cpalmsmediaprod.blob.core.windows.net/uploads/docs/standards/best/ss/ssstandards202607.pdf", course: "https://www.cpalms.org/PreviewCourse/Preview/5021060" };
var ELA_SOURCE = { title: "Florida's State Academic Standards – B.E.S.T. English Language Arts, 2025 (Rule 6A-1.09401, F.A.C., Ref-18865)", url: "https://flrules.org/gateway/reference.asp?No=Ref-18865", pdf: "https://cpalmsmediaprod.blob.core.windows.net/uploads/docs/standards/best/la/bestela202511.pdf" };
var GRADE4_SS = {
 "SS.4.A.1.1": { page: 30, strand: "American History", text: "Analyze primary and secondary resources to identify significant individuals and events throughout Florida history." },
 "SS.4.A.1.2": { page: 30, strand: "American History", text: "Synthesize information related to Florida history through print and electronic media." },
 "SS.4.A.2.1": { page: 30, strand: "American History", text: "Compare Native American tribes in Florida." },
 "SS.4.A.3.1": { page: 31, strand: "American History", text: "Identify explorers who came to Florida and the motivations for their expeditions." },
 "SS.4.A.3.2": { page: 31, strand: "American History", text: "Describe causes and effects of European colonization on the Native American tribes of Florida." },
 "SS.4.A.3.3": { page: 31, strand: "American History", text: "Identify the significance of St. Augustine as the oldest permanent European settlement in the United States." },
 "SS.4.A.3.4": { page: 31, strand: "American History", text: "Explain the purpose of and daily life on missions (San Luis de Talimali in present-day Tallahassee)." },
 "SS.4.A.3.5": { page: 31, strand: "American History", text: "Identify the significance of Fort Mose as the first free African community in the United States." },
 "SS.4.A.3.6": { page: 31, strand: "American History", text: "Identify the effects of Spanish rule in Florida." },
 "SS.4.A.3.7": { page: 31, strand: "American History", text: "Identify nations (Spain, France, England) that controlled Florida before it became a United States territory." },
 "SS.4.A.3.8": { page: 31, strand: "American History", text: "Explain how the Seminole tribe formed and the purpose for their migration." },
 "SS.4.A.3.9": { page: 31, strand: "American History", text: "Explain how Florida (Adams-Onis Treaty) became a United States territory." },
 "SS.4.A.3.10": { page: 31, strand: "American History", text: "Identify the causes and effects of the Seminole Wars." },
 "SS.4.A.4.1": { page: 31, strand: "American History", text: "Explain the effects of technological advances on Florida." },
 "SS.4.A.4.2": { page: 31, strand: "American History", text: "Describe pioneer life in Florida." },
 "SS.4.A.5.1": { page: 31, strand: "American History", text: "Describe Florida’s involvement (secession, blockades of ports, the battles of Ft. Pickens, Olustee, Ft. Brooke, Natural Bridge, food supply) in the Civil War." },
 "SS.4.A.5.2": { page: 31, strand: "American History", text: "Summarize challenges that Floridians faced during Reconstruction." },
 "SS.4.A.6.1": { page: 32, strand: "American History", text: "Describe the economic development of Florida’s major industries." },
 "SS.4.A.6.2": { page: 32, strand: "American History", text: "Summarize contributions that immigrant groups made to Florida." },
 "SS.4.A.6.3": { page: 32, strand: "American History", text: "Describe the contributions of significant individuals to Florida." },
 "SS.4.A.6.4": { page: 32, strand: "American History", text: "Describe effects of the Spanish American War on Florida." },
 "SS.4.A.7.1": { page: 32, strand: "American History", text: "Describe the causes and effects of the 1920's Florida land boom and bust." },
 "SS.4.A.7.2": { page: 32, strand: "American History", text: "Summarize challenges Floridians faced during the Great Depression." },
 "SS.4.A.7.3": { page: 32, strand: "American History", text: "Identify Florida’s role in World War II." },
 "SS.4.A.8.1": { page: 32, strand: "American History", text: "Identify Florida’s role in the Civil Rights Movement." },
 "SS.4.A.8.2": { page: 32, strand: "American History", text: "Describe how and why immigration impacts Florida today." },
 "SS.4.A.8.3": { page: 32, strand: "American History", text: "Describe the effect of the United States’ space program on Florida’s economy and growth." },
 "SS.4.A.8.4": { page: 32, strand: "American History", text: "Explain how tourism affects Florida’s economy and growth." },
 "SS.4.A.9.1": { page: 32, strand: "American History", text: "Utilize timelines to sequence key events in Florida history." },
 "SS.4.AA.1.1": { page: 32, strand: "African American History", text: "Identify African American community leaders who made positive contributions in the state of Florida (e.g., Zora Neale Hurston, Florida Highwaymen, Mary McLeod Bethune, Evan B. Forde, Bessie Coleman, Gen. Daniel “Chappie” James, Bob Hayes, Sylvia Fowles)." },
 "SS.4.CG.1.1": { page: 33, strand: "Civics and Government", text: "Explain why the Florida government has a written Constitution." },
 "SS.4.CG.2.1": { page: 33, strand: "Civics and Government", text: "Identify and describe how citizens work with local and state governments to solve problems." },
 "SS.4.CG.2.2": { page: 33, strand: "Civics and Government", text: "Explain the importance of voting, public service, and volunteerism to the state and nation." },
 "SS.4.CG.2.3": { page: 33, strand: "Civics and Government", text: "Identify individuals who represent the citizens of Florida at the state level." },
 "SS.4.CG.3.1": { page: 33, strand: "Civics and Government", text: "Explain the structure and functions of the legislative, executive, and judicial branches of government in Florida." },
 "SS.4.CG.3.2": { page: 33, strand: "Civics and Government", text: "Compare the structure, functions, and processes of local and state government." },
 "SS.4.E.1.1": { page: 34, strand: "Economics", text: "Identify entrepreneurs from various demographic backgrounds who have influenced Florida and local economy." },
 "SS.4.E.1.2": { page: 34, strand: "Economics", text: "Explain Florida’s role in the national and international economy and the conditions that attract businesses to the state." },
 "SS.4.FL.1.1": { page: 34, strand: "Financial Literacy", text: "People have many different types of jobs from which to choose. Identify different jobs requiring people to have different skills." },
 "SS.4.FL.1.2": { page: 34, strand: "Financial Literacy", text: "People earn an income when they are hired by an employer to work at a job. Explain why employers are willing to pay people to do their work." },
 "SS.4.FL.1.3": { page: 34, strand: "Financial Literacy", text: "Workers are paid for their labor in different ways such as wages, salaries, or commissions. Explain the ways in which workers are paid." },
 "SS.4.FL.1.4": { page: 34, strand: "Financial Literacy", text: "People can earn interest income from letting other people borrow their money. Explain why banks and financial institutions pay people interest when they deposit their money at those institutions." },
 "SS.4.FL.1.5": { page: 34, strand: "Financial Literacy", text: "People can earn income by renting their property to other people. Identify different types of property (such as apartments, automobiles, or tools) that people own and on which rent is paid." },
 "SS.4.FL.1.6": { page: 35, strand: "Financial Literacy", text: "Describe ways that people who own a business can earn a profit, which is a source of income." },
 "SS.4.FL.1.7": { page: 35, strand: "Financial Literacy", text: "Entrepreneurs are people who start new businesses. Entrepreneurs do not know if their new businesses will be successful and earn a profit. Identify ways in which starting a business is risky for entrepreneurs." },
 "SS.4.FL.1.8": { page: 35, strand: "Financial Literacy", text: "Income earned from working and most other sources of income are taxed. Describe ways that the revenue from these taxes is used to pay for government provided goods and services." },
 "SS.4.FL.2.1": { page: 35, strand: "Financial Literacy", text: "Explain that economic wants are desires that can be satisfied by consuming a good, a service, or a leisure activity." },
 "SS.4.FL.2.2": { page: 35, strand: "Financial Literacy", text: "Explain that people make choices about what goods and services they buy because they can’t have everything they want. This requires individuals to prioritize their wants." },
 "SS.4.FL.2.3": { page: 35, strand: "Financial Literacy", text: "Identify some of the ways that people spend a portion of their income on goods and services in order to increase their personal satisfaction or happiness." },
 "SS.4.FL.2.4": { page: 35, strand: "Financial Literacy", text: "Discuss that whenever people buy something, they incur an opportunity cost. Opportunity cost is the value of the next best alternative that is given up when a person makes a choice." },
 "SS.4.FL.2.5": { page: 35, strand: "Financial Literacy", text: "Explain that costs are things that a decision maker gives up; benefits are things that a decision maker gains. Make an informed decision by comparing the costs and benefits of spending alternatives." },
 "SS.4.FL.2.6": { page: 35, strand: "Financial Literacy", text: "Predict how people’s spending choices are influenced by prices as well as many other factors, including advertising, the spending choices of others, and peer pressure." },
 "SS.4.FL.2.7": { page: 35, strand: "Financial Literacy", text: "Planning for spending can help people make informed choices. Develop a budget plan for spending, saving, and managing income." },
 "SS.4.FL.3.1": { page: 35, strand: "Financial Literacy", text: "Identify ways that income is saved, spent on goods and services, or used to pay taxes." },
 "SS.4.FL.3.2": { page: 36, strand: "Financial Literacy", text: "Explain that when people save money, they give up the opportunity to buy things now in order to buy things later." },
 "SS.4.FL.3.3": { page: 36, strand: "Financial Literacy", text: "Identify ways that people can choose to save money in many places - for example, at home in a piggy bank or at a commercial bank, credit union, or savings and loan." },
 "SS.4.FL.3.4": { page: 36, strand: "Financial Literacy", text: "Identify savings goals that people set as incentives to save. One savings goal might be to buy goods and services in the future." },
 "SS.4.FL.3.5": { page: 36, strand: "Financial Literacy", text: "Explain that when people deposit money into a bank (or other financial institution), the bank may pay them interest. Banks attract savings by paying interest. People also deposit money into banks because banks are safe places to keep their savings." },
 "SS.4.FL.4.1": { page: 36, strand: "Financial Literacy", text: "Discuss that interest is the price the borrower pays for using someone else’s money." },
 "SS.4.FL.4.2": { page: 36, strand: "Financial Literacy", text: "Identify instances when people use credit, that they receive something of value now and agree to repay the lender over time, or at some date in the future, with interest." },
 "SS.4.FL.5.1": { page: 36, strand: "Financial Literacy", text: "Explain that after people have saved some of their income, they must decide how to invest their savings so that it can grow over time." },
 "SS.4.FL.5.2": { page: 36, strand: "Financial Literacy", text: "Explain that a financial investment is the purchase of a financial asset, such as a stock, with the expectation of an increase in the value of the asset and/or increase in future income." },
 "SS.4.FL.6.1": { page: 36, strand: "Financial Literacy", text: "Explain that risk is the chance of loss or harm." },
 "SS.4.FL.6.2": { page: 36, strand: "Financial Literacy", text: "Explain that risk from accidents and unexpected events is an unavoidable part of daily life." },
 "SS.4.FL.6.3": { page: 36, strand: "Financial Literacy", text: "Describe ways that individuals can either choose to accept risk or take steps to protect themselves by avoiding or reducing risk." },
 "SS.4.FL.6.4": { page: 37, strand: "Financial Literacy", text: "Discuss that one method to cope with unexpected losses is to save for emergencies." },
 "SS.4.G.1.1": { page: 37, strand: "Geography", text: "Identify physical features of Florida." },
 "SS.4.G.1.2": { page: 37, strand: "Geography", text: "Locate and label cultural features on a Florida map." },
 "SS.4.G.1.3": { page: 37, strand: "Geography", text: "Explain how weather impacts Florida." },
 "SS.4.G.1.4": { page: 37, strand: "Geography", text: "Interpret political and physical maps using map elements (title, compass rose, cardinal directions, intermediate directions, symbols, legend, scale, longitude, latitude)." }
};
var GRADE4_ELA = {
 "ELA.4.R.1.1": { grade: 4, page: 63, strand: "Reading Prose and Poetry", text: "Explain how setting, events, conflict, and character development contribute to the plot in a literary text." },
 "ELA.4.R.1.2": { grade: 4, page: 63, strand: "Reading Prose and Poetry", text: "Explain a stated or implied theme and how it develops, using details, in a literary text." },
 "ELA.4.R.1.3": { grade: 4, page: 63, strand: "Reading Prose and Poetry", text: "Identify the narrator’s point of view and explain the difference between a narrator’s point of view and character perspective in a literary text." },
 "ELA.4.R.1.4": { grade: 4, page: 63, strand: "Reading Prose and Poetry", text: "Explain how rhyme and structure create meaning in a poem." },
 "ELA.4.R.2.1": { grade: 4, page: 63, strand: "Reading Informational Text", text: "Explain how text features contribute to the meaning and identify the text structures of problem/solution, sequence, and description in texts." },
 "ELA.4.R.2.2": { grade: 4, page: 63, strand: "Reading Informational Text", text: "Explain how relevant details support the central idea, implied or explicit." },
 "ELA.4.R.2.3": { grade: 4, page: 63, strand: "Reading Informational Text", text: "Explain an author’s perspective toward a topic in an informational text." },
 "ELA.4.R.2.4": { grade: 4, page: 63, strand: "Reading Informational Text", text: "Explain an author’s claim and the reasons and evidence used to support the claim." },
 "ELA.4.R.3.1": { grade: 4, page: 64, strand: "Reading Across Genres", text: "Explain how figurative language contributes to meaning in text(s)." },
 "ELA.4.R.3.2": { grade: 4, page: 64, strand: "Reading Across Genres", text: "Summarize a text to enhance comprehension. a. Include plot and theme for a literary text. b. Include the central idea and relevant details for an informational text." },
 "ELA.4.R.3.3": { grade: 4, page: 64, strand: "Reading Across Genres", text: "Compare and contrast accounts of the same event using primary and/or secondary sources." },
 "ELA.4.V.1.1": { grade: 4, page: 67, strand: "Vocabulary", text: "Use grade-level academic vocabulary appropriately in speaking and writing." },
 "ELA.4.V.1.2": { grade: 4, page: 67, strand: "Vocabulary", text: "Apply knowledge of common Greek and Latin roots, base words, and affixes to determine the meaning of unfamiliar words in grade-level content." },
 "ELA.4.V.1.3": { grade: 4, page: 67, strand: "Vocabulary", text: "Use context clues, figurative language, word relationships, reference materials, and/or background knowledge to determine the meaning of multiple-meaning and unknown words and phrases, appropriate to grade level." },
 "ELA.K12.EE.1.1": { grade: "K-12", page: 10, strand: "K-12 ELA Expectations", text: "Cite evidence to explain and justify reasoning." }
};

function pickBenchmarks(src, codes, asText) { var o = {}; codes.forEach(function (c) { if (src[c]) o[c] = asText ? src[c].text : src[c]; }); return o; }

/* Case 1 (The Missing Founding Stone) uses these. Riddles and scenes must only use codes listed here. */
var BENCHMARKS = pickBenchmarks(GRADE4_SS, ["SS.4.A.1.1", "SS.4.A.2.1", "SS.4.A.3.1", "SS.4.A.3.2", "SS.4.A.3.3", "SS.4.A.3.4", "SS.4.A.3.5", "SS.4.A.3.6", "SS.4.A.3.7", "SS.4.A.3.9", "SS.4.A.9.1",
  "SS.4.G.1.2", "SS.4.G.1.4", "SS.4.FL.2.2", "SS.4.FL.2.4", "SS.4.FL.2.5"], true);
var ELA_BENCHMARKS = pickBenchmarks(GRADE4_ELA, ["ELA.4.R.2.1", "ELA.4.R.2.2", "ELA.4.R.2.3", "ELA.4.R.2.4", "ELA.4.R.3.2", "ELA.4.R.3.3", "ELA.4.V.1.3", "ELA.K12.EE.1.1"]);

/* v12 migration: play records saved by v11 or older (or imported from another device) may carry Grade 3 codes.
   Grade 4 codes are kept, anything else is dropped, and broken entries are skipped instead of crashing the Teacher view. */
function grade4Codes(list) { return (Array.isArray(list) ? list : []).filter(function (c) { return typeof c === "string" && GRADE4_PATTERN.test(c); }); }
function cleanReport(r) {
  if (!r || typeof r !== "object") return null;
  if (!r.log || typeof r.log !== "object" || Array.isArray(r.log)) r.log = {};
  Object.keys(r.log).forEach(function (k) { var L = r.log[k];
    if (!L || typeof L !== "object") { delete r.log[k]; return; }
    ["teaches", "ela", "codes", "benchmarks"].forEach(function (f) { if (f in L) L[f] = grade4Codes(L[f]); });
    if (L.wrong && !Array.isArray(L.wrong)) L.wrong = []; });
  ["teaches", "ela", "codes", "benchmarks"].forEach(function (f) { if (f in r) r[f] = grade4Codes(r[f]); });
  return r;
}
function cleanReports(list) { return (Array.isArray(list) ? list : []).map(cleanReport).filter(Boolean); }
