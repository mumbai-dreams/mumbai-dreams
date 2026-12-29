---
name: gangs-missions-and-police
description: "Use to design crews, missions, fights and a fair police system with witnesses, wanted levels and calm ways out for an open-world game, or when a pursuit or mission feels unfair."
---

# Gangs, missions and police

The player is a cab driver, not a soldier.

## A mission

Before any code: who asks and why now; what the player does (one verb); what goes wrong halfway; how it can fail; what changes afterwards.

- 3 to 8 minutes, first action within 20 seconds, one line of instruction, a marker, a route.
- Set clocks from the route: metres / 7.4 plus 45 s.
- Every wait has a way out: target down, too far, vehicle lost. Rewards are paid once.

## Fights

- Jab 9, cross 12, kick 15 to 21, heavy blow 28. A crew member has 34 to 55, a boss 130. Freeze 0.045 s on a clean hit.
- One or two attack, the others circle. Every blow is announced for 0.3 s or more. Nobody is struck on the ground.
- Shooters (toys here, no firearms): look for something between them and the player with a clear step to one side, crouch 1 to 2 s, step out, draw for 0.85 s, shoot, step back. Aim at where he stands, not at where he is going, plus 2% spread that grows with his speed: standing still hurts, walking sideways saves you.
- A hard blow makes them drop the weapon; it can be picked up.

## Crews

Six invented ones, each with an area, a colour and one number for what they think of you, -1 to +1. Below -0.35 they chase; peace can always be bought. At most 5 to 11 enemies at once.

## Police: who saw it?

A crime without a witness has no consequences.

- An officer who sees it shouts, calls it in for a second, then acts. Passers-by step back and phone for 6 to 8 s; until then the player can pay, frighten them, or get out of sight.
- Eyes: a cone of 65 degrees to each side, 36 m by day, two thirds of that at night, a third less in rain. Walls, smoke and tall vehicles block it. Ears: horn 20 m, crash 16 m plus 2.6 per unit of impact, crackers 30 to 80 m.
- On file: shirt, trousers, vehicle, colour, plate, and how well the face is known, compared with how he looks now. New paint gives 0.1, a new shirt 0.25, a known face close by 0.95; above 0.3 he is recognised, in between he is asked a question.
- Six levels that differ in kind, not in number: a constable walks up; two jeeps draw level; ramming, boxing in and men from every side; roadblocks, spikes, helicopter; the bridge; all junctions closed.
- Each crime has a start level and a cap. Beyond the cap it counts for a seventh, so ten small sins are not a war.

## Always a way out

- Say sorry and pay at level 1; hands up at any level for half the fine; pay at a post; bribe; new shirt or paint; hide; take a train.
- Out of sight for 3 s: a ring of 42 m + 20 per level that shrinks over 11 s + 5 per level, then they give up.
- Seen all the time: one level less for every 60 s + 10 per level without a new crime. No pursuit lasts for ever.
- An arrest needs about 2.5 s of standing still beside an officer; five taps break free.

## Faults and causes

- Officers stand in a wall: walk straight only if the line is clear, else along the streets; after three jams come in from the next corner, unseen.
- Jeeps drive off without their men: the jeep must wait until both are in.
- Bumping into people gives stars: add up small things, forget them with time.
- The player's own car burns out after a crash and he is wanted for it: blame him only for what he set on fire.
- Tests pass alone and fail together: reset timers, mission state and spawners in every case.
- People freeze or vanish after a merge: two files used the same field name on a person. Prefix yours.

## Check it

- [ ] Each level tested hidden, standing still and running
- [ ] Nothing left over after arrest, knock-out, reload: officers, barricades, nets, helicopter
- [ ] A peaceful walk of ten minutes gives no star
- [ ] Officers climb out of the jeep, never appear beside it

## In the Mumbai Dreams project

Eyes, witnesses, levels: `src/19i_law.js`. Nets, roadblocks, spikes, helicopter, posts, ambulance: `src/19j_lawgear.js`. Crews and followers: `src/19k_crews.js`. Charge sheet: `src/19l_lawfile.js`. Aiming: `src/19g_weapons.js`. Story, turf: `src/18_game.js`. Tests: `build/s81_gear.js`, `s80_law.js`, `s83_crews.js`.
