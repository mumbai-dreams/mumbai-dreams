---
name: jobs-heists-and-gym
description: "Use when a game needs vehicles that belong to somebody, light-hearted jobs against crooks with several ways through, or training as a rhythm game with real body poses."
---

# Taking, planning, training

Crime in a light-hearted game is about nerve. No real lock, tool or alarm is ever explained; every target is an invented crook.

## Every vehicle belongs to somebody

- One owner record per parked vehicle, made from the parking place's own number: name, temper, home spot, value. The same car always has the same owner.
- Four tempers: runs after you (up to 15 s), follows on a scooter, telephones, shrugs. Mix them 3 : 3 : 3 : 1.
- States: his, taken, lent, paid, done. One function ends every matter and clears markers, calls and followers.
- Peaceful roads to the same car: ask, borrow for a deposit, tell a sad story, pay the driver.
- No witness, no police. The number plate is "hot" for two to four minutes; the clock runs only while nobody looks.

## A game of nerve

Keep a swinging needle in the green while he talks. Force on it: player 3.2, nerves 1.1, damping 3.4 a second. Time needed 1.4 to 3 s. With a simulated player ordinary hands win in 2.5 s, no hands fail in 2.

## A job in stages

- Write each job as a script that waits ("until he stands here"), on one engine with a tidy-up list, one ending, one payment. Stopping, failing and arrest then clean up by themselves.
- Give each job two ways that play differently, one of them without a fight: disguise, memory, rhythm, a procession, a whistled tune.
- One short errand unlocks a way; it stays unlocked until the job is won.
- Five helpers, two come along. Each has one skill the player notices and a cut of 8 to 15%.
- When the quiet way fails, the job goes on louder and pays less. Saying sorry always ends it without harm.
- Keep one checkpoint: what is in the car stays in the car.
- Carry nothing further than about 40 m. Bring the car, not the player.
- A payout page lists every sum and every cut.

## Training as a rhythm game

- Make each pose a pure function of a phase from 0 to 1. The same number drives arrows, body, equipment and the rival next to him.
- Hit window 0.175 s, "in time" 0.085 s. Start slow, end a quarter faster. Five misses in a row end the set.
- Arrows mean the D-pad to a console player: take it before phone and clock do.
- Pose from the hips: hip position and spine angle first, then hands and feet by inverse kinematics, then close the fists and turn them along the bar.
- Eight keys make a push-up, six a pull-up. Draw six moments in one strip, correct from the side.
- Blend in over half a second by hip position and turn, not by the feet.
- A third set for the same muscles brings nothing; sleep turns the day into strength; long absence takes some back.
- Keep the effect small (hits 18%, sprint 30%, jump 5%) and the body change subtle: scale flesh, never joints, so every grip still fits.
- No weights, calories or remarks about bodies.

## A place built by hand

10 by 7 m beside a quiet road, open on top, so the ordinary camera works. 10,000 to 24,000 vertices in one mesh, all boards on one canvas, drawn within 190 m. One joke in every corner.

## Faults and their causes

- Money paid twice: the state changed after the payment. Change it before.
- A boat goes twice as fast as it should: two loops move it.
- The prompt for the loot is hidden behind a tea stall: a job's own things come first.
- Sellers stand behind a tree: check the way between them.
- A test passes and proves nothing: its helper shares a name with the game.

## Check it

- [ ] Every way from the first marker to the payout, and stopped in the middle.
- [ ] Knocked out, arrested, car wrecked, walked away: no people, markers or followers left.
- [ ] Press the key four times in a frame; save in the middle and load twice.
- [ ] Six moments of every pose: feet on the ground, hands on the bar.
- [ ] Every way in has a way back without a fight.
- [ ] Every button the screen names, pressed on a pretend controller.

## In the Mumbai Dreams project

- `src/18m_theft.js`: owners, nerve, plate, borrowing, the yard.
- `src/18n_heists.js`: board, crew, three jobs, small matches.
- `src/13g_exercise.js` (poses, body) and `src/18r_gym.js` (rhythm, rest, rivals).
- Places: `src/16c_sets.js` and `16ca` to `16ce`.
- Tests: `build/s72_theft.js`, `build/s78_heist.js`, `build/s79_gym.js`. Looks: `build/peek.js`, `build/peekboards.js`, `build/posepeek.js`.
