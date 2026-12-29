---
name: body-physics
description: "Use when characters in a 3D game sink into stairs or walls, skate, shake in a crowd, drift through cars or fall like dolls, and for ragdolls, foot placement and getting up."
---

# Bodies that touch the world

The motion comes from the clips. This is the last layer: it makes feet, hands and falls agree with the floor, the walls and the other people. It invents no acting.

## Measure first

- Fit about 17 capsules to the real mesh and measure with those, not with the circles the game collides with.
- Useful numbers: sole above or below the real step, slide per step, joints outside human limits, stretch of a limb, depth in walls and vehicles, about-turns per person and second.
- Compare only frames that follow each other: who was not drawn for a while seems to leap.
- Test on the shape that is drawn. Games often walk on a smooth ramp while the picture shows steps.
- Run the same bench on the old version.

## Feet

- Read every walking clip once: when each foot carries weight, where it is then, how fast the floor runs under it. Play the clip exactly that much faster or slower. That cures most skating.
- A foot that carries weight keeps its place and its direction. It comes off when the hips are 27 cm away, never before the other foot is down.
- In the air it aims for the place where it will land: ball and heel on the same step, at most 12 cm from where the clip wanted it. It rises early when going up and sinks late when going down.
- Hips come down only as far as the shorter leg needs. Drive them with a spring that knows the slope, fed with the mean height 30 cm before and behind, or every kerb is a hop.
- Whoever covers less than 11 cm a second stands. Nobody walks on the spot.
- Ask for uneven ground every few frames. On level ground the whole thing is almost free.

## Walls and gaps

- Look ahead by speed times 0.13 seconds. Slanting: run along it. A post or a corner: go round on the freer side. Straight on: stop in time, both palms on the wall.
- Ask with the player himself, not with a copy: doors may be open for him alone.
- A gap narrower than the shoulders is taken sideways in small steps.

## Crowds

- Plain circles of 27 cm shake less than cleverer shapes. Ovals plus slowing and side-stepping tripled the trembling of eight people in a knot, from 10 to 31 cm/s, and were taken out.
- Judge every change in a knot of eight and in a real street before keeping it.
- Look for two rules that fight: pushed away by the bodies, sent back by his own plan.

## Vehicles

- Test the whole way of a step, before anybody is moved out of the way.
- What counts is the speed of the car's skin towards the person. Under 1.4 m/s: a push and hands on the bonnet. Under 3: he stumbles. Above: he falls. From about 5: on to the bonnet.
- People a mission needs only stagger.

## Falling and getting up

- Eleven rigid parts, position based, 8 small steps a frame, half as many far away. Hinges for knees and elbows, cones and twist limits for the rest, real shares of the weight.
- Start from the last two drawn skeletons, so pose and speed carry over.
- Arms reach out before the ground comes.
- Limit the speed with which contacts push a part out, or it is shot away.
- Getting up depends on how he lies: over a hand and a knee from the back, over a press-up from the face. Blend out of the lying pose in half a second. 1.5 seconds for the hero, 2 to 3 for others, longer for the old and the hurt.

## In the Mumbai Dreams project

- `13e_body.js`: `wayOf` (clip tables), `feet`, `treadAt` (the real steps of stations and metro), `bodyOf(p)`; `b.sk` is the last finished skeleton.
- `15e_moves.js`: `wallWish`, squeezing (`PL.sq`), palms on walls (`b.hw`).
- `15i_ragdoll.js` falls, `15i_runover.js` accidents, `15i_touch.js` every vehicle against every person, `15l_getup.js` getting up.
- `15n_bodydebug.js`: `BODYDEBUG = 1` draws all of it.
- Order in a frame: clip and blend (13c), acting layers, then `procPost`: feet, wall, hands.
- `c.spot = 1` lets a figure walk on the spot on purpose.
- Benches: `bd_a1.js` floor and walls, `bd_a2.js` cars and falls, `bd_a3.js` real streets, `bd_rooms.js` shop doors, `bd_live.js` the running game, `bd_film.js` and `bd_film2.js` strips of pictures.
