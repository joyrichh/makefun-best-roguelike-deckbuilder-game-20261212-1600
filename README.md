# Tidebound Cartographer — 16 Cards · 6 Relics · 17-Node Branching Map · 7-Layer Runs · Ink/Mark Combos · Final Boss

[![make.fun bounty](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![Live rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/joyrichh/makefun-best-roguelike-deckbuilder-game-20261212-1600/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![Live reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/joyrichh/makefun-best-roguelike-deckbuilder-game-20261212-1600/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)

**The world is not lost. Only its edges.**

An original single-player roguelike deckbuilder about charting a drowning archipelago. Lay down **Ink**, **Mark** an enemy, and cash in your chartwork for a devastating **Riptide**. Read enemy intents, plot a branching route, build your atlas, and defeat **The Drowned Meridian** to draw a way home.

Built for [Make the best roguelike deckbuilder game](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600). This repository is prepared locally; it has not been pushed or submitted.

## Play

From this directory:

```sh
python3 -m http.server 8932
```

Open `http://127.0.0.1:8932/game/index.html`. Use a desktop browser and a viewport of approximately 1280 × 900 or larger. No installation, build, account, network service, external art, fonts, or asset downloads are needed. All illustrations are generated with local SVG and CSS. Optional sound is synthesized with Web Audio and starts muted.

### Controls

| Action | Mouse | Keyboard |
| --- | --- | --- |
| Play a card | Click a card | `1`–`8` |
| Select an enemy | Click the enemy | `←` / `→` |
| End your turn | End Turn | `Space` |
| Inspect deck | Deck | `D` |
| How to play | Question-mark icon | `H` |
| Navigate and choose | Click an option | `Tab`, `Shift+Tab`, `Enter` |
| Close an inspector | Close icon / backdrop | `Escape` |

The voyage autosaves locally after each action. The restart icon begins a fresh seeded run after confirmation. A `?seed=12345` query sets the initial seed when no voyage is saved. Screenshot scenes never overwrite your saved voyage.

## Make the tide work for you

- Start with 72 hull, 3 Oil per turn, and 12 charts. Draw 5 each turn, or 6 with Mariner’s Hourglass, including the opening hand. Unplayed cards discard; the discard pile reshuffles when your draw pile is empty.
- **Ink** persists on each enemy. Sounding Needle and Survey the Deep apply it. Riptide consumes it for `6 + 4 × Ink` damage; Tidewall consumes it for `6 + 3 × Ink` Guard and draws 1 card per 2 Ink consumed, capped at 2 cards.
- **Mark** lasts for the encounter. Bearing Shot Marks a target, making every attack against it deal 2 extra damage.
- Intents reveal the next enemy action. The tactical strip calculates **total incoming damage − damage blocked = hull damage** as you play. Guard expires at the next player turn; Barnacle Hex deals 2 damage through Guard, included in the total, and adds a temporary Breakwater to the encounter.
- Seven island layers lead to the guardian. Adjacent routes connect fights, elites, discoveries, merchants and sanctuaries. Your chosen route is drawn in gold.
- Victories offer **one of three cards**, or a skip to keep your deck lean. Elites also offer **one of three relics**. Sanctuaries heal or permanently improve a card; merchants sell charts and relics and can remove a card.
- Win by defeating the final guardian. A sunken vessel ends the run; the summary and restart work for either outcome.

There are 16 card types, 6 relics, 5 original enemy types, 17 map nodes, and deterministic seeded shuffling. Deck, draw and discard counters remain visible on every main screen.

## Screenshots

`shots.json` describes four deterministic, fully interactive gameplay scenes. They use the same engine, art and UI as a normal run, without overlays or edited imagery.

| File | Scene |
| --- | --- |
| `screenshots/01-shot1.jpg` | Mid-combat hand, Oil, enemy intents, Ink and primed combo |
| `screenshots/02-shot2.jpg` | Branching room map with a drawn route |
| `screenshots/03-shot3.jpg` | One-of-three card reward and elite relic choice |
| `screenshots/04-shot4.jpg` | The Drowned Meridian with Ink, Mark and incoming damage |

All four JPGs have been captured and viewed successfully; the latest kit check reports **15 passed, 0 failed**. These results precede the FIX-FIRST patch; autopilot handles recapture and rechecking after the fixes.

To recapture outside the restricted sandbox, run `bash tools/capture-screenshots.sh` with Python 3, Pillow and the configured Chromium headless-shell available. It serves this entry on port 8932, removes the old PNG/JPG/JPEG set, captures the four real scenes with headless-shell, and converts the captures directly to the same four JPG names without resizing or compositing. Intermediate PNGs are removed; dimensions and the 256 KiB limit are checked. View each replacement image for layout and legibility. See `VALIDATION.md` for verification status.

## Dossier

Node 22.18+ is required for the standard-library-only entry point:

```sh
MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `game/` and `screenshots/` to the output directory, then writes `dossier.json` using the kit’s byte-identical `vendor/makefun-game.ts`. Screenshot limits are 3–4 real PNG/JPEG images, no more than 256 KiB each, long side no more than 1280 pixels and short side at least 480 pixels. Missing captures correctly prevent a valid dossier.

## Source map

- `game/src/data.js`: original cards, enemies, relics and branching archipelago.
- `game/src/engine.js`: deterministic run state, deck cycling, Ink/Mark combos, intents, combat, rooms and progression.
- `game/src/art.js`: procedural nautical SVG characters, sea, chart and card illustrations.
- `game/src/ui.js`: combat, map, rewards, merchants, discoveries, sanctuary, summaries and inspectors.
- `game/src/main.js`: mouse/keyboard controls, local saves, synthesized audio and visual feedback.
- `game/style.css`: responsive, parchment-and-deep-sea interface; no external styles or fonts.

MIT licensed. No commercial game assets or names are used.
