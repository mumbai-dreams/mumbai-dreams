---
name: saving-and-settings
description: "Use to build saved games, autosave, slots, upgrades of old saves, settings, key changes and comfort options in a browser or PC game, or when progress is lost or a save is damaged."
---

# Saving and settings

A save is a promise. Losing ten minutes is a nuisance, losing ten hours ends the game for good.

## What must never happen

- A new save overwrites the only good one.
- One part that fails takes all the others with it.
- A reward is paid twice because somebody reloads.
- The game says "saved" when it was not.

## Writing

- Two copies of every kind in turn: the new one goes over the older, is read back, and only then counts. A torn write costs one save, never both.
- In front of the contents: a checksum, and a short head (place, time, money, next task). The list of saves reads heads only.
- Three places. In each: kept by itself, saved by hand, and as it was when the player sat down. "Take away" and "new game" move a game aside; it can be brought back.
- Every file of the game gives its own part through `get()` and `set()`. A part that throws keeps its last good text, the rest is saved.
- Storage full or switched off: say so at once, keep playing, offer a file and a text to copy.

## When

- After every fare, mission, purchase and pause, and every 180 seconds of quiet play. A small sign beside the clock: writing, written, trouble.
- Never in a fall, a scene, a deal, the water or an arrest. Remember the wish and write when it is over; if the window closes meanwhile, write the state from before.

## Coming back

- Keep the last place that was good to stand on, with the vehicle and its damage. If it is gone, look for free pavement in wider and wider rings.
- Upgrades in small steps: 1 to 2, 2 to 3. Keep the old raw text. Write the old shape too while old copies of the game are about.
- Things that no longer exist are skipped, numbers are held within their limits.
- What was picked up stays picked up for a day of the game.
- Two windows on one game: notice it, put one aside, say it.
- A game begun while another runs: every file drops what it is doing. Panels and talks first, then jobs, seats, vehicles, people; the saved parts come last.

## Files

Inside a chat or a frame a download link may do nothing. Ask the page around the game for its own way when the screen opens, never at the start, and accept a no. Always show the text as well.

## Settings

- Five pages: picture, sound, controls, comfort, language. Everything works at once and is kept.
- Changing a key swaps two keys, so none is lost. Turn the new key into the old one before the game sees it; no other file has to know. Escape and Enter stay.
- Comfort: camera shake, flashes, speed blur, rain on the lens, blood, game speed 70 to 100%, subtitle size and ground, contrast, colours that do not need red and green, hold or tap, less on the screen.
- Say in a few words what a setting does. No switch without effect.

## Faults and causes

| Fault | Cause |
|---|---|
| Player falls through the ground after loading | saved in mid-air; save the last good place |
| Same mission twice, old marks on the map | running state not cleared before loading |
| Money doubled | price and goods not taken in one step |
| New key ignored in one screen | that screen reads keys before the change |
| Every setting back to normal | a broken text in storage; read each value on its own |

## Check it

- [ ] Kill the program in a car, a shop, a mission, a fall, and in the middle of writing
- [ ] Cut a save short, change one letter, fill the storage, switch it off
- [ ] Load a save of the first version ever published
- [ ] Load the same save five times: the purse stays the same
- [ ] Load another game in the middle of everything that can run
- [ ] Change every setting, start again, compare

## In the Mumbai Dreams project

`src/19n_saves.js`: `BOX` (storage), `SV` (what, when, back), `UPG` (steps), `HOOK.save`, `HOOK.nosave`, `HOOK.reset`, `saveFile()`. `src/19p_settings.js`: `SET`, `SETDO`, `SETP`, `KEYS_`. Tests: `build/t_saves.js`, `build/t_restart.sh` (kill and restart), light and quick with `LITE=1 node build/sim.js`.
