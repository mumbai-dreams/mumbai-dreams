---
name: shops-money-and-phone
description: "Use to add shops, safe money, a phone, a garage, side jobs, a wardrobe, food in the hand or a home to an open-world game, or when payments double or things stay behind."
---

# Shops, money, phone, clothes, food, home

A city feels real when every door does something and nobody can cheat the till.

## Money first

- Two functions move all money: `deal(what, price, give)` and `earn(what, amount, key)`. No other code touches the purse.
- `deal` checks the price, copies what the player owns, hands the thing over, books it. If anything fails, the copy goes back.
- A prize or purchase that exists once has a key, saved with the game. Paid keys are refused, also after a reload.
- One press buys one thing: ignore a second press within 0.2 s. Ask twice from 5,000 rupees up.
- Show the account book on the phone.

## Every shop front works

- Index all shop bays from the data that drew the houses. The bay's number seeds name, shelf, prices (0.9 to 1.14 of normal) and hours; nothing needs saving.
- 6 to 8 goods each, and every one changes something. One panel serves shops, garage, car boot, diary and paint.
- A street stall is the same record with other goods and the seller's name; the panel need not know. He serves only while he stands there.

## Garage and side jobs

- An owned car is a small record: type, colour, parts, damage, boot. The vehicle exists only when it is outside.
- Write a job as steps that wait: say this, wait until he is in the car, drive there, wait until he stops. One function ends every job; whatever a job puts into the street goes on its tidy-up list at once.
- A program chooses places for ramps and hidden things and checks them again on arrival.

## Clothes on his own body

- Do not swap bodies. Paint cloth, print, collar, beard and hair into the texture of the one good body, on the graphics card, once per change.
- Each garment names what it sets; everything it leaves out goes back to plain, or old prints shine through new shirts.
- Dressing room: a small stage in good light. Looking is free, leaving without paying takes it off.

## Food in the hand

- A bite takes about 1.5 s: up to the mouth, bite, chew, down. Swap models with 0 to 4 bites gone. Plates too.
- Solve the arm twice, so that the palm, not the wrist, reaches the mouth.
- He eats while walking and driving; running makes the food wait. Hunger is gentle: half an hour, one small bowl on the screen.

## A home

- Put it in a real house on a real street: cut the wall, build stairs (rise 0.2 m, 19 steps), gallery, door, room. The window shows the lane he drives in.
- Real measures: a room of 4.35 by 5.15 m, 2.86 m high, door 0.92 m, window sill at 0.86 m. Leave 0.6 m between pieces of furniture.
- Light makes it: one tube that flickers on, daylight only through door and window, a patch of sun, one small oil lamp.
- One prompt at the nearest thing he faces. A step ends whatever he does.
- Sleep: the clock runs for five seconds while he lies there; then he stands at the window at seven, saved.
- Paint and furniture are shown before they are paid, bought once, changed back for nothing.

## Faults and causes

| You see | Cause |
|---|---|
| Money twice | paid in the job and again when the game loads: no key |
| Bed cover missing from above | faces wound the wrong way, seen only with one-sided drawing |
| He falls through a house roof | the floor of the room also answers for points above it: give floors a ceiling |
| Game stops after merging | two files use the same name |
| Controls dead after sleeping | input lock set but never released |

## Check it

- [ ] Press buy twice, reload, press again: one thing, one payment
- [ ] End every job and every home action early. Nothing hangs
- [ ] Walk against every wall in 12 directions, upstairs too
- [ ] Save in bed, load, stand in the room
- [ ] All of it with a pad only

## In the Mumbai Dreams project

`src/18b_khata.js` money, `18c` to `18h` shops, `18e_panel.js`, `18f_life.js` looks, `18n_cutter.js` tailor, `18r_food.js`, `18s_mirror.js` dressing room, `10dz_homebay.js` and `18t_home.js` homes, `18u_things.js` street things, `18v_stalls.js` stalls, `18j_garage.js`, `18o_jobs.js`, `18p_events.js`, `18q_finds.js`, `19e_phone.js`. Tests: `build/s100_life.js`, `s102_stalls.js`, `s99_full.js`. Notes: `HANDOVER.md`.
