# Before the Adhan

![The caretaker calls the adhan from a minaret of the Süleymaniye Mosque at sunset](itch/screenshot-4-minaret.png)

A calm 2D pixel-art browser game. You are a young caretaker (khadim) getting a famous mosque ready before the call to prayer: roll out the prayer rugs in straight rows (saffs), light the lamps, prepare the wudu area and tidy the shoes. When everything is ready, climb the minaret before the time for prayer arrives.

There is no combat, no score and no harsh failure. If time runs out, the game says "Let's try again." and gently restarts the mosque.

## The six mosques

| # | Mosque | Prayer | What is different |
|---|--------|--------|-------------------|
| 1 | Sixty Dome Mosque, Bagerhat, Bangladesh | Maghrib | Monsoon rain makes the stones by the entrance slippery. |
| 2 | Pattani Central Mosque, Pattani, Thailand | Asr | Monsoon gusts blow leaves into the reflecting pool and push rugs out of line. |
| 3 | Süleymaniye Mosque, Istanbul, Türkiye | Maghrib | A vast hall with many more lamps to light before sunset over the water. |
| 4 | Great Mosque of Córdoba, al-Andalus (10th century) | Isha | A forest of columns and red-and-white arches to weave through. |
| 5 | Badshahi Mosque, Lahore, Pakistan | Asr | Dusty gusts push the courtyard rugs. Each one you straighten is weighed down with stones and stays put. |
| 6 | Masjid an-Nabawi, Madinah, Saudi Arabia | Fajr | The last level: fewer tasks and a gentle pace. The great umbrellas open as dawn comes. |

Each mosque unlocks the next. After the minaret, a short card gives one or two sentences of history about the building.

## Controls

| Action | Keyboard | Touch / mouse |
|--------|----------|---------------|
| Move | WASD or arrow keys | On-screen D-pad (bottom left) |
| Interact (pick up, place, light, pour, climb) | E, Space or Enter | The E button (bottom right) |
| Pause | Esc or P | Pause icon (top right) |
| Sound on/off | M | Speaker icon (top right) |

The on-screen buttons appear automatically on touch devices.

## How to play

The checklist in the top-left corner shows what is left:

- **Rugs**: take a rolled rug from the pile, carry it to a glowing outline and press E to unroll it. A gold line appears under a row when the saff is straight. If something knocks a rug out of line, walk up to it and press E to straighten it.
- **Lamps**: walk up to each lamp and press E.
- **Wudu**: depending on the mosque, fill a bucket at the water source and pour it into the basin, or open the taps.
- **Shoes**: pick up scattered pairs (you can carry up to three) and put them in a rack.
- **Minaret**: once everything is done, the minaret door glows. Climb it to call the adhan.

The sky and the clock in the top-right corner show how much time is left.

## Run it locally

It is a static site with no dependencies and no build step needed to play.

- **Quickest:** open `index.html` in a browser (the scripts are plain classic scripts, so this works from `file://`).
- **Local server** (closer to how itch.io serves it):

  ```bash
  python3 -m http.server 8000
  ```

  Then open http://localhost:8000.

## Build the itch.io zip

Needs Node.js (any recent version). No packages to install.

```bash
npm run build
```

This writes `before-the-adhan.zip` with `index.html` at the root of the zip. It includes `index.html`, `css/`, `js/` and `assets/`. It leaves out `tools/`, dotfiles and this README.

## Upload to itch.io

1. Go to https://itch.io/game/new.
2. Set **Kind of project** to **HTML**.
3. Under **Uploads**, upload `before-the-adhan.zip` and tick **This file will be played in the browser**.
4. Under **Embed options**, set the viewport to **960 × 540**. Tick **Fullscreen button**. Tick **Mobile friendly** with **Landscape** orientation if you want phone players.
5. Fill in the page (title, description, screenshots), choose who can see it, and save. Use **View page** to test it in the browser before making it public.

The game renders at 320 × 180 and scales up in whole steps with sharp pixels, so 960 × 540 (exactly 3×) looks crisp.

## The adhan sound

The adhan recording is `assets/adhan.mp3` (see `CREDITS.md` for its source). It starts when the caretaker reaches the top of the minaret and keeps playing while the worshippers gather and the history card is shown. On the last level it carries on into the closing screen. It fades out gently when you return to the level select or title screen. The ambience is lowered while it plays, and the sound toggle mutes it too.

To use a different recording, replace `assets/adhan.mp3` with another MP3 of the same name and update `CREDITS.md`. If the file is removed, the ending is silent apart from ambience, and the browser console shows a harmless "404 (File not found)" for `assets/adhan.mp3`.

## History notes

The end-of-level history sentences are in `history` in each `js/levels/levelN.js` file. They were written to stay general and factual. Please check them yourself before publishing.

## Saving

Progress (unlocked mosques, completed mosques, sound setting) is stored in the browser's `localStorage` under the key `beforeTheAdhan.v1`. If storage is blocked, the game still runs; it just won't remember progress. To reset, clear site data for the page.

## Project layout

```
index.html          entry point (320 × 180 canvas + touch controls)
css/style.css       full-screen centring, pixel-perfect scaling, touch buttons
js/core.js          shared helpers, drawing primitives, save data
js/font.js          hand-made 5 × 7 pixel font
js/audio.js         Web Audio ambience and sound effects (all synthesized)
js/input.js         keyboard, mouse and touch input
js/sprites.js       caretaker, worshippers, items, icons, flags, light sprites
js/art.js           arches, domes, minarets, floors, lamps, trees
js/world.js         level runtime: map, objects, player, tasks, weather, lighting, HUD
js/levels/level1-6.js   the six mosques (map, objects, palette, sky, history)
js/scenes.js        title, level select, play, minaret ending, history card, finale
js/main.js          boot and main loop
tools/dev-harness.js    developer test harness (not shipped)
itch/               itch.io cover, screenshots and page text (not shipped)
build.js            makes before-the-adhan.zip
```

### Developer test harness

In the browser console on a local server:

```js
var s = document.createElement('script'); s.src = 'tools/dev-harness.js'; document.body.appendChild(s);
BTA_TEST.reach(0)  // checks every task in level 0 can be reached
BTA_TEST.solve(0)  // completes level 0 through the real interaction code
```
