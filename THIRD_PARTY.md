# What comes from others

Mumbai Dreams is under the [MIT licence](LICENSE). The parts below were made by other people and keep their own terms. The licence texts are in [`LICENSES/`](LICENSES). Whoever adds something from outside adds it to this list in the same pull request.

## In the game

| What | Where in the project | Whose | Licence |
|---|---|---|---|
| three.js r170, joined into one file with esbuild from `build/lib.js` | `build/three.bundle.js` | © 2010-2024 three.js authors, [threejs.org](https://threejs.org) | [MIT](LICENSES/three.js-MIT.txt) |
| Streets, road names, coastline, railway lines | `map/data.json`, the other files in `map/`, `src/00b_raildata.js`, and our corrections of the streets in `src/00ab_roaddata.js` | © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) | [Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/) |
| People: bodies, faces, clothes, their photo textures and their recorded movements | `build/people.json`, more movements in `build/pack/motion.txt`. Shaped out of the same library by the scripts in `people/near/`: Arjun (`build/pack/hero.json`), the heads of fourteen people of the story (`near_*.json`), hair, beards and shading for everybody else (`fuzz.json`, `folk.json`) | Microsoft Rocketbox Avatar Library, © 2020 Microsoft, [github.com/microsoft/Microsoft-Rocketbox](https://github.com/microsoft/Microsoft-Rocketbox) | [MIT](LICENSES/Microsoft-Rocketbox-MIT.txt) |
| Dog, cow and goat: the meshes. Their movements were made for this game | `build/animals.json` | the same library | [MIT](LICENSES/Microsoft-Rocketbox-MIT.txt) |
| Fonts of the menus and the playing screen: Anton, Barlow Condensed, Teko, Baloo 2, Khand, Yatra One | `build/fonts.css`; the outlines of the big title letters (Anton, Teko) in `src/19t_title.js`. Baloo 2 and Yatra One are also the letters on some painted boards of the building sites (`build/pack/surya.txt`) | see the licence file | [SIL Open Font License 1.1](LICENSES/fonts-OFL-1.1.txt) |
| Handwriting on papers and slips: Kalam | `build/pack/hand.json` | see the licence file | [SIL Open Font License 1.1](LICENSES/fonts-OFL-1.1.txt) |
| Fonts of the shop boards: Anton, Bitter, Lora, Comic Relief, Archivo Black, Poppins, Khand | `src/03a_fonts.js`. Poppins is also the letter of the posters of Surya Cityworks and of the telephone in the first film (`build/pack/surya.txt`, `film.json`) | see the licence file | [SIL Open Font License 1.1](LICENSES/fonts-OFL-1.1.txt) |

The fonts are cut down to the letters the game uses. `build/fonts.py`, `build/fonts_title.py` and `build/fonts_shops.py` do that. Only Kalam is in the game unchanged (`build/fonts_hand.py`). The cut-down Lora is called "Board Italic" in the game, because its makers reserve the name for the full font.

### What the map licence means for you

- The credit "© OpenStreetMap contributors" stays visible in the game.
- If you change the map data (`map/`, `src/00ab_roaddata.js`, `src/00b_raildata.js`) and publish the result, the changed data stays under the Open Database License.
- Pictures and videos of the game are your own work; a line "map data © OpenStreetMap contributors" is asked for when the map itself can be seen.

The raw data was not fetched from OpenStreetMap directly. Three open projects had already sorted it, and we thank them: [clarkf19/disaster-evacuation](https://github.com/clarkf19/disaster-evacuation) (street network), [bakulesh1codes108/OSM-Mumbai-MMR-map](https://github.com/bakulesh1codes108/OSM-Mumbai-MMR-map) (road names and coastline), [jincy-p-janardhanan/railways](https://github.com/jincy-p-janardhanan/railways) (railway lines).

Houses are not from the map: a script sets them along the real streets, by rules for each quarter ([docs/WORLD.md](docs/WORLD.md)).

## Tools that are not part of the game

You need none of them to build or play.

| Tool | What for | Licence |
|---|---|---|
| [esbuild](https://esbuild.github.io) | makes `build/three.bundle.js` | MIT |
| [@fontsource](https://fontsource.org) packages | the font files that `build/fonts.py` and `build/fonts_hand.py` read | SIL Open Font License 1.1 |
| [Playwright](https://playwright.dev) | takes pictures of the running game (`build/play.js`) | Apache 2.0 |
| [fontTools](https://github.com/fonttools/fonttools), Brotli, HarfBuzz | cut the fonts down | MIT |
| [Prettier](https://prettier.io) | formats the source | MIT |
| [Blender](https://www.blender.org) | modelling scripts in `veh/`, `craft/`, `people/`, `animals/` | GPL. The models made with it are not under the GPL |
| NumPy, Shapely, NetworkX, Matplotlib | scripts in `map/` | BSD, and the Matplotlib licence |
| OpenCV, Pillow | scripts for textures and pictures | Apache 2.0, MIT-CMU |

## Made for this game

Code, vehicles, buildings, street things, shop goods, sounds, music, words, signs, the ink drawings of the opening, the pictures of the loading screen and of the main menu, the photographs that hang on walls or are held in a hand in the story (`build/pack/rathod.json`, `film.json`), and the posters, signs and boards of the invented firm Surya Cityworks (`build/pack/surya.txt`). The pictures were taken in the game itself with its own camera. The lettering on them, the painted boards and the telephone in the first film were drawn by our own scripts. No recording, no sample and no melody was taken from anywhere: sounds and tunes are computed. Shops, crews, companies, parties, films and people are invented.

The landmarks (the Gateway of India, CSMT, the Rajabai clock tower, the Bandra-Worli Sea Link and others) are real places, modelled for this game. Their names belong to those who own them. Nobody behind them has approved the game or has anything to do with it.
