---
name: mumbai-architecture
description: "Use to design or build South Mumbai buildings in a game: Art Deco, Gothic Fort, chawls, landmark towers, a stadium, building sites, hoardings, and streets that look like boxes."
---

# Mumbai architecture

A few strong styles side by side. Style, depth and weathering make even a simple block read as the city.

## Styles

| Style | Floor / bay (m) | Its signs |
|---|---|---|
| Art Deco (Marine Drive) | 3.25 / 3.6 | curved corner balconies, sun-breakers, pastel plaster, stepped stair tower with fins |
| Gothic (Fort, CSMT) | 4.0 / 3.7 | buff sandstone, paired pointed arches, turrets, steep gables |
| Colonial (Ballard Estate) | 3.7 / 3.4 | round arches, louvred shutters, cornices, arcade |
| Chawl (Girgaon) | 3.1 / 2.9 | open wooden galleries, washing, tiled roof |
| Plain flats | 3.05 / 3.3 | grilles, air conditioners, stains, tanks |
| Glass offices | 3.5 / 3.4 | flat bands, plant rooms on the roof |

## Why a building looks like a cardboard box

One flat face, one colour, a roof that just stops, equal heights. Break all four:

- **Volumes.** Main body, lower wing, floors set back, stair tower above the roof.
- **A real top.** Coping, cornice, tanks, stair head, dishes.
- **Thickness.** Windows 12 to 25 cm inside the wall, sun-breakers 45 to 60 cm out, balconies 1 m.
- **Two or three colours a house.**
- **Full blocks.** Lower houses and yards behind the fronts.
- **No blind walls** over open ground beside a road.

Behind each window a room traced in the shader: walls, lamp, curtains; half are lit, in three colours.

Weather: black streaks below sills, patched plaster, the lowest 4 m darker. Wet stone 20% darker, shiny on top faces only.

## Landmarks

Gateway: honey basalt, one tall pointed arch, four turrets. Taj: grey stone, white trim, one red dome. CSMT: ribbed dome, clock gable, warm light.

**A modern tower** needs one idea that reads from two kilometres; invent it, copy no real house. Tested: a fan of feathers over hanging gardens; leaf-shaped glass floors, each turned 1.5 degrees further. Slabs stand out 0.5 to 1.1 m. Clear glass is mostly mirror: opacity 0.1 straight on, 0.8 at a flat angle, with real things behind it.

**A cricket ground** (200 by 170 m): place everything by bay number and distance from the inner oval. Rows 0.80 deep and 0.36 high below, 0.84 and 0.56 above. Seat colours run in waves. Lawn, strips and wear come from one shader. Spectators near the player's seat need round heads, hair and hands.

**A building site:** a concrete frame with brick up to the fourth floor, props in the top three, iron on the deck; green nets in folds, a lift outside, a crane that needs three minutes for one load. On the neighbours' bare walls the marks of vanished rooms: a colour for each, tiles, a stair that leads nowhere. One old house stays, with a board for and a board against.

**A cleared lane** moves people more than a ruin:

- First close the notch in the pavement outline: paving, kerb, walkers and traffic then agree.
- Blue tin in sheets of uneven height, a gap for the curious, a gate.
- Behind it the floors, each room with its own tiles, one wall with a door in it, old doors in a row, a tree.

**A hoarding:** 24 by 10.5 m, lower edge 16 m up, so that it clears five floors; over a street 11 by 4.8 m, two faces like an open book, each turned 37 degrees towards its traffic. Print it with pictures of the game itself. A person for the poster: shoot them before a black and a white wall, the difference is the outline. Letters 2 m high read from a train at 200 m. Brightest under each lamp.

**Cost.** A far part that always shows, 10,000 to 40,000 triangles. A near part of 25,000 to 200,000, made in slices of a few milliseconds.

## Order of work

1. Clear the plot: houses, lamps, trees; cut inner blocks.
2. Far part, judged as bare form from street, train and air.
3. Solids for feet, cars and helicopters.
4. Near part, people, moving parts, words.

## Check it

- No two neighbours identical, no blank wall wider than 15 m
- Night: warm, cool and dark windows mixed
- Walk every floor to its edge, drive every path

## In the Mumbai Dreams project

Facades: `src/02_facades.js`. Volumes: `src/07b_massing.js`, `src/07_city.js`. Relief: `src/10_detail.js`. Landmarks: `src/09_landmarks.js`; plots, outlines and glass: `src/09d_tower.js`. Stadium: `src/09f_stadium.js`, `src/16j_match.js`. Hoardings, block cuts: `src/09h_surya.js`, printed by `build/surya_art.py`; site: `src/09i_site.js`; glass house: `src/09j_suryahq.js`; cleared lane: `src/09k_chandan.js`, `src/00ad_closedlane.js`; life: `src/16k_suryalife.js`.
