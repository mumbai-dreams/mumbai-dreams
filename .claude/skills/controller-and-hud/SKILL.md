---
name: controller-and-hud
description: "Use to add or fix controller support, button prompts, HUD, minimap, city map, turn guidance, menus or languages in a PC game, or when prompts overlap or show wrong buttons."
---

# Controller and HUD

A player on a sofa with a pad and one at a desk with a mouse should both feel the game was made for them, and may switch at any moment.

## Reading the pad

- Standard mapping, read every frame before anything else. Dead zone 0.13, rescaled so the stick still reaches full; power 1.35 for steering, 1.5 for the camera.
- Triggers are analogue: accelerator and brake.
- Prompts follow the device used last. A mouse twitch under 6 pixels does not count.
- Clear held keys when the window loses focus. Vibration short and rare: 150 to 300 ms, with a switch.

## A layout people already know

| Pad | On foot | Driving |
|---|---|---|
| Left / right stick | move / look | steer / look |
| R2 / L2 | hit / block | accelerate / brake |
| Cross (A) | sprint | |
| Square (X) | jump, climb | |
| Triangle (Y) | get in | get out |
| R1 | | handbrake |
| L3 / R3 | | horn / look back |
| D-pad right | talk, use | talk, use |
| Touchpad / Options | map / pause | the same |

Xbox pads have no touchpad: View opens the map.

## Prompts

- Draw button shapes yourself; no console logos. Texts carry placeholders, `{enter} Get in`, filled in for the device in use.
- Two columns hold everything that wants to speak: one at the foot (the main prompt, at most two lines under it), one at the top (next turn, then one line of help). No file sets its own pixels, so nothing can overlap.
- A long prompt pushes the street name away, not the other way round.
- First steps: one line when it is needed, gone when done, never twice.

## HUD

- Corners only: map bottom left, the next turn above it, the street beside it; speed bottom right; money and stars top right; objective top left. That leaves 700 of 1280 pixels in the middle for subtitles.
- Give the small map a shape of its own (an arch, 188 by 224). Health climbs one side, breath the other.
- It turns with the camera, shows 0.84 pixels a metre on foot and 0.66 down to 0.34 with speed, and puts a driver 34 pixels below the middle: more road ahead.
- Every kind of place has a colour, a plate shape and a picture, so nothing depends on colour alone.
- Text 14 px at 1080p at a desk, 22% larger on a TV with wider margins.

## Finding the way

- Search over directed street pieces, not crossings: then turns cost time and one-way streets hold. Cost in seconds: length by speed, 1 to 9 s a corner, 900 s for a wrong way. Never forbid it, or some places cannot be reached.
- Join pieces with one name; announce a turn, a fork or a change of name, not every bend.
- Quiet far off, plain at about 120 m (40 on foot), loud at the corner. Three sizes, and off.
- More than 24 m beside the line for 0.8 s, or driving against it for 1.7 s: a new way.
- On foot take every lane, start at the feet, end at the door.

## Menus

One kit for all screens: it lists the visible buttons and steps to the nearest one in the direction pressed. Tab or shoulder buttons change pages, Escape or Circle goes back to the button that opened the screen.

## Changed keys and languages

- Turn a changed key into the old one in one place, before anything reads it. Where the player spells a word, use the printed letter instead.
- Prompts name the key in use, never a letter written into the text.
- Languages have a skill of their own: `game-languages`.

## Check it

- [ ] Every button reachable by arrow keys, tested by walking from each to each
- [ ] Change eight keys and four buttons, then go through talk, phone, bag, map, vehicle and camera
- [ ] 1280x720, 1366x768, 1920x1080, 2560x1440, 3440x1440, TV size: boxes compared by script
- [ ] 2,000 random routes: none missing, none broken

## In the Mumbai Dreams project

Pad `src/15b_pad.js`; prompts and menu kit `src/19_hud.js` (`UI`, `SCR`, `#low`, `#high`); maps and way-finder `src/19m_map.js` (`WAY`, `KINDS`); keys and pages `src/19p_settings.js`; words `src/19p_words.js`; journal and first steps `src/19q_journal.js`. Tests `build/t_way.js`, `t_screens.js`; pictures `build/s70_screens.js`. Pretend pad: `window.FAKEPAD`.
