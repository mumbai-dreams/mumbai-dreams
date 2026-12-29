---
name: movement-and-vehicle-entry
description: "Use when people in a third-person game stand, walk, run, turn, stop, jump, climb, fight or get into vehicles, or when they slide, pop, move like dolls or walk through each other."
---

# Movement and vehicle entry

Nobody forgives a man who skates or is suddenly inside a car.

## Standing, walking, running

- One movement for every speed: walk 1.4 m/s, jog 3.3, sprint 6.1. Mix the two captured clips next to the wanted speed at the same point of the step, by step length and step time.
- Keep the uneven forward travel of the hips. Without it planted feet slide 5 to 12 cm. Goal: under 2 cm a step.
- Setting off and stopping are clips of their own whose travel drives the speed. A push from the back foot reaches 2.6 m/s in a tenth of a second. A stop takes 0.5 from a jog, 0.9 from a sprint with two braking steps.
- The stopping clip can begin at any point of the step, or the keys feel slow.
- Turning back at speed: brake, plant a foot, turn over it low, push off.
- Never cross-fade. The new movement starts at once; the old place and speed of every joint are carried over and die away in 0.2 to 0.3 seconds.
- Lean 2 to 4 degrees walking into a bend, 10 to 14 sprinting. Chest and head go ahead of the hips.
- After a stop the hips move over the feet; he does not shuffle.
- Stairs: shorter steps, a quarter slower; the foot rises along the flight.
- Everybody else: the same captures, with his own arm swing, bent back, sway, and weight on one leg.
- Standing: long captures cut at calm moments, never the same piece twice running, a small habit every 6 to 14 seconds, visible breath.
- Hands a sixth closed, two fifths when jogging, four fifths in a sprint; both a little different.

## Getting in and out

- Six beats: walk to the door, hand on the handle, door out, one foot in and sit, second foot, door shut. Car 1.4 to 1.9 seconds, rickshaw 1.2, motorcycle 1.6, bus 2.6. A third faster when chased.
- "He is driving" begins when the motion ends. Then every interruption is harmless.
- One plan serves everybody, in the vehicle's own frame: forwards is in, backwards is out. No room beside a door: the other side.
- Scripts keep an instant way in.

## Solid people

- Circles of 27 cm radius, at most four rounds of pushing apart, walls inside the same rounds.
- Under 4 m/s a bump turns a shoulder, up to 5 he stumbles, above that somebody falls.

## Jumping, climbing

- Jump 1.0 to 1.1 m, vault up to 1.3 m, climb up to 2.75 m, no harm under 3.2 m of fall.

## Fighting

- A light blow lands after 0.11 to 0.2 seconds, a heavy one after 0.36. Give each blow its own distance (uppercut 0.75 m, straight 0.94, kick 1.1) and step exactly that far.
- Opponents wind up for 0.3 to 0.46 seconds. Two may attack, 0.4 seconds apart. The rest circle at 2.7 m.
- Hit feeling: a very short stop, a dull sound, a camera nudge of 5 to 10 cm, a flinch.
- A guard raised less than 0.24 seconds before the blow turns it aside.

## Camera on foot

- Push a ball of 22 cm from his head to the camera place: in at once, out after a fifth of a second.
- Hide him only when his head is nearer than 45 cm.

## Faults and causes

| fault | cause |
|---|---|
| feet slide | hips pinned, or legs not matched to the ground speed |
| a flash of another pose | two parts disagree for a few frames whether he walks or stands |
| appears beside the car | placed at the door, not in the seat |
| flung over the roofs | limit the upward speed by the car's speed |

## Check list

- [ ] Strips of ten pictures a second, from behind and from the side
- [ ] Slide of each planted foot, largest jump in joint speed
- [ ] Every vehicle type, both sides, with and without a driver
- [ ] A bazaar of 130 people: nobody closer than 44 cm

## In the Mumbai Dreams project

In `src/`: `13c_motion.js` clips and carrying over, `13ca_move.js` the player's gait, `13cb_stand.js`, `13cc_loose.js` shirt, hair and chain, `13cd_crowd.js` other people, `13ce_gesture.js`; `13e_body.js` solid bodies, poses, feet; `15e_moves.js`, `15f_fight.js`, `15g_doors.js`, `15h_rides.js`, `15k_footcam.js`. Clips: `people/mo_pack.py` writes `build/pack/motion.txt`.
