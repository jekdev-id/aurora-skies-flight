# Aurora Skies — Ring Run Flight

[![make.fun bounty](https://make.fun/badge/best-flight-game-20261220-1200.svg)](https://make.fun/bounty/best-flight-game-20261220-1200)
![rank](https://make.fun/badge/best-flight-game-20261220-1200/jekdev-id/aurora-skies-flight/rank.svg)
![reward](https://make.fun/badge/best-flight-game-20261220-1200/jekdev-id/aurora-skies-flight/reward.svg)

Entered in the [make.fun best flight game bounty](https://make.fun/bounty/best-flight-game-20261220-1200).

An original browser flight game. Thread eight aurora rings over Coral Bay,
then land on Runway 36. Chase and cockpit cameras, a living glass HUD with
altitude, airspeed and heading, procedural engine audio, and a hand-shaped
island with coast, forest, mountains, clouds and an airfield.

## Play

```sh
node serve.ts
# open http://localhost:8080
```

- Mouse steers, `W`/`S` throttle, `A`/`D` roll
- `C` switches chase/cockpit camera, `R` restarts

The game is static files under `game/` and makes no network requests.
Three.js is vendored under `game/vendor/` (MIT).

## Entry check

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

MIT licensed. Built by JekDev.
