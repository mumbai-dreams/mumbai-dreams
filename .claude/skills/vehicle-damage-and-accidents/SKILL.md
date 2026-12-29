---
name: vehicle-damage-and-accidents
description: "Use when cars in a game must dent, lose parts, crack their glass, smoke, burn, blow up and be repaired, or when a car hits a wall, another car or a person and it has to look and feel real."
---

# Vehicle damage and accidents

Damage is believable when it is where the blow was, as big as it, and still there a minute later.

## 1. What people notice, in this order

1. The bonnet standing up, seen from the driver's own camera behind the car
2. Parts on the road: bumper, mirror, plate, glass crumbs
3. Steam, smoke, fire
4. A star in the windscreen
5. The dent itself, by its broken reflections

## 2. One row of numbers per vehicle

Give each damaged vehicle one row in a small float texture: eight dents, hinge angles, two bits per window, dead lamps, soot. The vertex shader bends the metal; an undamaged car costs nothing.

- Push along the blow, full depth inside 60% of the radius for a wall, 18% for a bat, then ease out. 
- Bend wheels, lamps and glass by the same formula. A blow close to an old dent deepens it.

## 3. Numbers that proved right

| Blow | Depth | Radius |
|---|---|---|
| Wall at 40 km/h | 0.20 m | whole nose |
| Wall at 80 km/h | 0.40 m | whole nose |
| Bat | 0.05 to 0.12 m | 0.25 m |
| Person | 0.03 to 0.075 m, soft | 0.36 m |

- At 0.09 m of nose dent the bumper hangs, at 0.10 m the bonnet stands up, at 0.24 m the bumper is on the road.
- Windscreen: star, second star, then it caves in. Side glass goes at once, into crumbs.

## 4. A person and a car

Give the falling body the car's real height map, so it folds over the bonnet. Panels give once each and softly. The person sits up, limps off or lies still; others stop, look and phone.

## 5. Fire and the burst

- Course: smoke for a second, a dull thump and flames, 5 to 8 seconds of growing fire, then the burst. The driver always gets five seconds; only staying inside kills.
- It starts with a square hit above 70 km/h, health at zero, a neighbour on fire, a bomb. Limit chains: four in half a minute.
- The ball: about 60 round clouds of noise, each marched through on the graphics card, sorted from far to near, premultiplied so that soot darkens. 9 m wide after 0.6 s, up at 6 m/s, rolled into a ring, black from the rim inwards after 1 s.
- Hot inside, cool outside: the creases glow and the lumps go dark. Pull every cloud out of round, or you see balls.
- Draw at half size with the depth of the scene, so road and walls never cut it; draw again, coarser, in the puddle mirror.
- Light sells it more than the ball: a crack of light for 0.1 s, then a flicker, added to the shared shader of every material.
- After it: car lifted a metre and dropped with a second thud, wheels running on, doors trailing smoke, dust ring, glass, a black column leaning with the wind, 25 s of flames, a scorch mark that stays.

## 6. Order of work

1. Doors, bonnet, boot and bumpers as separate pieces, each hinge noted.
2. One function `hurt(vehicle, place, direction, force, source)`; every collision, bat and explosion calls it.
3. Dents, loose parts, glass and lamps, steam, smoke, fire; then `mend(vehicle)`.
4. Draw fire alone in a small off-screen picture first, then in the street.

## 7. Faults and causes

| Fault | Cause |
|---|---|
| Car looks melted | several dents add up; cap the depth |
| Fire is a white blob | too much heat in every cloud; only the first 0.1 s may be white |
| Smoke vanishes when you look away | the wreck was towed; hold it while it burns |
| Everything turns black on a Mac | a broken number in a shader: guard every root, division and normal |

## Check it

- [ ] A 10 km/h touch leaves a scratch, not a wreck
- [ ] Damage, fire and flat tyres are gone after repair
- [ ] A burst costs about 1 ms, no fire costs nothing
- [ ] No hitch at the first bang
- [ ] Looked at by noon, night and rain

## In the Mumbai Dreams project

Dents: `src/12c_damage.js`, `src/04b_vehicle_mat.js`, `src/15c_impact.js`; falling body `src/15i_runover.js`. Fire: rules `src/15m_blast.js`, drawing `src/16i_fireball.js`, sound `src/17i_blastsound.js`. Benches: `build/mini.js`, `build/fblab/`.
