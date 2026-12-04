# Word Café ☕

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/hiyamahym-web/word-cafe-fuwa/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/hiyamahym-web/word-cafe-fuwa/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

A tiny browser word game: run a café where every dish is a word.

Customers walk in and order a dish. Plate its letters in the right order —
click the letter tiles (or type) — before the customer's patience runs
out. Fast, flawless service builds your ⭐ combo and earns bigger tips.

## The twists

- **📸 Picture orders** show only the dish, never the word: spell it from memory.
- **⏰ Rush orders** drain patience fast but pay double tips.
- **Decoy letters** sneak onto the counter, and one wrong tile breaks your combo.
- Words get longer as the day heats up, from TEA to PANCAKE.
- Three customers walking out hungry means closing time. What's your café rank?

## Play

Open `game/index.html` in a desktop browser — no build step, no network,
no sound. Mouse or keyboard.

For local development, `node serve.ts` serves the game at
http://localhost:8080, and `?shot=start|play|end&seed=1` stages the fixed
scenes used for the screenshots in `screenshots/`.

## Handing it in

`node main.ts` copies `game/` and `screenshots/` to `/output` (or
`$MAKEFUN_OUTPUT_DIR`) and writes the `dossier.json` summary with the
vendored make.fun library in `vendor/`.

## License

MIT — see `LICENSE`.
