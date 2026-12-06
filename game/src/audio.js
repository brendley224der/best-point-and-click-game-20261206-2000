// Sound: tiny synthesized tones through WebAudio, no audio files. A soft blip
// for a click, a chime for picking something up, a warm swell for the lamp.
let audioCtx = null;
let muted = false;

function ctx() {
  if (!audioCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    audioCtx = new AC();
  }
  if (audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}

function tone(freq, dur, type, gain, when = 0) {
  if (muted) return;
  const ac = ctx();
  if (!ac) return;
  const t0 = ac.currentTime + when;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g);
  g.connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export function playClick() {
  tone(620, 0.08, 'sine', 0.08);
}

export function playPickup() {
  tone(523, 0.12, 'triangle', 0.12);
  tone(784, 0.18, 'triangle', 0.12, 0.09);
}

export function playUnlock() {
  tone(392, 0.12, 'triangle', 0.12);
  tone(523, 0.12, 'triangle', 0.12, 0.1);
  tone(659, 0.2, 'triangle', 0.12, 0.2);
}

export function playLamp() {
  tone(262, 0.5, 'sine', 0.1);
  tone(392, 0.5, 'sine', 0.1, 0.15);
  tone(523, 0.7, 'sine', 0.12, 0.3);
  tone(784, 0.9, 'sine', 0.1, 0.45);
}

export function toggleMute() {
  muted = !muted;
  return muted;
}
