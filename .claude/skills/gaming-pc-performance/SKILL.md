---
name: gaming-pc-performance
description: "Use when a 3D game stutters, loads slowly or gets too big, before adding heavy detail, or to set graphics presets, frame budgets, levels of detail and measurements on a gaming PC."
---

# Gaming PC performance

Detail is only worth having if it moves smoothly. Decide the budget first, then spend it where the player looks.

## Budget for one frame

At 60 frames a second there are 16.7 ms, at 120 there are 8.3 ms. Plan for:

| Part | High preset |
|---|---|
| Game logic and draw preparation | under 2 ms |
| Draw calls | 300 to 600 |
| Triangles, all passes together | 2 to 6 million |
| Shadow map | 4096 px |
| Mirror picture | two thirds of screen size |
| Texture memory | under 1.5 GB |

## What saves the most

1. **Instancing.** One draw per kind of thing: each vehicle type, wheel type, body type, lamp, tree. It is the difference between 500 draw calls and 20,000.
2. **Two or three levels of detail,** switched by distance and preset. Vehicles at about 35 m, people at 22 and 62 m, trees at 50 m.
3. **Build near, not everywhere.** Mouldings, awnings, goods and railings exist only within 120 to 270 m, one map cell a frame so there is no hitch.
4. **Shader depth instead of geometry** for rooms and shops.
5. **Bake what stands still:** lamp light into a map, occlusion into vertices.
6. **Spread work over frames:** one face of the reflection cube per frame, spawning a few people at a time.
7. **No garbage in the loop.** Reuse arrays and vectors; allocation shows up as stutter every few seconds.

## Building detail while the player moves

- Cut the city into cells (72 m for fine relief, 144 m for ledges) and write each builder as a function that can pause. Give all builders together one or two milliseconds a frame, nearest cells first.
- When a mesh has reached the graphics card, let go of the copy in main memory. In a big city that is several hundred megabytes.
- Plan ahead of speed: a car needs cells ready further out than a walker, a helicopter needs the cheap version of everything.

## Presets

| | Low | Medium | High | Ultra |
|---|---|---|---|---|
| Anti-aliasing samples | 0 | 4 | 4 | 8 |
| Shadow map | 1024 | 2048 | 4096 | 8192 |
| Mirror scale | 0.34 | 0.5 | 0.66 | 1.0 |
| Reflection cube | off | 128 | 256 | 512 |
| Ambient occlusion | no | no | yes | yes, finer |
| Facade sheets, px | 512 | 1024 | 1536 | 2048 |
| Vehicles / people | 26 / 22 | 42 / 40 | 58 / 58 | 72 / 74 |
| Resolution scale limit | 1x | 1.25x | 1.5x | 2x |

Offer all four, start on High, and step resolution down automatically when the frame rate stays under 36, before dropping a preset. Never change silently on a paused or hidden window.

## Size and loading

- Pack meshes: 16-bit positions, packed normals, a small material table, differences between neighbours, then deflate. A 30,000-triangle vehicle comes to about 250 KB.
- AVIF or WebP textures at 1024 px; decode them straight into texture arrays.
- Show progress, and keep the first playable moment under 10 s on a normal PC.

## Measuring

- Time logic and drawing separately. Use fixed places: sea front, plaza, station, bazaar. Record vehicles, people, draw calls and triangles with each number.
- A software renderer says nothing about real frame rate. If no graphics card was available, say so and ask someone to test.
- Watch the slowest 1% of frames, not only the average.
- Change one thing at a time and write the before and after.

## Tests worth keeping

- Fixed random seed plus fixed step, so a run can be repeated exactly.
- Eight seeds of a few minutes each, checking every position for numbers that are not finite. This finds bugs that play-testing misses.
- A simulated player through every mission.
- The release file opened as a player would, watching for errors and network requests.
- The whole game in plain Node with stand-ins for page and graphics card: missions, traffic, police and saving in under three minutes, without a picture. It finds broken logic; only a browser finds broken shaders.
- A watch that stops the test at the first position that is not a number, and says after which step it happened.

## In the Mumbai Dreams project

Presets: `PRESET` in `src/20_main.js` and `Q` in `src/05_engine.js`. Limits: `LIMITS` in `src/14_sim.js`. Tests: `tests/`. Address options for repeatable runs: `?manual=1&seed=7&scene=play`.
