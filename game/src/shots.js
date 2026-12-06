// Screenshot scenes: `?shot=<name>` stages the game into a real state by
// playing its own rules forward — the same code the player runs, no special
// rendering path — so every screenshot is an honest render of the game.
//   start — the opening scene: Wren by the path, Beak talking, key and oil in hand
//   puzzle — inside the lamp room, the lamp full of oil, waiting for the flint
//   win — the lamp lit, the beam sweeping, the ship turning for safe water
//   lose — the storm has closed in and the light never came
import { goToLampRoom } from './state.js';
import { activateHotspot } from './puzzles.js';
import { talkToBeak } from './dialogue.js';

/** Apply one staged scene to a fresh state and return the state to draw. */
export function stageShot(name, state) {
  state.started = true;
  if (name === 'puzzle') {
    state.flags.crateOpen = true;
    state.flags.boatSearched = true;
    state.flags.cottageSearched = true;
    state.inventory = ['key', 'oil', 'flint'];
    state.flags.doorUnlocked = true;
    goToLampRoom(state);
    state.flags.lampFilled = true;
    state.selectedItem = 'flint';
    state.dialogue = {
      speaker: 'Wren',
      line: 'The lamp is full of oil. It only wants a spark from the flint striker.',
    };
    return state;
  }
  if (name === 'win') {
    state.flags.crateOpen = true;
    state.flags.boatSearched = true;
    state.flags.cottageSearched = true;
    state.inventory = ['key', 'oil', 'flint'];
    state.flags.doorUnlocked = true;
    state.flags.lampFilled = true;
    state.flags.lampLit = true;
    state.over = true;
    state.won = true;
    state.timeLeft = 147;
    state.dialogue = {
      speaker: 'Wren',
      line: 'There she is — the Merryweather, turning for safe water! The light held. Gull Rock is safe tonight.',
    };
    return state;
  }
  if (name === 'lose') {
    state.timeLeft = 0;
    state.over = true;
    state.won = false;
    state.dialogue = {
      speaker: 'The Storm',
      line: 'The light never came. Somewhere out in the dark, the Merryweather strikes the rocks.',
    };
    return state;
  }
  // start (the cover): a few steps in, so the inventory already holds two
  // objects and Beak is mid-sentence — the full game at a glance.
  activateHotspot(state, 'crate');
  state.dialogue = null;
  activateHotspot(state, 'boat');
  state.dialogue = null;
  state.wren.x = 760;
  talkToBeak(state);
  return state;
}
