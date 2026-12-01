import { DAY_LENGTH, GROUND_Y, H, W } from './config.js';
import { createAudio } from './audio.js';
import { createDayNight, dayPhase, isNight, updateDayNight } from './daynight.js';
import { createCreature, createPlayer, resetPlayer, updateCreatures, updatePlayer } from './entities.js';
import { drawFx, drawOverlay, drawThreatWarnings, drawHud } from './hud.js';
import { createInput } from './input.js';
import { addItem, canCraftFlare, createInventory, hasCost, payCost } from './inventory.js';
import { makeRng, randRange } from './random.js';
import { createCamera, drawBackground, drawNightLight, drawPlayer, drawWeather, drawWorld, drawCreatures, updateCamera, worldToScreen } from './render.js';
import { stageShot } from './shots.js';
import { addCampfire, addWall, createWorld, nearbyNode, resetResourceNodes, respawnResources, updateStructures } from './world.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const input = createInput();
const audio = createAudio();

const params = new URLSearchParams(location.search);
const shotName = params.get('shot');
const seed = Number(params.get('seed') || 7) || 7;
let rng = makeRng(seed);

const world = createWorld(rng);
const player = createPlayer();
const inv = createInventory();
const dn = createDayNight();
const cam = createCamera();
const creatures = [];
const effects = [];
const weather = { type: 'clear', drops: [], banks: [], t: 0 };

const state = { player, inv, dn, world, creatures, effects, weather, gameOver: false, message: { text: '', t: 0, color: '#fff' }, muted: true, nightsSurvived: 0, shake: 0 };

function resetGame() {
  rng = makeRng(seed + ((Math.random() * 1000) | 0));
  resetResourceNodes(world, makeRng(seed));
  resetPlayer(player);
  inv.slots.wood = 0; inv.slots.stone = 0; inv.slots.berry = 2; inv.slots.flare = 0;
  inv.selected = 2;
  dn.day = 1; dn.t = DAY_LENGTH * 0.2;
  creatures.length = 0; effects.length = 0;
  state.gameOver = false; state.shake = 0; state.nightsSurvived = 0;
  state.message = { text: 'Dawn breaks. Gather supplies before night.', t: 3, color: '#ffe8a3' };
  weather.type = 'clear'; weather.drops.length = 0; weather.banks.length = 0; weather.t = 0;
}

function msg(text, color = '#fff', t = 1.5) {
  state.message.text = text; state.message.color = color; state.message.t = t;
}

function addText(x, y, text, color = '#fff') {
  effects.push({ type: 'text', x, y, text, color, life: 1.1, vy: -30 });
}
function addRing(x, y, color = '#fff') {
  effects.push({ type: 'ring', x, y, r: 8, life: 0.6, color });
}

function spawnLogic(dt) {
  state.spawnT = (state.spawnT || 0) - dt;
  if (state.spawnT > 0) return;
  const night = isNight(dn);
  const base = night ? 2.8 : 7.5;
  state.spawnT = base + randRange(rng, -0.8, 1.2);
  const cap = night ? 6 : 3;
  if (creatures.length >= cap) return;
  const c = spawnCreatureSafe(night);
  if (c) creatures.push(c);
}

function spawnCreatureSafe(night) {
  const side = rng() < 0.5 ? -1 : 1;
  const dist = randRange(rng, 500, 760);
  let x = player.x + side * dist;
  x = Math.max(40, Math.min(world.width - 40, x));
  let type = 'gloom';
  if (night) type = rng() < 0.45 ? 'stalker' : 'gloom';
  const c = createCreature(type, x);
  // keep stalkers only at night feel; if somehow day, make gloom
  if (!night) c.type = 'gloom';
  return c;
}

function updateWeather(dt) {
  weather.t -= dt;
  if (weather.t <= 0) {
    weather.t = randRange(rng, 18, 35);
    const roll = rng();
    if (roll < 0.33) {
      weather.type = 'rain';
      weather.drops = Array.from({ length: 120 }, () => ({ x: randRange(rng, 0, W), y: randRange(rng, 0, H), vx: -50 + rng()*20 }));
      weather.banks.length = 0;
    } else if (roll < 0.55) {
      weather.type = 'fog';
      weather.drops.length = 0;
      weather.banks = Array.from({ length: 5 }, (_, i) => ({ x: 100 + i * 260 + randRange(rng,-30,30), y: 410 + randRange(rng,-20,30), r: 160 + randRange(rng,0,60) }));
    } else {
      weather.type = 'clear'; weather.drops.length = 0; weather.banks.length = 0;
    }
  }
  if (weather.type === 'rain') {
    for (const d of weather.drops) {
      d.x += d.vx * dt; d.y += 520 * dt;
      if (d.y > H + 10) { d.y = -10; d.x = randRange(rng, 0, W); }
      if (d.x < -10) d.x = W + 10;
    }
  } else if (weather.type === 'fog') {
    for (const b of weather.banks) { b.x += 6 * dt; if (b.x - b.r > W + 100) b.x = -b.r - 100; }
  }
}

function handleActions() {
  if (input.consume('m')) { state.muted = audio.toggle(); audio.unlock(); }
  if (state.gameOver) {
    if (input.consume('enter')) resetGame();
    return;
  }
  for (let i = 1; i <= 4; i++) if (input.consume(String(i))) inv.selected = i - 1;
  if (input.consume('e')) tryGather();
  if (input.consume(' ')) { const n = nearbyNode(world, player.x + player.w / 2, 56); if (n) tryGather(); }
  if (input.consume('f')) tryCampfire();
  if (input.consume('g')) tryWall();
  if (input.consume('q')) tryUse();
  if (input.consume('c')) craftFlare();
}

function craftFlare() {
  if (canCraftFlare(inv)) {
    payCost(inv, { wood: 1, stone: 1 });
    addItem(inv, 'flare', 1);
    audio.craft();
    msg('Crafted 1 flare (cost 1 wood + 1 stone)', '#ffd166');
    addText(player.x, player.y - 14, '+1 flare', '#ffd166');
  } else {
    msg('Need 1 wood + 1 stone to craft flare', '#ffcc80');
  }
}

function tryGather() {
  const node = nearbyNode(world, player.x + player.w / 2, 56);
  if (!node) { msg('Nothing nearby to gather', '#b8c7d9'); return; }
  node.hp -= 1;
  audio.pickup();
  if (node.hp <= 0) {
    node.alive = false;
    const amount = node.type === 'berry' ? 2 : 1;
    addItem(inv, node.type, amount);
    addText(node.x, GROUND_Y - 60, `+${amount} ${node.type}`, '#b7f5a1');
    addRing(node.x, GROUND_Y - 30, '#b7f5a1');
    msg(`Gathered ${amount} ${node.type}`, '#b7f5a1');
  } else {
    addText(node.x, GROUND_Y - 55, 'chop...', '#dce7f3');
  }
}

function tryCampfire() {
  const cost = { wood: 2 };
  if (!payCost(inv, cost)) { msg('Need 2 wood for campfire', '#ffcc80'); return; }
  addCampfire(world, player.x + player.facing * 34);
  audio.craft();
  addText(player.x + 10, player.y - 10, 'Campfire built', '#ffb347');
  msg('Campfire built: night is safer nearby', '#ffb347');
}

function tryWall() {
  const cost = { stone: 2 };
  if (!payCost(inv, cost)) { msg('Need 2 stone for wall', '#ffcc80'); return; }
  addWall(world, player.x + player.facing * 48);
  audio.craft();
  addText(player.x + 10, player.y - 10, 'Wall built', '#9bd3ff');
  msg('Wall built: slows creatures', '#9bd3ff');
}

function tryUse() {
  const key = ['wood','stone','berry','flare'][inv.selected];
  if (key === 'berry') {
    if (inv.slots.berry <= 0) { msg('No berries', '#ffcc80'); return; }
    inv.slots.berry -= 1;
    player.health = Math.min(100, player.health + 18);
    player.hunger = Math.min(100, player.hunger + 8);
    audio.eat();
    addText(player.x, player.y - 12, '+18 health', '#8ef58e');
    msg('Ate berry: health restored, hunger returns soon', '#8ef58e');
  } else if (key === 'flare') {
    if (inv.slots.flare <= 0) { msg('No flare (craft: 1 wood + 1 stone, press C)', '#ffcc80'); return; }
    inv.slots.flare -= 1;
    player.hunger = Math.max(0, player.hunger - 15);
    audio.flare();
    let scared = 0;
    for (const c of creatures) {
      if (c.type === 'stalker' && Math.abs(c.x - player.x) < 320) {
        c.x += Math.sign(c.x - player.x || 1) * 220;
        c.flash = 0.5;
        scared++;
      }
    }
    addRing(player.x + player.w/2, player.y + 20, '#ff9b3d');
    addText(player.x, player.y - 18, 'FLARE!', '#ff9b3d');
    msg(scared ? `Flare scared ${scared} stalker(s)` : 'Flare burned bright', '#ff9b3d');
  } else if (key === 'wood' || key === 'stone') {
    // craft flare shortcut
    if (canCraftFlare(inv)) {
      payCost(inv, { wood: 1, stone: 1 });
      addItem(inv, 'flare', 1);
      audio.craft();
      msg('Crafted 1 flare (cost 1 wood + 1 stone)', '#ffd166');
      addText(player.x, player.y - 14, '+1 flare', '#ffd166');
    } else {
      msg('Need 1 wood + 1 stone to craft flare', '#ffcc80');
    }
  }
}

function updateEffects(dt) {
  for (let i = effects.length - 1; i >= 0; i--) {
    const e = effects[i];
    e.life -= dt;
    if (e.type === 'text') e.y += e.vy * dt;
    if (e.type === 'ring') e.r += 80 * dt;
    if (e.life <= 0) effects.splice(i, 1);
  }
  if (state.message.t > 0) state.message.t -= dt;
  if (state.shake > 0) state.shake -= dt * 30;
}

function step(dt) {
  handleActions();
  if (state.gameOver) { updateEffects(dt); return; }
  const wasNight = isNight(dn);
  updateDayNight(dn, dt);
  const night = isNight(dn);
  if (!wasNight && night) msg('Night falls. Stalkers roam the dark.', '#c7a0ff', 2.2);
  if (wasNight && !night) { state.nightsSurvived = Math.max(state.nightsSurvived, dn.day - 1); msg(`Dawn of day ${dn.day}. You survived.`, '#ffe8a3', 2.2); }

  updateWeather(dt);
  updatePlayer(player, input, dt, world);
  updateStructures(world, dt);
  respawnResources(world, rng, dt);
  spawnLogic(dt);

  const beforeHp = player.health;
  updateCreatures(creatures, player, world, dt, night, effects);
  if (player.health < beforeHp) { audio.hit(); state.shake = 8; }
  if (!player.alive && !state.gameOver) {
    state.gameOver = true; audio.dead();
    state.nightsSurvived = Math.max(0, dn.day - 1);
  }

  updateEffects(dt);
  updateCamera(cam, player, state.shake);
}

function render() {
  ctx.clearRect(0,0,W,H);
  drawBackground(ctx, cam, world, dn);
  drawWorld(ctx, cam, world, dn);
  drawCreatures(ctx, cam, creatures, isNight(dn));
  world.playerScreen = worldToScreen(cam, player.x + player.w/2, player.y + 18);
  drawNightLight(ctx, cam, world, dn);
  drawPlayer(ctx, cam, player);
  drawWeather(ctx, weather);
  drawFx(ctx, cam, effects);
  drawThreatWarnings(ctx, cam, creatures, player);
  drawHud(ctx, state);
  drawOverlay(ctx, state);
}

let last = 0;
function loop(ts) {
  if (shotName) return;
  if (!last) last = ts;
  const dt = Math.min(0.05, (ts - last) / 1000);
  last = ts;
  step(dt);
  render();
  requestAnimationFrame(loop);
}

function start() {
  resetGame();
  if (shotName) {
    rng = makeRng(seed);
    resetResourceNodes(world, makeRng(seed));
    resetPlayer(player);
    stageShot(shotName, state);
    updateCamera(cam, player, 0);
    // run a few sim steps for settling? not needed; stage sets positions
    render();
    // second paint for fonts/layout settle
    requestAnimationFrame(() => { render(); window.__shotReady = true; });
    return;
  }
  render();
  requestAnimationFrame(loop);
}

window.addEventListener('pointerdown', () => audio.unlock(), { once: true });
window.addEventListener('keydown', () => audio.unlock(), { once: true });

start();

