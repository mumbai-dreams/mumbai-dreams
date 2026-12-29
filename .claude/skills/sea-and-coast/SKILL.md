---
name: sea-and-coast
description: "Use when building the sea, quays, beaches, sea walls, tetrapods, wakes or cable-stayed bridges in a game, above all Marine Drive, Back Bay and the Bandra-Worli Sea Link."
---

# Sea and coast

Marine Drive works because three lines run together: the curve of lamps, the parapet, and the tumble of concrete below it. Protect those lines first.

## Water

- Two or three scrolling normal maps at different scales, plus slow large swells. Stretch the sun and lamp glitter vertically towards the viewer.
- Monsoon colour is grey-green to deep blue, never turquoise: about (0.010, 0.030, 0.052) in linear colour at golden hour, darker at night.
- Reflect the sky strongly at low angles and show the dark body colour when looking down.
- Fade into the haze well before the horizon so sky and sea meet softly. A hard blue line looks wrong here.
- Swell of five sine waves, 5 to 34 m long, together about a quarter of a metre either way in fair weather, more in rain. One formula for boats, swimmers and picture.
- Foam where water meets the stones, coming and going with each swell. Every so often a wave bursts over the parapet with a sound and a plume.

## Foam that looks like foam

Take the pattern from noise and set the threshold by how its values are really spread, so that holes stay open. Lay it over a wider, pale band of stirred-up water. Lift the strip a few centimetres and fade it with age. White that glows at night is wrong.

## The edge of the land

- **Quay wall:** follow the exact outline of the land, 2 to 3 m high, dark stone in courses, a paler coping, and a band stained green and black at the tide line.
- **Iron ladders** every 45 m at most. They make a harbour fair to swim in.
- **Sand:** runs on under the water, wet and dark for the last few metres, with steps over the parapet. No quay wall there.
- **Stages and jetties:** low enough to step into a boat, with fenders, bollards and wet boards.

## Promenade and wall

- Wide paved walk, low wall about 0.7 m above the walk and nearly 1 m broad, with people sitting on it facing both ways.
- Tetrapods on the sea side: four blunt cones, 1.5 to 2 m across, piled two or three deep at random angles, mossy green below the tide line and black where they stay wet. Lay them along the wall's own line and check for gaps.
- Two detail levels, instanced. The near one needs slightly rounded ends.

## Bridge

- The Sea Link has tall concrete pylons shaped like an upturned Y, a fan of pale stay cables, and separate carriageways. Cables are thin, straight and close together; make them real geometry so they shimmer correctly.
- Warm lamps every 15 m, red beacons on top.
- If it is moved closer for play, say so. In reality it is about 10 km north of Marine Drive.
- Deck height needs its own ground lookup, so vehicles on it and boats under it do not collide.

## Harbour side

Wooden ferries in rows off the Gateway, a few fishing boats, cranes and low red-roofed sheds in the haze. Boats rock gently out of step.

## Under water

Green-brown and murky, darker with depth; the surface seen from below is a moving mirror with a bright window overhead. Mud, stones and weed in one calm colour: hard changes of colour on the bed look like a fault.

## Rules for play

- The player swims, and gets out at sand, stones, steps, ladders, stages and boats. A rescue comes only when strength and health are gone. Never leave someone stuck in the sea.
- Vehicles may go over the wall at speed, with a splash.

## Check it

- [ ] From the promenade at golden hour: glitter path under the sun, soft horizon
- [ ] No tetrapod floating or buried, no bare stretch of wall, no gap between wall and water
- [ ] Follow the curve for 1 km: lamps, wall and stones stay parallel
- [ ] Fall in at five places: always a way out near by
- [ ] The same view at noon, dusk, night and in a storm

## In the Mumbai Dreams project

Water: the sea material in `src/04_render.js`; swell, wakes, sand and jetties: `src/14e_boats.js`. Quay wall and ladders: `src/14c_coast.js`. Tetrapods: `buildScatter()` in `src/11_scatter.js`. Bursting waves and birds: `src/16_fx.js`. Bridge: `BR` in `src/07_city.js` and `src/09_landmarks.js`. Under water: `src/15d_swim.js`.
