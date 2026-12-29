---
name: driving-and-traffic
description: "Use when cars, bikes or buses in a game must handle believably on a keyboard, or when dense mixed traffic with lights, parking and horns has to flow without jams or overlaps."
---

# Driving and traffic

Players forgive a plain car that answers well, but not a beautiful one that slides like soap.

## 1. What makes a vehicle feel real

1. It answers the key at once; the body follows a little later, dips, leans and settles.
2. Weight moves: braking helps it turn in, power makes it run wide.
3. Grip has a rounded peak and a slope behind it, so a slide starts softly and can be caught.
4. Every type has one habit: the auto-rickshaw lifts a wheel, the old taxi wallows, the bus takes its time.
5. The road speaks through single wheels: potholes, kerbs, puddles, standing water.

Figures to start from:

| | Car | Old taxi | Bus |
|---|---|---|---|
| Peak side grip, dry, m/s2 | 10 | 9.8 | 7 |
| Braking, m/s2 | 10.5 | 9.4 | 6.4 |
| Body roll at 1 g | 4 degrees | 8 | 7 |
| Ride frequency, Hz | 1.6 to 1.8 | 1.45 | 1.05 |

Work the tyres out 120 times a second or more, whatever the frame rate.

## 2. What makes dense traffic flow

- **Measure what is free** between kerbs, parked cars and the other carriageway every 7 m, and lay the lanes there. This cured most collisions.
- **Look along the way, not along the nose:** a chain of points round the bend, everybody else sorted along it.
- **Gap = 1 to 1.8 m standing plus 0.5 to 0.8 s.** With the standing gap alone they run into each other whenever the first one brakes.
- **Book the whole crossing,** from stop line to the street behind it, only when first in the lane and only if there is room beyond. Take it back from anyone who leaves the scene or does not set off.
- **Lights:** one side after the other, 8 to 17 s of green while somebody comes, 3 s amber, 1.6 s red for all.
- **A brake on numbers:** when the average speed near the player falls below 12 km/h, let fewer new vehicles in and take some away out of sight.
- **Mumbai manners:** two-wheelers filter to the front at red, a horn after a second of waiting, somebody flashes and lets you in.
- Rush hour: 150 vehicles around the player; three in the morning: 20.

Timed missions need help: fewer vehicles, and lights that turn green for the player's side.

## 3. Order of work

1. A small world of streets, vehicles and drivers only, without a browser, loaded in 3 s. It prints who waits for whom and draws the scene from above.
2. Free width of every street.
3. One car by telemetry (stop from 60 km/h, steady circle, wet road), then every type as a row of figures.
4. Cameras, wheels drawn where the springs have them, skid marks, spray.
5. Drivers: path, gap, lanes, crossings, lights. Then numbers by hour and district.
6. Life at the kerb, then tempers: words, a quarrel about a dent, a chase with the horn.
7. Speed last: give all vehicles the same fields in the same order from birth, look at far ones less often, avoid the built-in hypot.

## 4. Faults and causes

| Fault | Cause |
|---|---|
| Rear wheels hang in the air under braking | dive not limited by the springs |
| Crossing jammed for ever | booked piece by piece, or no look at the room beyond |
| Crossing empty and nobody goes | booking held by a vehicle removed out of sight |
| Vehicles on the pavement | lanes laid from the width in the map data |
| Green waits for a queue at red | waiting time counts as a claim there |
| Two cars touch in a bend | sensing straight ahead instead of along the path |
| A driver stands there for ever | what he waits for has no time limit |

## Check it

- [ ] From 60 km/h to a stop in 14 to 18 m, all wheels on the road
- [ ] Five minutes at the busiest crossing: nobody stands longer than one round of the lights
- [ ] Overlapping pairs counted by machine: about one per hundred vehicles or fewer
- [ ] Block a lane, close a street, send an ambulance: traffic copes and recovers
- [ ] The tightest timed mission still works at rush hour

## In the Mumbai Dreams project

`src/14g_handling.js`: `HX`, one row per type; potholes, flooding. `src/14i_driveview.js`: cameras, wheels, marks. `src/14j_cabin.js`: driver's seat. `src/14h_traffic.js`: lanes, lights (`SIG`), bookings, drivers. `src/14m_lights.js`: posts, zebras. `src/14n_kerb.js`: parking, fares. `src/14o_tempers.js`: quarrels. Tests: `build/s77_traffic.js` in the whole game, `build/node/tt.js` in the small world.
