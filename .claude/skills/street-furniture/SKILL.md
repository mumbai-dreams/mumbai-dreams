---
name: street-furniture
description: "Use to make or place street things in an Indian city game: food and tea stalls, hawkers' mats, shrines, toilets, bins, road works, drains, potholes, barricades, handcarts, lamps and wires."
---

# Street furniture

Small objects carry the time and place. They stand in groups, never evenly spaced, and each has a reason to be there.

## The objects that say Mumbai

| Object | Details that matter |
|---|---|
| Tea stall | counter 2 m wide, tin roof tipped forward, kettle over a blue flame, tray of small glasses, two rows of jars, bare warm bulb, bench |
| Food stalls | the food itself: a hill of fried vadas, buns joined at the hip, a tower of puris in a glass case, loaves and cut tomato, cane in a sheaf beside the press, corn over coals |
| Paan | leaves on wet cloth, brass pots, hanging strips of packets, a lit niche |
| Hawker's mat | a sheet on the ground with one kind of goods in rows, a bulb on a bamboo, the seller cross-legged behind it |
| Shrine | small and cared for: fresh garland, lamp, clean step. Several faiths, by quarter. A plain stone or symbol, not a carved face |
| Road works | striped barriers on splayed feet, earth heap, a coil of blue pipe, a shovel left standing, a red lamp |
| Drain | concrete slabs 60 x 50 cm along the kerb, one broken through, a branch with a red rag stuck in the gap |
| Pothole | 0.6 to 1.3 m across, 4 to 10 cm deep, crumbled lip, brown base, loose stones, water after rain |
| Wires | 4 to 9 cables with different sag, a coil at each pole, a junction box |

## Modelling

- Real thickness: tube 45 mm, sheet edge 10 mm. Bend legs, tilt slabs a degree.
- Three builds of each thing at least, three tints each. 1,000 to 4,500 triangles close up, 10 to 300 from afar.
- A stall has hours. After closing, cover it with a tied tarpaulin and bricks on the hem, fold the umbrella, carry the mats home. Change it only while the player looks away.
- Holes in the road: leave the asphalt out in the road shader near the player and model the hollow below; darken the spot farther off. The same list must drive the wheels.

## Placing

1. Mark what must stay free first: crossings, doors, corners (10 m), bus stops, trees, lamp posts, mission places.
2. Walk every kerb. Measure how deep the paving is at three points. Keep a walking line of 1.0 m in the bazaar and 1.5 m elsewhere.
3. Choose the trade by quarter: books and sandwiches near offices, vegetables and pots in the bazaar, bangles and toys near sights, corn and pani puri at the sea.
4. No two of the same trade within 40 m, no two of the same colours within 60 m.
5. Where the paving is too narrow, use the edge of a wide lane and tell the traffic to go round.
6. Plan once, from a fixed seed, and keep the plan as a list. Then lights, sellers, customers, traffic and tests can all use it.

## People at them

- A stall without a seller is scenery. Give each trade its clothes and its hands: frying, serving, fanning coals.
- Two thirds of the customers are there already, the rest are passers-by who stop, buy and walk on.

## Playing

- Light things (barricades, bins, carts) can be knocked over. Heavy things (stalls, posts) stop a car. Shrines never break, and nothing silly happens near them.
- Set a mass for each, and let two or three light ones fly before slowing the vehicle much.

## Faults and causes

| Fault | Cause |
|---|---|
| Things in a doorway or a parked car | planned before those were marked as taken |
| People float beside a stall | seller placed on pavement height while the stall stands in the road |
| Hollow shows nothing | walls of the hole face outwards |

## Check it

- [ ] Look at a plan drawing from above before any picture
- [ ] A 100 m stretch has 15 to 30 objects in groups
- [ ] Nothing floats or sinks at the kerb; wires end on a pole
- [ ] At three in the morning the street is shut
- [ ] A person can walk every pavement from end to end

## In the Mumbai Dreams project

Folder ``. Stalls: `src/10e_stalls.js`; shrines, road works, drains, holes: `src/10f_civic.js`; plans: `src/11d_streetplan.js`, `src/11e_civicplan.js`; sellers and customers: `src/14d_stallfolk.js`; older props and knocking over: `src/11_scatter.js`; wires: `src/10_detail.js`. Plan drawings: `build/tx/plansq.sh`.
