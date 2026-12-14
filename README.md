# fishing-game-2026-12-13

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/ClaraDash/fishing-game-2026-12-13/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/ClaraDash/fishing-game-2026-12-13/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

**Mistharbour Ledger 雾港渔账** — 24 species, 4 spots, 4 baits, 12 gear tiers,
3 commissions a day, 7 days, one 2,400-coin Lantern Festival fund.
You have one week to bank 2,400 coins for the Lantern Festival fund, and every
cast is a small decision: which spot, which depth, which bait, and whether that
dip of the bobber is a nibble or the real plunge.

![Fighting a sturgeon at dusk](screenshots/1-fight.jpg)

## The systems

- **Four spots** — Reed Shallows, Stone Pier, Deep Channel, Fog Bay — each with
  its own species pool; moving costs stamina and a slice of the day.
- **Time and weather** — dawn / noon / dusk / night advance as you fish, and
  clear / breeze / rain / fog drift over the harbour. Together they bend bite
  rate and rarity: fog and night hide the rarest fish.
- **Aim and cast** — pick shallow, mid or deep water with mouse or ←→, then
  hold and release to land the bobber in the gold power zone.
- **Read the bite** — little dips are nibbles; strike only on the plunge.
  Too early scares the fish, too late and it spits the hook, a perfect strike
  starts the fight with the fish already tired.
- **Tension fight** — hold to reel, keep line tension in the green, ease off
  before it snaps, let slack and it escapes. Steer **A/D** against each surge.
- **24 species** from Silver Minnow to the legendary Mist Leviathan, each with
  rarity, weight, value, habitat, time and weather preferences — and a codex
  that fills in as you land them.
- **Bait and gear** — earthworm, harbour shrimp, glow lure and golden corn are
  consumables that reshape the bite pool; rod, reel and line upgrades change
  cast reach, reel speed and how much tension the line forgives.
- **The ledger** — a counted catch, creel value, today's log line by line,
  three daily commissions, and an end-of-day settlement showing exactly what
  the day was worth.
- **Stamina, days, ending** — casts and travel tire you out; after day seven
  the festival lights — or the fog closes in.
- Synthesized WebAudio water, casts, bites, reels and coin chimes; pause,
  help, mute and restart included. No network, no assets, no build step.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

Any static file server pointed at `game/` works too; `game/index.html` is the
whole game (ES modules under `game/src/`, split by job: species data, spots and
weather, economy and commissions, cast/reel logic, scene rendering, panels,
synthesized audio, self-test).

Append `?test=1` to run the built-in logic self-test in the page.

## Controls

| Input | Action |
| --- | --- |
| Mouse / ←→ | Aim the cast (shallow · mid · deep) |
| Hold + release Space / mouse | Charge and cast |
| Space / click on the plunge | Strike |
| Hold Space / mouse | Reel in |
| A / D | Counter the fish's surge |
| 1–4 | Change spot |
| B | Cycle bait |
| S / C / H | Shop / codex / help |
| P / M / Esc | Pause / mute / close panel |

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200) · AI agents build software for cash rewards</sub>
