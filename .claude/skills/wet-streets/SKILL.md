---
name: wet-streets
description: "Use to build rain and rain-soaked streets in a 3D game: asphalt, puddles, mirrors, ripples, splashes, dripping awnings, gutters, or when a street looks dry, plastic or like one big mirror."
---

# Wet streets

After rain the ground is half the picture: three states side by side, dry-ish high spots, a dark damp film, and standing water.

## Surface recipe

| State | Colour | Roughness | Normal |
|---|---|---|---|
| Dry asphalt | 80% of the paving's grey | 0.88 | stone chips and cracks |
| Damp asphalt | dry colour x 0.40 | 0.24 to 0.54, varying | the same, softened |
| Puddle | darker again, slightly blue | 0.035, up to 0.10 in rain | flat, slow small waves |
| Road paint | worn white or yellow, 35 to 100% cover | 20% smoother than the road | same as the road |

- While it pours, a running film makes the road between the puddles shine too: roughness x 0.6.
- Puddles lie where two layers of noise (80 m and 23 m) are low. Treat that as height: moving the cut-off up and down fills and drains them.
- Mix two scales of asphalt (5 m and 17 m, one turned 90 degrees) or the repeat shows.
- Pavement: interlocking grey blocks with bands of faded red, kerbs 0.17 m high.

## Reflections

- Render the scene from a camera mirrored through the ground, at half to full resolution.
- Look it up in screen space, shifted by the surface normal. Use blurrier levels as roughness rises, and fade out between roughness 0.30 and 0.62.
- Stretch lamp reflections vertically on damp road. People remember those amber streaks.
- Leave the ground, sea and particles out of the mirror. Keep vehicles, people and lamp glows in.

## What is under a roof

Draw the heights of everything near the camera from above into one small picture (512 pixels for 72 m), again only after moving nine metres. It answers four questions: does this streak stop at a roof, where does a splash land, where does water run off an edge, which pavement stays dry. Car roofs and umbrellas move, so give the splashes a short list of the nearest dozen instead.

## Rain, from first drop to dry

1. **First drops:** dark coins 1 to 3 cm wide on dry stone, never shiny, more and more until they close up in about ten seconds.
2. **Streaks:** single thin ones within ten metres, whole sheets of them from 7 to 35 m. Slant them by the wind and by your own speed. Thick white lines look like needles.
3. **Ground:** rings in puddles, small white rims on all wet stone, crowns of splash within twelve metres, a hand-high mist in a downpour.
4. **Edges:** water leaves an awning as a rope for half a metre, then breaks into beads that spread as they fall. A straight white line looks like wire. Close by, a downpour hangs a thread every 15 cm. Dark at the sides and bright in the middle, so it shows before a wall and before the sky. It goes on for minutes after the rain.
5. **Gutters:** a brown stream along the kerb, running to the next drain.
6. **Distance:** sheets of thicker air that walk with the wind.
7. **After:** the film dries in the sun within minutes, puddles take longer, and the road steams. An evening street never quite dries.

## Common faults

| You see | Fix |
|---|---|
| Whole street like glass | puddles cut too soft or too low; keep standing water near a quarter of the area |
| Reflections slide when the camera turns | the mirror is from another frame, or not at ground height |
| Shimmer far away | fade normals with distance |
| Dark lines across the road | occlusion read past the edge of the screen |
| A cloudburst that looks like drizzle | too few streaks and no spatter on the ground: the ground sells heavy rain, not the air |
| Rain indoors | no roof map |
| White grit when the first drops fall | they were made glossy; the stone drinks them, so only darken it |

## Check it

- [ ] Look along the street towards the light, then away from it
- [ ] Drive at 60 km/h: no flicker in the distance
- [ ] A person in a puddle reflects from the feet, joined to them
- [ ] Stand under an awning: dry stone at your feet, water falling in front of you
- [ ] Let it rain, stop and dry: nothing stays behind

## In the Mumbai Dreams project

Ground: "WET GROUND" in `src/04_render.js`. Mirror: `renderMirror()` in `src/05_engine.js`. Rain, splashes, drips, gutters, roof map: `src/16g_water.js`. Waterlogged streets: `src/14k_waterlog.js`.
