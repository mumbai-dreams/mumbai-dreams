# First tasks

Thirty tasks for an evening or a weekend. 13 of them need no programming at all. Each one is a real gap in the game, checked in December 2026.

Every task is also an [issue on GitHub](https://github.com/mumbai-dreams/mumbai-dreams/issues) with the same number. Write a comment there that you are on it, so that nobody does the same work twice. How to build, try and send a change is in [CONTRIBUTING.md](../CONTRIBUTING.md). The times are guesses.

**Languages, streets, eyes and ears.** No programming needed.

1. [Read the Hindi menus and messages, and make them sound right](#1-read-the-hindi-menus-and-messages-and-make-them-sound-right) · easy · 2 hours for 200 lines
2. [Read the Marathi menus and messages, and make them sound right](#2-read-the-marathi-menus-and-messages-and-make-them-sound-right) · easy · 2 hours for 200 lines
3. [Correct what people say in the street, in Marathi and Hindi](#3-correct-what-people-say-in-the-street-in-marathi-and-hindi) · easy · 3 hours
4. [Translate a part of the game that still speaks only English](#4-translate-a-part-of-the-game-that-still-speaks-only-english) · easy · 3 to 6 hours for one file
5. [Which streets near you have no name in the game?](#5-which-streets-near-you-have-no-name-in-the-game) · easy · 1 hour for 20 streets
6. [Compare one street corner with the real one](#6-compare-one-street-corner-with-the-real-one) · easy · 1 to 2 hours
7. [Twenty minutes in Firefox, twenty minutes in Safari](#7-twenty-minutes-in-firefox-twenty-minutes-in-safari) · easy · 1 hour
8. [Press every button of a real controller](#8-press-every-button-of-a-real-controller) · easy · 1 hour
9. [How fast is it on your computer? One line for our table](#9-how-fast-is-it-on-your-computer-one-line-for-our-table) · easy · 30 minutes
10. [Listen to the city for half an hour](#10-listen-to-the-city-for-half-an-hour) · easy · 1 hour
11. [Be the voice of the railway](#11-be-the-voice-of-the-railway) · easy · 2 hours
12. [This README in your language](#12-this-readme-in-your-language) · easy · 2 to 3 hours
13. [Twenty new lines for one kind of person](#13-twenty-new-lines-for-one-kind-of-person) · easy · 2 to 4 hours
14. [Thirty new shop names, some of them funny](#14-thirty-new-shop-names-some-of-them-funny) · easy · 2 hours

**Small pieces of code.** JavaScript, each with a clear beginning and end.

15. [The quick check without bash and Python](#15-the-quick-check-without-bash-and-python) · easy · 3 hours
16. [Things you drop in the metro fall into the sea](#16-things-you-drop-in-the-metro-fall-into-the-sea) · easy · 1 to 2 hours
17. [A faster way to measure distances](#17-a-faster-way-to-measure-distances) · easy · 1 to 2 hours
18. [Show the street names that people collect](#18-show-the-street-names-that-people-collect) · medium · 4 hours
19. [Turn the traffic away when Ganpati goes to the sea](#19-turn-the-traffic-away-when-ganpati-goes-to-the-sea) · medium · a weekend
20. [Room for a fourth language](#20-room-for-a-fourth-language) · medium · a weekend
21. [What takes so long while the game loads?](#21-what-takes-so-long-while-the-game-loads) · medium · a weekend

**Light, cloth and water.** Shaders (GLSL) in plain Three.js materials.

22. [Washing and awnings should feel the wind of the game](#22-washing-and-awnings-should-feel-the-wind-of-the-game) · medium · 4 hours
23. [Shop fronts should go to sleep at night](#23-shop-fronts-should-go-to-sleep-at-night) · easy · 2 to 3 hours
24. [Rain should make clothes dark](#24-rain-should-make-clothes-dark) · hard · a weekend

**3D models and animation.** Built in code or in Blender.

25. [A cat asleep on the step](#25-a-cat-asleep-on-the-step) · medium · a weekend
26. [The old double-decker with a third of the triangles](#26-the-old-double-decker-with-a-third-of-the-triangles) · hard · a weekend
27. [A gudi at the window for Gudi Padwa](#27-a-gudi-at-the-window-for-gudi-padwa) · medium · a weekend
28. [Calmer stone for the Gateway of India](#28-calmer-stone-for-the-gateway-of-india) · medium · 4 to 8 hours

**Sound.** Everything you hear is computed by JavaScript. Recordings are welcome now.

29. [A hum for the electric buses](#29-a-hum-for-the-electric-buses) · medium · 4 to 6 hours
30. [Play a recorded voice where the computed one speaks](#30-play-a-recorded-voice-where-the-computed-one-speaks) · medium · 4 to 6 hours

## Languages, streets, eyes and ears

No programming needed.

### 1. Read the Hindi menus and messages, and make them sound right

*easy · 2 hours for 200 lines · good first issue, help wanted, no programming, translation · [issue 1](https://github.com/mumbai-dreams/mumbai-dreams/issues/1)*

**Why:** the game speaks Hindi, but nobody who grew up with the language has read it yet.

**Where:** `src/19p_words.js` (about 800 lines: menus, settings) and `src/19p_words2.js` (about 3,900 lines: shops, phone, jobs, police). One line each: `English|हिन्दी|मराठी`.

**What to do:** take fifty lines, read them aloud, and change what nobody would say. Keep words in `{curly brackets}` as they are. Keep it as short as the English: many lines stand on buttons.

**Share the work:** write here which lines you take, for example "19p_words.js, 1 to 200".

**How to check:** build the game, choose हिन्दी under Settings, Language, and look at the pages you changed. If you cannot build it, write the better lines here as a comment. That helps just as much.

### 2. Read the Marathi menus and messages, and make them sound right

*easy · 2 hours for 200 lines · good first issue, help wanted, no programming, translation · [issue 2](https://github.com/mumbai-dreams/mumbai-dreams/issues/2)*

**Why:** the game speaks Marathi, but nobody who grew up with the language has read it yet. It should sound like Mumbai, not like a government form.

**Where:** `src/19p_words.js` (about 800 lines: menus, settings) and `src/19p_words2.js` (about 3,900 lines: shops, phone, jobs, police). One line each: `English|हिन्दी|मराठी`.

**What to do:** take fifty lines, read them aloud, and change what nobody would say. Keep words in `{curly brackets}` as they are, and keep the lines short.

**Share the work:** write here which lines you take, for example "19p_words2.js, 1 to 200".

**How to check:** build the game, choose मराठी under Settings, Language, and look at the pages you changed. If you cannot build it, write the better lines here as a comment.

### 3. Correct what people say in the street, in Marathi and Hindi

*easy · 3 hours · help wanted, no programming, translation, story · [issue 3](https://github.com/mumbai-dreams/mumbai-dreams/issues/3)*

**Why:** you can stop people in the street and talk to them. About 240 of their lines are in Marathi and 300 in Hindi, and no native speaker has checked them.

**Where:** `src/19k_lines.js`. A line looks like this: `[rain] h: पहले इधर आओ, भीग जाओगे! ~ Come here first, you will get soaked!`

**How to read it:** the word in square brackets says when it fits, `h:` is Hindi, `m:` is Marathi, the English after `~` is the subtitle. `{रहा|रही}` is the form for a man and for a woman.

**What to do:** correct grammar, gender and tone. A fisherwoman, a student and a retired clerk should not all sound the same.

**How to check:** build, walk up to people and press `Y`. Or write your corrections here as a comment.

### 4. Translate a part of the game that still speaks only English

*easy · 3 to 6 hours for one file · help wanted, translation · [issue 4](https://github.com/mumbai-dreams/mumbai-dreams/issues/4)*

**Why:** some newer parts stay English even when the game is set to Hindi or Marathi: the rooms at home, the mirror, the street stalls, the garage, the phone, the police file.

**Where:** `node --expose-internals build/words_scan.js 18t_home.js` lists the missing texts with their line numbers. The longest lists: `18t_home.js`, `18s_mirror.js`, `18v_stalls.js`, `18j_garage.js`, `18m_theft.js`, `18g_shops.js`. Some hits are bits of code; leave those out.

**What to do:** take one file. Add a line `English|हिन्दी|मराठी` for each text at the end of the list in `src/19p_words2.js`. The English must match letter for letter. If you know only one of the two languages, say so and leave the other one to somebody else.

**How to check:** run the scan again: your lines are gone from the list. Then set the language and look at them in the game.

### 5. Which streets near you have no name in the game?

*easy · 1 hour for 20 streets · good first issue, help wanted, no programming, map · [issue 5](https://github.com/mumbai-dreams/mumbai-dreams/issues/5)*

**Why:** the game has 205 km of streets, and 140 km of them have no name. On the map they are bare lines.

**What to do:** choose a neighbourhood you know between Colaba, Malabar Hill and Masjid Bunder. Open the map in the game (`M`) and look for streets without a name.

**What we need for each street:** the name in English letters, the name in Marathi, and a link to the place on [openstreetmap.org](https://www.openstreetmap.org/#map=16/18.9450/72.8270) (zoom in until you see the street, then copy the address of the page).

**Important:** only names you know yourself or that stand in OpenStreetMap. Please copy nothing from other map services, their licence does not allow it.

**Where it goes:** write the list here. Another task ("Show the street names that people collect") puts it into the game.

### 6. Compare one street corner with the real one

*easy · 1 to 2 hours · good first issue, help wanted, no programming, map, art · [issue 6](https://github.com/mumbai-dreams/mumbai-dreams/issues/6)*

**Why:** the streets follow the real map, but the houses along them are set by rules. People who walk there every day see at once what is wrong.

**What to do:** go to a corner you know, for example Flora Fountain, Kala Ghoda, Crawford Market, Opera House or Chowpatty. Take a photo, please without faces and number plates that one can read.

Then stand at the same place in the game, look in the same direction and take a picture of the screen.

**What to write:** put both pictures here and list the five biggest differences, the most important one first. "The arcade is missing", "the road is too clean", "there is always a man with a handcart here".

**Your photo:** say that we may use it to build from. It will not be shown in the game.

### 7. Twenty minutes in Firefox, twenty minutes in Safari

*easy · 1 hour · good first issue, help wanted, no programming, testing · [issue 7](https://github.com/mumbai-dreams/mumbai-dreams/issues/7)*

**Why:** we test only in Chrome. Whether the game runs in Firefox and Safari is an open question.

**What to do:** build the game (three commands in the README) or open its web page, if the README has a link "Play now". Play the first mission in the other browser. Then do the same in Chrome on the same computer.

**Look at:** does it load, and how long does it take? Mouse look, full screen, sound, rain, shadows, letters on the signs, the phone, saving and loading after you closed the page.

**What to write:** your computer, the browsers with their versions, what differs, and the red lines from the console (`F12`, "Console") if something fails. One comment for each computer.

### 8. Press every button of a real controller

*easy · 1 hour · good first issue, help wanted, no programming, testing · [issue 8](https://github.com/mumbai-dreams/mumbai-dreams/issues/8)*

**Why:** PlayStation and Xbox controllers are supported in the code, but were tested mostly with a simulated one.

**What to do:** connect a controller by cable or Bluetooth, build the game (three commands in the README) and open `index.html` directly in Chrome or Edge. Inside another page a browser may forbid controllers. Press any button.

Go through Settings, Controller, then: walk, run, jump, climb, fight, talk, buy, drive, get in and out, map, phone, all menus.

**What to write:** the controller, the system, and every button that does nothing, does the wrong thing or shows the wrong symbol. Does it vibrate? Does the picture move although you don't touch the stick?

**Where in the code**, if you want to repair it yourself: `src/15b_pad.js`, the table `BIND`.

### 9. How fast is it on your computer? One line for our table

*easy · 30 minutes · good first issue, help wanted, no programming, testing, speed · [issue 9](https://github.com/mumbai-dreams/mumbai-dreams/issues/9)*

**Why:** we don't know how the game runs on most computers, and an old laptop is as interesting as a gaming PC.

**What to do:** switch on "Show the frame rate" under Settings, Graphics. Note the pictures per second at three places: where the game begins on Marine Drive, in a bazaar street in Kalbadevi, and in the Fort in the rain. Do it with the preset you would play with.

The same page says how many seconds loading took, and what took longest.

**What to write:** computer or processor, graphics card, screen size, browser, preset, the three numbers, loading time.

**Where it goes:** the first person makes the file `docs/COMPUTERS.md` with a table, everybody else adds a line. A comment here is fine too.

### 10. Listen to the city for half an hour

*easy · 1 hour · good first issue, help wanted, no programming, sound, testing · [issue 10](https://github.com/mumbai-dreams/mumbai-dreams/issues/10)*

**Why:** engines, horns, rain, crowds, voices and all music are computed. They were tuned with measuring tools. Now they need ears.

**What to do:** put on headphones. Walk through a bazaar in the morning, stand at a station, sit by the sea at night, drive in the rain, step into a shop. In a car press `N` and listen to all five stations: Taxi FM, Monsoon Lo-fi, Dhol Naka, Khabar Katta, Hello Kaun.

**What to write:** place, hour, what you heard, and how it should be. What hurts? What is too loud, too soft, too often? Which sound of Mumbai is missing? Which tune would you switch off, and which one would you keep?

**Most useful:** a recording from your phone of the real sound beside it.

### 11. Be the voice of the railway

*easy · 2 hours · help wanted, no programming, sound · [issue 11](https://github.com/mumbai-dreams/mumbai-dreams/issues/11)*

**Why:** there is no recorded voice in the game yet. The announcements at the stations are the best place for the first one.

**What to read:** the sentences are in `src/14m_railfolk.js`, in the function `announceStep`, each in Marathi, Hindi and English: a train is arriving, a fast train is passing, the train on platform 2 goes to ...

**How to record:** a quiet room, a phone is good enough for the first try. One file for each sentence, WAV or M4A, half a second of silence before and after.

**Rights:** it must be your own voice, or you have the written yes of the speaker. The recording comes under the MIT licence like the rest of the game.

**Where it goes:** pack the files into a zip and drop it here. The task "Play a recorded voice where the computed one speaks" brings it into the game.

### 12. This README in your language

*easy · 2 to 3 hours · good first issue, help wanted, no programming, translation, documentation · [issue 12](https://github.com/mumbai-dreams/mumbai-dreams/issues/12)*

**Why:** a project for India should not speak only English.

**What to do:** translate `README.md` into Hindi, Marathi, Gujarati, Tamil, Telugu, Kannada, Malayalam, Bengali, Punjabi, Odia, Urdu or another language. Write the way you would tell a friend about it, not word for word.

**Where:** a new file beside it, named with the short name of the language: `README.hi.md`, `README.mr.md`, `README.ta.md`. Commands, links and names of files stay as they are.

Then add a line with links to all languages at the top of `README.md`.

**How to check:** look at the file on GitHub: do the pictures show, do the links work? Ask a second person to read it.

**One language is one pull request.** Write here which one you take.

### 13. Twenty new lines for one kind of person

*easy · 2 to 4 hours · good first issue, help wanted, no programming, story, translation · [issue 13](https://github.com/mumbai-dreams/mumbai-dreams/issues/13)*

**Why:** whoever talks to many people soon hears the same sentences again.

**Where:** `src/19k_lines.js`. Groups begin with `@`: `@w_koli` is the fisherwoman, `@w_dabba` the tiffin carrier, `@w_cabbie` the taxi driver, `@j_nurse` the nurse, `@j_teacher` the teacher.

**What to do:** choose one and write twenty short lines the person could really say: in Hindi or Marathi with an English subtitle, or in Mumbai English. `[rain]`, `[night]`, `[hurry]`, `[kind]`, `[timid]` in front say when a line fits.

**What makes a good line:** you smile, or you learn something about the person's day. No jokes about faith, caste, region or looks. No real names and brands.

**How to check:** build, find such a person and press `Y`. Or write your lines here, and somebody else puts them in.

### 14. Thirty new shop names, some of them funny

*easy · 2 hours · good first issue, help wanted, no programming, story, translation · [issue 14](https://github.com/mumbai-dreams/mumbai-dreams/issues/14)*

**Why:** the city has shops of 58 trades, and their boards are painted from lists of names. Good names make a street feel real.

**Where:** `src/03b_trades.js`. Every trade is a block that begins with `T_(`. Names stand as pairs, separated by `|`: `RICE PLATE READY/राईस प्लेट रेडी|POTPOOJA/पोटपूजा`.

**What to do:** add names people would really paint on a board. Eight trades have only one joke so far: bangles, ship chandlers, jewellers, pots and pans, the clinic, flowers, attar, dry fruit. The cooperative bank has none.

**Rules:** invented names only, no chains, no gods, no politicians, no film stars. English and Marathi, short enough for a board.

**How to check:** `bash build/chk.sh`, build, and walk through a bazaar. If a new letter does not show on a board, tell us in the pull request: a maintainer then rebuilds the fonts.

## Small pieces of code

JavaScript, each with a clear beginning and end.

### 15. The quick check without bash and Python

*easy · 3 hours · good first issue, help wanted, code · [issue 15](https://github.com/mumbai-dreams/mumbai-dreams/issues/15)*

**Why:** `build/chk.sh` needs bash and python3. On Windows it runs only in WSL or Git Bash, and there will be many people on Windows.

**What it does today:** it joins the files `src/NN_*.js` in name order into `build/_all.js`, notes in `build/_map.txt` where each file begins, runs `node --check`, and then `build/undef.js` looks for names that are declared nowhere.

**What to do:** write `build/check.js`, which does the same in plain Node without packages. For a fault it names the file in `src/` and the line there. It ends with exit code 1 when there is a fault or a name that is not in `build/known_names.txt`.

**How to check:** put `const clamp = 1;` into a new file `src/19zz_test.js`: your tool must name that file and line 1. Do the same with a name that does not exist. Try it on Windows.

**Then:** use it in `.github/workflows/check.yml` and in CONTRIBUTING.md.

### 16. Things you drop in the metro fall into the sea

*easy · 1 to 2 hours · good first issue, help wanted, code, fault · [issue 16](https://github.com/mumbai-dreams/mumbai-dreams/issues/16)*

**What happens:** go down into a metro station with a coconut, a brick or a bottle in your hand and put it down (`G`). There is a splash, and the thing is gone.

**Why:** in `src/19c_pickup.js` a thing that lies deeper than `SEA_Y` (2.7 metres below the street) counts as fallen into the sea. The hall of the metro is 53.5 metres deep. `src/19g_weapons.js` has the same question for things that fly.

**What to do:** ask whether there is water at that place, not only how deep it is. `RAIL.ug` is set while the player is in the metro. The railway cuttings are low as well: look at those too.

**How to check:** in the metro hall the coconut stays on the floor and can be picked up again. Thrown from the sea wall of Marine Drive it still splashes. Then run the light game.

### 17. A faster way to measure distances

*easy · 1 to 2 hours · good first issue, help wanted, code, speed · [issue 17](https://github.com/mumbai-dreams/mumbai-dreams/issues/17)*

**Why:** `const hyp = Math.hypot;` in `src/00_core.js` is called from more than a thousand places, and many of them run in every picture. In a quick test with Node 22 `Math.hypot` took about twice as long as a plain square root.

**What to do:** write `hyp` with `Math.sqrt`. Careful: it is called with two and with three values.

**How to check:** measure before and after, in Node and in Chrome (Performance tab, the same place, 30 seconds). Compare both functions for a million random pairs: the results must agree to the ninth digit. Then run the light game.

**In the pull request:** your numbers and your computer. If it brings nothing in the browser, say so and close the task. That is a good result too.

### 18. Show the street names that people collect

*medium · 4 hours · help wanted, code, map · [issue 18](https://github.com/mumbai-dreams/mumbai-dreams/issues/18)*

**Why:** 140 of 205 km of streets have no name. In "Which streets near you have no name in the game?" people collect them. Somebody has to put them on the map.

**What to do:** write a new file `src/19m_streetnames.js` with a list: English name, Marathi name, two or more points along the street in metres (x east, z south, see `docs/WORLD.md`).

In `HOOK.load.push(() => { ... })` find the pieces of street with `nearestEdge(x, z, 40, e => !MAP.names[e.name])`, follow the street from point to point, add the name to `MAP.names` and to `ROAD_DEV`, and set `e.name`.

**How to check:** the name shows on the map (`M`), beside the small map while you walk there, and in the directions. In Hindi and Marathi the second name shows. Streets that had a name keep it.

### 19. Turn the traffic away when Ganpati goes to the sea

*medium · a weekend · help wanted, code · [issue 19](https://github.com/mumbai-dreams/mumbai-dreams/issues/19)*

**Why:** at Ganeshotsav a procession with drums walks to Chowpatty. The street stays open for cars and buses meanwhile. In the real city it is closed.

**Where:** `src/14r_festival.js` (`marchPlan`, `marchStart`, `marchEnd`). `closeStreet(number, true)` in `src/14h_traffic.js` takes a street out of all routes and `closeStreet(number, false)` opens it again. It is ready, and nobody uses it yet.

**What to do:** close the pieces of street the procession walks through, a little ahead of it, and open them again behind it. Whatever happens, all of them are open again when it ends, when the player loads a game or switches the festival off.

**How to check:** choose Ganeshotsav in the settings (row "Festival"), stand in Girgaon in the evening, and watch ten minutes. Cars turn away, nobody is stuck, taxis still find a way.

### 20. Room for a fourth language

*medium · a weekend · help wanted, code, translation · [issue 20](https://github.com/mumbai-dreams/mumbai-dreams/issues/20)*

**Why:** the game knows English, Hindi and Marathi. Gujarati, Tamil, Telugu, Kannada, Bengali or Urdu cannot be added today, because translations are stored as pairs.

**Where:** `uiLang()` in `src/19m_map.js` knows `en`, `hi` and `mr`. `WORDS_` and `trL(text, 0 or 1)` in `src/19p_settings.js` hold the pairs, `src/19p_words.js` has the lines `English|हिन्दी|मराठी`. `SAYWAY` in `src/19m_map.js` builds the directions.

**What to do:** make a list of languages out of the pair. A new language should need only one new file with its words and one line in the list. Hindi and Marathi must look exactly as before. What is not translated stays English.

**Letters:** the menu font Baloo 2 has sisters for other scripts under the same free licence, for example Baloo Thambi 2 (Tamil) and Baloo Bhai 2 (Gujarati). `build/fonts.py` shows how fonts get in.

**How to check:** fifty lines of the main menu in the language you speak.

### 21. What takes so long while the game loads?

*medium · a weekend · help wanted, code, speed · [issue 21](https://github.com/mumbai-dreams/mumbai-dreams/issues/21)*

**Why:** loading is one of the weakest points. Many people will leave before they see the city.

**Where to begin:** Settings, Graphics says how many seconds loading took and which steps were the longest. The steps are in `boot()` in `src/20_main.js`; new files add their own with `HOOK.load`. `src/19x_warm.js` keeps the times.

**What to do:** record the loading in the Performance tab of Chrome. Take the longest step on your computer, find out what it spends its time on, and make this one step faster: do less, do it later, do it in a worker, or keep the result.

**How to check:** three loads before, three after, on the same computer. Pictures of the same places must look the same.

**In the pull request:** the numbers. An analysis without a repair is welcome too, as a comment here.

## Light, cloth and water

Shaders (GLSL) in plain Three.js materials.

### 22. Washing and awnings should feel the wind of the game

*medium · 4 hours · help wanted, code, art · [issue 22](https://github.com/mumbai-dreams/mumbai-dreams/issues/22)*

**Why:** the game has one wind. Rain, trees, sea, smoke and rubbish follow it. Only the washing on the lines, the awnings and the flags flutter on a clock of their own, always in the same direction, also when no leaf moves.

**Where:** `src/04_render.js`, the comment "gusts walk down the street". The direction there is the fixed `vec2(.80,.60)`.

**What to do:** use `uWind` instead: x and y are the wind in metres a second (east, south), z its strength from 0 to 1, w how far it has run. The shader of the trees in the same file shows how. Never `normalize` a vector that can be zero.

**How to check:** set the weather to clear and then to storm in the settings. In calm air the cloth hangs almost still, in a storm it pulls in the direction in which the rain falls. The pegs stay where they are.

### 23. Shop fronts should go to sleep at night

*easy · 2 to 3 hours · good first issue, help wanted, code, art · [issue 23](https://github.com/mumbai-dreams/mumbai-dreams/issues/23)*

**Why:** at three in the morning nine of ten shop fronts farther down the street still shine, while the windows above them are dark. Near you the shutters are down.

**Where:** `src/04_render.js`, the façade material, part `emis`: `shopC*mix(.10,.66,step(h1,.90))*uGlow`. `h1` is a fixed random number for each shop, so nine of ten are always lit. For the windows one line above, `uLit` says how many are lit at this hour.

**What to do:** let the share of lit shops follow the hour: nearly all in the evening, a few after midnight (a chemist, a tea stall), none at four, the first ones again at six. A new uniform set in `src/05c_daycycle.js` is the cleanest way.

**How to check:** open the console (`F12`), type `setHour(20)`, `setHour(1)` and `setHour(3)`, and look down a long bazaar street each time.

### 24. Rain should make clothes dark

*hard · a weekend · help wanted, code, art · [issue 24](https://github.com/mumbai-dreams/mumbai-dreams/issues/24)*

**Why:** people stand in the pouring rain in dry shirts. Yet the game already counts how wet everybody is.

**Where:** at the end of `src/16g_water.js` every person gets `p.wet` from 0 to 1; an umbrella or a roof keeps most of it off. Nothing draws it. The people and their shader are in `src/13b_humans.js`.

**What to do:** hand `p.wet` to the shader as one more number for each drawn person. Wet cloth is 20 to 30 percent darker and a little shinier, wet hair is darker and shinier, skin only shinier. Shoulders and head first, then the rest.

**How to check:** stand at a bus stop in a cloudburst. The man without an umbrella is dark after a minute, the woman under the roof is not, and everybody dries slowly afterwards. Look at white, coloured and black clothes, by day and at night, on Low and on High.

## 3D models and animation

Built in code or in Blender.

### 25. A cat asleep on the step

*medium · a weekend · help wanted, 3d, animation, code · [issue 25](https://github.com/mumbai-dreams/mumbai-dreams/issues/25)*

**Why:** there are dogs, cows and goats in the streets, pigeons and kites in the air, but not one cat. No fish market without cats.

**The smallest version:** a cat that sleeps on a shop step, a wall or the seat of a scooter. It breathes. When you come close it opens its eyes and lifts its head. It does not have to walk.

**How to build it:** in Blender with at most 3,000 triangles near and 500 far, or in code with the builder of `src/06_builder.js` (`src/13e_things.js` has many small examples). Four coats are enough: ginger, grey tabby, black and white, white.

**Where it lies:** always at the same places, so that people can find their cat again. The animals we have are in `src/14b_animals.js`.

**Rules:** your own model or one with a free licence (say which). Nobody can hurt the cat: it runs away.

**How to check:** from 1, 5 and 30 metres, by day, at night and in the rain.

### 26. The old double-decker with a third of the triangles

*hard · a weekend · help wanted, 3d, speed · [issue 26](https://github.com/mumbai-dreams/mumbai-dreams/issues/26)*

**Why:** the red double-decker is the heaviest vehicle in the game: 56,277 triangles near and 13,470 far. The newer electric double-decker needs 15,801 and 5,811 and looks no worse.

**Where:** `veh/more.py`, function `bus()` (Blender's Python). `ebus()` in `veh/buses.py` shows the lighter way: the body is described ring by ring, with the window edges as lines of the mesh, so hardly anything has to be cut. `veh/pack_veh.py` packs all models into `build/veh.json`.

**What to do:** rebuild the body with the same measures, colours, windows, platform and seats. People get on at the back and sit down inside, so the floor and the seats stay where they are.

**How to check:** pictures side by side from the front, the side and the back, near and far. Then ride one: get on, sit down, get off.

**No Blender?** A drawing of what the real bus has and ours has not is a good help too.

### 27. A gudi at the window for Gudi Padwa

*medium · a weekend · help wanted, 3d, art, code · [issue 27](https://github.com/mumbai-dreams/mumbai-dreams/issues/27)*

**Why:** the calendar of the game has Ganeshotsav, Navratri, Diwali, Holi and Eid. Gudi Padwa, the Marathi new year, is missing.

**What it looks like:** a bamboo stick at the window or the balcony, a bright silk cloth with a gold border, neem and mango leaves, a garland of flowers and one of sugar beads, a pot upside down on top. Rangoli at the door.

**Where:** festivals are in `src/14r_festival.js` (`FDEF`, `FESTCAL`), their models in `src/13g_festival.js` (`FGEO`). Rangoli and door garlands are there already.

**The smallest version:** one gudi model in three colours, at some balconies in Girgaon and Kalbadevi, from sunrise to sunset of that day.

**How to check:** switch the festival on in the settings (row "Festival") and walk through Girgaon in the morning.

**Not a modeller?** Tell us how your family does it: what hangs where, which side of the door, when it comes down. A photo helps.

### 28. Calmer stone for the Gateway of India

*medium · 4 to 8 hours · help wanted, 3d, art · [issue 28](https://github.com/mumbai-dreams/mumbai-dreams/issues/28)*

**Why:** look at `docs/pictures/gateway-evening.jpg`. Dark and light blocks change like on a chessboard, and the wall looks like patchwork. The real Gateway is built of honey-coloured basalt that is nearly even in colour, and it lives from its carving.

**Where:** `buildGateway` in `src/09_landmarks.js`. The stone is the layer `K.basalt` from `src/01_textures.js`; other buildings use it too, so a layer or a tint of its own may be better than changing it for all.

**What to do:** first the stone: less difference from block to block, finer joints, more stains under the ledges. Then one piece of carving, for example the lattice screens beside the great arch.

**How to check:** the same picture before and after from 10 and from 60 metres: at noon, at sunset, at night. `setHour(12)` in the console changes the hour.

## Sound

Everything you hear is computed by JavaScript. Recordings are welcome now.

### 29. A hum for the electric buses

*medium · 4 to 6 hours · help wanted, code, sound · [issue 29](https://github.com/mumbai-dreams/mumbai-dreams/issues/29)*

**Why:** two electric buses drive through the city, and they borrow the belt of a scooter, slow and very soft. The code says so itself: "until there is a sound of its own".

**Where:** `src/14l_fleet.js`, the lines with `edd` and `emidi`. The rows of all engines are in `MOTORX` in `src/17g_motors.js`, the sounds are made there and in `src/17a_synth.js`. As soon as `MOTORX` has rows of its own for the two, the borrowed ones step back.

**What it should be:** a high whine that rises with the speed and falls when the driver brakes, the hiss of the doors, tyres on the road. Hardly anything when it stands.

**How to check:** stand at Churchgate by day until a black and red double-decker comes, let it pass, then ride in one. It must not drown out the street.

**Helpful:** a recording from your phone of a real electric bus pulling away.

### 30. Play a recorded voice where the computed one speaks

*medium · 4 to 6 hours · help wanted, code, sound · [issue 30](https://github.com/mumbai-dreams/mumbai-dreams/issues/30)*

**Why:** all voices are computed, and one can hear it. In "Be the voice of the railway" people record announcements. The game cannot play recordings yet.

**Where:** `SND.announce(marathi, hindi, english, ...)` in `src/17d_radio.js` speaks and shows the text. Big data goes into the folder `build/pack/` (make it if it is not there; a text file with base64) and comes back with `await assetBytes('name')`, see `src/00c_assets.js`. The build finds the files there by itself.

**What to do:** if there is a recording for a sentence, play it through the same loudspeaker (`horn` in the same file: place, distance, echo). If not, the computed voice speaks as before. Numbers and names may be put together from pieces.

**Budget:** at most 300 KB for the first ten sentences, for example as Opus or AAC.

**How to check:** wait at Marine Lines for two trains. The words on the screen and the voice agree, the volume setting works, and nothing breaks when a file is missing.

## Nothing for you here?

Open an issue with the form "Idea" and say what you would like to do. Small is good.
