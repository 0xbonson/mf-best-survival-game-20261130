import { H, ITEM, PLAYER, SLOT_KEYS, W } from './config.js';
import { dayPhase } from './daynight.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x+r,y); ctx.arcTo(x+w,y,x+w,y+h,r); ctx.arcTo(x+w,y+h,x,y+h,r); ctx.arcTo(x,y+h,x,y,r); ctx.arcTo(x,y,x+w,y,r); ctx.closePath();
}

export function drawHud(ctx, state) {
  const { player, inv, dn, score, nightText } = state;
  ctx.save();
  // top-left status panel with soft shadow
  ctx.fillStyle = 'rgba(10,16,24,0.65)';
  roundRect(ctx, 16, 16, 320, 104, 10); ctx.fill();
  // subtle panel shadow
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.fillRect(16 - 8, 16 - 8, 320 + 16, 104 + 16);
  ctx.strokeStyle = 'rgba(255,255,255,0.1)'; ctx.stroke();

  ctx.fillStyle = '#dce7f3';
  ctx.font = 'bold 14px monospace';
  ctx.fillText(`DAY ${dn.day} · ${dayPhase(dn)}`, 28, 38);
  ctx.fillStyle = '#9fb0c3';
  ctx.font = '12px monospace';
  ctx.fillText(`NIGHTS SURVIVED: ${Math.max(0, dn.day - 1)}`, 28, 56);

  // health
  ctx.fillStyle = '#ff8a8a'; ctx.font = 'bold 12px monospace'; ctx.fillText('HEALTH', 28, 74);
  ctx.fillStyle = '#253142'; ctx.fillRect(82, 64, 160, 12);
  ctx.fillStyle = '#ff5d6c'; ctx.fillRect(82, 64, 160 * Math.max(0, player.health / PLAYER.maxHealth), 12);
  ctx.fillStyle = '#fff'; ctx.font = '11px monospace'; ctx.fillText(`${Math.ceil(player.health)}`, 248, 74);

  // hunger
  ctx.fillStyle = '#ffd38a'; ctx.font = 'bold 12px monospace'; ctx.fillText('HUNGER', 28, 94);
  ctx.fillStyle = '#253142'; ctx.fillRect(82, 84, 160, 12);
  ctx.fillStyle = '#ffb347'; ctx.fillRect(82, 84, 160 * Math.max(0, player.hunger / PLAYER.maxHunger), 12);
  ctx.fillStyle = '#fff'; ctx.font = '11px monospace'; ctx.fillText(`${Math.ceil(player.hunger)}`, 248, 94);

  // inventory
  const slots = SLOT_KEYS;
  const baseX = W / 2 - (slots.length * 64 - 8) / 2;
  const baseY = H - 76;
  for (let i = 0; i < slots.length; i++) {
    const k = slots[i];
    const x = baseX + i * 64;
    const sel = inv.selected === i;
    ctx.fillStyle = sel ? 'rgba(255,220,120,0.18)' : 'rgba(10,16,24,0.55)';
    roundRect(ctx, x, baseY, 56, 56, 10); ctx.fill();
    ctx.strokeStyle = sel ? '#ffd166' : 'rgba(255,255,255,0.12)';
    ctx.lineWidth = sel ? 2 : 1;
    ctx.stroke();
    drawIcon(ctx, ITEM[k].icon, x + 28, baseY + 24);
    ctx.fillStyle = '#e6edf3';
    ctx.font = 'bold 12px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(String(inv.slots[k]), x + 28, baseY + 48);
    ctx.fillStyle = '#9fb0c3';
    ctx.font = '10px monospace';
    ctx.fillText(String(i + 1), x + 10, baseY + 12);
    ctx.textAlign = 'left';
  }

  // selected name
  const sk = slots[inv.selected];
  ctx.textAlign = 'center';
  ctx.fillStyle = '#dce7f3';
  ctx.font = '12px monospace';
  ctx.fillText(`Selected: ${ITEM[sk].name}  [E gather] [F campfire] [G wall] [Q flare]`, W / 2, H - 86);
  ctx.textAlign = 'left';

  // message
  if (state.message && state.message.t > 0) {
    ctx.globalAlpha = Math.min(1, state.message.t);
    ctx.textAlign = 'center';
    ctx.fillStyle = state.message.color || '#fff';
    ctx.font = 'bold 20px monospace';
    ctx.fillText(state.message.text, W / 2, 110);
    ctx.textAlign = 'left';
    ctx.globalAlpha = 1;
  }

  // mute
  ctx.fillStyle = 'rgba(10,16,24,0.45)';
  roundRect(ctx, W - 150, 16, 134, 28, 8); ctx.fill();
  ctx.fillStyle = '#9fb0c3'; ctx.font = '12px monospace';
  ctx.fillText(state.muted ? 'SOUND: MUTED (M)' : 'SOUND: ON (M)', W - 142, 34);

  ctx.restore();
}

function drawIcon(ctx, icon, x, y) {
  ctx.save();
  if (icon === 'wood') {
    ctx.fillStyle = '#b07a45'; ctx.fillRect(x - 12, y - 4, 24, 8);
    ctx.strokeStyle = '#7a522e'; ctx.strokeRect(x - 12, y - 4, 24, 8);
  } else if (icon === 'stone') {
    ctx.fillStyle = '#9aa3ad';
    ctx.beginPath(); ctx.moveTo(x - 12, y + 8); ctx.lineTo(x - 4, y - 8); ctx.lineTo(x + 8, y - 10); ctx.lineTo(x + 14, y + 2); ctx.lineTo(x + 10, y + 10); ctx.closePath(); ctx.fill();
  } else if (icon === 'berry') {
    ctx.fillStyle = '#3f8a4e'; ctx.beginPath(); ctx.arc(x, y+2, 10, 0, Math.PI*2); ctx.fill();
    ctx.fillStyle = '#d94f7a'; ctx.fillRect(x-6,y-2,4,4); ctx.fillRect(x+2,y-6,4,4); ctx.fillRect(x+4,y+2,4,4);
  } else if (icon === 'flare') {
    ctx.fillStyle = '#7b8794'; ctx.fillRect(x-3, y-2, 6, 14);
    ctx.fillStyle = '#ff9b3d'; ctx.beginPath(); ctx.moveTo(x, y-14); ctx.lineTo(x+7, y-2); ctx.lineTo(x-7, y-2); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}

export function drawThreatWarnings(ctx, cam, creatures, player) {
  for (const c of creatures) {
    if (!c.alive) continue;
    const sx = c.x - cam.x;
    if (sx >= -40 && sx <= W + 40) continue;
    const left = sx < 0;
    const x = left ? 26 : W - 26;
    const y = Math.max(140, Math.min(H - 120, 360));
    ctx.save();
    ctx.fillStyle = c.type === 'stalker' ? 'rgba(214,107,255,0.9)' : 'rgba(122,209,122,0.9)';
    ctx.beginPath();
    if (left) { ctx.moveTo(x - 12, y); ctx.lineTo(x + 10, y - 10); ctx.lineTo(x + 10, y + 10); }
    else { ctx.moveTo(x + 12, y); ctx.lineTo(x - 10, y - 10); ctx.lineTo(x - 10, y + 10); }
    ctx.closePath(); ctx.fill();
    ctx.font = 'bold 11px monospace';
    ctx.textAlign = left ? 'left' : 'right';
    ctx.fillText(c.type === 'stalker' ? 'STALKER' : 'GLOOM', left ? 40 : W - 40, y + 4);
    // edge glow
    const grad = ctx.createLinearGradient(left ? 0 : W, 0, left ? 60 : W - 60, 0);
    const col = c.type === 'stalker' ? '214,107,255' : '122,209,122';
    grad.addColorStop(0, `rgba(${col},0.18)`);
    grad.addColorStop(1, `rgba(${col},0)`);
    ctx.fillStyle = grad;
    ctx.fillRect(left ? 0 : W - 60, 0, 60, H);
    ctx.restore();
  }
}

export function drawFx(ctx, cam, effects) {
  for (const e of effects) {
    if (e.type === 'text') {
      const x = e.x - cam.x;
      ctx.globalAlpha = Math.max(0, Math.min(1, e.life));
      ctx.fillStyle = e.color || '#fff';
      ctx.font = 'bold 16px monospace';
      ctx.fillText(e.text, x, e.y);
      ctx.globalAlpha = 1;
    } else if (e.type === 'ring') {
      const x = e.x - cam.x;
      ctx.globalAlpha = Math.max(0, e.life * 0.8);
      ctx.strokeStyle = e.color || '#fff';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(x, e.y, e.r, 0, Math.PI * 2); ctx.stroke();
      ctx.globalAlpha = 1;
    }
  }
}

export function drawOverlay(ctx, state) {
  if (!state.gameOver) return;
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ff8a8a';
  ctx.font = 'bold 54px monospace';
  ctx.fillText('GAME OVER', W / 2, H / 2 - 40);
  ctx.fillStyle = '#e6edf3';
  ctx.font = '24px monospace';
  ctx.fillText(`Nights survived: ${Math.max(0, state.dn.day - 1)}`, W / 2, H / 2 + 10);
  ctx.fillStyle = '#ffd166';
  ctx.font = '20px monospace';
  ctx.fillText('Press Enter to restart', W / 2, H / 2 + 54);
  ctx.textAlign = 'left';
}
