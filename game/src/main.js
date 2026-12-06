// The Last Light of Gull Rock — main loop. One canvas, one fixed 1280x720
// stage scaled to the window, a storm clock, and the point-and-click verbs.
import { STAGE_HEIGHT, STAGE_WIDTH } from './config.js';
import { drawGame } from './render.js';
import { handleClick, handleHover, updateWalking } from './input.js';
import { freshState, tickStorm } from './state.js';
import { stageShot } from './shots.js';
import { playClick, playLamp, playPickup, playUnlock, toggleMute } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const debug = params.get('debug') === '1';

let state = freshState();
if (shotName) {
  state = stageShot(shotName, state);
  // A staged scene holds still for its screenshot: no storm clock.
  state.timeLeft = shotName === 'win' ? 147 : shotName === 'lose' ? 0 : 247;
}
if (debug) state.timeLeft = 600;

function resize() {
  const scale = Math.min(window.innerWidth / STAGE_WIDTH, window.innerHeight / STAGE_HEIGHT);
  canvas.width = Math.round(STAGE_WIDTH * scale * window.devicePixelRatio);
  canvas.height = Math.round(STAGE_HEIGHT * scale * window.devicePixelRatio);
  canvas.style.width = `${Math.round(STAGE_WIDTH * scale)}px`;
  canvas.style.height = `${Math.round(STAGE_HEIGHT * scale)}px`;
}

function toStage(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * STAGE_WIDTH,
    y: ((event.clientY - rect.top) / rect.height) * STAGE_HEIGHT,
  };
}

canvas.addEventListener('mousemove', (event) => {
  const { x, y } = toStage(event);
  handleHover(state, x, y);
  canvas.style.cursor = state.hover ? 'pointer' : 'default';
});

canvas.addEventListener('click', (event) => {
  const { x, y } = toStage(event);
  const before = state.inventory.length;
  const wasLit = state.flags.lampLit;
  const wasOpen = state.flags.doorUnlocked;
  const next = handleClick(state, x, y);
  if (next) state = next;
  else {
    if (state.inventory.length > before) playPickup();
    else if (state.flags.lampLit && !wasLit) playLamp();
    else if (state.flags.doorUnlocked && !wasOpen) playUnlock();
    else playClick();
  }
  updateStatus();
});

window.addEventListener('keydown', (event) => {
  if (event.key === 'm' || event.key === 'M') {
    const isMuted = toggleMute();
    state.toast = isMuted ? 'Sound off (M to turn back on).' : 'Sound on.';
  }
  if (event.key === 'Escape') {
    state.dialogue = null;
    state.selectedItem = null;
  }
});

function updateStatus() {
  if (!statusEl) return;
  const done = ['crateOpen', 'boatSearched', 'cottageSearched', 'lampLit'].filter((f) => state.flags[f]).length;
  statusEl.textContent = state.over
    ? state.won
      ? 'You won: the great lamp is lit and the Merryweather is safe.'
      : 'You lost: the storm closed in before the lamp was lit.'
    : `Tasks ${done} of 4 done. ${state.inventory.length} object${state.inventory.length === 1 ? '' : 's'} in the inventory. Storm in ${Math.ceil(state.timeLeft)} seconds.`;
}

let last = performance.now();
let rafAlive = false;
function step(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const t = now / 1000;
  if (!shotName) tickStorm(state, dt);
  updateWalking(state, dt);
  ctx.setTransform(canvas.width / STAGE_WIDTH, 0, 0, canvas.height / STAGE_HEIGHT, 0, 0);
  drawGame(ctx, state, t);
}
function frame(now) {
  rafAlive = true;
  step(now);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
// Headless browsers may never fire requestAnimationFrame (no BeginFrame):
// a watchdog steps the game on a timer whenever rAF has gone quiet.
setInterval(() => {
  if (rafAlive) {
    rafAlive = false;
    return;
  }
  step(performance.now());
}, 33);

resize();
window.addEventListener('resize', resize);
updateStatus();
requestAnimationFrame(frame);

// Headless play-test hook: the test driver clicks and reads state through this.
window.__game = {
  get state() {
    return state;
  },
  clickStage(x, y) {
    const next = handleClick(state, x, y);
    if (next) state = next;
    updateStatus();
  },
  hoverStage(x, y) {
    handleHover(state, x, y);
  },
  start() {
    state.started = true;
  },
};
