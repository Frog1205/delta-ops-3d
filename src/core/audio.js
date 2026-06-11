// src/core/audio.js — WebAudio 合成音效，无需外部资源
let actx = null;

export function initAudio() {
  if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)();
}

export function playSound(type) {
  if (!actx) return;
  const t = actx.currentTime;

  if (type === 'shot') {
    const o = actx.createOscillator(), g = actx.createGain();
    o.type = 'square';
    o.frequency.setValueAtTime(180, t);
    o.frequency.exponentialRampToValueAtTime(50, t + 0.08);
    g.gain.setValueAtTime(0.18, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
    o.connect(g).connect(actx.destination);
    o.start(t); o.stop(t + 0.12);
    // 噪声层模拟枪机
    const n = actx.createBufferSource();
    const buf = actx.createBuffer(1, 2205, 44100);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / 400);
    n.buffer = buf;
    const ng = actx.createGain(); ng.gain.value = 0.12;
    n.connect(ng).connect(actx.destination);
    n.start(t);
  } else if (type === 'reload') {
    [0, 0.5, 1.1].forEach((dt) => {
      const o = actx.createOscillator(), g = actx.createGain();
      o.type = 'triangle';
      o.frequency.value = 420 + dt * 200;
      g.gain.setValueAtTime(0.12, t + dt);
      g.gain.exponentialRampToValueAtTime(0.001, t + dt + 0.07);
      o.connect(g).connect(actx.destination);
      o.start(t + dt); o.stop(t + dt + 0.1);
    });
  } else if (type === 'hurt') {
    const o = actx.createOscillator(), g = actx.createGain();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(120, t);
    o.frequency.exponentialRampToValueAtTime(60, t + 0.2);
    g.gain.setValueAtTime(0.15, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
    o.connect(g).connect(actx.destination);
    o.start(t); o.stop(t + 0.3);
  }
}
