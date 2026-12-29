---
name: settings-menu
description: "Use to design or repair a full-screen settings menu of a game: pages, rows, previews, costs, presets, key changes, controller page, test drive, or when settings are hard to read or find."
---

# A settings menu people like to open

It is the first screen a careful player judges. It has to answer three questions without a manual: what is this, what does it do to my picture, what does it cost me.

## Layout

- Three columns: pages with icons (15%), rows (40%), and one large panel (35%) with a picture, one or two plain sentences, the standard value and the cost. A strip at the foot shows the keys of the device in hand.
- Measure everything in one unit: the smaller of width/1600 and height/900. Row names 21 units, explanations 19, rows 58 high. That reads from two metres.
- One row is one unit of focus, not each button in it. Up and down change the row, left and right change the value, shoulder buttons or Q and E change the page, Esc goes back in one step. The mouse moves the same focus.
- The focused row turns light with dark letters. An outline alone is lost on a television.
- Put the game's own hand into it. Here a taxi drives along the slider and the signs look like shop boards.

## Rows

- Few kinds: stepper with small marks, switch, slider with a number, button, key. Each knows its value, its standard, how to set it, what it costs and which picture belongs to it. Pages are then only lists.
- What equals the standard is not stored. It follows the game when a better standard is found.
- Mark changed rows, count them per page, offer the way back per row, per page and for everything.
- A row that cannot be used stays visible, pale, and says why when it is pressed.
- When a key is given away, say both halves: "Horn is now on G. Put down is now on H."

## Pictures

- Best proof: the same moment drawn twice, once without and once with the value, with a line between them. Wait 0.4 seconds after the focus rests, so running through the list costs nothing. Draw the player's own value last: it stays on the screen.
- A menu in a pause needs one picture when it opens and one after each change, none in between.
- For the size of the display, copy the real one and scale the copy. It can never be wrong.
- Crowd and traffic: dots and cars on a real street plan show "how many" better than any view.
- Controller: read the hardware before swapping and dead zone, or the test shows what the game made of it.

## Values

- Presets write a base, single values lie on top in a small list of their own. Then an automatic step down keeps what the player chose, and a preset clears it.
- Heavy changes wait until the hand rests (0.2 seconds). If one holds the picture, say "One moment" before, not after.
- When the size of the picture changes, keep the old shaders until the new ones are in use. Otherwise the same code is compiled again every time.
- Changing the preset must not touch the clock, the weather or the place.
- After a lost graphics card, start one step lower and drop the player's extra values, or it happens again.

## Test drive

Begin with the present preset. Wait until the pictures come evenly: a new preset builds its shaders first. Measure six seconds, go up while it is smooth, down until it is. Smooth means 93% of the goal, and 95 of 100 pictures within 1.7 beats. A steady slower beat is the screen's limit, not a weak card.

## Faults and causes

- Whole rows look like buttons: a class name of the rows means something else on the page.
- Nothing happens on the title page: the comparison asks "is the game running".
- The list jumps back to the top: the scroll position was read after the rows had been replaced.
- Settings of last week are gone: a default was written over a stored value at the start.

## Check list

Every row changes and comes back; old settings are read, shown and left alone when the menu only opens; keys, mouse and controller reach everything; longest language fits; no text without a translation; closing returns to where you came from.

## In the Mumbai Dreams project

``, source in `src/`: `19s_effects.js` (what values do), `19sa_menu.js` (menu), `19sb_pages.js` (ten pages), `19sc_preview.js` (pictures, controller, keyboard, test drive). New rows from other files: `SETP.drop.pic.push(segRow(...))`. Tests: `build/t_menu.js`, pictures: `build/s90_settings.js`.
