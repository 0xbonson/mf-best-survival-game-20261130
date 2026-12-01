export const W = 1280;
export const H = 720;
export const GROUND_Y = 560;
export const WORLD_W = 4200;

export const PLAYER = {
  w: 28,
  h: 44,
  speed: 210,
  jump: 520,
  gravity: 1300,
  maxHealth: 100,
  maxHunger: 100,
};

export const DAY_LENGTH = 90; // seconds full cycle

export const ITEM = {
  wood: { name: 'Wood', color: '#b07a45', icon: 'wood' },
  stone: { name: 'Stone', color: '#9aa3ad', icon: 'stone' },
  berry: { name: 'Berry', color: '#d94f7a', icon: 'berry' },
  flare: { name: 'Flare', color: '#ff9b3d', icon: 'flare' },
};

export const SLOT_KEYS = ['wood', 'stone', 'berry', 'flare'];

export const COSTS = {
  campfire: { wood: 2 },
  wall: { stone: 2 },
  flare: { wood: 1, stone: 1 },
};

export const CREATURE = {
  gloom: { speed: 52, hp: 30, dmg: 10, w: 34, h: 30, color: '#7ad17a' },
  stalker: { speed: 125, hp: 24, dmg: 16, w: 30, h: 38, color: '#d66bff' },
};
