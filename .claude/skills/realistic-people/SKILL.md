---
name: realistic-people
description: "Use to create or fix human characters in a 3D game: pedestrians, Indian faces and clothes, loads and hand poses, walking, expressions, or people who look stiff, funny, 2D or alike."
---

# Realistic people

Players judge people first: start from modelled humans and real motion capture, never from shapes or sprites.

## 1. Models and motion

- Pick a rigged library whose licence allows games; keep its notice. Microsoft Rocketbox (MIT) has over a hundred adults and several hundred clips.
- Reduce everything to one set of 55 bones (22 body, jaw, two lids, 30 fingers), so every clip fits every body.
- Paint out foreign badges and flags before export.

## 2. Build people from parts

- Cut each source into head, body and garments, sew new clothes (saree, dhoti, kurta, raincoat) on the same skeleton, and combine: 25 heads, 20 bodies and 40 garments give a city.
- Three levels of detail, about 7,000, 2,300 and 650 triangles. Spend textures on heads first.
- Mask shirt, trousers and skin by whole pattern pieces, bring them to neutral grey, tint per person. Keep tints washed out; keep skin in its own range (#6d432a to #b27b54 for this city).
- Give cloth its weave and border as tiling pictures in three inks: first colour, second colour, gold.

## 3. Draw hundreds

- Near people as instanced parts; everybody else in one draw that reads triangles from a texture.
- Work out standing and walking poses once per clip and hand pose and let the graphics card blend them. Only the nearest fifteen are posed live.
- Store fast hand movements at 15 to 20 poses a second, quiet ones at 6.
- Beyond 40 m refresh a third of the people each frame.
- Create every person with the same fields in the same order (2.5 times faster).

## 4. Move

- Drive the walk by distance: rate = speed / clip speed. Walk 1.0 to 1.5 m/s, jog 2.9, sprint 5.8.
- Blend clips over 0.24 s, blows over 0.09 s.
- Describe work as targets for both wrists over a quiet clip; two-bone inverse kinematics does the rest.
- Things sit in the hollow of a closed fist: 3 cm off the palm, 2 cm back towards the wrist. Turn the open hand at the wrist too: folded hands, claps and "stop" depend on it.
- Plant feet: a foot that carries weight stays, each sole finds the kerb, the hips sink to the lower foot.
- Whoever runs or falls lets go of what he carries.

## 5. Faces

- Five numbers make every expression: corners of the mouth, brows, inner brows, open mouth, lids. Friendly = corners .85, brows .2; surprised = brows 1, mouth .7, lids wide; worried = inner brows .95, corners down.
- Open the mouth with the jaw's own weights, or the lip stretches.
- Everyone has a small resting expression; fade to a new one in about 0.15 s.
- Blink every 2.6 to 5.3 s for 0.17 s. Turn the head up to 40 degrees towards whoever is close.

## 6. Light

- Same reflection probe as the vehicles, a soft camera-side fill at dusk, a dark patch at the feet.

## Why it still looks wrong

| You see | Cause |
|---|---|
| Skating feet | clip speed not matched to movement |
| Marching in step | same animation phase |
| Doll faces | no blinking, light eyes, shiny skin |
| Floating | no contact shadow, soles above the ground |
| Cloth pokes through cloth | push outer garments 5 to 15 mm off along their normals |
| Torn line round the neck | head and body come from different models: sink each rim under the other, same tone and normals there |
| Poles beside the fist | grip point on the palm, fingers of the relaxed hand |
| Hole in the lap of a seated saree | skirt pleats fold over: lay a cloth across |
| Someone vanishes | a position is not a number |

## Check it

1. A labelled line-up of all roles in daylight.
2. One face from 1.7 m in every expression, man and woman.
3. A slow walk at ankle height, across a kerb.
4. Every hand pose on both bodies in a small software renderer, counting bad numbers.

## In the Mumbai Dreams project

`src/13b_humans.js` loads and draws, `13c_motion.js` holds clips, blending, expressions (`setFace`) and sway (`swayOf`), `13d_roles.js` clothes, roles (`ROLE`) and hand poses (`HOLD`), `13a_stuff.js` cloth pictures, `13e_things.js` and `13h_hawk.js` things carried, `19z_people.js` far people and hands in gestures; `build/node/figs.js` draws poses without a browser. `tools/people/` makes `people.json` from the source models.
