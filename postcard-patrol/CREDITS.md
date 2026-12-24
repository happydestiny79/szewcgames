# Postcard Patrol v1.1-preview: Credits

Every picture, map, and sound in this folder was either made for this game or is in the public domain. Nothing is hotlinked; all files are local.

## Original painted art made for Postcard Patrol (AI-generated, graphic-novel style)
Generated for this project with the bot's image tool. Florida Trailblazers' `art-src/penny_style_ref.jpg` was the style reference. They show fictional people and places.

| File | What it shows | Notes |
|---|---|---|
| `assets/img/art/title_hero.webp` | Pip, Detective Sam, a young detective, and Professor Pelican in the Map Room with flying postcards | Title screen |
| `assets/img/art/maproom.webp` | The Map Room (table, globe, maps, cork board) | Repainted with no lettering |
| `assets/img/art/postoffice.webp` | Old post office lobby with an empty mailbag | Intro |
| `assets/img/art/sourcedesk.webp` | Desk with letters, photo, postcard, books, laptop | Repainted with no lettering |
| `assets/img/art/townmap.webp` | Made-up town "Pelican Bay," seen from above | All map labels, grid, key, and compass letters are live SVG, not part of the picture |
| `assets/img/art/compass.webp` | 8-point compass rose with no letters | Letters added in SVG |
| `assets/img/art/parchment.webp` | Paper texture | Panel and map background |
| `assets/img/chars/pip_happy.webp`, `pip_worried.webp` | Pip, the new mail-carrier sidekick | Background sign text was blurred out |
| `assets/img/icons/icon_mailbag.webp`, `icon_album.webp` | Menu icons | |

Sources are in `/workspace/postcard-patrol/art-src/` (not shipped).

## Reused from Florida Trailblazers v11 (same team; original AI-generated art)
- `assets/img/chars/pelican_{happy,neutral,surprised}.webp`, `sam_{happy,neutral}.webp`. These are Professor Pelican and Detective Sam, with the same names and roles as in FT v11 `js/characters.js`.
- `assets/img/icons/icon_teacher.webp`, `icon_readaloud.webp`, `icon_sound.webp`, `icon_trophy.webp`, `icon_badge.webp`.
- Code ported and renamed: `js/sound.js` (live Web Audio synth with no audio files), `js/readaloud.js` (browser speech, the floating Read to me button), and `readaloud.css`.

## Maps drawn from public-domain data
- **Natural Earth** (public domain; naturalearthdata.com). Files used: 110m/50m Admin 0 countries, 50m/10m Admin 1 states and provinces, 50m lakes, and 110m land. `tools/make_maps.py` projects them into `js/maps.js`:
  - Lambert azimuthal equal-area for North America and the U.S. regions
  - equirectangular for the world, Caribbean, Florida, and Tampa Bay
  - Mercator for the distortion lesson
  - an orthographic globe image (`assets/img/maps/globe_grl_afr.webp`)
- **Pelican Isle** (`assets/img/maps/island_*.webp`) is a made-up island. It was generated procedurally by `tools/make_maps.py` and drawn four ways: physical, political, elevation, and population.

## Public-domain historical pictures (Digital Archive and Postcard Album)
Copied from FT v11. Each was resized and converted to WebP, with no content changes.

| File | Item | Source |
|---|---|---|
| `archive/fort_brooke_oaks.webp` | "Fort Brook, Tampa, Fla.", 1902 postcard, Newberry Library Curt Teich Postcard Archives | https://commons.wikimedia.org/wiki/File:Fort_Brook,_Tampa,_Fla._(NBY_429367).jpg |
| `archive/fort_brooke_1835.webp` | "Tampa Bay on the Gulf of Mexico", hand-colored lithograph by Gray & James, 1837, Library of Congress | https://commons.wikimedia.org/wiki/File:Tampa_Bay_on_the_Gulf_of_Mexico_LCCN96507236.jpg (LoC: https://www.loc.gov/pictures/item/96507236/) |
| `archive/steamer_1898.webp` | "The steamer Florida leaving Port Tampa for Cuba", The Times (Richmond, VA), June 1, 1898, p. 1 | https://commons.wikimedia.org/wiki/File:The_steamer_Florida_leaving_port_Tampa_for_Cuba,_1898.jpg (LoC Chronicling America: https://www.loc.gov/resource/sn85034438/1898-06-01/ed-1/?sp=1) |
| `archive/tampa_skyline.webp` | "Skyline, Tampa, Florida", Carol M. Highsmith, 2007, Library of Congress (Highsmith dedicated these photos to the public domain) | https://commons.wikimedia.org/wiki/File:Skyline,_Tampa,_Florida_LCCN2010630347.tif |

The file name `fort_brooke_1835.webp` is inherited from FT. The item itself is dated 1837, and the game says 1837.

## Standards text
Florida's State Academic Standards – Social Studies, 2026 (Rule 6A-1.09401, F.A.C.), Grade 3. The wording is copied exactly into `js/standards.js`.

Florida's State Academic Standards (B.E.S.T.) – English Language Arts, 2025 (Rule 6A-1.09401, F.A.C., effective December 2025), Grade 3 and K-12 ELA Expectations. The wording is copied exactly into `js/ela-standards.js`. Source: https://flrules.org/gateway/reference.asp?No=Ref-18865

## Chapter 2 art (v1.2)
| File | Item | Source |
|---|---|---|
| `art/ch2_hub.webp`, `art/ch2_trail.webp`, `art/ch2_storm.webp`, `art/ch2_grove.webp`, `art/ch2_wetland.webp` | Chapter 2 scene art | Made for this game (project art), converted to WebP |
| `archive/ksc_vab.webp` | Vehicle Assembly Building, NASA Kennedy Space Center, 2020, Ben Smegelsky / NASA | https://commons.wikimedia.org/wiki/File:A_view_of_the_Vehicle_Assembly_Building_(VAB)_at_NASA%E2%80%99s_Kennedy_Space_Center_in_Florida_on_June_22,_2020.jpg (Public domain) |
| `archive/castillo_aerial.webp` | Aerial view of Castillo de San Marcos, 1965, Jack E. Boucher, Historic American Buildings Survey | https://commons.wikimedia.org/wiki/File:Aerial_view_of_Castillo_De_San_Marcos_-_02.jpg (Public domain) |
| `archive/castillo.webp` | Castillo de San Marcos, National Park Service | https://commons.wikimedia.org/wiki/File:Castillo_de_San_Marcos.jpg (Public domain) |
| `archive/historic_capitol.webp` | Historic Capitol, Tallahassee, Carol M. Highsmith, Library of Congress | https://commons.wikimedia.org/wiki/File:Historic_Capitol,_Tallahassee,_Florida_LCCN2011630402.tif (Public domain) |
| `archive/everglades_sawgrass.webp` | Sawgrass prairie, Everglades | https://commons.wikimedia.org/wiki/File:Sawgrass_Prairie_(49831594452).jpg (Public domain) |
| `archive/smokies.webp` | Great Smoky Mountains National Park | https://commons.wikimedia.org/wiki/File:Views_at_Great_Smoky_Mountains_National_Park,_Tennessee_and_North_Carolina_(426fab76-5c04-4433-986a-a2498b987862).jpg (Public domain) |

Maps, charts, Florida symbols, and the Airboat Mail Run sprites are drawn by code (SVG/canvas) in the game.

## Chapter 3 art (v1.3)
| File | Item | Source |
|---|---|---|
| `art/ch3_hub.webp`, `art/ch3_foodtruck_bg.webp` | Chapter 3 hub scene and food truck background | Made for this game (project art), converted to WebP |
| `food/dish_*.webp`, `food/ing_*.webp` | Food truck dishes and ingredients | Made for this game (project art), cut out and converted to WebP |
| `archive/independence_hall.webp` | Independence Hall, north side, NPS Photo | https://commons.wikimedia.org/wiki/File:In_the_18th_century,_Independence_Hall_was_known_as_the_Pennsylvania_State_House._The_building_housed_all_three_branches_of_the_(7f78b5f4-6a05-4885-af23-89c28d3631cd).jpg (Public domain) |
| `archive/liberty_bell.webp` | Liberty `ell, 2006, NoTalkMan | https://commons.wikimedia.org/wiki/File:Liberty_`ell_2006.JPG (CC0) |
| `archive/niagara.webp` | Niagara Falls, Kristofore | https://commons.wikimedia.org/wiki/File:Chutes_du_Niagara_zoom.JPG (Public domain) |
| `archive/washington_monument.webp` | Washington Monument, Amy Davis, U.S. Department of Transportation | https://commons.wikimedia.org/wiki/File:George_Washington_Memorial_Parkway_-_View_of_Washington_Monument_-_NARA_-_7718550.jpg (Public domain) |
| `archive/us_capitol.webp` | United States Capitol, Antny08 | https://commons.wikimedia.org/wiki/File:Close-up_US_Capitol_Photo.jpg (CC0) |
| `archive/constitution_p1.webp` | Constitution of the United States, page 1 | https://commons.wikimedia.org/wiki/File:Constitution_of_the_United_States_-_DPLA_-_9ca804144bd5965e992ae3528bc3c6a3_(page_1).jpg (Public domain) |
| `archive/signing_constitution.webp` | Scene at the Signing of the Constitution, Howard Chandler Christy | https://commons.wikimedia.org/wiki/File:Scene_at_the_Signing_of_the_Constitution_of_the_United_States.jpg (Public domain) |
| `archive/vermont_fall.webp` | `rattleboro, Vermont in fall, Ken Gallager | https://commons.wikimedia.org/wiki/File:`rattleboroFall.jpg (Public domain) |
| `archive/tuskegee_airmen.webp` | Tuskegee Airmen, 332nd Fighter Group pilots, Toni Frissell, Library of Congress | https://commons.wikimedia.org/wiki/File:Tuskegee_Airmen_332nd_Fighter_Group_pilots_ppmsca13245u.jpg (Public domain) |

The Northeast region map, trail map, seasons chart, and three-branches art are drawn by code (SVG) in the game.
