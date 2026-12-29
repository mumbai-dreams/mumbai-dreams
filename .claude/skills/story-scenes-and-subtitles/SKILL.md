---
name: story-scenes-and-subtitles
description: "Use to write and film cutscenes inside a game: scripts, lenses, light, acting, subtitles, skipping, choices and replay, or when a scene looks stiff, animated or a mission never ends."
---

# Story scenes and subtitles

A scene must change what the player wants next. If nothing changed, cut it.

## Write first

- One page per mission: who asks, what goes wrong, the last picture.
- Lines of one or two short sentences. What is not said is the scene.
- Everybody wants something small and concrete: tea, a signature, his pay.
- Write every language as its own dialogue.
- 20 to 55 seconds, one thought per shot.

## Three parts

1. `place`: people, cars, hour and weather.
2. `run`: the performance.
3. `end`: everything the game needs afterwards. A skipped scene runs only this.

Exactly one clean-up for both ways out, or the hero stays invisible or frozen. Detailed faces load late: hold the black for them, two seconds at most, and never when the film takes over a running picture.

## Lens

- Think in millimetres (picture 36 mm wide) and one shape, 2.35 : 1. Bars take the rest; subtitles live in the lower one.
- Ask for a size, not a distance: close 0.34 m of picture height at 85 mm, medium close 0.52 m at 75, medium 0.92 m at 50, full 2.2 m at 35. Eyes in the upper third, more air on the side he looks to.
- Real focus: f/2 on faces, sharp on the nearer eye. Pull it by hand from a thing to a face.
- The operator has a body: he breathes, ignores small movements, follows late, stops softly. A camera nailed to a face looks like a game.
- Stay on one side of the line between two people.
- In trains and cars, stage in the vehicle's own metres and cut by its clock.

## Light

- Key on the far side of the face, soft and a little above; rim from behind; weak fill. Turn the flat light of the street down on actors.
- Its reason must be in the place: window, lamp, telephone. Keep its direction through all cuts.
- Moving light is feeling: lamps that pass, a tube that flickers once.
- Keep keys near white; skin brings the warmth.

## Acting

- Captured clips carry the body. On top: weight from leg to leg, breath, a brow on the word that counts, a blink when a thought ends.
- He looks away to find a word and back for the one that matters. Listeners nod and look down.
- Eyes and head first, shoulders past 45 degrees.
- Hands: solve the hollow of the palm on to a point, with the directions of palm and fingers. A thing goes from hand to hand with a moment in which both hold it.
- Show the listener while the other still talks; let voices start before faces.

## Is the face in the picture?

Test with the collision shapes, then draw the first frame of every shot small and compare depths. Keep other places ready. Remove passers-by from the line of sight at each cut.

## Subtitles

- 15.5 characters a second in Latin letters, 13.5 in Devanagari, plus 0.45 s, never shorter than the voice.
- Two rows, 74 characters at most (62 in Devanagari). Name in the speaker's colour. Sounds that matter in brackets.

## Skipping, choices, replay

- Hold a key 0.85 s with a ring that fills.
- A scene with a decision can only be hurried to the question. Two answers, 20 seconds, the kinder one as default.
- A choice must be felt within ten minutes.
- Replays give back place, vehicle, health, money, hour and weather, and never pay. Pay once per mission, with a flag.

## Fights a mission waits for

- 7 s out of reach: the foe runs to the player.
- 20 s: he is set on free pavement nobody looks at.
- 45 s, or 5 s in the sea: he gives up with a line.
- Down, gone or given up all count as beaten.

## Check it

- [ ] One picture per cut, looked at in full size
- [ ] Every scene skipped at random moments: camera, controls, people, sky normal
- [ ] No camera position that is not a number
- [ ] Failed after each checkpoint, retried, finished

## In the Mumbai Dreams project

Missions: `src/18i_story.js`, `src/18m0_act1.js`. Runner: `src/18k_scenes.js`. Lenses, operator, focus, finish: `src/18ka_lens.js` (`S.on`, `S.ots`, `S.duo`, `S.view`, `S.insert`, `S.follow`, `S.trail`, `S.stage`). Film light: `src/18kb_lamps.js` (`S.lamps`). Acting, hands, cutting on speech: `src/18kc_acting.js` (`a.g`, `a.hold`, `S.pass`, `S.embrace`, `S.say`; `CINE.sheet` adds pictures to single lines of a written film, as in `src/18m0g_act1sheets.js`). Examples: `src/18kd_arrival.js`, `src/18m0f_act1film.js`. Subtitles: `src/19i_subtitles.js`. Tests: `build/t_line.js` (cuts and lines with their seconds), `build/t_skip.js`, `build/gl/film.js` (pictures without a browser).
