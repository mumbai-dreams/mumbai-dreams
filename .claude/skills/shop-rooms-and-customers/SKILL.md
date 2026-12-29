---
name: shop-rooms-and-customers
description: "Use when shops need real rooms to walk into: shelves full of separate goods, a shopkeeper at work, customers who queue and pay, picking things up, unpaid goods, owning a shop."
---

# Shop rooms and customers

A street of shops becomes a place when any door can be walked through, one thing taken off a shelf, and the shopkeeper notices.

## The room

- Behind a 3.5 m bay: 3 to 6 m deep, 3.2 m high, the opening nearly as wide as the bay. A corner belongs to the front street, so side rooms get shallower there.
- Start from a floor plan per trade, not from decoration. A dozen layouts carry sixty trades: counter across, counter along one side, tables, stall in the doorway, clothes rails, mattress for saris, desk, chairs before a mirror, workbench.
- Leave walkways of 60 cm; let a machine check them for every trade and width.
- Signs of use do more than detail: one lamp warm and one cold, a clock that tells the game's time, stains where hands reach, a stool, cartons on top, price cards.
- Never fill shelves evenly. Runs of two to five equal packets, 4 % gaps, stacks of different height, the last gap left open.

## Goods

- Every packet is a small model (24 to 200 corners) with a printed face. About 280 small pictures in one texture array serve a whole city.
- Invented brands only, with jokes a local would make.
- Jars, bangles and spectacles eat the budget: 9 sides are enough.

## One room, one mesh

- Build a room into one buffer: walls, shelves and goods together, 15,000 to 60,000 corners, drawn in one call. All glass in the city is a second call.
- Give it its own small shader: two lamp strips with fall-off, daylight from the opening, a patch of sun when it clears the houses opposite, dark corners, shiny things that mirror this room, not the sky. No shadow maps.
- Build it in slices of about 1 ms as the player comes near (45 m), best shops first, and dissolve the painted front into it over half a second.
- A thing on the shelf is a range of points in that mesh. To pick it up, move those points with the hand. To sell it, empty its triangles. No extra drawing.

## Walking in

- Inside an open room ignore the building's collision box and use the room's own walls and furniture.
- Add a map of 10 cm squares that can be reached from the street. Nobody gets wedged in, everybody finds a way, and you know how many customers fit (one per 2 square metres).
- Whoever plans along the pavement must still see a closed wall, or the crowd walks through shops.
- Camera at 60 % distance, 9 degrees wider, kept under the ceiling. Rain stops at the door, street sound drops to a third.

## People

- The shopkeeper has jobs, not idle loops: rearrange a shelf, count at the till, wipe, pour tea, fold; turns to whoever steps up; one hand always touches something real.
- Customers come from the pavement: look, reach, take, queue, talk, hand money across, get a bag, leave. One person per place; always keep one place at the counter free for the player.
- A sale takes 8 seconds.
- At closing time the last customer leaves first, then the shopkeeper steps out and pulls the shutter down.

## Taking, paying, not paying

- Look at a thing and it slides forward 3 cm; that is the only highlight needed.
- One payment for everything in hand, in a single step that either happens completely or not at all.
- Unpaid goods at the door: the shopkeeper may notice (view, busy or not), calls out, and leaves nine seconds to pay, return them or run. Keep a debt, never a lost game. Shelves are full again the next morning.

## Check it

- [ ] A machine walks to every corner of every room and never ends up behind the counter
- [ ] Twenty minutes of customers: nobody stuck, goods sold plus held equals goods missing
- [ ] Buy, leave, return, save, load: money and shelves agree; Pay pressed three times charges once
- [ ] Pictures from the street, the doorway and inside, at noon, at dusk and in rain
- [ ] No building step above 2 ms

## In the Mumbai Dreams project

Prints `src/10f_shopkit.js`, models `10g_shopgoods.js`, light `10h_roommat.js`, fittings `10i_shopfit.js`, layouts `10j_shoproom.js`, trades `10k_shoprecipes.js`, opening and closing `10l_rooms.js`. Walking in `18p_roomwalk.js`, shopkeepers `18q_shopfolk.js`, customers `18qa_customers.js`, taking and paying `18qb_shopuse.js`, owning `18qc_owner.js`. Tools: `build/shop.sh` (shops only, 10 seconds), `build/rooms.sh`, `build/look.sh`. Notes: `HANDOVER.md`.
