---
name: city-sound
description: "Use to make the sound of an Indian city without audio files: engines, horns, rain, sea, crowds, bells, steps, rooms, radio and mix, or when a game sounds thin, harsh or monotonous."
---

# City sound

Build each sound from what makes the noise in reality, not from an oscillator that resembles it.

## Two halves

1. **Workshop.** While the game loads, a Worker computes about 300 short sounds from physics: some 95 MB in memory, only code in the page.
2. **Desk.** While playing, they are only placed, blended, filtered and capped.

## What makes each sound

| Sound | Recipe |
|---|---|
| Rain | thousands of single drops; loudness spread 1/√random because far drops outnumber near ones. Tin: 16 ringing modes. Cloth: 150 to 480 Hz pats. Leaves: ticks, rare heavy drops. Car roof: 90 to 760 Hz |
| Sea wall | thud at 43 to 118 Hz, moving low-pass noise, then 900 bubbles (210 to 1900 Hz) draining for 2 s; a wave every 4 to 6 s over a steady bed 5 dB lower |
| Thunder | a crooked 5 km path; every 5 m sends a jolt that arrives at its own time. |
| Crowd | 15 to 34 throats speaking syllables without words, bright (+8 dB above 1.5 kHz) |

Noise beds made from their spectrum by inverse Fourier transform have no seam.

## Engines

- One pressure pulse per firing, down a pipe of real length, then the silencer. Add valve ticks, diesel knock.
- Firing decides character: old taxi four uneven cylinders, auto one two-stroke that misses every second beat at idle, bus six slow diesel, big motorcycle eight thumps a second.
- One loop per 700 to 1500 revs, blended in pairs, all running in step with the crank.
- Give each vehicle its own pitch (±7 %) and horn.

## Horns

Two notes about a minor third apart, harmonics peaking at 1.5 kHz (cars) to 3.6 kHz (small motorcycles), pitch rising 4 % in the first 25 ms. Let presses cost tokens that refill at 0.4 a second: about 12 near and 25 far horns a minute at a rush-hour crossing.

## Loudness plan

| Moment | LUFS |
|---|---|
| Quiet lane at night | −35 |
| Promenade, evening | −25 |
| Driving, radio on | −20, −17 |
| Own horn | −16 |

Peaks under −1 dBFS through a limiter. Browser compressors add make-up gain; take it off again.

## Mix

- Buses: music, city, speech, vehicles, effects, interface. Each has a near side (you) and a far side.
- Indoors only the far side is dulled: −9 dB low, −18 at 2 kHz, −28 at 8 kHz, faded over half a second.
- Speech lowers vehicles to a quarter.
- At most 46 voices, with limits per kind; a calm-city switch.
- Horn, bark or shout behind a house: two samples along the line decide, then −8 dB and dull.

## Footsteps

Player: a step sounds when a foot that was up comes back into the lowest fifth of its swing. Others: note once per walking clip when each foot lands. Layers: shoe, ground, water. A body thuds when its hips land.

## Radio

- Tunes by rule: two bars ask, two answer with the same beginning, two wander, two come home; mostly steps, one leap. Choose each bar's chord to fit the tune: about 80 % of its time on chord notes.
- Hosts 2 to 3 dB above the music; the street steps back 3 dB while they talk.
- Stations run on a clock whether heard or not. News comes from what the player really did.

## Faults and causes

| Fault | Cause |
|---|---|
| Loop pants | fades at its ends; overlap them instead |
| Voices thin out over time | sources never stopped or never disconnected |
| Other people walk silently | the bones you read belong to whoever was drawn last on the processor |
| A sound fails only in the Worker | its code uses a name from the page; run it cut off once |
| Two mixers fight | a second file plays straight to the speakers |

## Check it

- [ ] Loudness every half second along a walk: no jump above 6 dB
- [ ] 300 sounds in one second: no clipping
- [ ] A person listens, on laptop speakers and headphones

## In the Mumbai Dreams project

Desk `src/17_audio.js`, workshop `src/17a_synth.js`, places `src/17c_places.js`, steps and knocks `src/17e_foley.js`, mix `src/17f_mix.js`, engines `src/17g_motors.js`, radio `src/17d_radio.js`, tunes `src/17d_tunes.js`, words `src/17d_words.js`. New sounds: `WORKS.push`. Rendering: `build/sndlab.js`, `build/sndrig.js`; measuring: `build/sndan.py`.
