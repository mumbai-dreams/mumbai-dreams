# Bring your own 3D model into Mumbai Dreams

You made a chai stall, a hand pump, a statue or a whole car? This page shows how it gets into the city. You need no programming. One command does the work: it brings the model to its real size, stands it on the ground, repairs what is broken, makes lighter versions for the distance and packs everything into one small file.

It takes any model saved as **GLB** (or glTF). Blender writes it with File, Export, glTF 2.0. Most other 3D programs and the AI services that make models can save GLB too.

## Before you start: whose work is it?

The game is open source. Everybody may copy it, change it and pass it on. So we can only take models that may be passed on just as freely:

- **Your own work.** You made it yourself, from your own idea or from photos you took. You put it under CC0 (everybody may do everything) or CC BY (everybody has to name you).
- **Somebody else's work under CC0, CC BY or MIT.** Name the person and the page where you found it.
- **Made with an AI service** (Tripo, Meshy and others). Write down the service and your plan. Read the terms of that plan first: on many free plans the models may not be used like this, or carry a different licence. The pictures and words you gave the service must be free as well.

We cannot take: "non-commercial", "no changes" or "share alike" licences, models from other games, models that copy a real product with its badge, real people, or anything you found "somewhere on the net".

Also leave out real brand names and logos, party signs, and lettering that means nothing. Invented shop names are welcome, in English, Hindi or Marathi.

## In five steps

You need [Node.js](https://nodejs.org) 20 or newer.

**1. Install the tool once.** It stays in its own folder and never gets into the game.

```bash
cd tools/models
npm install
cd ../..
```

**2. Put your model in a folder of its own** and ask for a first card. The name uses only small letters, digits and `_`.

```bash
mkdir -p art/models/chai_stall
# copy your file to art/models/chai_stall/chai_stall.glb
node tools/models/glb2game.mjs art/models/chai_stall/chai_stall.glb --new
```

You get a card, `chai_stall.json`, and a picture, `out/models/new_chai_stall.jpg`, that shows the model from all sides as it is now.

**3. Fill in the card.** Open `chai_stall.json` in any text editor:

```json
{
  "name": "chai_stall",
  "title": "Chai stall with a blue roof",
  "use": "stall",
  "size": { "height": 2.3 },
  "front": "+z",
  "up": "+y",
  "licence": { "by": "Asha Example", "licence": "CC0-1.0", "source": "made by me in Blender for this game" }
}
```

- `use` is one of `prop`, `stall`, `statue`, `animal`, `food`, `vehicle`.
- `size` is the **real** size in metres. One measure is enough: `height`, `width` or `length`. Take a tape measure to a real one if you can.
- `front`: look at the picture. Is the front of your model in the picture called "front"? If the front is in another picture, write the direction of that one: left is `+x`, right is `-x`, back is `-z`. If the model lies on its side, change `up`, often to `+z`.

For a model from an AI service the last line looks like this:

```json
"licence": { "by": "Asha Example", "licence": "CC0-1.0", "source": "made with an AI service from my own drawing", "ai": { "service": "Tripo", "plan": "Professional" } }
```

**4. Bring it in.**

```bash
node tools/models/glb2game.mjs art/models/chai_stall/chai_stall.glb
```

It takes from half a minute to a few minutes. Then read what it says, and look at `out/models/chai_stall.jpg`. The top row is your model as it came. The rows below are the three versions for near, middle and far. The rulers show metres. Lines with `!` need your eye.

**5. Look at it in the city.** Build the page and open it with the name of your model behind it:

```bash
python3 build/build.py index.html
```

Open `index.html?model=chai_stall` in Chrome or Edge and start the game. After a second your model stands in front of you. Walk round it, bump into it, press `T` for evening light and `R` for rain. In the browser's console you can also type `MODEL.show('chai_stall')`.

## What the tool repairs, and what it cannot

| It repairs | How |
|---|---|
| wrong size, wrong direction, off its own middle, not on the ground | from the card |
| hundreds of thousands of tiny triangles | three lighter versions that keep the outline |
| many materials and many pictures | one picture sheet for each version |
| triangles inside out, doubled or without area, loose crumbs, small holes | by itself |
| a flat underside and hidden insides that nobody sees | taken off |
| light and shadow painted into the colours | found and mostly taken out |

It cannot repair a wrong shape, blurred pictures, fingers grown together or a chair with five legs. Mend these in Blender first.

## Paint over lettering that means nothing

AI models often have signs with letters that are not letters. The tool looks for places that may be writing and prints a line for each. If it is nonsense, copy the line into the card:

```json
"letters": [
  { "box": [-0.62, 1.70, 0.38, 0.60, 2.05, 0.52], "side": "f" },
  { "box": [0.70, 0.36, 0.12, 0.75, 0.61, 0.37], "side": "l", "paint": "#7a1c14" }
]
```

The six numbers are two opposite corners of a box in metres: x, y, z and again x, y, z, read off the rulers. x grows to the model's left, y upwards, z to its front. Without `paint` the place takes the colour that is most common around it. `side` (`f`, `b`, `l`, `r`, `t`) limits it to faces that look that way.

## How heavy may it be?

| `use` | Triangles near / middle / far | Sheet | Good file size |
|---|---|---|---|
| `prop`, `animal` | 12,000 / 3,000 / 600 | 1024 | below 0.6 MB |
| `stall`, `statue` | 14,000 / 3,500 / 700 | 1024 | below 0.8 MB |
| `food` | 3,000 / 800 / 200 | 512 | below 0.15 MB |
| `vehicle` | 25,000 / 7,000 / 1,200 | 1024 | below 1.5 MB |

These are the most the tool makes. A plain crate gets far fewer by itself. A small thing can do with less: `"steps": [2000, 600, 150], "sheet": 512`.

A model with few triangles, one set of pictures and a layout made by hand keeps its own corners and its own layout.

## More lines for the card

| Line | What it does |
|---|---|
| `"ground": 0.03` | sinks it by three centimetres, for example to hide a base plate |
| `"centre": "keep"` | keeps the middle the file has, instead of the middle of the box around it |
| `"solid": "none"` | nobody bumps into it. Or a list of boxes, six numbers each. Without this line the tool works them out |
| `"materials": { "Steel": { "rough": 0.3, "metal": 1 } }` | corrects a material of the file. Also `color`, `glow` (a lamp that shines, 1 to 6), `glass: true` |
| `"drop": ["Plane"]` | leaves out pieces of the file by the name of the piece or of the material |
| `"light": 0` | leaves the colours alone. A number between 0 and 1 says how much painted light is taken out |
| `"keep_bottom": true` | keeps the underside, for things that are thrown or hang |
| `"far": [20, 60, 200]` | at how many metres the versions change, and where it vanishes |
| `"steps"`, `"sheet"` | triangles and size of the sheet, see above |

## Cars, buses, scooters

A model with `"use": "vehicle"` can be the body of one of our vehicles. The game keeps doing the rest: driving, traffic, seats, dents, mud and rain. The more the model has as **parts of their own**, the more works. Name them on the card, by the name of the piece in the file or by a shape around them:

```json
{
  "name": "my_hatch",
  "title": "Small red car",
  "use": "vehicle",
  "size": { "length": 3.7 },
  "parts": {
    "wheel_fl": { "cylinder": { "at": [0.70, 0.29, 1.16], "axis": "x", "r": 0.30, "w": 0.24 } },
    "wheel_fr": { "cylinder": { "at": [-0.70, 0.29, 1.16], "axis": "x", "r": 0.30, "w": 0.24 } },
    "wheel_rl": { "cylinder": { "at": [0.70, 0.29, -1.20], "axis": "x", "r": 0.30, "w": 0.24 } },
    "wheel_rr": { "cylinder": { "at": [-0.70, 0.29, -1.20], "axis": "x", "r": 0.30, "w": 0.24 } },
    "door_fl": { "node": "Door_Left" },
    "bonnet": { "node": "Bonnet", "hinge": [0, 0.92, 0.75] }
  },
  "vehicle": {
    "lamps": { "head": [[0.45, 0.55, 1.70, 0.75, 0.80, 1.90]], "tail": [[0.55, 0.60, -1.90, 0.80, 0.85, -1.75]] },
    "driver": [-0.33, 0.62, 0.05],
    "plate_f": [0, 0.42, 1.86]
  },
  "licence": { "by": "Asha Example", "licence": "CC-BY-4.0", "source": "made by me in Blender for this game" }
}
```

- `fl` is front left, `rr` rear right, seen by the driver. In India the driver sits on the right, so x is negative there.
- **Wheels** that are one piece with the body are cut out with a `cylinder`: its middle, its radius, its width. Without wheels of their own they do not turn.
- **Parts the game knows:** `wheel_fl` `wheel_fr` `wheel_rl` `wheel_rr` (two-wheelers: `wheel_f` `wheel_r`), `door_fl` `door_fr` `door_rl` `door_rr`, `bonnet`, `boot`, `bumper_f`, `bumper_r`, `mirror_l`, `mirror_r`, `sign`, `plate_f`, `plate_r`. `hinge` is a place on the axis round which a part turns.
- **Windows** need a material of their own with the word "glass" in its name. Painted windows stay dark, and nobody is seen inside.
- **Lamps** shine where the boxes under `lamps` say: `head`, `tail`, `left` and `right` (indicators), `reverse`. A box on one side counts for both.

To see it on the road, open `index.html?car=hatch:my_hatch`: every small car in the city now wears your body. The console says what works and what does not. Types you can replace: `hatch`, `sedan`, `suv`, `taxi`, `luxe`, `ambulance`, `police`, `tempo`, `mini`, `ttvan`, `auto`, `trike`, `bike`, `scooter`, `cycle` and others.

## Hand it in

Send a pull request with

- `art/models/NAME/NAME.glb`, below 25 MB. If it is larger, let us know where we can fetch it,
- `art/models/NAME/NAME.json`, the card,
- `build/pack/m_NAME.json`, what the tool wrote,
- the picture `out/models/NAME.jpg` in the text of the pull request, and one from the running game if you can,
- a line in `CREDITS.md`: what it is, who made it, the licence, the source.

Say in a sentence where in the city it belongs. Someone will answer, look at it in the game and find a place for it. More about pull requests: [CONTRIBUTING.md](../CONTRIBUTING.md).

## For programmers

```js
const stall = MODEL.place('chai_stall', x, z, yaw);   // loads it, stands it on the ground, makes it solid
stall.move(x, z, yaw);
stall.hide();
stall.remove();
```

Nothing is loaded before the first `place`. Copies of one model are drawn together, each at the step of detail that fits its distance. `src/12m_models.js` loads and draws, `src/12n_modelcars.js` dresses vehicles, `tools/models/` is the tool. `node tools/models/test.mjs` checks the tool in ten seconds.
