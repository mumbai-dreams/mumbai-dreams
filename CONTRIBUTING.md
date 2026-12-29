# Contributing to Mumbai Dreams

Thank you for being here. This page tells you how to set up, how to try a change in seconds, how to send it, and what fits into the game. Questions are welcome in English, Hindi or Marathi.

Not a programmer? Go to [first tasks](docs/FIRST_TASKS.md) and look for "no programming". Faults, pictures of real street corners, better Hindi or Marathi lines and an honest "this looks wrong" all help.

## Set up

You need Git, Python 3.9 or newer, and Chrome or Edge. For the tests also Node 22 or newer.

```bash
git clone https://github.com/YOUR-NAME/mumbai-dreams.git     # your fork
cd mumbai-dreams
python3 build/build.py index.html                             # Windows: python
```

Open `index.html` with a double click. After every change: build again, reload the page.

There is nothing to install for building. `npm install` in `build/` is only needed for new fonts, and Playwright only for pictures from a script.

## How the code is organized

- The build joins all files `src/NN_name.js` **in name order into one script**. They share one scope, there is no `import` and no `export`. A name declared twice breaks the whole game, so check names (see below).
- **One file, one idea.** A new idea goes into a new file, named so that it sorts behind the things it needs: `14_` moves the world, `16_` effects, `18_` play and story, `19_` screens and words.
- New files **plug in** and leave old files alone:

  ```js
  HOOK.load.push(async () => {});              // once, while loading
  HOOK.sim.push(dt => {});                     // every step of the simulation, dt in seconds
  HOOK.draw.push(dt => {});                    // every picture
  HOOK.key.push(code => false);                // return true when you used the key
  HOOK.act.push(() => null);                   // or { txt, fn }: what the E key offers right now
  HOOK.save.yourName = { get: () => 0, set: v => {} };   // kept in the saved game
  ```

- An old function can be wrapped from a later file: `{ const f = strike; strike = (...a) => { /* yours */ return f(...a); }; }`
- **Metres and axes:** 1 unit = 1 metre. `x` is east, `z` is south, `y` is up. An angle of `t` looks towards `(sin t, cos t)`. In a vehicle `+z` is forward and `+x` is left. Traffic keeps left.
- `src/config.js` holds the numbers to play with: speeds, crowd, traffic, rain, prices.

More: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) (map of the files, what happens in one frame) and [docs/WORLD.md](docs/WORLD.md) (adding a shop, a sign, a vehicle, a line of talk, a translation).

## Try a change in seconds

Three checks, from fast to slow. All run without a browser and without a graphics card.

| What | Command | Tells you |
|---|---|---|
| Quick check | `bash build/chk.sh` | syntax faults, names declared twice, names that exist nowhere |
| Light game | `LITE=1 ONLY=m1,foot,police,save node build/sim.js build/reg.js` | the real rules without houses, crowds and models: a simulated player drives the first side job, walks, jumps, drinks tea, is arrested, saves; under a minute |
| Whole game | `ONLY=m1,foot,police,save node --max-old-space-size=3000 build/sim.js build/reg.js` | the same with every house and shop; takes minutes |

`ONLY=` picks tests by name. `s1` to `s5` play the first five missions of the story, `m1` to `m5` the first five side jobs. The others are `m6` (the fight for the last corner), `raid`, `fare`, `race`, `lap`, `cars`, `foot`, `police`, `save`, `sea` and `pad`. Without `ONLY=` all of them run. Every line should say `PASS`.

The quick check always lists a few names that are fine. Some belong to the browser, like `FontFace` or `Worker`. Others are only set by a test or in the console, like `BODYDEBUG`. All of them stand in `build/known_names.txt`. Any other name is a mistake, or something new from the browser: then add it to that file.

Your own test is a small file: `module.exports = async ({ ev }) => { console.log(await ev(() => PL.money)); }` prints the player's money. `ev(...)` runs inside the game, `step(2)` in there lets two seconds pass.

The checks don't see colours, shapes or shaders. For everything visible, look at the game in the browser, near and far, by day and at night. On Windows run the commands in WSL or Git Bash.

## Send it

1. Take an issue, or open one. Write a comment so that nobody does the same work twice.
2. Fork the project and make a branch with a plain name: `fix-auto-horn`, `marathi-menu`, `irani-cafe-chairs`.
3. Change one thing. Two ideas are two pull requests.
4. Run the quick check and the light game. Format new code: `npx prettier@3 --write src/your_file.js`
5. Open the pull request and fill in the form: what a player will notice, how you checked it, a picture if one can see it.

On every pull request GitHub builds the game and runs the quick check and the light game. A maintainer reads it, may ask for changes, and merges it. If you hear nothing for a week, write a friendly comment.

## What a good change looks like

- A player notices it, and you can say in one sentence what is better.
- It is small. New work sits in a new file or in the one file it belongs to.
- It costs little. The game has four quality levels (`Q.level`, 0 to 3): a new effect has a cheaper form for Low and an upper limit on how many there are. Nothing runs over the whole city in every frame.
- It ends cleanly: after a reload, a lost mission or a double key press nothing is paid twice and nobody stays stuck.
- Texts are short and come in English, Hindi and Marathi. If you know only one of them, write that one and say so.

### Style

Prettier formats the code (settings in `.prettierrc.json`): 140 characters a line, single quotes. Comments are short and say why, not what. Names are plain words. Plain JavaScript only: no framework, no package at runtime, no request to the internet while the game runs.

## What fits into the game

These rules are firm, because the game shows a real city.

- **Your own work only**, or work whose licence allows it. Say where it comes from and add it to [THIRD_PARTY.md](THIRD_PARTY.md). Nothing from other games, films or songs. No names, faces or voices of real people, unless it is your own voice or you have the written yes of the person.
- **No real brands, parties, companies, gangs or criminals.** Shops, crews and parties are invented. Vehicles carry no real badges.
- **No community is shown as criminal**: no faith, language, state, caste or trade. People of every faith and every job are ordinary neighbours here.
- **Respect for places of worship and festivals.** They are not the scene of fights.
- **No real firearms, and nothing that works as an instruction for a real crime.** Taking a vehicle or a till is one simple action in the game, never a method. The Gateway, CSMT and Colaba were attacked in 2008; weapons in this game are invented and a little silly.
- **No children in danger**, and nothing sexual.
- **There is always a peaceful way out**: pay, give back, apologise, walk away.
- **The map keeps its licence.** Changed map data stays under the Open Database License, and the OpenStreetMap credit stays visible.
- The game stays a game for one player, without a server of its own, without accounts, advertising or purchases.

## Bigger things

A new district, a new system, a rewrite: open an issue with the form "Idea" before you build it. Three short answers are enough: what does the player get, which files does it touch, what is the smallest version that is already useful? Start with that smallest version.

## Reporting a fault

Use the form "Something is broken". The three most useful things are:

1. your computer: system, browser, graphics card, quality level
2. a picture or a short video
3. the steps, and whether it happens again

If the page shows a red bar, copy its text. If it stays black or stops while loading, press `F12` and copy the red lines under "Console".

Please don't report security problems in public: see [SECURITY.md](SECURITY.md).

## Using AI helpers

You may use them; much of this game was written that way. The folder `.claude/skills` holds more than thirty short guides to the parts of this world (vehicles, monsoon light, shops, traffic, sound ...). They help people too. You answer for what you send: read it, run it, look at it in the game. Say in the pull request where AI wrote a larger part. Texts in Hindi, Marathi and other languages need a person who speaks the language.

## Licence of your work

What you send becomes part of the project under the [MIT licence](LICENSE). Only send what is yours to give. Your name appears in the history of the project, and in [CREDITS.md](CREDITS.md) if you like.

Everybody here follows the [code of conduct](CODE_OF_CONDUCT.md).
