---
name: textures-for-everything
description: "Use when walls, cloth, food, goods or street objects in a game look flat, plastic or like one colour, or when textures must be made in code with few draw calls and little memory."
---

# Textures for everything

A thing looks real when its surface tells what it is made of, how old it is and where it hangs or stands. That needs three scales at once: the grain (millimetres), the pattern (centimetres) and the wear (metres).

## One array, one material

- Put all tiling pictures into a texture array: one layer per material, 512 x 512, colour in one array, normal, roughness and a mask in a second. Each vertex carries its layer number, tint, roughness and metal. The whole city then draws with one material.
- 50 layers of 512 px in two arrays take about 140 MB of graphics memory with mip levels.
- Give every layer a true size: metres per repeat. Cotton weave .6, check .32, towel .7, brick 1.2, wall tiles .6, plaster 4, rope .12. Wrong scale is the commonest fault.
- The mask says where the picture keeps its own colour (rust, gold thread, print, joints) and where it takes the tint. With it one saree layer makes a thousand sarees.
- Things that do not repeat (packets, fruit, bread, book covers) go on picture sheets of 4 x 4 cells.

## Making pictures in code

- Start from tiling noise at three sizes, cell noise for stones and grains, and stamps laid over each other for leaves and petals.
- Write height first. Colour, normal and roughness all follow from it: dirt in the low places, polish on the high ones.
- Real colours are dull. Keep saturation below .65 and brightness below .8 for anything that has seen a monsoon; save pure colour for plastic and flags.
- Shade each tile, brick or bun on its own, by 5 to 10 percent.

## Breaking the repeat (in the shader, cheap)

- A slow drift of tone and warmth over 10 to 40 m, from one shared noise picture.
- Soot in long runs down walls, dirt splashed up to 40 cm from the ground, water marks under ledges.
- Within 9 m add a second, finer grain; without it a wall turns into a blown-up photograph.
- Small objects need a finer scale of the same plaster (2.5 times), or one crack covers a whole dome.

## Cloth

- Model washing as curved sheets, 6 to 10 columns, pinned at the pegs, with folds running down from them. Light must shine through: add the sun from behind, times the shadow.
- Wind lives in the vertex shader. Each vertex says how far it gives: pegs 0, hems 1. Gusts walk along the street; hems flutter in their own time.
- Mix by household: school shirts, sarees folded in three, towels, bedsheets.

## Near and far

- Build each pattern twice, whole and light (a tenth of the triangles, same colours), and stamp it into the street cell. Near cells take the whole one, others the light one. In a bazaar that cut the geometry on the card from 292 to 130 MB.
- Keep the random numbers in step in both versions, or the street changes when you walk up.
- Things smaller than 2 cm are only for the whole version.

## Order of work

1. List everything flat in five typical views. 2. Give it the right layer and scale. 3. Add wear in the shader. 4. Model what the hand would touch: food, handles, folds. 5. Look at 2, 8 and 30 m, at golden hour, noon, night and in rain.

## Faults and causes

| Fault | Cause |
|---|---|
| Picture upside down or wrong cell | rows of a sheet count from the top, texture v from the bottom |
| Surface missing or black | triangle order reversed; test from both sides |
| Everything looks like wet plastic | roughness below .3 on dry things |
| Pastel mush | tint multiplied on an already coloured picture; use the mask |

## Check list

- [ ] No single flat colour within 10 m of the player
- [ ] Two neighbours never share picture, tint and wear
- [ ] Repeat not visible along 30 m of wall
- [ ] Cloth glows against the low sun and stops at the pegs
- [ ] Draw calls did not grow

## In the Mumbai Dreams project

Folder ``. Layers and sizes: `K`, `KIT_M` in `src/01_textures.js`, fabrics `src/01b_kit_fabric.js`, goods `src/01c_kit_goods.js`, food `src/01d_kit_food.js`. Shader: `kit` in `src/04_render.js`. Builder: `mat`, `slot`, `sheet`, `sway`, `proto`, `stamp` in `src/06_builder.js`. Washing: `src/10b_cloth.js`. Streaming of whole and light cells: `src/10c_stream.js`.
