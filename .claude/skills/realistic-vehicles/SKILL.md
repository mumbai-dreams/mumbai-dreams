---
name: realistic-vehicles
description: "Use to model, texture, paint or light game vehicles: the black-and-yellow Mumbai taxi, auto-rickshaws, buses, scooters, ambulances, lorries, tankers, handcarts, cars and motorcycles."
---

# Realistic vehicles

A believable vehicle is a smooth skin with real cuts in it, covered in believable material, with its own age. Boxes with textures always look like boxes, because light has nothing to travel along.

## 1. Collect the shape

Write down length, width, height, wheelbase, track and tyre radius, then the five features that make it itself. Look from the back first: that is what a player sees most.

| Vehicle | L x W x H (m) | Must have |
|---|---|---|
| Old taxi | 4.0 x 1.5 x 1.5 | black body, yellow roof, chrome grille, round lamps, lit TAXI box |
| Auto-rickshaw | 2.7 x 1.35 x 1.7 | one front wheel, open sides, ribbed yellow hood, handlebar, meter |
| Double-decker | 9.6 x 2.5 x 4.4 | red, cream lines, two rows of windows, lit route board, open rear door |
| Scooter | 1.9 x 0.7 x 1.2 | step-through floor, front apron, round headlamp in the handlebar, spare wheel |
| Ambulance | 5.3 x 1.9 x 2.6 | white van, red band, mirrored lettering, light bar, sliding door |
| Goods lorry | 7.4 x 2.4 x 2.9 | painted wooden body, tassels, sunrise on the tailboard, HORN OK PLEASE, tarpaulin |
| Water tanker | 7.4 x 2.4 x 2.8 | the lorry's chassis, dripping tank, hose, ladder |
| Handcart | 2.8 x 1.2 | two tall wooden wheels, planks, sacks under rope, a man between the shafts |

Leave out real brand names and badges.

## 2. Model it (Blender's Python module works without a window)

1. **Skin.** Half cross-sections at 8 to 12 stations, mirrored, smoothed twice. Keep the smooth normals.
2. **Cut, do not add.** Slice windows, lamps, grille and wheel arches out of that skin, so reflections run cleanly across every edge.
3. **Doors, bonnet, boot and bumpers are pieces of their own** with an inner skin. Damage and opening doors need them. Gaps 5 mm wide, 7 mm deep.
4. **Windows** have a raised frame, glass 12 mm back, and seats, dash, wheel and door cards behind them.
5. **Lamps have depth:** satin silver bowl (half metal, roughness 0.2), bulb, clear lens. Pure chrome looks blind.
6. **Bodies and loads are separate** and share a chassis: one lorry gives lorry and tanker, one motorcycle gives the delivery bike. Loads can fall off.
7. Dark wheel wells, underbody, exhaust, mud flaps. Real rims, tyres with grooves.
8. Bake ambient occlusion per vertex.
9. Near 25,000 to 60,000 triangles, far 3,000 to 14,000, change at about 35 m.

A preview that paints back faces violet shows every hole at once.

## 3. Texture everything

- One shared texture array holds paint, brushed and rusty steel, rubber, seat cloth, wood, canvas, dirt. Project it along the nearest axis; only tyres, borders and lettering need their own coordinates.
- Hand-painted lettering is cut into the panel, never a floating sheet, which flickers.
- Dirt sits behind the wheels, on sills and tail, dust on level tops, streaks below edges. Give each vehicle its own age between 0 and 1: private cars low, tempos and autos high. On small metal parts use a third, or it looks like camouflage.
- 100 or more number plates in one sheet, chosen by vehicle number: yellow for hire, white for private.

## 4. Paint and glass

- Coloured base (roughness about 0.2, its own highlight cut to a fifth) under a clear coat (0.035). White is 72% white, not 90, or it glows.
- It needs something to reflect: a small cube map at bonnet height, one face a frame.
- Wet: droplets bend the coat's normal within 25 m, wipers sweep a clean fan.
- Glass: dark tint, 45% opaque face-on, 90% at the edge.

## 5. Lights at night

Near the camera the modelled lamp and bloom are enough. Fade a glow sprite in from 8 to 55 m. The player's headlamps are a real spotlight.

## Check it

- [ ] Reflections flow over door gaps without kinks
- [ ] Driver's hands on the wheel, head below the roof
- [ ] Contact shadow, no light under the sills
- [ ] Plates readable, not mirrored, all different
- [ ] Swap at 35 m not noticeable
- [ ] No two neighbours equally clean
- [ ] Known by its silhouette at 100 m

## In the Mumbai Dreams project

`tools/vehicles/`: `kit.py` modelling kit, `cars.py`, `more.py`, `fleet.py` the vehicles, `atlas.py` texture sheets, `pack_veh.py` export, `splice.py` replaces single pieces. `src/12_vehicles.js` sizes and drawing, `04b_vehicle_mat.js` shader, `04c_vehicle_tex.js` painted sheets, `14l_fleet.js` the newer types in traffic. `build/vs.sh truck_all` draws one vehicle without the city. Damage and driving have skills of their own.
