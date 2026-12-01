import { DAY_LENGTH } from './config.js';
import { createCreature } from './entities.js';
import { addCampfire, addWall } from './world.js';

export function stageShot(name, state) {
  const { player, inv, dn, world, creatures, effects, weather } = state;
  creatures.length = 0;
  effects.length = 0;
  world.campfires.length = 0;
  world.walls.length = 0;
  player.x = world.width * 0.5;
  player.y = 560 - player.h;
  player.vx = 0; player.vy = 0; player.health = 100; player.hunger = 100; player.alive = true; player.invuln = 0;
  inv.slots.wood = 1; inv.slots.stone = 1; inv.slots.berry = 1; inv.slots.flare = 0;
  inv.selected = 0;
  state.gameOver = false;
  state.message = { text: '', t: 0, color: '#fff' };
  weather.type = 'clear'; weather.drops.length = 0; weather.banks.length = 0;

  if (name === 'start') {
    dn.day = 1; dn.t = DAY_LENGTH * 0.18; // dawn
    player.hunger = 86; player.health = 100;
    inv.slots.wood = 0; inv.slots.stone = 0; inv.slots.berry = 0; inv.slots.flare = 0;
    state.message = { text: 'Gather. Build. Survive the night.', t: 2, color: '#ffe8a3' };
  } else if (name === 'play') {
    dn.day = 2; dn.t = DAY_LENGTH * 0.62; // dusk
    player.x = world.width * 0.52;
    player.health = 76; player.hunger = 58;
    inv.slots.wood = 3; inv.slots.stone = 2; inv.slots.berry = 2; inv.slots.flare = 1;
    addCampfire(world, player.x + 60);
    world.campfires[0].life = 90;
    addWall(world, player.x - 120);
    creatures.push(createCreature('gloom', player.x + 220));
    creatures.push(createCreature('gloom', player.x - 320));
    weather.type = 'rain';
    for (let i = 0; i < 140; i++) weather.drops.push({ x: (i * 97) % 1280, y: (i * 53) % 720, vx: -40 });
    state.message = { text: 'Dusk falls. Keep the fire alive.', t: 2, color: '#ffd166' };
  } else if (name === 'night') {
    dn.day = 3; dn.t = DAY_LENGTH * 0.82; // night
    player.x = world.width * 0.5;
    player.health = 28; player.hunger = 34;
    inv.slots.wood = 1; inv.slots.stone = 0; inv.slots.berry = 1; inv.slots.flare = 1;
    addCampfire(world, player.x - 70);
    world.campfires[0].life = 55;
    const s = createCreature('stalker', player.x + 170);
    s.flash = 0.2;
    creatures.push(s);
    const g = createCreature('gloom', player.x - 260);
    creatures.push(g);
    weather.type = 'fog';
    for (let i=0;i<5;i++) weather.banks.push({ x: 120+i*240, y: 420 + (i%2)*30, r: 180 + i*20 });
    state.message = { text: 'The Stalker hunts in the dark!', t: 2, color: '#e879f9' };
  } else if (name === 'end') {
    dn.day = 4; dn.t = DAY_LENGTH * 0.22;
    player.health = 0; player.hunger = 12; player.alive = false;
    inv.slots.wood = 0; inv.slots.stone = 1; inv.slots.berry = 0; inv.slots.flare = 0;
    state.gameOver = true;
    creatures.push(createCreature('gloom', player.x + 120));
  } else {
    return stageShot('start', state);
  }
}
