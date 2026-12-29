---
name: city-map-and-traffic
description: "Use to turn OpenStreetMap roads into a drivable game map, or to work on lanes, junctions, dense Indian traffic, route finding, the minimap, street names and jams."
---

# City map and traffic

Real streets give a game something no invented layout does: people who know the city can find their way. Keep that true while making it fun to drive.

## From map data to game map

1. **Source:** OpenStreetMap, under the Open Database License. The credit "© OpenStreetMap contributors" has to be visible to players.
2. **Crop and project.** Around 8 x 9 km covers South Mumbai. Convert to metres with one local projection.
3. **Clean the graph:** merge points closer than about 6 m, join split junctions, drop service lanes and dead stubs, keep one-way flags and names.
4. **Smooth the curves.** Raw data has corners every few metres that make steering twitch.
5. **Widths by class:** from about 6 m for a lane to 15 m for a main road, half widths stored per edge.
6. **Blocks** are the spaces between widened roads. Inset them for pavements, then place buildings along the edge, facing the street.
7. **Coast** from the coastline data, clipped to a land shape used for ground, sea and "are you in the water".
8. **Say what you changed,** such as a landmark moved closer or lanes widened.

**Then test the map by machine,** because nobody drives every street by hand. Sample each road every 3 to 5 m at the centre and both edges: is there ground under it, does any building or post stand on it? Do the same along bridges and their ramps, above all where something was moved. Then let a simulated driver do a full lap through every kind of road. In this project that found buildings standing on both ramps of the Sea Link and a street that ran out over the water; neither showed in pictures.

Store positions as small integers (1/8 m steps). A whole district then fits in under a megabyte.

## What the traffic needs from the map

- **The width that is really free.** After widening, a fifth of the longer streets here shared their asphalt with the carriageway next to them, and one in twelve had a kerb inside its own width. Sample every 7 m, note the free metres to the left and right, and lay lanes there. Drive on the left: lane offsets lie left of the centre line.
- **Real crossings.** Where wide roads meet, the data often holds four nodes, sometimes ten. Group the nodes whose roads overlap, sort the arms by the side they come from, and give each side its turn at the lights. South Mumbai gave 66 such crossings.
- **Streets that do not work.** Close to traffic whatever has buildings on more than a fifth of its length.
- **Mix by district:** many taxis and saloons in the office quarter, handcarts, autos and two-wheelers in the bazaar, lorries at the docks.
- New vehicles appear 95 to 250 m away and out of view.

How drivers behave is in the skill `driving-and-traffic`.

## Finding the way

- A* over the graph with road class as a small cost, so routes prefer main roads.
- Draw the route on the minimap and the full map. Rotate the minimap with the player and keep an N on its rim.
- Street and area names in both scripts as you cross into them.

## Check it

- [ ] Ask someone who knows the city to drive from one landmark to another without the map
- [ ] Watch one busy junction for five minutes: it keeps flowing
- [ ] Route 20 random pairs: every one connects and none goes the wrong way up a one-way (police may)
- [ ] On a bridge with a wall down the middle, routes keep to the left-hand carriageway
- [ ] No vehicle on a pavement unless it was pushed there

## In the Mumbai Dreams project

Map pipeline: `tools/map/01_crop.py` to `06_export.py`. Clearing ramps and fixing street fronts at load: `src/07a_frontage.js`; streets at the water's edge: `markQuays()` in `src/07_city.js`. Reader: `src/00_core.js`. Free widths, crossings, lights and drivers: `src/14h_traffic.js`; `findRoute()`: `src/14_sim.js`. Map and minimap drawing: `src/19_hud.js`. `traffic` and `crowd` in `config.js` scale the numbers.
