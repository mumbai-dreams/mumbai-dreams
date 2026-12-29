---
name: trains-and-stations
description: "Use to plan, build or run a city railway or metro in a game: track that fits the street map, stations, trains, timetable, boarding crowds, riding, going under ground."
---

# Trains and stations

What you see, where feet can stand and what the timetable says must agree at every moment. Build all three from the same numbers.

## 1. The plan comes first

- Describe a line as one smooth curve with a distance **s** from its end. Tracks, walls, platform edges, stairs, benches and people are offsets **o** beside it. Floors and obstacles are then plain boxes in (s, o), and the same boxes draw the picture and carry the feet.
- First check roads that cross, houses in the way and the corridor's width.
- If streets are flat and must stay open, let the **railway** dip under them: 1 in 36, about 270 m for 6 m of depth.
- Low places can be mistaken for sea or void by walking, camera, diving and ragdoll code.

## 2. Sizes that proved right (metres)

| Thing | Size |
|---|---|
| Rail centre from track centre | 0.874 broad gauge, 0.752 standard |
| Platform above the rail | 0.92, metro 1.10 (level with the train's floor) |
| Platform edge from track centre | 1.75 |
| Suburban coach | 20.6 long, 3.24 wide, floor 1.14, four doors of 1.28 a side |
| Metro coach | 21.0 long, 3.2 wide, doors 1.4 every 5.25 |
| Wire above the rail | 5.5, down to 4.6 under bridges |
| Stairs | riser 0.15, tread 0.285, landing half way |
| Escalator | 30 degrees, steps 0.40, 0.5 m/s |

## 3. What makes the place look used

Rust-brown stones, oil between the rails, a drain, weeds, a wire that zigzags from mast to mast. On the platform: worn yellow line, dotted tiles, one row of columns, film posters, lit boards in three scripts, tea stall, weighing machine. A metro is the opposite: clean panels, one colour per station, a mural, glass walls along the track.

## 4. The coach

1. One mesh for all kinds of coach. Parts that only some carry hold a mask and fold away in the shader.
2. Let the shader turn wheels and fans, slide doors, swing straps and fold the pantograph to the height of the wire.
3. Place a coach by its **two bogie centres**, so it cuts corners and leans into grades.
4. Walls have thickness, doors and windows are real holes: you see through to the other platform.
5. A coach carries its own light, baked per corner.

## 5. Movement and timetable

- Work every journey out once: speed limits, braking (0.78 m/s², gentler in the last six metres), starting (0.92 fading with speed), 24 s at a halt. Store the place every quarter of a second.
- A train is then a pure function of the railway clock. Boards, signals, voice, doors and crowds ask the same function, so they never disagree, and skipping ahead is just moving the clock.
- Trains appear, turn round and vanish deep inside a tunnel.
- Test a whole day in seconds: no two trains closer than 3 m.

## 6. People

- Waiting places belong to doors: two on each side, more behind, the middle free for those who get off. Off first, then on.
- Walkers need lanes beside the furniture, exact points at the foot and head of stairs, and a side step when stuck for a second.
- Hold every step inside the platform edge: crowd pressure pushes people over it.
- Nobody is run over. Warn, sound the horn, then throw the careless clear, bruised.

## 7. Under ground

- Build the station once and move it to where the player is. Colour, name and mural are chosen in the shader.
- Lay the rooms far below the entrance and build the last steps twice. Change from one to the other at the foot, where both look the same.
- Below, draw only station, people and trains; override sun, haze, street lamps and reflections; let the eye adapt for a second.
- Bake all lamps per corner: free per frame.

## Check it

- [ ] Walk from the street to every platform and back
- [ ] Every triangle faces the way its normals point: swept rails and handrails are easily lit from below
- [ ] The board, the voice, the doors and the train agree
- [ ] Two minutes on a full platform: nobody over the edge or stuck
- [ ] Look from bridge, platform and seat; by day, at dusk, in the tunnel

## In the Mumbai Dreams project

Source in `src/`: `00b_raildata.js` and `00c_rail.js` (plan), `09c_stations.js`, `14k_rail.js` (track, material, floors), `14l_coach.js`, `14l_trains.js` (timetable, drawing), `14m_railfolk.js` (people, voice), `14n_metro.js`, `14o_metrobuild.js`, `14p_metrotrain.js`, `16e_ride.js`, `16f_metro.js`. `rail/lab/pic.py` draws with the real shaders, without a browser; `rail/order.js` finds load-order faults.
