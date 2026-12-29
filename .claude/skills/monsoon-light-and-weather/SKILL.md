---
name: monsoon-light-and-weather
description: "Use to light a game city or change its hour or weather: sun, dusk, night, haze, clouds, rain, lamps, shadows, bloom and exposure, or when a scene looks grey, flat, blue or too dark."
---

# Monsoon light and weather

Good models look cheap in bad light. The look here is one contrast: warm lamps and sun against cool shade, seen through humid air.

## Order of work

1. **Numbers first.** Work out what real air does to sunlight at each sun height and keep those ratios. Guessing never settles.
2. **Sky.** Air colours, glow round the sun, then clouds. Use the same sky for the light on everything.
3. **Haze.** Neutral to warm by day, never blue. It leans to the sun's colour when you look that way.
4. **Exposure and film curve.** The usual film curve turns noon shade black. Use a gentler one by day, the deep one at dusk and night, and blend between them.
5. **Lamps, halos, contact shadows, reflections.** Stop when you can see the effect.

## Settings that work

| | Morning | Noon | Golden hour | Blue hour | Night |
|---|---|---|---|---|---|
| Sun or moon height, degrees | 23 | 71 | 5 | 0.4 | 24 |
| Key light | warm, 4.4 | near white, 5.0 | orange, 3.7 | dull red, 0.55 | cool, 0.22 |
| Exposure | 1.0 | 0.8 | 1.0 | 1.25 | 1.55 |
| Haze per metre | 0.0005 | 0.00037 | 0.0005 | 0.00054 | 0.00058 |
| Lit windows | 5% | 3% | 46% | 62% | 66%, 15% at two |
| Day film curve | 0.9 | 1 | 0.25 | 0 | 0 |

- Sun to sky light on level ground: at noon 2.5 to 1 under a clear sky and 1.5 to 1 with white clouds about, equal at a sun height of 25 degrees. Measure it: a white card facing up, in sun and in shade.
- Make skylight greyer than the sky you see (36% at dusk, 64% by day), or shade and tarmac turn violet.
- Throw some sunlight back up from the street, or shaded walls go black at noon.
- Lamps come on stretch by stretch over 45 game minutes, each starting as a dull ember. One rule decides it for the glow and for the pool on the ground.

## Clouds

- Give them a body: march a slab 760 m up on the graphics card into one picture of the whole sky, one small tile a frame, two pictures cross-fading. Sky, sea, puddles and skylight all read it.
- They must close within a few dozen metres of the edge, and the ray must stop exactly on the skin. Otherwise you get cotton or terraces.
- Before rain: towers with blue gaps and dark bases. Drizzle: a bright silver sky, several times brighter than the street. Storm: dark, with shop light standing out.
- In fair weather a cloud covers the sun about a fifth of the time. Ease the light over two seconds.

## Weather in steps

Clear (90 to 200 s), towers and a dropping wind (40 s), a gust and first drops (12 s), downpour (45 to 120 s), easing (20 s), broken cloud. It rains about a third of the time. One wind moves clouds, rain, sea and cloth.

## Faults and causes

| You see | Look at |
|---|---|
| Square halos round lamps | a blur cut off too early: halve the picture six or seven times, blur on the way up |
| Black or white blocks | a number that is not finite, spread by bloom: guard its input |
| Violet tarmac | skylight as blue as the sky |
| Dead grey day | clouds as dark as the road |
| Milky midday | haze too close or too blue |
| Shade brightens when a cloud nears the sun | its blazing edge went into the skylight: cap brightness there before filtering |
| Black faces | no fill on people against the sky |
| Stars like glitter | too many: city haze hides nearly all |

## Check it

- [ ] Sea front, bazaar, colonial street, bridge and rooftops at 7:40, 12:30, 16:30, 18:00 and 21:30
- [ ] The same with a closed sky and in a storm
- [ ] A grey version of the picture: the subject still stands out
- [ ] Turn a full circle: no jump, no band
- [ ] Save each place once as colour, normals, distance and sun shadow, and relight that for any hour

## In the Mumbai Dreams project

Hours: `DAY.K` in `src/05c_daycycle.js`. Clouds, sky, sea: `src/05d_sky.js`. Halo and film curves: `src/05_engine.js`. Lamp glows: `src/08_glow.js`. Weather `WX` and wind `WIND`: `src/16_fx.js`. `WX.set(rain, sky, wet)` puts weather there at once.
