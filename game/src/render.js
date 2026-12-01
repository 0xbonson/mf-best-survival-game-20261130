import { DAY_LENGTH, GROUND_Y, H, W, WORLD_W } from './config.js';
import { daylight, dayPhase } from './daynight.js';

function lerp(a, b, t) { return a + (b - a) * t; }
function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x+r, y); ctx.arcTo(x+w, y, x+w, y+h, r); ctx.arcTo(x+w, y+h, x, y+h, r); ctx.arcTo(x, y+h, x, y, r); ctx.arcTo(x, y, x+w, y, r); ctx.closePath();
}
function parseColor(c) {
  if (c.startsWith('#')) return [parseInt(c.slice(1,3),16), parseInt(c.slice(3,5),16), parseInt(c.slice(5,7),16)];
  const m = c.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
  if (m) return [+m[1], +m[2], +m[3]];
  return [0,0,0];
}
function lerpColor(c1, c2, t) {
  const [r1,g1,b1]=parseColor(c1), [r2,g2,b2]=parseColor(c2);
  const r=Math.round(lerp(r1,r2,t)), g=Math.round(lerp(g1,g2,t)), b=Math.round(lerp(b1,b2,t));
  return `rgb(${r},${g},${b})`;
}

function skyColors(dn) {
  const p = dn.t / DAY_LENGTH;
  const l = daylight(dn);
  const nightTop='#0b1020', nightBot='#18243b';
  const dayTop='#5aa9e6', dayBot='#cfeeff';
  const duskTop='#2b2f5c', duskBot='#ff8a5b';
  let top, bot;
  if (l > 0.5) {
    const t = (l - 0.5) / 0.5;
    top = lerpColor(duskTop, dayTop, t);
    bot = lerpColor(duskBot, dayBot, t);
  } else {
    const t = l / 0.5;
    top = lerpColor(nightTop, duskTop, t);
    bot = lerpColor(nightBot, duskBot, t);
  }
  // dusk tint near transitions
  const phase = dayPhase(dn);
  if (phase === 'DUSK' || phase === 'DAWN') {
    top = lerpColor(top, duskTop, 0.25);
    bot = lerpColor(bot, duskBot, 0.25);
  }
  return { top, bot };
}

export function createCamera() {
  return { x: 0, y: 0 };
}

export function updateCamera(cam, player, shake = 0) {
  const target = player.x + player.w / 2 - W / 2;
  cam.x += (target - cam.x) * 0.1;
  cam.x = Math.max(0, Math.min(WORLD_W - W, cam.x));
  cam.shake = shake;
}

export function snapCamera(cam, player) {
  const target = player.x + player.w / 2 - W / 2;
  cam.x = Math.max(0, Math.min(WORLD_W - W, target));
  cam.shake = 0;
}

export function worldToScreen(cam, x, y) {
  const sx = (Math.random() - 0.5) * (cam.shake || 0);
  const sy = (Math.random() - 0.5) * (cam.shake || 0);
  return { x: Math.round(x - cam.x + sx), y: Math.round(y + sy) };
}

export function drawBackground(ctx, cam, world, dn) {
  const { top, bot } = skyColors(dn);
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, top);
  g.addColorStop(1, bot);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  const l = daylight(dn);
  // stars
  if (l < 0.55) {
    ctx.globalAlpha = (0.55 - l) * 1.4;
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < 90; i++) {
      const sx = (i * 97 % W);
      const sy = (i * 53 % 260) + 20;
      ctx.fillRect(sx, sy, (i % 3) + 1, (i % 3) + 1);
    }
    ctx.globalAlpha = 1;
  }

  // sun/moon
  const cycle = dn.t / DAY_LENGTH;
  const sunAngle = cycle * Math.PI * 2 - Math.PI / 2;
  const moonAngle = sunAngle + Math.PI;
  const cx = W * 0.5, cy = 360, r = 260;
  const sunX = cx + Math.cos(sunAngle) * r;
  const sunY = cy + Math.sin(sunAngle) * r * 0.7;
  const moonX = cx + Math.cos(moonAngle) * r;
  const moonY = cy + Math.sin(moonAngle) * r * 0.7;
  if (sunY < 420) {
    ctx.fillStyle = '#ffd56a';
    ctx.beginPath(); ctx.arc(sunX, sunY, 34, 0, Math.PI * 2); ctx.fill();
  }
  if (moonY < 420) {
    ctx.fillStyle = '#e8eef8';
    ctx.beginPath(); ctx.arc(moonX, moonY, 26, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = top;
    ctx.beginPath(); ctx.arc(moonX + 8, moonY - 4, 22, 0, Math.PI * 2); ctx.fill();
  }

  // moving clouds (slow drift using day/night time)
  if (!world.cloudPhase) world.cloudPhase = 0;
  world.cloudPhase = (world.cloudPhase + 0.05) % 1;
  const cloudY = 100;
  const cloudCount = 5;
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  for (let i = 0; i < cloudCount; i++) {
    const cx = (i * 250 + world.cloudPhase * 200) % (W + 250) - 50;
    const cw = 60 + (i % 2) * 50;
    const ch = 25 + (i % 3) * 10;
    ctx.beginPath();
    ctx.ellipse(cx + cw * 0.5, cloudY, cw * 0.5, ch * 0.6, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // distant hills parallax - low silhouettes on horizon
  for (const hill of world.hills) {
    const hx = ((hill.x - cam.x * 0.25) % (WORLD_W)) ;
    const drawX = hx < -300 ? hx + WORLD_W : hx;
    ctx.fillStyle = hill.c;
    ctx.beginPath();
    // flat-based hill silhouette near horizon line
    const hillY = GROUND_Y - 40;
    const baseWidth = hill.r;
    ctx.moveTo(drawX - baseWidth, hillY);
    ctx.quadraticCurveTo(drawX, hillY - baseWidth * 0.35, drawX + baseWidth, hillY);
    ctx.fill();
  }
}

export function drawWorld(ctx, cam, world) {
  // ground
  ctx.fillStyle = '#3e5b3a';
  ctx.fillRect(0, GROUND_Y, W, H - GROUND_Y);
  ctx.fillStyle = '#2f472f';
  ctx.fillRect(0, GROUND_Y, W, 18);
  // dirt
  ctx.fillStyle = '#5a4634';
  ctx.fillRect(0, GROUND_Y + 18, W, H - GROUND_Y - 18);

  for (const d of world.groundDecor) {
    const s = worldToScreen(cam, d.x, GROUND_Y);
    if (s.x < -10 || s.x > W + 10) continue;
    ctx.fillStyle = d.c;
    ctx.fillRect(s.x, s.y - d.h, d.w, d.h);
  }

  for (const n of world.trees) {
    if (!n.alive) continue;
    const s = worldToScreen(cam, n.x, GROUND_Y);
    if (s.x < -60 || s.x > W + 60) continue;
    ctx.fillStyle = '#6b4423';
    ctx.fillRect(s.x - 7, s.y - 70, 14, 70);
    ctx.fillStyle = '#4f9a54';
    ctx.beginPath(); ctx.arc(s.x, s.y - 86, 28, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#3f8745';
    ctx.beginPath(); ctx.arc(s.x - 14, s.y - 74, 20, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(s.x + 14, s.y - 74, 20, 0, Math.PI * 2); ctx.fill();
  }

  for (const n of world.rocks) {
    if (!n.alive) continue;
    const s = worldToScreen(cam, n.x, GROUND_Y);
    if (s.x < -40 || s.x > W + 40) continue;
    ctx.fillStyle = '#8f98a3';
    ctx.beginPath();
    ctx.moveTo(s.x - 18, s.y);
    ctx.lineTo(s.x - 8, s.y - 20);
    ctx.lineTo(s.x + 10, s.y - 24);
    ctx.lineTo(s.x + 22, s.y - 8);
    ctx.lineTo(s.x + 18, s.y);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#aab3bd';
    ctx.fillRect(s.x - 4, s.y - 18, 8, 5);
  }

  for (const n of world.bushes) {
    if (!n.alive) continue;
    const s = worldToScreen(cam, n.x, GROUND_Y);
    if (s.x < -40 || s.x > W + 40) continue;
    ctx.fillStyle = '#3f8a4e';
    ctx.beginPath(); ctx.arc(s.x - 10, s.y - 10, 12, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(s.x + 8, s.y - 12, 14, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(s.x, s.y - 20, 11, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#d94f7a';
    ctx.fillRect(s.x - 8, s.y - 16, 4, 4);
    ctx.fillRect(s.x + 4, s.y - 20, 4, 4);
    ctx.fillRect(s.x + 10, s.y - 12, 4, 4);
  }

  for (const w of world.walls) {
    const s = worldToScreen(cam, w.x, GROUND_Y);
    if (s.x < -40 || s.x > W + 40) continue;
    ctx.fillStyle = '#7b8794';
    ctx.fillRect(s.x - 12, s.y - 52, 24, 52);
    ctx.fillStyle = '#99a6b3';
    for (let i = 0; i < 3; i++) ctx.fillRect(s.x - 10, s.y - 46 + i * 16, 20, 4);
    // hp bar small
    ctx.fillStyle = '#222';
    ctx.fillRect(s.x - 14, s.y - 60, 28, 4);
    ctx.fillStyle = '#7bdff2';
    ctx.fillRect(s.x - 14, s.y - 60, 28 * Math.max(0, w.hp / 60), 4);
  }

  for (const c of world.campfires) {
    const s = worldToScreen(cam, c.x, GROUND_Y);
    if (s.x < -60 || s.x > W + 60) continue;
    ctx.fillStyle = '#5b3a1e';
    ctx.save();
    ctx.translate(s.x, s.y - 4);
    ctx.rotate(-0.2); ctx.fillRect(-16, -4, 32, 6);
    ctx.rotate(0.4); ctx.fillRect(-16, -4, 32, 6);
    ctx.restore();
    const flick = Math.sin(c.t * 10) * 3;
    ctx.fillStyle = '#ff7a2f';
    ctx.beginPath(); ctx.moveTo(s.x, s.y - 34 - flick); ctx.quadraticCurveTo(s.x + 12, s.y - 16, s.x, s.y - 6); ctx.quadraticCurveTo(s.x - 12, s.y - 16, s.x, s.y - 34 - flick); ctx.fill();
    ctx.fillStyle = '#ffd166';
    ctx.beginPath(); ctx.moveTo(s.x, s.y - 26 - flick * 0.6); ctx.quadraticCurveTo(s.x + 6, s.y - 14, s.x, s.y - 8); ctx.quadraticCurveTo(s.x - 6, s.y - 14, s.x, s.y - 26 - flick * 0.6); ctx.fill();
  }
}

export function drawWeather(ctx, weather) {
  if (!weather || weather.type === 'clear') return;
  if (weather.type === 'rain') {
    ctx.strokeStyle = 'rgba(170,200,230,0.35)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (const d of weather.drops) {
      ctx.moveTo(d.x, d.y);
      ctx.lineTo(d.x + d.vx * 0.02, d.y + 10);
    }
    ctx.stroke();
  } else if (weather.type === 'fog') {
    ctx.fillStyle = 'rgba(200,215,230,0.12)';
    ctx.fillRect(0, 0, W, H);
    for (const f of weather.banks) {
      ctx.fillStyle = 'rgba(210,225,235,0.08)';
      ctx.beginPath();
      ctx.ellipse(f.x, f.y, f.r, f.r * 0.35, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

export function drawNightLight(ctx, cam, world, dn) {
  const l = daylight(dn);
  if (l > 0.45) return;
  const darkness = Math.min(0.55, (0.45 - l) * 1.1);
  ctx.save();
  ctx.fillStyle = `rgba(5,8,20,${darkness})`;
  ctx.fillRect(0, 0, W, H);
  ctx.globalCompositeOperation = 'destination-out';
  for (const c of world.campfires) {
    const s = worldToScreen(cam, c.x, GROUND_Y - 20);
    const r = 150 + Math.sin(c.t * 6) * 8;
    const g = ctx.createRadialGradient(s.x, s.y, 10, s.x, s.y, r);
    g.addColorStop(0, 'rgba(0,0,0,0.95)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(s.x, s.y, r, 0, Math.PI * 2); ctx.fill();
  }
  // player faint glow
  const p = world.playerScreen;
  if (p) {
    const g = ctx.createRadialGradient(p.x, p.y, 10, p.x, p.y, 90);
    g.addColorStop(0, 'rgba(0,0,0,0.35)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(p.x, p.y, 90, 0, Math.PI * 2); ctx.fill();
    // warm small circle under player at night
    if (daylight(dn) < 0.45) {
      ctx.fillStyle = '#ffa55a';
      ctx.globalAlpha = 0.4;
      ctx.beginPath(); ctx.arc(p.x, p.y + 24, 28, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 1;
    }
  }
  ctx.restore();
}

export function drawPlayer(ctx, cam, p) {
  const s = worldToScreen(cam, p.x, p.y);
  if (p.invuln > 0 && Math.floor(p.invuln * 12) % 2 === 0) ctx.globalAlpha = 0.5;
  // body
  ctx.fillStyle = '#e6edf3';
  ctx.fillRect(s.x + 6, s.y + 10, 16, 20);
  ctx.fillStyle = '#3b82c4';
  ctx.fillRect(s.x + 5, s.y + 24, 18, 14);
  // head
  ctx.fillStyle = '#f2c9a0';
  ctx.fillRect(s.x + 8, s.y, 12, 12);
  ctx.fillStyle = '#2d3748';
  ctx.fillRect(s.x + (p.facing > 0 ? 15 : 9), s.y + 4, 2, 2);
  // legs
  ctx.fillStyle = '#4a5568';
  ctx.fillRect(s.x + 7, s.y + 36, 5, 8);
  ctx.fillRect(s.x + 16, s.y + 36, 5, 8);
  ctx.globalAlpha = 1;
}

export function drawCreatures(ctx, cam, creatures, night) {
  for (const c of creatures) {
    const s = worldToScreen(cam, c.x, c.y);
    if (s.x < -80 || s.x > W + 80) continue;
    if (c.type === 'stalker' && !night) ctx.globalAlpha = 0.35;
    if (c.flash > 0) ctx.globalAlpha = 0.8;
    if (c.type === 'gloom') {
      // gloom: short, round, squat silhouette
      ctx.fillStyle = '#6bc46b';
      roundRect(ctx, s.x + 6, s.y + 2, c.w - 12, c.h - 4, 6); ctx.fill();
      ctx.fillStyle = '#4f9f4f';
      roundRect(ctx, s.x + 4, s.y, c.w - 8, 10, 4); ctx.fill();
      ctx.fillStyle = '#142014';
      ctx.fillRect(s.x + 6, s.y + c.h - 6, 6, 4);
      ctx.fillRect(s.x + c.w - 12, s.y + c.h - 6, 6, 4);
    } else {
      // stalker: tall, thin, pointed, glowing eyes
      ctx.fillStyle = '#8a4fc4';
      roundRect(ctx, s.x + 3, s.y + 6, c.w - 6, c.h - 10, 3); ctx.fill();
      ctx.fillStyle = '#b46bff';
      roundRect(ctx, s.x + 5, s.y, c.w - 10, 10, 2); ctx.fill();
      // glowing eyes
      ctx.fillStyle = '#ffd6e8';
      ctx.beginPath();
      ctx.arc(s.x + 7, s.y + 4, 3, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath();
      ctx.arc(s.x + c.w - 7, s.y + 4, 3, 0, Math.PI * 2); ctx.fill();
      // chest stripe
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.moveTo(s.x + 8, s.y + 14);
      ctx.lineTo(s.x + c.w - 8, s.y + 14);
      ctx.lineTo(s.x + c.w - 8, s.y + 24);
      ctx.lineTo(s.x + 8, s.y + 24);
      ctx.closePath(); ctx.fill();
    }
    ctx.globalAlpha = 1;
    // small hp bar
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.fillRect(s.x, s.y - 8, c.w, 4);
    ctx.fillStyle = c.type === 'stalker' ? '#e879f9' : '#86efac';
    ctx.fillRect(s.x, s.y - 8, c.w * Math.max(0, c.hp / c.maxHp), 4);
  }
}
