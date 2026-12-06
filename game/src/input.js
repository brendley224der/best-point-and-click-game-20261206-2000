// Input: mouse clicks and hover, the walking that answers a click at once,
// and the inventory "use on" verb. A click on a hotspot sends Wren walking to
// it; the action fires the moment she arrives, never before.
import { LAMP_ROOM_HOTSPOTS, OUTSIDE_HOTSPOTS, SCENE_LAMP_ROOM, WALK_SPEED } from './config.js';
import { activateHotspot, walkToHotspot } from './puzzles.js';
import { freshState } from './state.js';

export function hotspotsFor(state) {
  return state.scene === SCENE_LAMP_ROOM ? LAMP_ROOM_HOTSPOTS : OUTSIDE_HOTSPOTS;
}

export function hotspotAt(state, x, y) {
  for (const [id, hs] of Object.entries(hotspotsFor(state))) {
    if (x >= hs.x && x <= hs.x + hs.w && y >= hs.y && y <= hs.y + hs.h) return id;
  }
  return null;
}

export function inventorySlotAt(x, y) {
  if (y < 720 - 64 + 8 || y > 720 - 64 + 56) return -1;
  const slot = Math.floor((x - 300) / 150);
  return slot >= 0 && slot < 4 ? slot : -1;
}

/** Move Wren toward her target; run the queued action the moment she arrives. */
export function updateWalking(state, dt) {
  const w = state.wren;
  if (!w.walking || w.targetX === null) return;
  const dx = w.targetX - w.x;
  const step = WALK_SPEED * dt;
  if (Math.abs(dx) <= step) {
    w.x = w.targetX;
    w.walking = false;
    w.targetX = null;
    const arrive = w.arrive;
    w.arrive = null;
    if (arrive) arrive();
  } else {
    w.x += Math.sign(dx) * step;
    w.facing = Math.sign(dx);
  }
}

/**
 * Handle a click in stage coordinates. Returns a fresh state when the player
 * restarts from an end screen, so the main loop can swap it in.
 */
export function handleClick(state, x, y) {
  if (!state.started) {
    state.started = true;
    return null;
  }
  if (state.over) {
    // The "Play again" button.
    if (x >= 510 && x <= 770 && y >= 420 && y <= 476) return freshState();
    return null;
  }
  // A dialogue line is showing: a click anywhere dismisses it.
  if (state.dialogue) {
    state.dialogue = null;
    return null;
  }
  // Inventory strip: select an object to use, or use it on a hotspot next.
  const slot = inventorySlotAt(x, y);
  if (slot !== -1 && slot < state.inventory.length) {
    const id = state.inventory[slot];
    state.selectedItem = state.selectedItem === id ? null : id;
    return null;
  }
  const id = hotspotAt(state, x, y);
  if (id) {
    const hs = hotspotsFor(state)[id];
    walkToHotspot(state, hs, () => activateHotspot(state, id));
    return null;
  }
  // Anywhere else: Wren walks there, just to look around.
  state.wren.targetX = Math.max(30, Math.min(1250, x));
  state.wren.walking = true;
  state.wren.arrive = null;
  state.wren.facing = x >= state.wren.x ? 1 : -1;
  return null;
}

export function handleHover(state, x, y) {
  state.hover = state.started && !state.over && !state.dialogue ? hotspotAt(state, x, y) : null;
}
