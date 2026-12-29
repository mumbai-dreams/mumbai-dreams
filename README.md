<p align="center"><img src="docs/pictures/mumbai-dreams.jpg" alt="The bay of Marine Drive at sunset, seen from the roofs, with the title Mumbai Dreams" width="100%"></p>

# Mumbai Dreams

**नमस्ते! आइए, मिलकर भारत के लिए एक गेम बनाएँ।** · **नमस्कार! चला, मिळून भारतासाठी एक गेम बनवूया.**

Mumbai Dreams is a 3D open-world game set in today's South Mumbai. It runs in the browser without installation, and everybody may help to build it. Built as one file on your own computer, it also runs without internet.

**[Play now in your browser](https://mumbai-dreams.github.io/mumbai-dreams/)** (Chrome or Edge on a computer with a graphics card)

[What you can do](#what-you-can-do-in-the-city-today) · [The story](#the-price-of-tomorrow) · [Play and build](#play-and-build-it-in-three-commands) · [What is weak](#what-is-good-and-what-is-still-weak) · [**Join in**](#lets-make-a-game-together-for-india) · [First tasks](docs/FIRST_TASKS.md) · [Contributing](CONTRIBUTING.md) · [What is new](CHANGELOG.md)

## What you can do in the city today

- **Drive** a black-and-yellow taxi, an auto-rickshaw, a double-decker bus, a motorcycle or a lorry, and earn fares.
- **Walk into shops** and find real rooms: a shopkeeper, full shelves, prices. Buy something, eat it, sit down for a cutting chai.
- **Ride** suburban trains, a metro, buses and taxis. Fly a helicopter, steer a speedboat, or jump into the sea and swim.
- **Play** the first act of a story in ten missions. Beside it there are tiffin rounds, ambulance duty and street races, and six corners of the city to win back from six invented crews.
- **Work and come home.** Customers bring broken vehicles to the garage: look for the fault, mend it by hand, name the price. In the flat above it Arjun learns to cook from his mother.
- **Watch** a whole day go by in less than an hour: rush hour, sunset over the Sea Link, monsoon rain, flooded lanes, lamps at night. In English, Hindi and Marathi.

## The Price of Tomorrow

![Imran waits beside his car in the rain, Arjun stands before him with his back to us](docs/pictures/mission-1-imran-in-the-rain.jpg)

Arjun Rathod, a mechanic, comes home to Mumbai on the evening local. He has been away for five years. What he finds is a shut garage, his father's ledger and a notice of demolition.

The game opens with a film in moving ink. Then the first act begins: ten missions in the streets of South Mumbai, with short scenes between them, in English, Hindi and Marathi. The acts after it are still being written. The twelve missions of an older story, in which Arjun drives a taxi and stands up to the crews, are now work on the side. They open after the fifth mission.

| ![Arjun wipes the bonnet of a black-and-yellow taxi on Marine Drive](docs/pictures/arjun-at-his-taxi.jpg) | ![The loading screen: Arjun stands in the open door of a local train at dusk](docs/pictures/new-loading-screen.jpg) |
|---|---|
| Arjun at a taxi on Marine Drive | While the game loads |

## A walk through the city

| | |
|---|---|
| ![A black-and-yellow taxi on Marine Drive after rain](docs/pictures/marine-drive.jpg) | ![On a motorcycle through a bazaar street in the rain](docs/pictures/bazaar-rain.jpg) |
| Marine Drive after the rain | A bazaar street in the monsoon |
| ![The Gateway of India in the evening](docs/pictures/gateway-evening.jpg) | ![An auto-rickshaw in a lane of old houses with washing on the galleries](docs/pictures/auto-rickshaw.jpg) |
| The Gateway of India in the evening | An auto-rickshaw in a lane of chawls |
| ![A red double-decker bus in the Fort at dusk](docs/pictures/double-decker.jpg) | ![Inside a kirana shop with the shopkeeper behind the counter](docs/pictures/kirana-shop.jpg) |
| A double-decker in the Fort | Inside a kirana shop |

All pictures on this page were taken in the running game in December 2026. Over the one at the top we laid the title.

## Play and build it in three commands

You need Git, Python 3.9 or newer, and Chrome or Edge on a computer with a graphics card. Nothing else has to be installed.

```bash
git clone https://github.com/mumbai-dreams/mumbai-dreams.git
cd mumbai-dreams
python3 build/build.py index.html
```

On Windows write `python` instead of `python3`. Then open `index.html` in the browser with a double click. It is one file of about 48 MB, so you can also copy it to a friend's computer. To stay that small it leaves out the new close-up faces of the people in the story; the page in the browser has them.

Move with `W` `A` `S` `D` and the mouse, run with `Shift`, jump with `Space`, get in and out with `F`, talk, buy and pick up with `E`, open the map with `M`, pause with `Esc`. The pause menu has all other keys. If it stutters, choose a lower preset under Settings, Graphics.

## What is good and what is still weak

**Good**

- The streets, the coast and the railway follow the real map of South Mumbai from OpenStreetMap.
- Buildings, vehicles, signs, textures, sounds and music were made for this game, most of them by code you can read and change.
- The code is plain JavaScript with Three.js. There is no framework, and you build it with one small Python script.
- A test can play the game without a browser and without a graphics card: it drives, walks, saves and plays missions, and says what broke.

**Weak**

- **People.** Arjun and fourteen people of the story got new faces in December. The people in the street look a little better from close by than before, but many are still stiff, and movement can be better everywhere.
- **Loading** takes long, and we don't know how fast the game runs on most computers.
- **Languages.** No native speaker has checked the Hindi and Marathi yet, and here and there a line still comes in English.
- **Sound.** Engines, voices and music are computed, not recorded. They need good ears.
- **Controllers.** PlayStation and Xbox controllers are supported in the code, but were tested mostly with a simulated one. The game has never run on a console.
- **Browsers.** We test in Chrome. Firefox and Safari are open questions, and there are no touch controls for phones.
- **The code** grew fast. Some files are long and dense.

## Let's make a game together for India

We want to see our own streets in a game: the chai stall on the corner, the crowded local, the first heavy rain in June. This project is a start, not a finished game. It gets better with people who know the streets, the languages and the craft.

We are looking for:

- **JavaScript and Three.js developers**: traffic, crowds, missions, menus, speed
- **3D artists**: vehicles, buildings, street things, clothes, faces
- **Animators**: walking, gestures, getting into a crowded train
- **Shader people**: skin, cloth, water, rain, and all of it faster
- **Writers and translators** for Hindi and Marathi, and for Gujarati, Tamil, Telugu, Kannada, Bengali, Urdu and every other Indian language
- **Voices and musicians**: there is no recorded voice and no recorded instrument in the game yet
- **People who know a neighbourhood** in Mumbai: what is wrong, what is missing, what does a real corner there look like?
- **Testers with any computer**: old laptop, gaming PC, Mac, Linux, with or without a controller

You don't need to be an expert, and many tasks need no programming.

### Begin in ten minutes

1. Build and start the game with the three commands above.
2. Open `src/config.js`, change `jump_speed` from `6.6` to `10`, build again, reload the page and press `Space`: Arjun jumps two and a half metres high instead of one. That is all a change needs.
3. Pick something from [the first tasks](docs/FIRST_TASKS.md) or from the [issues marked "good first issue"](https://github.com/mumbai-dreams/mumbai-dreams/labels/good%20first%20issue), and write a comment there that you are on it.
4. Read [CONTRIBUTING.md](CONTRIBUTING.md) when you want to send it. Questions are welcome in Hindi, Marathi or English.

## Where things are

| Folder | What is in it |
|---|---|
| `src/` | the game: JavaScript files that are joined in name order into one script, `config.js` with the numbers to play with, `index.tpl.html` with the page |
| `build/` | the build script, the tests, the packed 3D models, fonts and the pictures of the loading screen |
| `map/` | the city made from OpenStreetMap, and the scripts that made it |
| `art/` | pictures of the game from which `build/surya_art.py` makes the posters of the building sites |
| `veh/`, `craft/`, `people/`, `animals/`, `rail/` | the scripts that made the vehicles, helicopter and boats, people, animals and the railway line (Blender and Python) |
| `.claude/skills/` | more than thirty short guides, one for each part of the world: what makes it look and feel real, with numbers and usual mistakes |
| `docs/` | [how the code fits together](docs/ARCHITECTURE.md), [how the city is made and how to add to it](docs/WORLD.md), [first tasks](docs/FIRST_TASKS.md) |

## Who makes it

Arunachalam Kalimuthu started the project and directs it. Nearly all the code so far was written by AI helpers (Claude) under this direction, and that is one more reason why it now needs the eyes, ears and hands of people.

## Licences

The code and everything made for the game are under the [MIT licence](LICENSE): use it, change it, learn from it. Three parts keep their own terms:

- **Map**: © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), Open Database License. The credit stays visible in the game, and changed map data is shared under the same licence.
- **People with their movements, and the bodies of the animals**: Microsoft Rocketbox Avatar Library, MIT, © 2020 Microsoft.
- **Fonts**: SIL Open Font License 1.1.

The full list is in [THIRD_PARTY.md](THIRD_PARTY.md). All shops, crews, companies, parties, films and people in the game are invented. The landmarks are real places, shown with respect; nobody behind them has anything to do with this project.
