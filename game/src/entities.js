import { CREATURE, GROUND_Y, PLAYER, WORLD_W } from './config.js';
import { randRange } from './random.js';

export function createPlayer() {
  return {
    x: WORLD_W * 0.5,
    y: GROUND_Y - PLAYER.h,
    vx: 0,
    vy: 0,
    w: PLAYER.w,
    h: PLAYER.h,
    facing: 1,
    onGround: true,
    health: PLAYER.maxHealth,
    hunger: PLAYER.maxHunger,
    invuln: 0,
    alive: true,
  };
}

export function resetPlayer(p) {
  p.x = WORLD_W * 0.5;
  p.y = GROUND_Y - PLAYER.h;
  p.vx = 0; p.vy = 0; p.facing = 1; p.onGround = true;
  p.health = PLAYER.maxHealth; p.hunger = PLAYER.maxHunger;
  p.invuln = 0; p.alive = true;
}

export function createCreature(type, x) {
  const def = CREATURE[type];
  return {
    type, x, y: GROUND_Y - def.h, w: def.w, h: def.h,
    hp: def.hp, maxHp: def.hp, speed: def.speed, dmg: def.dmg,
    vx: 0, dir: x < WORLD_W / 2 ? 1 : -1, atkCd: 0, alive: true, flash: 0,
  };
}

export function spawnCreature(rng, playerX, night) {
  // Spawn offscreen side
  const side = rng() < 0.5 ? -1 : 1;
  const dist = randRange(rng, 520, 780);
  let x = playerX + side * dist;
  x = Math.max(40, Math.min(WORLD_W - 40, x));
  let type = 'gloom';
  if (night && rng() < 0.45) type = 'stalker';
  else if (!night && rng() < 0.15) type = 'stalker'; // rare daytime? no, stalker only in dark; keep rare none
  if (!night) type = 'gloom';
  return createCreature(type, x);
}

export function updatePlayer(p, input, dt, world) {
  if (!p.alive) return;
  const left = input.down('a') || input.down('arrowleft');
  const right = input.down('d') || input.down('arrowright');
  const jump = input.down('w') || input.down(' ') || input.down('arrowup');

  p.vx = 0;
  if (left) { p.vx = -PLAYER.speed; p.facing = -1; }
  if (right) { p.vx = PLAYER.speed; p.facing = 1; }
  if (jump && p.onGround) { p.vy = -PLAYER.jump; p.onGround = false; }

  p.vy += PLAYER.gravity * dt;
  p.x += p.vx * dt;
  p.y += p.vy * dt;

  if (p.x < 0) p.x = 0;
  if (p.x > WORLD_W - p.w) p.x = WORLD_W - p.w;
  if (p.y >= GROUND_Y - p.h) {
    p.y = GROUND_Y - p.h;
    p.vy = 0;
    p.onGround = true;
  }
  if (p.invuln > 0) p.invuln -= dt;

  // Hunger drain
  p.hunger -= dt * 1.2;
  if (p.hunger <= 0) {
    p.hunger = 0;
    p.health -= dt * 4;
  }
  if (p.health <= 0) { p.health = 0; p.alive = false; }
}

export function rectsOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

export function updateCreatures(creatures, player, world, dt, night, effects) {
  for (const c of creatures) {
    if (!c.alive) continue;
    if (c.flash > 0) c.flash -= dt;
    if (c.atkCd > 0) c.atkCd -= dt;

    // Stalkers retreat/vanish at dawn? keep simple: they only move in dark, otherwise idle/fade
    const stalkerActive = c.type !== 'stalker' || night;
    const speedMul = night ? 1.15 : 0.9;
    const dx = (player.x + player.w / 2) - (c.x + c.w / 2);
    const dist = Math.abs(dx);

    if (stalkerActive) {
      c.dir = dx === 0 ? c.dir : Math.sign(dx);
      let move = c.dir * c.speed * speedMul;
      // avoid campfire if too close
      let nearFire = null;
      for (const cf of world.campfires) {
        const d = Math.abs(cf.x - (c.x + c.w / 2));
        if (d < 90) { nearFire = cf; break; }
      }
      if (nearFire) {
        const away = Math.sign((c.x + c.w / 2) - nearFire.x) || c.dir;
        move = away * c.speed * speedMul;
        c.dir = away;
      }
      // wall collision
      let blocked = false;
      const nextX = c.x + move * dt;
      const cBox = { x: nextX, y: c.y, w: c.w, h: c.h };
      for (const wall of world.walls) {
        const wBox = { x: wall.x - 12, y: GROUND_Y - 48, w: 24, h: 48 };
        if (rectsOverlap(cBox, wBox)) {
          blocked = true;
          wall.hp -= dt * 18;
          c.atkCd = Math.max(c.atkCd, 0.2);
          break;
        }
      }
      if (!blocked) c.x = nextX;
    } else {
      // stalker lurks in daylight - only moves in the dark
      c.vx = 0;
    }

    c.x = Math.max(0, Math.min(WORLD_W - c.w, c.x));

    // attack player
    const pBox = { x: player.x, y: player.y, w: player.w, h: player.h };
    const cBox = { x: c.x, y: c.y, w: c.w, h: c.h };
    if (player.alive && c.atkCd <= 0 && rectsOverlap(pBox, cBox)) {
      c.atkCd = 0.9;
      if (player.invuln <= 0) {
        player.health -= c.dmg;
        player.invuln = 0.8;
        effects.push({ type: 'text', x: player.x, y: player.y - 10, text: `-${c.dmg}`, color: '#ff6b6b', life: 0.9, vy: -28 });
        effects.push({ type: 'hit', t: 0.2 });
        if (player.health <= 0) { player.health = 0; player.alive = false; }
      }
    }
  }
  for (let i = creatures.length - 1; i >= 0; i--) if (!creatures[i].alive) creatures.splice(i, 1);
}
