---
name: aiming-and-weapons
description: "Use to build or repair third-person aiming, a crosshair, magazines and reloads, recoil, weapon states, a selection screen or armed opponents, or when shooting feels weak or unfair."
---

# Aiming and weapons

## One machine

Seven states: Idle, Equipping, Aiming, Firing, Reloading, Unequipping, Interrupted. One table says which may follow which; anything else is refused. The same machine for the player and every opponent.

- One clock per state. Hands, sounds and numbers read it, so they cannot drift apart. Never start a sound with a timer.
- Events hang on the clock: magazine out at 24%, in at 64%, snap at 84%. The number changes at "in", nowhere else.
- Interrupted ends 0.16 s after its cause, then Idle. The reload starts again.

## Never lose a ball

Store what he owns in all, and how many of those are loaded. The reserve is the difference. A reload only moves the difference, so nothing can be lost or doubled, whatever interrupts it.

- Spend in one function that refuses at zero.
- Each shot has a number and a set of whom it touched. Second touch: ignored.
- Clean numbers from old saves: whole, not below zero, not above what fits.
- Write range checks so that "not a number" fails them: one broken vehicle once caught every ball in the city.

## The view

- Over the shoulder in 0.2 s: 0.5 m beside the head, 1.4 to 1.6 m behind, field of view 12 degrees tighter, mouse at 60%.
- Push a small ball along the boom; what stops it stops the camera. No room at one shoulder: change sides.
- Switch off every camera that turns by itself.
- The body faces the view; the hips follow the walk, or its opposite when he steps back. Speed 2.3 m/s, on bent knees 1.3.

## Where it goes

1. A ray from the camera through the crosshair, starting before his chest, gives the point.
2. A second ray goes from the muzzle to it. Something in the way: a small cross there, a grey ring.
3. The ball leaves the muzzle, a little high for the drop.

## The ring

Its size is the largest error of the next shot. It teaches: stand still, kneel, wait.

| Weapon | still | hip | per shot | calm again |
|---|---|---|---|---|
| quick, small | 0.3 deg | 2 deg | 0.5 deg | 0.8 s |
| fast, held down | 0.6 deg | 2.5 deg | 0.3 deg | 0.4 s |
| big, slow | 0.5 deg | 2 deg | 1.1 deg | 0.8 s |

It must calm more slowly than he can shoot, or holding the trigger costs nothing.

Knees bent: times 0.6. Colour change over an opponent, green over a friend, petals for a hit, red for a head, yellow when he gives up.

## Weight

- Recoil: view up 0.2 to 2.2 degrees within 0.05 s, a fifth stays.
- Three layers of sound: body, mechanism, what it lands on.
- Hits: force x place x how steady he stands. Under 0.5 a flinch, under 1.45 he staggers by the part that was hit, under 2.05 he sits down, above that he falls.
- Health shows in his walk.

## Reloads worth watching

A visible thing leaves and a full one comes, in the hand from grip to seat: a tube that jumps 10 cm is seen. One-by-one loading stops at the trigger. Empty: a click, then the key.

## Opponents

- Two at most stand up to shoot. The others wait behind something.
- They show it: weapon up, half a second, then a burst of slower balls.
- They run dry, kneel and call out. That is the moment to rush: a man you reach while he loads must first put it away.
- Hits on a player at 13 m: standing 42%, walking 20%, running 9%.

## Choosing

A picture from the place the game is set in, not a wheel. Time at 16%. Tap for the last one. Rounds are drawn and disappear one by one.

## Check it

- [ ] Random keys for minutes with a ledger: a number falls only by shots, rises only by finds
- [ ] Blow, fall, water, vehicle, film, talk, menu, death in mid-reload
- [ ] Trigger held through a whole reload
- [ ] Shots at a wall all land inside the ring
- [ ] No picture from inside a wall

## In the Mumbai Dreams project

``: `src/19g_weapons.js` (numbers, balls, ammunition), `src/19ga_make.js` (models, sounds), `src/19gb_aim.js` (states, view, ring), `src/19gc_hands.js`, `src/19gd_hits.js`, `src/19h_wheel.js` (tiffin boxes), `src/19ka_crewarms.js` (opponents). No real firearms, no look-alikes: marbles, rubber balls, colour, crackers. Tests: `build/ar_night.sh`.
