---
name: missions-and-case-boards
description: "Use to design missions in which the hands do something new, with checkpoints, fair failure and real choices, or to build an evidence board of papers, photographs and red wire."
---

# Missions and case boards

A mission is one new verb, one surprise, one laugh or tender moment, and one thing he knows afterwards.

## Give the hands a verb

People talk while the hands work. Let the talk depend on the work:

| Hands | The talk goes on |
|---|---|
| Hold a lamp on somebody's fingers | only while the light is there; in the dark he asks for it |
| Shell peas beside a mother | only while the pods open |
| Leaf through letters | one page a press; the last page says nothing |

Never two of a kind in a row. Never "drive there, watch a film".

## Numbers that felt fair

- Catch in time: window ±0.15 s, flight 0.95 s, later 0.78 s, a miss costs a box, eight lost end it.
- React to a shout: 0.75 s. Too early is a joke, not a failure.
- Swinging load: it falls over by itself (push 1.15 x offset), steering is three times stronger, a gust every 2.4 to 4 s.
- Lamp: cone 5.6° wide, 1.5 s of darkness before he complains.
- Fitting two sheets: 3 to 4 mm tolerance, both held only while the key is down, paper burns after 8.7 s, cools in 3.3 s.
- A clock: a simulated player who makes no mistakes should have a third of the time left.
- Nothing left to do: run the clock six times faster.

## Checkpoints

1. Number them. `run()` must be able to begin at each number alone: people, vehicles, hour, open doors.
2. Keep counters and answers in a small bag saved with the checkpoint.
3. Free order (five people to ask): save after every one.
4. A film's `end` runs alone when it is skipped: put there whatever play needs.
5. Pay, trust and evidence only when it is won, once.

## A choice that is one

Both ways last equally long, have a verb of their own and give a paper of the same value for the story. The well-paid way costs a favour later, the badly paid one buys trust. The first answer is remembered; played again, the other way is open.

## Clues without a finger pointing

Two people contradict each other and nobody remarks on it. What the player must know has at least two sources that have nothing to do with each other.

## An evidence board one believes

- It is a thing in the world: the dead father's tool board. Each source is one axle stand under the paper; on one stand nobody goes under it.
- Cards and wires are tables; no code per mission. A right pair gives a sentence of insight, a wrong one a dry remark, never a punishment.
- Build it as real geometry in a scene of its own, drawn only while it is open: planks with gaps, papers as bent planes (3 to 9 mm), nails, clips, cloth tape, tubes for wire. One warm spot light from the upper left with a 2048 shadow map, a faint cool fill.
- 2.2 pixels per millimetre for all papers, 4 to 5 for the one that is read. Twenty papers: 11,000 triangles.
- Draw into a target with 4 samples, else thin wires crawl. Draw only when something moves.
- Camera: 25° lens, turned by at most 7° with the mouse, a slow swing from the side when it opens. Not with reduced motion.
- Find the paper under the mouse by a ray against the board, not by the flat formula: the camera is tilted.
- Photographs must be photographs: copy the game's own picture at the right second of a film and keep it, 420 x 280, in the save.

## Mistakes that cost time

- A lock that nothing counts down. Hold the player with a pose instead.
- Weather set each second by a mission: set it to calm before it ends, or the storm follows the player home.

## Check it

- [ ] Won, saved and loaded at every checkpoint, won again without pay, lost in every way
- [ ] Every line in all languages, nothing left behind (people, vehicles, markers, prompts, weather)
- [ ] No dead end when nobody was asked or helped

## In the Mumbai Dreams project

Tools: `src/18m1_act1b.js` (`A1B`, `ANSWER`), missions M06 to M10 `src/18m1b_m06.js` to `18m1f_m10.js`, board `src/18lc_caseboard.js` and `18ld_board3d.js`, handwriting `src/03e_hand.js`. Tests: `build/camp.sh`, `build/t_bots.js`. Picture of the board without a browser: `dev/board3d.js`. Scene sheets: `FOR_FILM.md`.
