import { DAY_LENGTH } from './config.js';

export function createDayNight() {
  return { t: DAY_LENGTH * 0.22, day: 1 };
}

export function updateDayNight(dn, dt) {
  dn.t += dt;
  while (dn.t >= DAY_LENGTH) {
    dn.t -= DAY_LENGTH;
    dn.day += 1;
  }
}

export function dayPhase(dn) {
  const p = dn.t / DAY_LENGTH; // 0..1
  if (p < 0.25) return 'DAWN';
  if (p < 0.5) return 'DAY';
  if (p < 0.75) return 'DUSK';
  return 'NIGHT';
}

export function daylight(dn) {
  const p = dn.t / DAY_LENGTH;
  // 0 night, 1 day; smooth curve
  const sun = Math.sin(p * Math.PI * 2 - Math.PI / 2) * 0.5 + 0.5;
  return Math.max(0, Math.min(1, sun));
}

export function isNight(dn) {
  return daylight(dn) < 0.28;
}
