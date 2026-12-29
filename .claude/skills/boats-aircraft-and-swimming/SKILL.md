---
name: boats-aircraft-and-swimming
description: "Use when a game world needs a helicopter, motorboats, swimming, diving or a parachute that are fun to steer and can land, dock and climb out anywhere."
---

# Boats, aircraft and swimming

Half the work is not the machine but what the world must know: true roof heights, an exact waterline, and a way out of the water everywhere.

## Order of work

1. **Heights.** One lookup that takes the caller's own height and returns the floor below it. A bridge overhead is not ground; a roof is.
2. **Waterline.** Follow the real outline of the land, not a coarse mask. Then steps, ladders, stones, sand.
3. **Swell.** One formula, used by the water's shader and by everything that floats.
4. **Helicopter** as a plain box until the handling is good, then the model. Then boat, swimming, parachute.
5. Crew, sound, autopilot, pictures.

## Numbers that felt right

| Thing | Numbers |
|---|---|
| Helicopter | nose down 24 degrees, bank 26; climb 10.5 and sink 8.5 m/s; turns 75 degrees a second when hovering; 60 m/s flat out |
| Hands off | levels, stops, hangs there swaying a little |
| Landing | sink limited to 1.1 + 0.85 x height, so holding the key still lands softly; damage from 4.3 m/s |
| Speedboat, 6 m | 26 m/s after 9 s; bow highest near 30% of top speed, then she planes; leans up to 24 degrees into a turn |
| Swimming | breaststroke 1.55, crawl 2.75, diving 1.45 to 2.3 m/s |
| Strength and air | crawl for 18 s, floating gives it back; air for 32 s, 21 s when swimming hard |
| Parachute | sinks 5 m/s, flies 8.5 m/s forward, pulling back slows both |
| Ladders | at most 45 m apart round every quay |

Floating: read the swell at bow, stern and both sides, pull the hull there with a damped spring, let it leave the water on a steep wave and slam back.

## What makes it look real

- **Rotor:** separate blades while slow, a faint disc with uneven streaks at speed. Never a grey plate.
- **Rotor wash:** spray on water, dust on dry ground, people ducking.
- **Wake:** white foam full of holes over a wider pale band, spreading and fading with age. A solid strip looks like a plank. Spray leaves the hull further aft as she speeds up.
- **Open hull:** an unseen lid that writes depth only, or the sea shows inside the boat.
- **Swimmer:** turn the body about the breast bone, which rides at the surface. Crawl rolls 30 degrees each way, toes point back.
- **Crew:** measure the figure (shoulder to wrist 0.55 m), then place the hips so that the hands hold stick and wheel and the head clears the roof.
- **Searchlight:** a visible cone and its bright patch on the ground.

## Faults and causes

| You see | Look at |
|---|---|
| Boat hovers or cuts through crests | picture and physics use different swell |
| Thrown out, the player appears where he got in | move the figure before it becomes a ragdoll |
| Autopilot hits a tower | it flies faster than it can climb over what lies ahead |
| Swimmer climbs out and drops back in | the edge lies lower than what the walking code calls water |
| Boat stuck on sand or in a corner | more pull astern; push every hull corner out along the wall's normal |
| Holes in the city from the air | view distances and haze must grow with height |

## Rules for play

- Getting in and out uses the same key as a car. In the air, ask for a second press.
- Every trip can end safely: ways out of the water, pads with a lift down, a rescue when strength is gone.
- At the edge of the world push back with wind and current, never an invisible wall.

## Check it

- [ ] Script: from every pad in, up, once round, down, out
- [ ] Script: random points along the shore, longest way out
- [ ] Full speed into a wall, up a beach, over a storm sea: nobody stuck
- [ ] Swim until nothing is left: rescued
- [ ] Pictures from 3 m: cockpit, wheel, waterline, swimmer from the side and below
- [ ] Keyboard and controller

## In the Mumbai Dreams project

Models: `craft/*.py`. Drawing: `src/12d_craft*.js`. Flying, roofs, pads, parachute: `src/14d_fly.js`. Boats, swell, wakes: `src/14e_boats.js`. Quay wall and ladders: `src/14c_coast.js`. Swimming: `src/15d_swim.js`. Sounds: `src/17b_craftsound.js`. Tests: `build/s7x_*.js`. Quick pictures without a browser: `craft/lab/`.
