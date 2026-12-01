# Emberwild

A small browser survival game for the make.fun `best-survival-game-20261130-2200` bounty.

## Play

```bash
node serve.ts --port 8080
# open http://localhost:8080/
```

## Controls

- A/D or Arrow keys: move
- W/Space/Up: jump (Space also gathers when near a resource)
- E: gather wood, stone, or berries
- F: build campfire (costs 2 wood)
- G: build wall (costs 2 stone)
- 1-4: select inventory slot
- Q: use selected item (berry heals, flare scares stalkers)
- C or Q on wood/stone: craft flare (1 wood + 1 stone)
- M: mute/unmute sound
- Enter: restart after game over

## Shot scenes

- `?shot=start&seed=7` - dawn, full HUD, fresh world
- `?shot=play&seed=7` - dusk, campfire/wall built, inventory stocked, Gloom approaching
- `?shot=night&seed=7` - night, Stalker closing in, low health
- `?shot=end&seed=7` - game over, nights survived
