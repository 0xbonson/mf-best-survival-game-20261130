import { GROUND_Y, WORLD_W } from './config.js';
import { randRange } from './random.js';

export function createWorld(rng) {
  const trees = [];
  const rocks = [];
  const bushes = [];
  const campfires = [];
  const walls = [];

  for (let i = 0; i < 28; i++) {
    trees.push({ x: randRange(rng, 80, WORLD_W - 80), hp: 3, alive: true, type: 'wood' });
  }
  for (let i = 0; i < 18; i++) {
    rocks.push({ x: randRange(rng, 120, WORLD_W - 120), hp: 3, alive: true, type: 'stone' });
  }
  for (let i = 0; i < 24; i++) {
    bushes.push({ x: randRange(rng, 60, WORLD_W - 60), hp: 1, alive: true, type: 'berry' });
  }

  const groundDecor = [];
  for (let i = 0; i < 80; i++) {
    groundDecor.push({ x: randRange(rng, 0, WORLD_W), h: randRange(rng, 4, 14), w: randRange(rng, 2, 5), c: rng() < 0.5 ? '#2f5d3a' : '#274d31' });
  }

  const hills = [];
  for (let i = 0; i < 8; i++) {
    hills.push({ x: randRange(rng, 0, WORLD_W), r: randRange(rng, 120, 260), y: randRange(rng, 280, 360), c: i % 2 ? '#213247' : '#1a2a3d' });
  }

  return { trees, rocks, bushes, campfires, walls, groundDecor, hills, width: WORLD_W, groundY: GROUND_Y };
}

export function resetResourceNodes(world, rng) {
  for (const n of world.trees) { n.alive = true; n.hp = 3; n.x = randRange(rng, 80, WORLD_W - 80); }
  for (const n of world.rocks) { n.alive = true; n.hp = 3; n.x = randRange(rng, 120, WORLD_W - 120); }
  for (const n of world.bushes) { n.alive = true; n.hp = 1; n.x = randRange(rng, 60, WORLD_W - 60); }
  world.campfires.length = 0;
  world.walls.length = 0;
}

export function respawnResources(world, rng, dt) {
  // slowly respawn depleted nodes so the run can continue
  for (const n of world.trees) if (!n.alive && rng() < dt * 0.01) { n.alive = true; n.hp = 3; n.x = randRange(rng, 80, WORLD_W - 80); }
  for (const n of world.rocks) if (!n.alive && rng() < dt * 0.008) { n.alive = true; n.hp = 3; n.x = randRange(rng, 120, WORLD_W - 120); }
  for (const n of world.bushes) if (!n.alive && rng() < dt * 0.03) { n.alive = true; n.hp = 1; n.x = randRange(rng, 60, WORLD_W - 60); }
}

export function nearbyNode(world, x, radius = 44) {
  const groups = [world.bushes, world.trees, world.rocks];
  let best = null;
  let bestD = radius;
  for (const g of groups) {
    for (const n of g) {
      if (!n.alive) continue;
      const d = Math.abs(n.x - x);
      if (d < bestD) { bestD = d; best = n; }
    }
  }
  return best;
}

export function addCampfire(world, x) {
  world.campfires.push({ x, t: 0, life: 120 });
}

export function addWall(world, x) {
  world.walls.push({ x, hp: 60 });
}

export function updateStructures(world, dt) {
  for (const c of world.campfires) c.t += dt;
  // campfires expire slowly? keep them for run; life can drain
  for (let i = world.campfires.length - 1; i >= 0; i--) {
    world.campfires[i].life -= dt;
    if (world.campfires[i].life <= 0) world.campfires.splice(i, 1);
  }
  for (let i = world.walls.length - 1; i >= 0; i--) {
    if (world.walls[i].hp <= 0) world.walls.splice(i, 1);
  }
}

export function nearestCampfire(world, x) {
  let best = null;
  let bestD = Infinity;
  for (const c of world.campfires) {
    const d = Math.abs(c.x - x);
    if (d < bestD) { bestD = d; best = c; }
  }
  return best ? { campfire: best, dist: bestD } : null;
}
