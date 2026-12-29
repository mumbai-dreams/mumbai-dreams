---
name: photo-mode
description: "Use to build a photo mode in a 3D game: free camera, looks, frames, blur, posters and saving the picture, or when a photo mode jerks, shows the display or saves something else than was seen."
---

# Photo mode

People share pictures, not frame rates. A photo mode is the cheapest poster campaign a game can have, and the best way for the player to look at the work of everybody else.

## What it is

- The world holds its breath, the eye goes where it likes. Nothing in the city moves, so another angle costs one picture and no step of the game.
- One key while playing, one line in the pause menu. The same key leads back, and the camera returns to where it was.
- What is seen is what is saved. The look, the frame and the lettering are laid over the living picture by the same code that prints them.

## The camera

- Starts exactly where the game camera stood. A jump in the first moment feels like a mistake.
- Limits: a radius round the hero (16 metres here), never into walls, never under the ground.
- Lens from 8 to 95 degrees. Slow the hand down by the lens: at 10 degrees the same push of the stick must turn far less.
- One button turns to the hero, one puts everything back.
- Speeds in metres per second, with a slow gear on the shift key. The mouse pulls the picture, the wheel is the lens.

## The list

Few lines, each with a value that changes with left and right: look, frame, blur, sharp distance, brightness, contrast, tilt, hour, who is in the picture, his face, lines, back to him, take the picture. One key hides the list, because the edge of the picture matters.

- A line that cannot be used on this machine stays in the list, pale, and says why.
- Looks are filters of the browser on the finished picture. They cost nothing and are repeated on the saved one.
- Blur: borrow what the scenes already have. Sharp by itself means: on the hero.
- The hour changes sun, sky and lamps at once. Put it back on leaving.
- Leaving the hero out is a real wish. So is leaving everybody out.

## Frames

- Whole screen, wide cinema, square, upright, postcard, film poster.
- The poster is the reason people press the button. Name of the hero in small spaced letters at the top, name of the city from edge to edge in the lower third, the living place and hour in one quiet line. Letters lie on a dark gradient, never in boxes.
- Scripts that hang together, such as Devanagari, must not be pulled apart into single letters.

## Taking it

- Draw once at the full size of the window, whatever the game is drawn at while it moves. Then go back to the size before.
- Read the canvas right after drawing, in the same moment. A moment later it may be empty.
- File name with date and time. Also keep a small copy in the gallery of the phone in the game, so that nothing is lost when a window forbids downloads.
- Say what happened: saved, not saved, one at a time.

## Faults and causes

| Fault | Cause |
|---|---|
| The saved picture lacks the look | filters of the canvas are missing in this browser; say so or bake the look in |
| The display is in the picture | hidden with opacity instead of being left out |
| A person stands in the lens | nobody was asked to step aside; hide who is nearer than a metre |
| Things vanish at the edge | the city is only kept in view of the old camera; run the culling for the new one |
| Shadows end in the middle | the shadow follows the hero, not the eye; hold the radius small |

## Check it

- [ ] In a car, in a shop, in the rain, at night, on a roof
- [ ] Key, mouse and controller reach every line
- [ ] Every frame, saved, compared with what was seen
- [ ] Leave: camera, hour, size and list are as before
- [ ] Not possible in a scene, at a counter, while the picture fades

## In the Mumbai Dreams project

`src/19t_photo.js`: `PHO.open()`, `PHO.close()`, `PHO.rows()` (the list), `PHO.LOOK`, `PHO.FRAME`, `PHO.art()` (lettering), `PHO.snap()` (saving). Blur comes from `CINE.dof`, files from `saveFile()`, the gallery from `keepPhoto()`. Test without a browser: `build/t_photo.js`.
