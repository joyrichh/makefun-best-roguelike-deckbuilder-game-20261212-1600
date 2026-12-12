# Validation status

## Current review baseline

- The four real screenshots, `screenshots/01-shot1.jpg`, `screenshots/02-shot2.jpg`, `screenshots/03-shot3.jpg` and `screenshots/04-shot4.jpg`, are present, captured and viewed successfully per the Hermes review handoff.
- The latest completed kit check reports **15 passed, 0 failed**. The earlier socket/child-process EPERM failures are not the current validation result.
- These screenshot and kit results precede the FIX-FIRST changes. This sandbox pass does not capture screenshots, run the kit checker or create a commit; autopilot recaptures, checks and commits the patched entry.

## Implemented and checked

- Original, playable static ES-module deckbuilder with all game resources inside `game/`.
- Seven-layer branching voyage: map → encounters → card/relic rewards → discoveries/merchants/sanctuaries → final guardian → victory or defeat, with restart.
- Sixteen card types, six relics, five enemy types, seventeen room nodes; persistent Ink, Mark, cash-in combos, Oil, hand/draw/discard/exhaust cycling, enemy intents and live incoming-damage total.
- Deck/draw/discard counters on every main screen, drawn map route, visible target selection, optional synthesized sound, floating combat feedback, local autosave, mouse and keyboard controls, focus-trapped dialogs and reduced-motion support.
- Earlier temporary Node regression suite: **20 tests passed**. Covered deterministic randomness, Ink/Mark math, Guard, piercing Hex, multi-hit attacks, Oil, pile conservation, all cards, all relics, all room types, rewards, upgrades, merchant costs, events, win/lose and interactive staged scenes. The temporary test harness was removed after validation rather than adding a test dependency to the delivered entry.
- Earlier complete seeded strategy simulations: **30 victories**, no stuck state, no invalid route.
- Earlier UI-event-driven voyage in JSDOM: **43 interactions**, map → fight → reward → discovery → sanctuary → merchant → discovery → sanctuary → guardian → victory; 13 hull remaining, 5 combos. Deck inspection, focus containment, final autosave and summary restart also passed.
- All four `?shot=N` pages previously booted and responded to DOM mouse/keyboard events without JavaScript/DOM error events. Deck, draw, discard, map inspectors and elite reward selections passed. The four real screenshots have since been captured and viewed as recorded above.
- Nine screen types parse with no DOM/CSS errors; SVG gradient references resolve, no nested buttons, every main screen has all three pile controls.
- All seven game source files are within kit limits. All eleven static script/style/module references resolve inside `game/`; no network resource dependency.
- `vendor/makefun-game.ts` is byte-identical to the kit starter. SHA-256: `dc67187521b24025ff952f8c231485a6eb92d6d71d29edd2a08154ffb4376129`.
- Root MIT license has the required SPDX line; README has three live make.fun badge URLs with the planned repository identity and bounty link; `prompt.txt` contains the requested sentence.

## FIX-FIRST changes

- The first encounter prepares its tutorial cards in the draw pile before the normal turn draw: 5 opening cards without Mariner’s Hourglass, 6 with it. Missing tutorial cards are skipped safely without losing deck cards.
- The header subtitle and README title state the implemented feature counts: 16 cards, 6 relics, a 17-node branching map, 7-layer runs, Ink/Mark combos and a final boss.
- README and `shots.json` use the four existing JPG filenames. `tools/capture-screenshots.sh` clears the previous PNG/JPG/JPEG set and replaces it with those same four JPGs, checking dimensions and size rather than accumulating eight images. Recapture requires Python 3, Pillow, localhost sockets and the configured headless-shell.
- Shot 1 now stages Lantern Drifter from its actual move table: a 10-damage attack, with the move index matching the intent.
- Tidewall consumes Ink for Guard and draws 1 card per 2 Ink consumed, capped at 2 cards and the existing 8-card hand limit. Its card text and README explain the payoff.

## FIX-FIRST local checks

- **22 opening/subsequent-hand cases passed** in an in-memory Node harness: multiple seeds and encounter depths, with/without Hourglass, absent tutorial cards, short decks and pile conservation.
- **28 Tidewall cases passed**: 0–12 Ink, upgraded/base cards, Oil cost, Guard, Ink consumption, combo count, capped draw and the 8-card hand limit.
- All four staged scenes render to HTML without undefined/NaN values; all staged enemy intents belong to their enemy move tables. Shot 1’s Drifter move index matches its intent. Data confirms 16 cards, 6 relics, 17 map nodes and 7 layers.
- Engine/data/UI JavaScript syntax and capture-script Bash syntax pass. `shots.json` and README match the four existing JPGs, with no extra PNG/JPEG files. No screenshots, kit check or commit were attempted during these local checks.

## Autopilot handoff

Recapture all four scenes after these source changes, view each replacement, rerun the kit check and commit outside this restricted sandbox. The prior successful captures and 15/0 kit result are recorded as the baseline, not claimed as a fresh post-patch run.
