export function createInput() {
  const down = new Set();
  const pressed = new Set();

  window.addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    if (!down.has(k)) pressed.add(k);
    down.add(k);
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(e.key.toLowerCase()) || e.key === ' ') {
      e.preventDefault();
    }
  });
  window.addEventListener('keyup', (e) => {
    down.delete(e.key.toLowerCase());
  });

  return {
    down: (k) => down.has(k),
    pressed: (k) => pressed.has(k),
    consume: (k) => { const had = pressed.has(k); pressed.delete(k); return had; },
    clearPressed: () => pressed.clear(),
  };
}
