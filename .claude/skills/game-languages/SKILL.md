---
name: game-languages
description: "Use to show a game in more languages: prompts, shops, phone and talk put together from parts, Hindi and Marathi word forms, letters that fall apart, and finding what stayed English."
---

# A game in several languages

Somebody who picks Hindi should never have to read English to go on. And nobody who writes a new shop or mission should have to think about it.

## Where to translate

- The English text is the key. All files go on writing English; the translation happens at the last moment, where the text reaches the screen.
- Some files compare what stands in an element ("is the prompt still Get in?"). Give that element two texts: whoever reads it gets the English one, the screen shows the other.
- Panels that others fill are watched, and every new piece of text is read over. Remember the English on the piece itself, so that switching back works with the panel open. In English nothing is watched and nothing costs time.
- Remember what was looked up once.
- A line nobody translated comes out in English, never empty.

## Lines put together from parts

- One pattern a line: `Pay {n} for {s}`. The pattern with the most fixed letters is tried first.
- Use a pattern only if every name in it is known too. Half a sentence in each language is worse than one in English.
- Names the city makes up (shops, people, streets) get both spellings at birth.
- Descriptions follow a rule, not a list: colour, garment, and the ending the garment asks for.
- Lines cut off with "…" need care: find the whole line by its beginning, then cut the translation.

## Hindi and Marathi

- A name changes its ending inside a sentence. Put it after a colon ("Talk to: Ganesh") and no ending can be wrong.
- Verbs show who speaks. Write both forms, `[करता/करती]`, and choose by the speaker.
- Settle early: which borrowed letters carry a dot, how to address a stranger, a friend, an old person, and how the hero's name is spelled. Different writers will do it differently.
- Short names for rows and prompts, whole sentences for descriptions.
- Joined letters may fall apart on a page marked as Marathi, because some fonts have a poorer table for it. Drop that table.
- Cut fonts down to the letters in use only after the last line is written.

## What people say

- Everybody speaks his own language. Under it stands the meaning in the reader's language, and nothing when he reads that language anyway.
- A line written in two languages explains itself: the same English under both saves a translation.

## Order of work

1. The watcher and the word list, with ten lines.
2. The script that finds what is still English.
3. Menus and prompts, then shops, phone, jobs, then talk.
4. Fonts, then pictures of the longest lines.

## Faults and causes

| Fault | Cause |
|---|---|
| A prompt flickers between two languages | two files compare the text on the screen |
| One word in English inside a Hindi line | a pattern took a name it did not know |
| Boxes instead of letters | the font was cut down before the last line came |
| A woman speaks like a man | one form only |

## Check it

- [ ] A script opens every shop, garage page, phone page, side job and talk in every language and lists all words still in Latin letters
- [ ] Every spoken line once as a man, once as a woman
- [ ] Language changed with a panel open, and back
- [ ] Longest prompts in the smallest window
- [ ] Subtitle size and every other comfort setting tried in every language, not only in English
- [ ] Somebody who grew up with the language reads it. No script can tell whether a joke works

## In the Mumbai Dreams project

`src/19p_settings.js`: `tr`, `trL`, patterns `LINES_`, rules `TRX`, names `NAMED_`, watched panels `TRW.L`, `WORDS.show` for speech. Words, one line each `English|हिन्दी|मराठी`: `src/19p_words.js` (menus, HUD), `19p_words2.js` (shops, garage, phone, jobs, English speech), `19p_words3.js` (Hindi speech for Marathi readers and the other way round). Together 5,026 lines and 464 patterns; looking up a text never seen before costs about a tenth of a millisecond. After adding words run `build/fonts.py`, then `build/fonts_shops.py`. Tests: `build/t_lang.js`; `build/words_scan.js` lists the texts in a source file the list does not know.
