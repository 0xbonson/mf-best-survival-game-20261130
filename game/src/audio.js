export function createAudio() {
  let ctx = null;
  let muted = true; // off by default
  let unlocked = false;

  function ensure() {
    if (!ctx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return null;
      ctx = new Ctx();
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }

  function beep(freq = 440, dur = 0.08, type = 'sine', gain = 0.03) {
    if (muted) return;
    const c = ensure();
    if (!c) return;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type;
    o.frequency.value = freq;
    g.gain.value = gain;
    g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + dur);
    o.connect(g).connect(c.destination);
    o.start();
    o.stop(c.currentTime + dur);
  }

  return {
    unlock() { unlocked = true; ensure(); },
    toggle() { muted = !muted; if (!muted) { ensure(); beep(660, 0.05, 'square', 0.02); } return muted; },
    isMuted() { return muted; },
    pickup() { beep(740, 0.07, 'triangle', 0.03); beep(980, 0.08, 'triangle', 0.02); },
    hit() { beep(140, 0.12, 'sawtooth', 0.04); },
    craft() { beep(320, 0.06, 'square', 0.02); beep(520, 0.09, 'square', 0.02); },
    flare() { beep(520, 0.05, 'sawtooth', 0.03); beep(220, 0.2, 'triangle', 0.03); },
    eat() { beep(500, 0.05, 'sine', 0.02); beep(700, 0.07, 'sine', 0.02); },
    dead() { beep(220, 0.2, 'sawtooth', 0.04); beep(110, 0.3, 'sawtooth', 0.03); },
  };
}
