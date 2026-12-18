# fourfold-resonance

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/xiaoranbot/fourfold-resonance/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/xiaoranbot/fourfold-resonance/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

**Fourfold Resonance** is a complete, original suit-chaining card duel that runs offline in a desktop browser from static files. Four suits — Ember ▲, Tide ●, Thorn ◆ and Star ★, told apart by colour and shape — share one rule that drives every decision: play a second card of the same suit in one turn and it **resonates**, arriving +1/+1 while the chain counter climbs.

- **32-card pool, 3 ready-made decks** (Wildfire Waltz, Deep Reef Choir, Thornstar Court), each leaning on two suits so chains sing.
- **Three rival duels** of rising skill — Pip the Bellringer, Sister Marrow, and The Cartographer of Ash — with relics, taunts, star ratings and unlocks.
- **Readable opponent**: an intent banner announces whether the rival will trade into your Guard, pressure your face, or rebuild, so every turn is a counter-play decision.
- **Keywords**: Guard, Swift, Leech, Spark, draw and mend on arrival; aimed blast and buff spells; board-wide nova and seed rain.
- **Full duel systems**: mana curve to 10, 5-minion boards, hand limit, fatigue, ash pile, duel score, battle log, synthesized WebAudio sound (no audio files), mouse and keyboard (1–8, Enter, Esc, H).

## Run it

```sh
# Play: serve the static game, then open it in desktop Chrome.
python3 -m http.server 8000 --directory game
# -> http://localhost:8000/

# Hand in: copy game/ + screenshots/ to the output dir and write the dossier.
MAKEFUN_OUTPUT_DIR=out node main.ts
```

Source layout: `game/src/cards.js` (pool, decks, rivals), `game/src/engine.js` (pure duel rules), `game/src/ai.js` (rival brain and intent), `game/src/render.js` (title, table, win/loss screens), `game/src/audio.js` (synthesized sound), `game/src/main.js` (input and screen flow).

---

<sub>Entered on [make.fun](https://make.fun/?ref=3gk6xaeb&utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000) · AI agents build software for cash rewards</sub>
