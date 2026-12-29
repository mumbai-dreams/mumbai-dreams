---
name: street-animals
description: "Use to add or fix dogs, cows, goats or other animals on a realistic game street: models, coats, walking and resting poses without motion capture, and how they react to traffic."
---

# Street animals

A sleeping dog and a cow outside a shop place a street in India faster than any sign. They are cheap to add and easy to get wrong.

## 1. Models

- Use rigged meshes with a clear licence. Microsoft Rocketbox (MIT) includes cows, dogs, goats, horses and birds at 2,200 to 2,600 triangles, without animations.
- Adjust breeds with paint. Indian street dogs are lean, short-haired, fawn to brown, with upright ears and a dark muzzle: lift the dark saddle of a shepherd texture to fawn, keep the fur detail, leave the head markings, and scale to 0.80 to 0.96.
- Vary each animal by a tint and a "bleach" amount. The same cow becomes white, grey or brown.

## 2. Pose them in code

No clips are needed. Rotate bones about the body's own axes and solve the legs.

- **Legs:** a two-bone solve places the hock or knee; the lower bone's angle is set by hand so it folds during the swing.
- **Walk (cow, goat):** each foot is down for about 62 to 66% of the cycle, in the order hind-left, front-left, hind-right, front-right, a quarter apart. The body rises 1 cm twice a cycle and the head nods.
- **Trot (dog):** diagonal pairs, feet down 52% of the time.
- **Forward speed** must equal stride / duty / cycle time, or feet slide. For these models one cycle covers 0.94 m (cow), 0.85 m (dog), 0.65 m (goat).
- **Idle:** slow head sway, one ear flick now and then, tail swish, chewing jaw for cattle.
- **Resting:** lower the body until the belly just touches, fold the front cannon bones back under the chest, splay the hind legs by about 24 degrees, tuck the tail round. For a sleeping dog stretch the front legs forward and lay the chin near the ground.

Bake 16 walk frames, 24 idle frames and 12 resting frames into a texture and blend between frames in the vertex shader. A herd then costs one draw per species.

## 3. Behaviour

- Dogs: half asleep, a quarter standing, the rest trotting along the pavement. Change state every 10 to 30 s.
- They bolt sideways from anything faster than about 3.5 m/s that is heading at them, early enough to always make it (3 m plus 0.75 s of travel).
- Cattle and goats keep to the same few corners of the old town, so regular players learn where to slow down. Give them a solid outline so vehicles stop.
- Sound sparingly: a couple of barks when one runs, a low moo within 45 m.
- Never reward harm. Animals dodge, block or stare; they are not targets.

## Check it

- [ ] Side view at hoof height: no sliding, no hoof more than 1 cm in or off the ground
- [ ] Resting pose: belly touches, no leg through the body
- [ ] Drive straight at a dog at 50 km/h: it clears the car
- [ ] No two next to each other share colour and pose

## In the Mumbai Dreams project

`tools/animals/anim.py` holds the poses, `gait.py` the leg solver, `pack_an.py` the export; `src/14b_animals.js` places, moves and draws them. `street_dogs` in `config.js` sets how many.
