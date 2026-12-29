---
name: movement-and-vehicle-entry
description: "Use when people in a third-person game walk, jump, climb, fight or get into cars, buses and on motorcycles, or when they pop, slide or walk through each other."
---

# Movement and vehicle entry

Nobody forgives a man who is suddenly inside a car, or whose arm goes through somebody's chest.

## Getting in and out

- Six beats: walk to the door, hand on the handle, door out, one foot in and sit, second foot, door shut. Car 1.4 to 1.9 seconds, rickshaw 1.2, motorcycle 1.6, bus 2.6. A third faster when chased.
- "He is driving" begins when the motion ends. Then every interruption is harmless.
- Keep positions in the vehicle's own frame; it may roll meanwhile.
- One plan serves driver, passenger, officer and player: forwards is in, backwards is out.
- No room beside a door: take the other side.
- Scripts and tests keep an instant way in; only the keys use the motion.

## Solid people

- Circles of 27 cm radius, at most four rounds of pushing apart, walls inside the same rounds.
- Under 4 m/s a bump turns a shoulder, up to 5 he stumbles, above that somebody falls.
- Whoever walks along a stored line needs the line moved too, or he snaps back.
- Somebody lies in the way: lift the feet over him.

## Walking, jumping, climbing

- A foot that carries weight stays put. A standing body moves its feet in steps of 0.12 to 0.25 seconds.
- Jog 3 to 3.5 m/s, sprint 6. Above 3.7 m/s a turn back plants a foot first.
- Jump 1.0 to 1.1 m, vault up to 1.3 m, climb up to 2.75 m, no harm under 3.2 m of fall.
- Rolling over: find the lowest joint in every frame and set it on the ground.

## Fighting

- A light blow lands after 0.11 to 0.2 seconds, a heavy one after 0.36. Give each blow its own distance (uppercut 0.75 m, straight 0.94, kick 1.1) and step exactly that far.
- Opponents wind up for 0.3 to 0.46 seconds. Two may attack, never within 0.4 seconds of each other. The rest circle at 2.7 m.
- Hit feeling: a very short stop, a dull sound, a camera nudge of 5 to 10 cm, a flinch away from the blow. Hands follow the shoulders, or he looks like a sleepwalker.
- A guard raised less than 0.24 seconds before the blow turns it aside.
- Ten seconds without a pause empty the breath; blows then lose half their force.
- Knees buckle in a fall. Beaten men kneel with raised hands, or lie and limp away later. Missions count them at once; somebody only knocked over is not beaten.

## Camera on foot

- Push a ball of 22 cm from his head to the camera place: in at once, out after a fifth of a second. Look a fifth of a second ahead along his walk and the turn of the view.
- Look where the mouse points, not at the man. Less than 35 cm at one shoulder: change sides. Hide him only when his head is nearer than 45 cm.
- In a fight swing about 24 degrees to the side, or his back hides the opponent. "Forward" then means towards the opponent.

## Order of work

Solid bodies, one car, all vehicles, officers and passengers, feet, jumping, fighting, camera.

## Faults and causes

| fault | cause |
|---|---|
| appears beside the car | placed at the door, not in the seat |
| invisible while getting in | the camera takes the vehicle for a wall |
| floats while rolling | the clip underneath already crouches |
| flung over the roofs | limit the upward speed by the car's speed |
| a test finds nothing | its helper has the name of a game constant |

## Check list

- [ ] Every vehicle type, both sides, with and without a driver
- [ ] No step over 34 cm in one frame
- [ ] Hit him and walk away half way in
- [ ] A bazaar of 130 people: nobody closer than 44 cm
- [ ] Camera in the narrowest lanes, eight directions: never in a wall
- [ ] Strips of nine pictures of every motion

## In the Mumbai Dreams project

In `src/`: `13e_body.js` solid bodies, poses, feet; `15e_moves.js` walking and climbing; `15f_fight.js`; `15g_doors.js`; `15h_rides.js` buses and taxis; `15i_runover.js` accidents; `15k_footcam.js`. In `build/`: `mini.js` draws moves in seconds (`s81_fight.js`, `s86_looks.js`, `s87_fight.js`, `s89_view.js`), `street.sh` with `s90_street.js` tries the camera in real lanes.
