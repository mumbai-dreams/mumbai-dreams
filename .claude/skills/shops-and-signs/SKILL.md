---
name: shops-and-signs
description: "Use to build or fix shopfronts, bazaar stalls, shutters, awnings, goods, shopkeepers and hand-painted signs in English and Marathi, or when shops look flat, empty or wrongly lettered."
---

# Shops and signs

Ground floors are what players see most. A bazaar street works when every bay is a different open box of light with a person in front of it.

## Shopfront

- One bay is 3.5 m wide and 3.6 to 4.6 m tall, with a 5% pillar on each side and the sign board above.
- Roughly one bay in five is shut, with a painted roller shutter.
- **Give open shops depth without geometry:** in the shader, trace the view ray into a box about 2.5 m deep. Use the painted goods texture on the back and side walls, a tiled floor, a ceiling with two tube lights, a counter as a box near the front, and jars standing on it. It costs no triangles.
- **Paint goods by trade,** one set of shelves each: packets and tins, folded saris, sweets on trays, medicine boxes, shoes, televisions and speakers, books, jars and sacks, bangles, a cafe with tiles and a menu board, shirts and cloth rolls, fruit and bottles, clocks and frames. Then choose the board from the names that fit.
- Mix lamp colours bay by bay: warm bulbs and cold tube light side by side.

## In front of it

- Awnings on most bays: rusted corrugated sheet, blue tarpaulin, or striped cloth with a valance.
- Goods on the step, to suit the shop: heaped fruit crates and open sacks for food, cartons and drums for the rest.
- A bare bulb on a wire over some of them.
- **A real person at most open shops,** standing 0.4 m out from the front, turning to face a player who comes within 3 m.
- Light from the shops has to reach the pavement: place one soft light per 6 m of open front, not one per building.

## No two alike

- Decide the trade of every bay for the whole city at load, in walking order round each block, and refuse a trade that was there within the last eight bays. Drawing at random gives a watch repairer every ten metres.
- About sixty trades, weighted by quarter and by main road or lane. Let some lanes specialise: cloth, jewellery, spare parts, spices.
- Names from parts: surname, deity-free lucky word, place, trade word, "& Sons", a founding year. Aim for tens of thousands, and check that none repeats within sight.
- **Boards of different kinds, not one template with new words:** painted tin, wooden letters, cloth banner, glowing box, neon, steel letters, chalk board, enamel plate, blade sign, running lights. Let the trade lean towards two or three kinds, vary height, tilt, age and lamps.
- One draw call for all boards: near ones get a full painting, far ones a small copy.

## Lettering

- Shape Indian scripts with a real text engine and a font that covers the script. Letters joined by hand or by an image model are nonsense, and readers of the language spot it at once.
- Marathi first and larger, English below, as boards in Mumbai are usually set.
- Use ordinary words you can verify: किराणा (groceries), मिठाई (sweets), छत्री (umbrella), उपहारगृह (eatery), चहा (tea). Have a reader of the language check anything longer.
- Invent shop names. Leave out real chains, politicians and film stars.
- Hand-painted contrast: yellow on maroon, white on green, red on yellow, white on blue.
- A sign seen from behind is dark plywood, never mirrored letters.
- A font needs only the joined letters your words use. Ask the text shaper for them: half the size, same result.

## Check it

- [ ] Move sideways past a shop: back wall, counter and jars shift against each other
- [ ] Text not mirrored, not cut off, joined correctly
- [ ] Street level reads from 60 m as separate coloured boards
- [ ] Shopkeeper does not stand inside the wall or in the goods
- [ ] Closed and open shops mixed; no trade twice within eight bays; no name twice in sight; what is on the shelves fits the board

## In the Mumbai Dreams project

Which trade is where: `src/07e_shopplan.js`; trades and names: `03b_trades.js`; the kinds of boards: `03c_boards.js`, drawn by `03d_boardmat.js`; boards, awnings, goods and shutters on the wall: `10e_shopfront.js`. Painted shops for far away: `shop()` in `02_facades.js` and `04_render.js`. New Indian words need `build/fonts.py` and `build/fonts_shops.py` run again. Rooms behind the doors: the skill shop-rooms-and-customers.
