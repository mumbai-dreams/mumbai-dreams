---
name: tropical-trees
description: "Use to build banyans, rain trees, palms and roadside planting for a realistic game, or when trunks look like pipes, leaves look like cards or trees pop as you approach."
---

# Tropical trees

Trunks give trees away first, because players walk right up to them. Crowns come second.

## Species worth having

| Tree | Height | Trunk | Crown |
|---|---|---|---|
| Banyan | 9 to 11 m | a cluster of roots fused round a hollow core, 1.5 m across, buttresses at the foot, prop roots standing up to 5 m out, curtains of thin hanging roots | wide, flat, dense, dark |
| Rain tree or gulmohar | 7 to 9 m | single, 0.3 m radius, flared at the ground, forking at about 3 m into 4 or 5 limbs | broad umbrella |
| Coconut palm | 9 m | grey, ringed, leaning and curving up, swollen base | 25 to 30 drooping fronds, green coconuts |
| Ashoka (mast tree) | 10 m | hidden | narrow green column along compound walls |

## Trunk

1. Never use a plain cylinder. Build it along a gently curved line with 14 to 18 sides, then push the surface in and out by 2 to 4 cm with low-frequency noise and add a root flare over the first 40 cm.
2. Rebuild the normals after pushing, joining the seam, or a dark line runs up the back.
3. **Banyan:** about 26 separate root tubes wandering round a core with different twist and thickness; the gaps between them are the look. Add 15 or so prop roots, some with two or three smaller ones leaning in.
4. **Palm:** small ring ridges every 18 cm plus fibre stubs under the crown.
5. Bark texture: wandering vertical ridges, dark splits, moss low and on one side, pale lichen patches. About 1.1 m per repeat.

## Branches and leaves

- Grow limbs that fork: child length 0.58 to 0.78 of the parent, radius 0.55, splitting by 35 to 55 degrees, bending slightly upward. Three generations are enough.
- Leaves on small crossing cards, 0.6 to 0.75 m near the player, larger far away. Point their normals away from the crown's centre so the crown shades as one volume.
- Bleed leaf colour into the transparent part of the texture, or distant trees turn grey.
- Let low sun shine through: add a little of the sun colour when looking towards it.
- Wind: sway each card by its distance from the trunk, with a phase from its position.

## Two versions

Keep a detailed tree within about 50 m and a light one beyond (800 against 15,000 triangles). Use the same crown centre, size and colour in both, so the swap hides in the leaves.

## Placing

- Rain trees and gulmohar along pavements, 8 to 14 m apart with gaps. Palms on the sea front, in pairs. A banyan is an event: one at a corner, with a stall or a shrine and people under it.
- Turn and scale each one (0.8 to 1.2) and vary leaf colour slightly.

## Check it

- [ ] At 1 m the trunk shows ridges and a flared foot
- [ ] No see-through crown, no visible card edges at 10 m
- [ ] Walking from 60 m to 40 m, you cannot point to the moment it changes
- [ ] Hanging roots move a little; the trunk does not

## In the Mumbai Dreams project

Far trees: `treeGeo()` in `src/11_scatter.js`. Near trees: `src/11c_trees.js`. Bark and palm surfaces: the end of `makeKit()` in `src/01_textures.js`. Leaf cards: `makeLeaves()` in `src/03_signs.js`.
