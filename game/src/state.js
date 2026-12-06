// Game state: the keeper's progress, the inventory strip, the storm clock and
// the win / lose outcome. Pure data plus the small transitions the puzzles use.
import { ITEM_DEFS, SCENE_LAMP_ROOM, SCENE_OUTSIDE, STORM_SECONDS, TASKS } from './config.js';

export function freshState() {
  return {
    scene: SCENE_OUTSIDE,
    started: false,
    over: false,
    won: false,
    timeLeft: STORM_SECONDS,
    // Wren, the keeper's apprentice, starts by the cottage path.
    wren: { x: 420, y: 556, facing: 1, walking: false, targetX: null, arrive: null },
    inventory: [],
    flags: {
      metBeak: false,
      crateOpen: false,
      boatSearched: false,
      cottageSearched: false,
      doorUnlocked: false,
      lampFilled: false,
      lampLit: false,
      logbookRead: false,
      shipSignalled: false,
    },
    tasksDone: 0,
    dialogue: null, // { speaker, line } shown in the dialogue bar, or null
    toast: null, // short one-line notice above the inventory, or null
    hover: null, // hotspot id under the mouse, or null
    selectedItem: null, // inventory item id armed for "use on" clicks, or null
    log: [], // recent event lines, newest last (drives the dialogue history)
  };
}

export function hasItem(state, id) {
  return state.inventory.includes(id);
}

export function addItem(state, id) {
  if (!hasItem(state, id)) state.inventory.push(id);
}

export function removeItem(state, id) {
  state.inventory = state.inventory.filter((held) => held !== id);
}

export function taskCount(state) {
  let done = 0;
  if (state.flags.crateOpen) done += 1;
  if (state.flags.boatSearched) done += 1;
  if (state.flags.cottageSearched) done += 1;
  if (state.flags.lampLit) done += 1;
  return done;
}

export function taskList(state) {
  return TASKS.map((task, index) => {
    const done =
      (task.id === 'key' && state.flags.crateOpen) ||
      (task.id === 'oil' && state.flags.boatSearched) ||
      (task.id === 'flint' && state.flags.cottageSearched) ||
      (task.id === 'light' && state.flags.lampLit);
    return { ...task, done, index };
  });
}

/** The storm clock ticks only while the game is running and not over. */
export function tickStorm(state, dt) {
  if (!state.started || state.over) return;
  state.timeLeft = Math.max(0, state.timeLeft - dt);
  if (state.timeLeft <= 0) {
    state.over = true;
    state.won = false;
    state.dialogue = {
      speaker: 'The Storm',
      line: 'The light never came. Somewhere out in the dark, the Merryweather strikes the rocks.',
    };
  }
}

export function winGame(state) {
  state.over = true;
  state.won = true;
  state.flags.shipSignalled = true;
  state.dialogue = {
    speaker: 'Wren',
    line: 'There she is — the Merryweather, turning for safe water! The light held. Gull Rock is safe tonight.',
  };
}

export function goToLampRoom(state) {
  state.scene = SCENE_LAMP_ROOM;
  state.wren.x = 640;
  state.wren.targetX = null;
  state.wren.walking = false;
}

export function goOutside(state) {
  state.scene = SCENE_OUTSIDE;
  state.wren.x = 640;
  state.wren.targetX = null;
  state.wren.walking = false;
}

export function say(state, speaker, line) {
  state.dialogue = { speaker, line };
  state.log.push(`${speaker}: ${line}`);
  if (state.log.length > 6) state.log.shift();
}

export function note(state, text) {
  state.toast = text;
}

export function itemName(id) {
  return ITEM_DEFS[id] ? ITEM_DEFS[id].name : id;
}
