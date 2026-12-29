---
name: mumbai-world-director
description: "Use first for any change to a realistic open-world Mumbai or similar Indian city in a game, or when the world looks fake, flat, empty or cartoonish; it picks the right skill for each part."
---

# Mumbai world director

Holds one standard across the whole city and sends each piece of work to the skill that knows it.

## The standard

Ask one question before calling anything finished: would a frame with this in it, at eye height from two metres away, pass as a current PC game? Players remember the worst thing on screen, not the average. One flat-looking pedestrian next to a good street makes the street look bad too. So raise the weakest thing in view before polishing the strongest.

"Realistic" here means real shapes and real materials: modelled volumes with depth, never sprites, billboards or painted-on figures. A painted detail is fine only where nobody can get close.

## Which skill does what

| The request is about | Use |
|---|---|
| People: faces, clothes, walking, crowds that look wrong | `realistic-people` |
| Taxis, autos, buses, cars, bikes: shape, paint, handling | `realistic-vehicles` |
| Dogs, cows, goats | `street-animals` |
| Buildings, Art Deco, Gothic, chawls, the Gateway, the Taj, CSMT | `mumbai-architecture` |
| Shops, shutters, awnings, sign boards in Marathi and English | `shops-and-signs` |
| Chai stalls, barricades, carts, lamp posts, wires | `street-furniture` |
| Banyans, rain trees, palms | `tropical-trees` |
| Roads, puddles, paving, reflections on the ground | `wet-streets` |
| Sea, sea wall, tetrapods, boats, the Sea Link | `sea-and-coast` |
| Sun, dusk, night, rain, haze, bloom, shadows | `monsoon-light-and-weather` |
| Real road map, traffic, route finding, minimap | `city-map-and-traffic` |
| Crews, turf wars, story missions, police | `gangs-missions-and-police` |
| Horns, engines, rain, radio | `city-sound` |
| DualSense or Xbox pad, HUD, menus | `controller-and-hud` |
| Frame rate, stutter, file size, quality presets | `gaming-pc-performance` |

## Facts every part shares

- One unit is one metre. x is east, z is south, y is up. Yaw 0 faces +z; a vehicle's own +x is its left.
- Traffic keeps left, so drivers sit on the right and bus doors open on the left.
- Sizes: kerb 0.17 m, floor to floor 3.05 to 4.0 m, shop bay 3.5 m, lane about 3 m, person 1.55 to 1.80 m, old taxi 4.0 x 1.5 x 1.5 m, auto-rickshaw 2.7 x 1.35 x 1.7 m, double-decker 9.6 x 2.5 x 4.4 m.
- The default hour is just after rain with the sun about 5 degrees up in the west-south-west: amber lamps against blue shade, everything still wet.

## How to work

1. **Look first.** Capture the place as it is now at three distances: 2 m, 8 m and 40 m, at eye height. Work from pictures, not from memory of the code.
2. **Name the weakest thing** in plain words ("the trunk is a smooth pipe", "the car paint reflects nothing").
3. **List the five features** that make the real thing recognisable, and build those before any extra detail. For the old Mumbai taxi: black body, yellow roof, roof carrier, round lamps in a chrome grille, black-on-yellow plate.
4. **Build it** with that part's skill.
5. **Judge it in the game,** not in the modelling tool: near and far, moving, in golden hour, blue hour and night.
6. **Play through it.** Something that looks right but blocks a lane or a mission is not finished.
7. **Write down** any number you had to discover, in that part's skill.

## Many hands on one game

- Give every helper a copy of the project, a list of files that are theirs, and hooks to plug into (loading, each step, each frame, keys, prompts, saving). New work goes into new files; changes to shared files are written down as exact old and new text.
- Merge in small sets, run every mission after each, and only then show it to the player. Two helpers will choose the same global name sooner or later: check for it in seconds, not in the browser.
- Anything a person complains about goes to the front of the queue, before new features.

## Taste and care

- Crews, shops and people are invented. Real places keep their real names; real vehicle brands, film stars, politicians and crime figures stay out.
- People of every faith and dress are ordinary neighbours here, never shorthand for a villain. Crews are told apart by shirt colour and area.
- Fights use fists and a cricket bat. The Taj, CSMT and the Gateway area were attacked in 2008, so gunfights there would be hurtful rather than exciting.
- Animals get out of the way of cars; the game never rewards hurting them.

## Before calling it done

- [ ] Seen at 2 m, 8 m and 40 m, in three light settings
- [ ] Nothing in view looks older or simpler than its neighbours
- [ ] Sizes agree with the list above
- [ ] The frame budget in `gaming-pc-performance` still holds
- [ ] A person can still drive, walk and fight through it

## In the Mumbai Dreams project

The game is in ``; its `README.md` lists every file. Tuning values are in `config.js`. Take pictures with `tests/showcase.js` and the `tests/look_*.js` scripts, and replay everything with `tests/regression.js`. The person's own words are in `design/game-brief.md`: check each change against them.
