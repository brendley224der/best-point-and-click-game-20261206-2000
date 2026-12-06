// Puzzles: what happens when Wren reaches a hotspot, and what each inventory
// item does when used on one. The story solves the puzzles, not brute-force
// combining: every step has one clear tool and one clear place for it.
import {
  boatLine,
  beakLine,
  cottageLine,
  crateLine,
  doorLockedLine,
  doorOpenLine,
  lampDryLine,
  lampFilledLine,
  lampLitLine,
  logbookLine,
  talkToBeak,
  windowLine,
} from './dialogue.js';
import { addItem, goOutside, goToLampRoom, hasItem, note, say, winGame } from './state.js';

/** Queue Wren to walk to a hotspot, then run its action on arrival. */
export function walkToHotspot(state, hotspot, action) {
  state.wren.targetX = hotspot.walkTo.x;
  state.wren.walking = true;
  state.wren.arrive = action;
  state.wren.facing = hotspot.walkTo.x >= state.wren.x ? 1 : -1;
}

/** The verb the cursor shows for a hotspot, given the inventory in hand. */
export function verbFor(state, id) {
  if (state.selectedItem) return `Use ${state.selectedItem === 'key' ? 'Brass Key' : state.selectedItem === 'oil' ? 'Oil Can' : 'Flint Striker'} on`;
  switch (id) {
    case 'beak': return 'Talk to';
    case 'crate': return state.flags.crateOpen ? 'Look at' : 'Open';
    case 'boat': return state.flags.boatSearched ? 'Look at' : 'Search';
    case 'cottage': return state.flags.cottageSearched ? 'Look at' : 'Search';
    case 'door': return state.flags.doorUnlocked ? 'Enter' : 'Unlock';
    case 'lampWindow': return 'Look through';
    case 'lamp': return state.flags.lampLit ? 'Admire' : state.flags.lampFilled ? 'Light' : 'Fill';
    case 'logbook': return 'Read';
    case 'stairs': return 'Go down';
    default: return 'Look at';
  }
}

function useItemOn(state, item, id) {
  if (id === 'door' && item === 'key') {
    state.flags.doorUnlocked = true;
    say(state, 'Wren', doorOpenLine());
    note(state, 'The lighthouse door is open.');
    return true;
  }
  if (id === 'lamp' && item === 'oil') {
    if (state.flags.lampFilled) { say(state, 'Wren', 'The lamp is already full of oil.'); return true; }
    state.flags.lampFilled = true;
    say(state, 'Wren', lampFilledLine());
    return true;
  }
  if (id === 'lamp' && item === 'flint') {
    if (!state.flags.lampFilled) { say(state, 'Wren', 'No spark will catch a dry wick. The lamp needs oil first.'); return true; }
    if (state.flags.lampLit) { say(state, 'Wren', 'The lamp already burns bright.'); return true; }
    state.flags.lampLit = true;
    say(state, 'Wren', lampLitLine());
    note(state, 'The great lamp is lit!');
    setTimeout(() => { if (!state.over) winGame(state); }, 1600);
    return true;
  }
  return false;
}

/** Run a hotspot's action once Wren arrives (or at once, when already close). */
export function activateHotspot(state, id) {
  const f = state.flags;
  if (state.selectedItem) {
    const item = state.selectedItem;
    state.selectedItem = null;
    if (useItemOn(state, item, id)) return;
    say(state, 'Wren', `That does nothing here. The ${item === 'key' ? 'brass key' : item === 'oil' ? 'oil can' : 'flint striker'} belongs somewhere else.`);
    return;
  }
  switch (id) {
    case 'beak':
      talkToBeak(state);
      break;
    case 'crate':
      if (!f.crateOpen) {
        f.crateOpen = true;
        addItem(state, 'key');
        say(state, 'Wren', crateLine(state));
        note(state, 'Picked up the Brass Key.');
      } else say(state, 'Wren', crateLine(state));
      break;
    case 'boat':
      if (!f.boatSearched) {
        f.boatSearched = true;
        addItem(state, 'oil');
        say(state, 'Wren', boatLine(state));
        note(state, 'Picked up the Oil Can.');
      } else say(state, 'Wren', boatLine(state));
      break;
    case 'cottage':
      if (!f.cottageSearched) {
        f.cottageSearched = true;
        addItem(state, 'flint');
        say(state, 'Wren', cottageLine(state));
        note(state, 'Picked up the Flint Striker.');
      } else say(state, 'Wren', cottageLine(state));
      break;
    case 'door':
      if (!f.doorUnlocked) {
        if (hasItem(state, 'key')) {
          f.doorUnlocked = true;
          say(state, 'Wren', doorOpenLine());
          note(state, 'The lighthouse door is open.');
        } else say(state, 'Wren', doorLockedLine());
      } else {
        say(state, 'Wren', 'Up the winding stair, to the lamp room.');
        goToLampRoom(state);
      }
      break;
    case 'lampWindow':
      say(state, 'Wren', windowLine(state));
      break;
    case 'lamp':
      if (f.lampLit) say(state, 'Wren', 'The lamp burns steady and gold. Gull Rock shines again.');
      else if (!f.lampFilled) say(state, 'Wren', lampDryLine());
      else say(state, 'Wren', 'The lamp is full of oil. It only wants a spark from the flint striker.');
      break;
    case 'logbook':
      f.logbookRead = true;
      say(state, 'Keeper Maren (logbook)', logbookLine(state));
      break;
    case 'stairs':
      say(state, 'Wren', 'Down the stair, back to the cold wind and the gull.');
      goOutside(state);
      break;
    default:
      break;
  }
}

/** The short hint Beak would give right now, used on the title screen. */
export function currentHint(state) {
  if (state.flags.lampLit) return 'The lamp burns — watch the sea.';
  if (state.flags.doorUnlocked) return 'The lamp room waits upstairs. Fill the lamp, then strike the flint.';
  if (state.flags.crateOpen) return 'The brass key opens the lighthouse door.';
  return 'Start with the supply crate by the path — and say hello to the gull.';
}

export { beakLine };
