---
name: accessible-games
description: "Use to make a game playable with one hand, weak eyes, colour blindness, no hearing or motion sickness: subtitles, contrast, hold or tap, calm picture, and to test it without guessing."
---

# A game everybody can play

These settings are not only for people who have to live with something. They are also for a baby on the arm, a bright window, a broken button, a quiet train.

## Where it stands

- A page of its own, reachable from the title before the first scene. No question about reasons, no word like "disabled".
- Each line says what it does in one sentence, and nothing is hidden behind another setting.
- One line for people in a hurry: "Calm picture" sets six values at once and says which.

## Eyes

- Subtitles in four sizes, with nothing, shade or black behind them. Always the name of the speaker, never more than two rows, never cut in the middle of a thought.
- Size of the whole display and of the letters, apart from each other. Nothing below 18 units at 1600 by 900.
- Strong contrast: black grounds, white edges round things that matter.
- Colour is never the only sign. Friends, foes and goals differ in shape, and a second set of colours goes without red and green.
- A point in the middle of the screen and a slower camera help against sickness more than any other switch. Then: no shaking, no speed blur, no film grain, no drops on the lens, no jolts of a car in the view.

## Ears

- Sounds in writing, with a direction: horn behind you, footsteps on the left, somebody calls.
- The same sound in both ears for people who hear with one.
- Own faders for speech, street, music, menu.

## Hands

- Every key and button can be changed. Changing swaps two, so nothing is lost.
- Whole plans for the left hand alone and the right hand alone, with hitting and aiming on keys.
- Everything that is held can be a tap: sprint, aim, weapon wheel, skipping a scene.
- Everything that must be hammered can be one press: breaking free, struggling with a policeman.
- Aim help in three steps. Damage, police and speed of the game apart from each other, never called "easy".
- Dead zone, reach and swap for the sticks, with a picture that shows what the hand really does.

## Head

- Hints come one at a time, once, and can be read again in a book.
- The present task can always be called up, in one sentence with a verb.
- Failing never costs more than a minute.
- Parts of the display can be switched off one by one.

## Faults and causes

| Fault | Cause |
|---|---|
| A switch does nothing in scenes | scenes bring their own camera and their own lettering; test there too |
| Tap to sprint runs for ever | nothing ends it; stop when the hand lets go of the stick |
| Mono sound is quieter | both sides are added and halved; compare by ear and lift |
| Large letters push things off the screen | sizes in fixed pixels; let every box grow and wrap |

## Check it

- [ ] One hour with one hand, both plans
- [ ] One mission without sound, one without colour (grey filter)
- [ ] Largest letters in the longest language on the smallest screen
- [ ] Every switch in the street, in a car, in a shop, in a scene
- [ ] Somebody who has never played finds the page from the title in ten seconds

## In the Mumbai Dreams project

`src/`: rows of the page in `19sb_pages.js` (page `acc`), what they do in `19s_effects.js` (`SETDO`, block "for hands, nerves and one good ear") and `19p_settings.js`, key plans `HANDK`, subtitles `19i_subtitles.js`. Tests: `build/t_menu.js` with `P=acc,rows,std`.
