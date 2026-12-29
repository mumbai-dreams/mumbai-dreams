---
name: street-conversations-and-memory
description: "Use to let players talk to anybody in a game's streets, make passers-by notice and react to events, call for help, take shelter, and remember what the player did. No AI model needed."
---

# Street conversations and memory

A crowd becomes a city when anybody can answer. Seeds, conditions and a good stock of lines do it.

## 1. One seed makes a person

- Draw name, home, language, trade and temper from one number per person, when first needed. Nothing is stored for the thousands the player never meets.
- Six tempers are enough: brave, timid, proud, kind, hurried, nosy. Each is five values from 0 to 1: courage, warmth, curiosity, patience, pride. Trade makes some likelier.
- Keep four numbers about the player: trust and mood from -1 to 1, fear from 0 to 1, and a set of facts (hit me, gave me a ride, said sorry).

## 2. Lines

- Write short lines with conditions in front: `[office,rush]`, `[kind]`, `[rain]`. Lines whose conditions fit count about three times as much as general ones. A used line stays unlikely for five minutes.
- About 1,150 lines gave 1,700 different sentences in talks with 60 people.
- Write in the speaker's own language, with the translation under it. Mark every word that changes with the speaker's sex.
- Answers must be true: news comes from the game's real state, directions from the real street graph with real names and turns.
- Never joke about faith, caste, region, sex or job. Let people be witty, not laughable.
- Offer four choices and a page turn: always something kind, something useful, something rude.

## 3. The two-shot

- Stand 1.28 m apart, 1.12 m when one of them sits.
- Camera 1.0 m behind and 0.66 m beside the player's shoulder, lens 38 degrees, look-at point just below eye height. Faces are then 110 to 170 pixels high at 720 lines.
- Test six camera places before the first word and take the one with no wall and nobody in the way. A passer-by may cross the picture; if somebody stays in front of the face for 0.75 s, move.
- Ease in over 0.75 s. Pushing the stick ends the talk; he comments on it.

## 4. Bodies while talking

- The jaw moves only while a line is spoken. Listeners look at the speaker.
- Pointing, namaste, shrug and covered ears are hand targets laid over any pose, eased in over 0.28 s.
- A full hand keeps its load: mirror the gesture to the free hand, or let the head do it.

## 5. Noticing

- Keep one list of events: kind, place, strength, seconds it stays news. Everybody near thinks about each one once, on his own turn, about three times a second. With 267 people this cost 0.02 ms a frame.
- React by temper: timid ones run, hurried ones glance, nosy ones gather and film, brave ones stand up to you, a kind one helps the victim up. If nobody helps within 2.6 s, send the nearest.
- Reserve a place for every onlooker before he walks: 0.68 m apart, on the pavement.
- Every action ends by itself, takes the person back and returns what it took.
- One voice at a time in one place.
- A witness needs seven visible seconds to report a crime. The player can talk him out of it. No witness, no star.
- In rain fill arcades first, then shop fronts, then stalls; let people leave one by one.

## 6. Memory that stays small

- Cap it: here 40 people in a session, 24 in the save file. Drop whoever matters least.
- An area hears what you do, its neighbours hear a third. It changes prices and greetings.
- One gift per person, with a pause between gifts.

## Faults and causes

| You see | Cause |
|---|---|
| Two voices at once | another file speaks every subtitle; share the box, not the voice |
| Number keys change the weapon in a talk | the conversation must be first in line for keys, pad and mouse |
| Nobody covers his ears | he judged the horn at its first toot; send a second event when it goes on |
| A driver introduces himself as a grandmother | role read from the person, not from the clothes he was given |

## Check it

1. Sixty people, every topic, no broken line.
2. Each event once; a minute later nobody is busy or in the road.
3. Project heads on to the screen: eye contact, face size, nobody in between, no panel over a face.
4. One real picture, and a native speaker for the lines.

## In the Mumbai Dreams project

`src/14f_minds.js` people and reputation, `14g_notice.js` reactions, `19j_talk.js` conversation, `19k_lines.js` lines, `19l_voice.js` voices, `19m_street.js` overheard talk. Tests: `build/s75_sixty.js`, `s76_react.js`, `s78_frame.js`.
