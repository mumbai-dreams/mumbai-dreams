---
name: mumbai-architecture
description: "Use to design or build South Mumbai buildings in a game: Marine Drive Art Deco, Gothic Fort, chawls, landmark towers, a stadium, and streets that look blank, repeated or like boxes."
---

# Mumbai architecture

South Mumbai is a few strong styles side by side. With the right style, depth and weathering even a simple block reads as the city.

## Styles

| Style | Floor / bay (m) | Its signs |
|---|---|---|
| Art Deco (Marine Drive, Oval) | 3.25 / 3.6 | curved corner balconies, sun-breakers over windows, pastel plaster, stepped stair tower with fins, name in deco letters |
| Gothic (Fort, CSMT) | 4.0 / 3.7 | buff sandstone, paired pointed arches, string courses, turrets, steep gables |
| Colonial (Ballard Estate) | 3.7 / 3.4 | round arches, louvred shutters, cornices, arcade over the pavement |
| Chawl (Girgaon) | 3.1 / 2.9 | open wooden galleries, washing, tiled roof |
| Plain flats | 3.05 / 3.3 | grilles, air conditioners, stains, tanks, tarpaulins |
| Glass offices | 3.5 / 3.4 | flat bands, plant rooms on the roof |

One building in six comes from another style; heights vary by a floor or two along a row.

## Why a building looks like a cardboard box

One flat face, one colour, a roof that just stops, neighbours of one height. Break all four:

- **Volumes.** Main body, lower wing, floors set back, stair tower above the roof, rounded street corner.
- **A real top.** Coping, cornice, tanks, stair head, shed, dishes.
- **Thickness.** Windows 12 to 25 cm inside the wall, sun-breakers 45 to 60 cm out, balconies 1 m, cornices 30 cm. Geometry within 70 m.
- **Two or three colours a house:** wall, trim, ground floor repainted by shops.
- **Full blocks.** Lower houses and yards behind the fronts, or every view from above shows a hollow city.
- **No blind walls.** A wall with open ground and a road within 7 m gets doors, windows, shops.

Trace the view ray into a box behind each window: walls, ceiling light, curtains; half are lit, in three lamp colours. Tilt each pane a degree.

## Weather

Black streaks below sills and parapets, green joints, patched plaster, the lowest 4 m darker by up to half. Wet stone 20% darker, shiny on top faces only.

## Landmarks

Model them whole. Gateway: honey basalt, one tall pointed arch, four turrets. Taj: grey stone, white trim, corner domes, one red dome. CSMT: ribbed dome, clock gable, warm light.

**A modern tower** (170 m works on Malabar Hill):

- One idea that reads from two kilometres: here a fan of feathers and a bronze band wound round the shaft. Invent it; copy no real house.
- Storeys are trays: slabs stand out 0.6 to 1.1 m, heights run from 4 to 13 m, volumes shift left and right.
- Open gardens between them, planted over the edge, under a lit wooden ceiling.
- Clear glass is mostly mirror: opacity 0.1 straight on, 0.8 at a flat angle. Put real things behind it: cars on turntables, chandeliers, stairs.
- Lay the car's path first, then fountain, hedges and gate round it, 1 m clear. A sliding gate needs no room.
- Night: a line of light under each slab, and points of light with a smallest size on screen.

**A cricket ground** (200 by 170 m):

- Place everything by bay number and distance from the inner oval; bays are equally long.
- Rows 0.80 deep and 0.36 high below, 0.84 and 0.56 above. Seat colours run in waves, never in blocks.
- Sails between the ribs sag about 1.5 m and are cut back in the middle.
- Leave a gap where trains pass: passengers look in.

**Cost.** A far part that always shows, 15,000 to 40,000 triangles, nothing thinner than 15 cm. A near part of 200,000, made in slices of a few milliseconds from 330 m on.

## Order of work

1. Clear the plot: houses, lamps, trees, street things.
2. Far part, judged as bare form from street, bay and air.
3. Solids for feet, cars and helicopters.
4. Near part, then people, vehicles, moving parts, words.

## Check it

- No two neighbours identical, no blank wall wider than 15 m on a main road
- From 2 m: depth in windows, shadows under sills
- Night: warm, cool and dark windows mixed
- Walk every floor to its edge, drive every path

## In the Mumbai Dreams project

Facades: `src/02_facades.js`. Volumes: `src/07b_massing.js`, drawn by `src/07_city.js`. Yards and lawns: `src/07c_blocks.js`, `src/07d_openland.js`. Fronts: `src/07a_frontage.js`. Relief: `src/10_detail.js`, `src/10a_relief.js`. Landmarks: `src/09_landmarks.js`. Tower: `src/09d_tower.js`, `src/09e_towerfine.js`, life in `src/16i_towerlife.js`. Stadium: `src/09f_stadium.js`, `src/16j_match.js`.
