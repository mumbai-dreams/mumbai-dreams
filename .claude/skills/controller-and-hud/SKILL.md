---
name: controller-and-hud
description: "Use to add or fix controller support, button prompts, HUD, minimap, city map, turn guidance, menus or languages in a PC game, or when prompts overlap or show wrong buttons."
---

# Controller and HUD

Pad on a sofa or mouse at a desk: both should feel meant, and the player may switch at any moment.

## Reading the pad

- Standard mapping, read every frame before anything else. Dead zone 0.13, rescaled so the stick still reaches full; power 1.35 for steering, 1.5 for the camera.
- Triggers are analogue: accelerator and brake.
- Prompts follow the device used last. A mouse twitch under 6 pixels does not count.
- Clear held keys when the window loses focus. Vibration short and rare, with a switch.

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
- Two columns hold everything that speaks: at the foot the main prompt and at most two lines, at the top the next turn and one line of help. No file sets its own pixels.
- A long prompt pushes the street name away.
- First steps: one line when it is needed, gone when done, never twice.

## HUD

- Corners only: map bottom left, the next turn above it, place and hour beside it; speed bottom right; money and stars top right; objective top left. The middle stays free for subtitles.
- One hand for every screen: two typefaces, white on a shade that runs out without an edge, one warm colour that means "now". No frames, no plates, nothing drawn.
- The small map is a plain sheet, 220 by 152, night blue. Only the way and its goal have the warm colour, danger is red, every other sign pale.
- It turns with the camera, shows 0.84 pixels a metre on foot, 0.66 down to 0.34 with speed, and puts a driver below the middle.
- Health and breath: two thin lines under it, only while one is not full.
- One great title at a time; the turn sign waits meanwhile. Letters filled with a gradient end where their box ends: Devanagari needs 0.16 em more above, 0.3 em below.
- Text 14 px at 1080p at a desk, 22% larger on a TV with wider margins.

## Finding the way

- Search over directed street pieces, not crossings: then turns cost time and one-way streets hold. Cost in seconds: length by speed, 1 to 9 s a corner, 900 s for a wrong way. Never forbid it, or some places cannot be reached.
- Announce a turn, a fork or a change of name, not every bend.
- Quiet far off, plain at about 120 m (40 on foot), loud at the corner. Three sizes, and off.
- More than 24 m beside the line for 0.8 s, or driving against it for 1.7 s: a new way.
- On foot take every lane, start at the feet, end at the door.

## Menus

One kit for all screens: it lists the visible buttons and steps to the nearest one in the direction pressed. Tab or shoulder buttons change pages, Escape or Circle goes back to the button that opened the screen.

## Changed keys and languages

- Turn a changed key into the old one in one place, before anything reads it. For spelling use the printed letter.
- Prompts name the key in use, never a letter written into the text.

## Check it

- [ ] Every button reachable by arrow keys, tested by walking from each to each
- [ ] Change eight keys and four buttons, then go through talk, phone, bag, map, vehicle and camera
- [ ] 1280x720, 1366x768, 1920x1080, 2560x1440, 3440x1440, TV size: boxes compared by script
- [ ] 2,000 random routes: none missing, none broken

## In the Mumbai Dreams project

Pad `src/15b_pad.js`; prompts and menu kit `src/19_hud.js` (`UI`, `SCR`, `#low`, `#high`); maps and way-finder `src/19m_map.js` (`WAY`, `KINDS`); keys and pages `src/19p_settings.js`; words `src/19p_words.js`; journal and first steps `src/19q_journal.js`; pause `src/19ta_pause.js`; great titles `src/19tb_cards.js`; look of panels `src/19tc_quiet.js`. Tests `build/t_way.js`, `t_quiet.js`; pictures `build/s93_quiet.js`. Pretend pad: `window.FAKEPAD`.
