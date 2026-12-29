---
name: roads-and-junctions
description: "Use to check and repair a road network built from map data: joined lanes, turns a bus can make, dividers, crossings, pavements, markings, a walking network and a debug overlay."
---

# Roads and junctions

A road looks right when everything on it agrees: the driver's lane, the line beside it, the gap in the divider, the lamp behind the kerb. Map data gives you none of that. Measure, repair the plan once, and let everything else follow.

## What makes it feel real

- Traffic never climbs a kerb. Corners are as wide as the largest vehicle that turns there needs.
- Lines lie between the lanes vehicles really use, broken along the road, unbroken for the last 20 m before a crossing.
- A zebra runs from pavement to pavement, with room to step up at both ends. No line runs through it.
- Each lane has an arrow for the turns it allows.
- Lamps, poles and trees stand 0.3 to 1 m behind the kerb.

## Numbers that proved right (metres)

- Lane on a main road 3.2, in a side street 2.6
- Divider 1.1 wide, open for the street's width and 1.2 more on each side
- Lane line 0.11, stop line 0.32, zebra bar 0.5 with 0.5 between
- Dash 3, gap 4.5; stop line to zebra 2.7
- Words on the road 1.8 wide, 2.3 long
- Kerb to lamp 0.4, at a corner buses use 0.95
- Pavement beside a building at least 1.5

## Order of work

1. **Load the real game code in a small world without pictures,** with everything solid in it. Check lanes every 2 m, every turn with the outline of an auto, a taxi and a bus, every lamp, tree, stall and zebra. Each fault gets a kind, a number and a place.
2. **Draw it from above** with the faults marked. Pictures show what numbers miss: a promenade that stops.
3. **Repair the plan in one place, before anything reads it.** Store only differences: junctions, street shapes, kerb outlines, dividers, moved lamps.
4. **Order of repairs:** streets that stop short, one-way streets that end blind, crossings without a junction, two carriageways on one strip, dividers, kerbs, then whatever stood in the way.
5. **Corners last, by measuring.** Run the turning code, take off the kerb what the outline crosses, run again. Three rounds took 473 turns over a divider to none and 86 over a kerb to 16.
6. **Then really drive.** A bus, a taxi, an auto and a scooter, every kind of road and random routes. Rear wheels cut corners that the planned curve clears. Skip hairpins the drivers avoid.
7. **Paint from the finished lanes,** all in one mesh, in small slices while the game runs.
8. **Walking network on the pavements' own outline:** posts where one can cross, pavement between. A zebra costs a few metres more, a main road without one a great deal.

## Faults and their causes

- *Traffic piles up in one place:* a one-way street that ends blind. Look for places with a way in and none out.
- *Cars on the wrong side for one block:* two carriageways drawn on top of each other.
- *Vehicles go through a building:* it was placed by eye. Test its real walls, not a circle.
- *Two junctions at one spot:* a crossing was cut into both streets but never joined.
- *Holes in a pavement:* rounding left spikes. Clean until no outline crosses itself.
- *Shops or streets lost from old saves:* they were saved by number. Save the kind with it and translate old numbers.
- *A fault count goes up after a repair:* look first. The test may be wrong.
- *One place jams after a repair:* repeat with several random starts, old and new plan.
- *Two test results are identical:* the test never touched what you changed. Move the test there.

## Check it

- [ ] No way in without a way out, no closed street
- [ ] No lane point on a kerb, a divider, water or a wall
- [ ] Bus turns stay on asphalt, planned and driven
- [ ] No lamp, tree, stall or pole on asphalt
- [ ] Every zebra ends on a free pavement
- [ ] Places of missions and scenes stand on the same ground as before
- [ ] Old saves keep shops and streets

## In the Mumbai Dreams project

In ``. Differences: `src/00ab_roaddata.js`, made by `build/roads/repair.py` and `mkdata.py`, applied in `src/00ac_roadnet.js` and `00bb_roadcut.js`. Markings: `src/19w_paint.js`. Walking: `src/19wb_walks.js` (`WALKNET.way`). Overlay: `src/19wd_roaddebug.js` (`road_overlay` in the tweak panel). Audit: `build/roads/after.sh name src`, results in `ROADS.md`. Pictures from above: `build/roads/draw.py`. Test drives: `build/roads/drives.js`. Ten views: `build/s7x_roads.js`.
