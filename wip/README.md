# Work in progress

Parts of Mumbai Dreams that are **not in the game yet**. They were being written on 29 December 2026, when work paused. They live on the branch `wip`, so that `main` always holds a version that runs.

**How to try one:** copy the files of its `src/` folder over the project's `src/` (data files over `build/pack/`), then run

```
python3 build/fonts.py && python3 build/fonts_title.py && python3 build/fonts_shops.py
bash build/chk.sh
LITE=1 ONLY=s1,m1,foot,save node build/sim.js build/reg.js
python3 build/build.py index.html
```

**Careful:** some files here are changed versions of files in `src/`. They started from the state of `main` at commit `c0efbdc` or a few hours earlier. Compare them with the current file and take over the changes; do not simply overwrite.

## Hands and arms (`hands/`)

The aim: one system for every hand in the game, so that nobody has a folded wrist, a closed fist behind a sheet of paper, or a hand inside his own body.

| part | what it does | state |
|---|---|---|
| `arms` | `13cf_arms.js`: a hand is told where to be, and the whole arm finds the most comfortable way. A last step for everybody near keeps joints within human limits | runs in a small test bench, was being joined with `touch` and `grip`; not played in the whole game |
| `grip` | `13cg_grip.js`, `13cgb_things.js`: every finger closes until its pad lies on the real shape of the thing | 432 grips measured (22 things, three hands, three sizes, left and right): gap 0.05 mm in the middle, 3 mm at worst; fingers up to 4.3 mm deep in some things. No pose of the game uses it yet. Many things still need a card |
| `touch` | `13ch_*.js`: how deep a hand is in the body, the other hand, a thing, a wall, and the shortest way out | own body: 238 hands on six bodies, 3.8 mm off in the middle, none deeper than 10 mm. Walls, furniture and vehicles were being tested |
| `measure` | tests that play every hand in the game and measure it, and `13ci_handview.js`, a debug picture in the running game | catalogue of 430 cases done, measuring half done |
| `skin` | wrist, elbow, forearm and knuckles of the bodies seen from close by | begun |

Order: join `arms`, `touch` and `grip`, measure, then move over films, passers-by, shops, vehicles and weapons.

## Films (`films/`)

Moods for every line of missions 2 to 10, a little film music, the excavator of mission 8 at work, and the telephone at the ear, whose wrist is still bent by about 50 degrees in the first film. Unfinished; take it over piece by piece.

## Story (`story/`)

| part | state |
|---|---|
| `m11` Lights, Camera, Traffic | complete, won in the whole city and with saving at every checkpoint. Nobody has looked at its pictures yet (`build/s_m11.js` takes them) |
| `m12` Superstar for a Day | written; the drive home and the last two scenes were being repaired |
| `m16` Club Rules | written, hardly tested. Needs the club in `places/` |
| `act_one_repairs` | better cameras and fairer timing for missions 6 to 10; tested alone, not together with the newest films |

## Places (`places/`)

- `club_and_fire`: the club Raat Rani in a roofless ice factory (tested in the light game), the garage after a fire, and evenings at the club. The building work was being cut into small slices so that loading does not get longer.
- `landmarks`: a cricket stadium with a match, the clock tower of the market with a room behind the clock, the ward house with its office, and the skyline of Nariman Point. Built and drawn in a small bench, not yet seen in the whole game.

## Side stories (`side_stories/`)

- `missing_dog`: an old liftman, his late wife's dog and six dinners under six names. The frame for all side stories is `18s0_side.js`. Written, its films and last part were in test.
- `later`: the beginning of The Auto King.

## Roads and traffic (`roads/`, `traffic/`)

- `roads`: kerbs of single stones, 340 zebras, 1,390 signs, street boards in Marathi and English, 201 speed humps, wheel tracks. Checked by program (every way through every crossing), never seen in the game.
- `traffic/step_one` belongs together with `roads`: drivers with errands of their own, buses that keep to big streets.
- `traffic/step_two`: who goes first where two vehicles block each other. In test.

## Models from Blender or an AI tool (`models/`)

A tool that brings a GLB model into the game (`docs/MODELS.md` is a draft). Just begun.
