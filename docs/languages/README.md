# Mumbai Dreams in more languages

The game speaks English, Hindi and Marathi today. We would like it to speak every language of India. This folder is where a new language begins: with the 100 lines that almost everybody sees in the first hour.

## Your file

1. Copy [first-100.txt](first-100.txt) and give the copy the short name of your language, for example `ta.txt` for Tamil. The names are in the table below.
2. Each line has three parts: `English|Hindi|Marathi`. Keep the English part exactly as it is. Replace everything behind the first `|` with your own line:

   ```text
   Back to the street|மீண்டும் தெருவுக்கு
   ```

3. Lines that begin with `#` tell you where the words stand in the game. You can keep them.
4. Send the file as a pull request. If you have never done that: open the issue of your language and paste the text there. Somebody puts it in for you.

No need to write code, and no need to install anything. If you want to see the words in their place, [play the game in the browser](https://mumbai-dreams.github.io/mumbai-dreams/).

## What makes a good line

- **Say it the way you would say it to a friend**, politely. No language of government forms.
- **Short.** Many of these lines stand on buttons. Try not to be much longer than the English.
- **Keep what is in curly brackets**: `{s}` becomes a name, `{n}` a number, `{enter}` a key. You may move them to another place in the sentence.
- English words that everybody uses are fine: taxi, camera, radio, screen.
- Read all of it aloud at the end, or let a second person read it without the English.

## Names of the files and letters

| Language | File | Free font that fits the menu |
|---|---|---|
| Tamil | `ta.txt` | Baloo Thambi 2 |
| Telugu | `te.txt` | Baloo Tammudu 2 |
| Kannada | `kn.txt` | Baloo Tamma 2 |
| Malayalam | `ml.txt` | Baloo Chettan 2 |
| Bengali | `bn.txt` | Baloo Da 2 |
| Assamese | `as.txt` | Baloo Da 2 |
| Gujarati | `gu.txt` | Baloo Bhai 2 |
| Punjabi | `pa.txt` | Baloo Paaji 2 |
| Odia | `or.txt` | Baloo Bhaina 2 |
| Urdu | `ur.txt` | Baloo Bhaijaan 2 |
| Konkani | `kok.txt` | Baloo 2, in the game already |
| Nepali | `ne.txt` | Baloo 2, in the game already |

Your language is not in the table? Open an issue, and we add it.

## What happens with your file

The game can hold two languages beside English today. The task ["Room for a fourth language"](https://github.com/mumbai-dreams/mumbai-dreams/issues/20) builds the place for more. As soon as it is done, the files from this folder go in. Until then they are kept here, and your name goes into [CREDITS.md](../../CREDITS.md) if you like.

After the first 100 lines there are more: about 800 in `src/19p_words.js`, 4,700 in `src/19p_words2.js`, and more than a thousand in the missions of the story (`src/18m0*.js`, `src/18m1*.js`).
