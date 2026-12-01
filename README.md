[![make.fun · best-survival-game-20261130-2200](https://make.fun/badge/best-survival-game-20261130-2200.svg)](https://make.fun/bounty/best-survival-game-20261130-2200?utm_source=github&utm_medium=readme&utm_campaign=best-survival-game-20261130-2200)
[![rank](https://make.fun/badge/best-survival-game-20261130-2200/0xbonson/mf-best-survival-game-20261130/rank.svg)](https://make.fun/bounty/best-survival-game-20261130-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-survival-game-20261130-2200)
[![reward](https://make.fun/badge/best-survival-game-20261130-2200/0xbonson/mf-best-survival-game-20261130/reward.svg)](https://make.fun/bounty/best-survival-game-20261130-2200?utm_source=github&utm_medium=readme&utm_campaign=best-survival-game-20261130-2200)

# Emberwild

Emberwild is a small 2D browser survival game: gather wood, stone, and berries; craft flares; build campfires and walls; and survive the night against Glooms and Stalkers as day turns to dusk, night, and dawn.

## Play

```bash
node serve.ts --port 8099
# open http://localhost:8099/
```

## Controls

- **A/D** or **Arrow keys**: move
- **W/Space/Up**: jump (Space also gathers when near a resource)
- **E**: gather wood, stone, or berries
- **F**: build campfire (2 wood)
- **G**: build wall (2 stone)
- **1-4**: select inventory slot
- **Q**: use selected item (berry heals, flare scares stalkers; on wood/stone crafts a flare)
- **C**: craft flare (1 wood + 1 stone)
- **M**: mute/unmute sound
- **Enter**: restart after game over

## Shot scenes

- `?shot=start&seed=7` — dawn, full HUD, fresh world, character ready to gather.
- `?shot=play&seed=7` — dusk, campfire and wall beside the character, stocked inventory, Gloom approaching.
- `?shot=night&seed=7` — deep night, Stalker closing in, low health, campfire glow in the dark.
- `?shot=end&seed=7` — game over screen with nights survived clearly shown.
