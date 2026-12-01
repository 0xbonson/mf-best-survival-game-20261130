import { COSTS, SLOT_KEYS } from './config.js';

export function createInventory() {
  return {
    slots: { wood: 0, stone: 0, berry: 0, flare: 0 },
    selected: 0,
  };
}

export function addItem(inv, key, n = 1) {
  if (inv.slots[key] == null) return false;
  inv.slots[key] = Math.min(99, inv.slots[key] + n);
  return true;
}

export function hasCost(inv, cost) {
  return Object.entries(cost).every(([k, v]) => (inv.slots[k] || 0) >= v);
}

export function payCost(inv, cost) {
  if (!hasCost(inv, cost)) return false;
  for (const [k, v] of Object.entries(cost)) inv.slots[k] -= v;
  return true;
}

export function selectedKey(inv) {
  return SLOT_KEYS[inv.selected] || SLOT_KEYS[0];
}

export function canCraftFlare(inv) {
  return hasCost(inv, COSTS.flare) && inv.slots.flare < 99;
}
