---
name: ink-prologue
description: Use when a game needs an opening told in moving ink drawings, made from its own 3D people and places as pen strokes, hatching and washes that grow on paper in WebGL.
---

# An opening in moving ink

A minute of drawings, a dozen short sentences, all from the game’s own people and places.

## What makes it look drawn

- **Contour first, tone second.** Heavy lines where one thing ends before another, thin ones for folds. Lines thicken in the shadow and break off in the light.
- **Hatching follows the form.** Evenly spaced strokes along a direction taken from the surface; closer and thicker in the dark; a second set across only in the darkest third. Walls and boxes get one direction per face, never crossed.
- **Washes are few and flat.** Two steps of grey, soft inside, a dark rim only where the edge is steep.
- **Quiet areas.** A third of the sheet stays paper, the lowest tenth calm for the words.
- **Weight in people.** Loose fists, a lowered head.
- **One colour,** kept for the end.

## Numbers that proved right

Sheet 1600 x 1000 units, safe area 70 to 1530 by 50 to 950.

| What | Value |
|---|---|
| Outline / inner line of a figure 800 units tall | 2.5 / 1.2 units |
| Distance between hatch lines, light to dark | 6.2 to 2.6 units |
| Hatching starts at darkness | .45, crossed from .72 |
| Strokes per picture | 5,000 to 9,000; more turns grey |
| Packed | 8 to 9 bytes a stroke, 60 to 110 KB a picture; fourteen pictures 1 MB |
| Outlines grow | 1.9 s, hatching from .35 s to 2.4 s, wash to 2.3 s |
| One picture | 5 to 7 s, camera push 5 to 12 % |
| Spoken words | at most 75 % of the time, 160 a minute |
| Change of picture | .95 s: old ink runs down and pales while new lines grow |
| Last drawing becomes the first real shot | same eye, direction and angle; 1.8 s, dark parts first, paper last |

## Order of work

1. Narration first, aloud. One thought per picture.
2. Pose figures in the engine, export the skinned triangles.
3. Offline: triangles become pictures of distance, normal, bare tone and light (key lamp with shadows, sky, sometimes a lamp in the room).
4. Lines: edges of distance and of object numbers, thinned, joined where they go straight on, smoothed. Edges of built things are projected and hidden by comparing distances.
5. Tones: strokes laid along the direction field until no gap is left; wash and cover shape as one small grey picture.
6. Pack: order strokes per pen by nearest start, quarter units, differences, deflate.
7. In the game: every stroke is a ribbon with a time of birth at each point; a slider from 0 to 1 draws it. Each layer has a paper shape that hides what is behind, so layers can slide.
8. Look at every picture at real size, with its words.

## Faults and causes

- Grey mush: too many small faces, each hatched. Space built things 1.5 to 2 times wider.
- Speckled wash: add noise only to the edge.
- Eyes dead: pupils are smaller than a pen line. Fill every dark spot on the skin.
- A hand slips off its rail: parts that touch need the same depth.
- First frame flashes: a flood that runs off must begin fully black.
- A jerk between pictures: prepare the next one meanwhile, five milliseconds a frame.
- The game does not start: whatever fails must end the opening. Limit the loading time.

## Check list

- [ ] Every picture and its words readable in one second
- [ ] Skipped by the key of every other scene, by mouse and controller; a key still held does nothing in the game
- [ ] Voices off, no sound, hidden window, lost graphics card, missing data: the game begins
- [ ] Music in the key of the first scene, still sounding when it opens
- [ ] Memory given back

## In the Mumbai Dreams project

- `src/19u_inkstage.js`: paper, washes, ribbons, rain, birds, flood, stamped words. `INKST.frame([...])`, `INKST.lift(k, draw)`
- `src/19v_prologue.js`: texts, timeline (`SC`), score, voice, skipping, hook-up. `PROLOGUE.play()`, `.pose(id, seconds)` for pictures, `.view()` for the lens of the film that takes over
- `build/pack/prologue.txt`: the drawings, loaded by `assetBytes('prologue')`
- `build/pr_ink.py`, `pr_build.py`, `pr_c.c`: the painter; `pr_s_*.py`: one script per picture; `pr_hero.py`: Arjun; `pr_pack.py`: the parcel
- `build/pr_figs*.js`, `pr_poses.js`: who stands how; `t_prol.js`: does the game start in every case; `pr_match.py`: does the view fit
