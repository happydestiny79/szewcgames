# Florida Trailblazers 13.0-preview

A Florida Social Studies + ELA HTML5 game for **Grade 4 only**. This folder is a standalone copy of the game (no build step, works offline).

## What's new in 13.0-preview

- **Case 2, Chapter 3: Henry Plant and the Tampa Bay Hotel** ("The Railroad and the Silver Towers") is now playable. Scenes: Under the Silver Minarets (bridge from Chapter 2), The Railroad Comes to Tampa, How the Railroad Changed Tampa, A Palace of Silver Minarets, Photo Detective: Then and Now, Reading Room: What Changed?, Word Work: Entrepreneur, The Rocking-Chair War, Primary Source: A Camp in Tampa 1898, Put Plant's Tampa in Order, Detective Field Journal Entry, A Label on the Lawn, Travel: To Ybor City. Chapters 4 (Ybor City) and 5 (Port of Tampa) stay gated as **Coming soon…**.
- **Detective Field Journal Entry** (Case 2, Chapter 3): 3 guiding questions, 3 clickable sentence-starter chips, and a text area for 2–3 sentences. Entries are saved per detective in `ftb_ch3_bonus_v13` (and mirrored into the Case 2 save), shown in the Field Journal's Case 2 tab, and listed in the Teacher view. A real entry (25+ characters) earns 1 extra Plant Express play, once.
- **Milestone reward: Plant Express: Silver Minaret Run**, a canvas arcade bonus unlocked by finishing Chapter 3 and replayable from the Field Journal. Arrow keys / W / S, the Up/Down buttons, or tapping a track switch lanes. Each run is **35 seconds**; each milestone allows **2 plays** (plus 1 for a real journal entry), tracked in `ftb_ch3_bonus_v13`. When plays run out, Play Again is disabled and the game shows "Bonus plays used for this chapter — keep investigating or write a Field Journal entry to earn 1 more play!" with a button back to the learning game. Personal best is saved. Bonus only: no effect on standards, scores, or grades.
- **Saves carry over from v12.** All save and report keys are unchanged. A v12 Case 2 save parked on the old Chapter 2 "Coming soon" screen (`c2playable_end`) continues from that same scene, which is now the Chapter 3 bridge.
- Six new public-domain historical photographs (see `CREDITS.md`).

## What's new in 12.0-preview (Grade 4 only)

- Florida Trailblazers is now a **Grade 4** game. (Grade 3 is covered by the separate game *Postcard Patrol*.) Every question, map, and riddle is tagged only with Grade 4 Social Studies (2026) and Grade 4 B.E.S.T. ELA (2025) benchmarks, plus ELA.K12.EE.1.1. All grade 3 tags were removed.
- Items that only fit grade 3 were rewritten for Grade 4: Fort Mose "author's purpose" is now a **summary** question (ELA.4.R.2.2 → ELA.4.R.3.2), the treaty "chronology" question is now a **text features** question (ELA.4.R.2.1), and the Tampa Bay map clue now uses an **intermediate direction (northeast) and the scale bar** (SS.4.G.1.4).
- New Grade 4 items in Case 2: **Who Are the Seminoles?** (SS.4.A.3.8, how the Seminole tribe formed and why they migrated) and **Word Work: Word Parts** (ELA.4.V.1.2, trans- + port).
- The Teacher view lists every Grade 4 benchmark the two cases cover, with official wording and PDF page, and a **Not covered yet** list. The CSV export carries Grade 4 codes only. Old play records from v11 load as before; any grade 3 codes in them are ignored.
- Fact fix: the Library of Congress print of Fort Brooke (*Tampa Bay on the Gulf of Mexico*, LCCN 96507236) is dated **1837**, not 1835. The caption and text are fixed, and the image file is renamed `fort_brooke_1837.webp`.
- See `STANDARDS_COVERAGE.md` for the full Grade 4 coverage table.

## What was new in 11.0-preview

- **Two cases**, chosen from **New case**:
  - Case 1: *The Stolen Founding Stone* (fully playable)
  - Case 2: *The Cigar Box Code* (first playable: Chapters 1–2 at Weedon Island / Safety Harbor and Fort Brooke). Chapters 3–5 (Plant Hotel, Ybor City, Port of Tampa) show as **Coming soon** after Chapter 2.
- Saves, Continue, the teacher view / leaderboard, and the Field Journal track each case separately. Older Case 1 saves (`ftb_case1_save_v3`) still load.
- A painted **Tampa Bay explorer map** is used for Case 2 travel. The coastline was traced from a public-domain USGS National Map so markers sit at real latitude/longitude; labels are crisp SVG text (not painted into the image).
- Read-aloud from v10 is unchanged: one floating **Read to me** button, plus tap-to-read on non-interactive text.
- A simple Swamp Fox bonus layer appears at the two playable Case 2 stops.

## How to play

Open `index.html` in a browser. Chrome is the supported test browser.

## Version and keys

- `GAME_VERSION` is `13.0-preview`.
- Case 1 save/report keys are unchanged: `ftb_case1_save_v3`, `ftb_case1_reports_v3`.
- Case 2 uses `ftb_case2_save_v11` and `ftb_case2_reports_v11`.
- Last-played case: `ftb_last_case_v11`.
- v13 adds one new key, `ftb_ch3_bonus_v13` (Chapter 3 journal entries and Plant Express plays/best). It never replaces an older key.
- v12 keeps the same save and report keys on purpose, so v11 saves and teacher records carry over. Grade 3 codes are dropped when records are read (`cleanReports` in `js/benchmarks.js`).

Credits and sourced facts: `CREDITS.md`, `FACT_CHECK.md`.
