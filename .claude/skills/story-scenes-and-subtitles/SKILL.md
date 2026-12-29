---
name: story-scenes-and-subtitles
description: "Use to write and film cutscenes inside a game: scripts, cameras, acting, lip movement, subtitles, skipping, choices and replay, or when a scene looks stiff or a mission never ends."
---

# Story scenes and subtitles

A scene must change what the player wants next. If nothing changed, cut it.

## Write first

- One page per mission: who asks, what goes wrong halfway, the last picture, the hook to the next.
- Lines of one or two short sentences. A joke before the sad part, never after.
- Everybody wants something small and concrete (tea, a signature, his pay). Villains are polite.
- Write every language as its own dialogue. Translated jokes die.
- 20 to 55 seconds, 5 to 15 cuts.

## Build every scene in three parts

1. `place`: people, cars, hour and weather where they belong.
2. `run`: the performance, line by line.
3. `end`: everything the game needs afterwards: rewards, positions, flags, vehicles. A skipped scene runs only this.

## Cameras that work

| Shot | Lens (vertical) | Place |
|---|---|---|
| Over the shoulder | 29° | 0.62 m behind the listener's eyes, 0.40 m to the side |
| Close | 23° | 1.6 m away, 32° off the line of the eyes, eyes in the upper third |
| Two people | 33° | side on, air round both |
| Through a windscreen | 19 to 21° | at the height of the bonnet, seats lowered 10 cm |
| Wide | 38 to 46° | moving slowly the whole time |

- Cut on the line. First over the shoulder; closer when somebody goes on talking.
- Keep to one side of the line between two people for the whole talk.
- Push in 3 to 4 cm a second, sway half a centimetre. A still lens looks like a security camera.
- Black bars of 11.6% each. Subtitles live in the lower one, so they never cover a face.
- Shallow focus on the speaker; at night a weak lamp beside the lens.

## Is the face in the picture?

Test twice: with the collision shapes, then by drawing the first frame of every shot into a tiny depth picture (96 x 54) and comparing distances. Keep five other places for the lens, then another kind of shot. Give roofs and awnings an underside in the collision list. Remove passers-by from the line of sight at each cut.

## Acting

- Captured clips carry the body. Add small poses for hands: give, take, point, shrug, nod, lean, wipe.
- Eyes and head turn first, shoulders past 45°. Eyes wander a few degrees every second or two.
- The jaw follows the syllables of the line, not its loudness.
- Things hang on the hand, but a telephone belongs to the ear, and the hand follows.
- No two people in a scene may share a face.

## Subtitles

- Reading speed: 15.5 characters a second in Latin letters, 13.5 in Devanagari, plus 0.45 s, never below 1.25 s or shorter than the voice.
- Two rows, 74 characters at most (62 in Devanagari). Break at sentence ends.
- Name in the speaker's own colour. Caption sounds that matter in brackets.

## Skipping, choices, replay

- Hold a key 0.85 s with a ring that fills. One press must never skip by accident.
- A scene with a decision can only be hurried to the question. Two answers, 20 seconds, the kinder one as default.
- A choice must be felt within ten minutes: more or fewer opponents, a helper, another last scene.
- Replays give back place, vehicle, health, money, hour and weather, and never pay.

## Fights a mission waits for

A foe behind a wall, in the sea or 200 m away stops the story for ever. Watch every one who counts:

- 7 s out of reach: he runs to the player by the streets.
- 20 s: he is set on free pavement that nobody looks at.
- 45 s, or 5 s in the sea: he gives up with a line. Mark the last one on the map.
- Down, gone or given up all count as beaten.
- Give opponents 1.3 s after a scene.

## Faults and causes

- Hero invisible or frozen after a skip: two clean-ups. Use one.
- Money twice: the scene paid it. Pay once per mission, with a flag.

## Check it

- [ ] One picture per cut, by day, at night and in rain
- [ ] Every scene skipped at random moments: camera, controls, people, sky back to normal
- [ ] Failed after each checkpoint, retried, finished

## In the Mumbai Dreams project

Missions, scripts, lost foes: `src/18i_story.js` (`SCN`, `STORY`, `MIS`, `matter`). Runner, cameras, poses: `src/18k_scenes.js`. Faces, voices: `src/18l_cast.js`. Subtitles, music, cards: `src/19i_subtitles.js`. Tests: `build/t_lost.js`, `build/t_skip.js`, `build/t_play.js`. Storyboard without graphics: `build/board.sh`. Pictures: `build/film.sh`.
