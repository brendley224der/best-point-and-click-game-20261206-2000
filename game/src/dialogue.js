// Dialogue: what Captain Beak the gull says, and what the keeper finds written
// down. Beak remembers everything the player has done, so his lines change as
// the story moves — talk to him again after each step and he answers differently.
import { say } from './state.js';

/** Beak's greeting, chosen from what the player has already done. */
export function beakLine(state) {
  const f = state.flags;
  if (f.lampLit) return 'CAW! The lamp burns, the ship turns, and I get to say I told you so. Best night on Gull Rock in years!';
  if (f.doorUnlocked) return 'You are inside! The lamp is dry as a bone — fill her with oil, strike the flint, and mind the glass, it bites.';
  if (f.cottageSearched && f.boatSearched) return 'Oil and flint, both in paw. The door only opens for the brass key, and the key sleeps in the supply crate. Go on, then!';
  if (f.crateOpen) return 'Aha, the brass key! Told you the crate was worth a look. The lighthouse door has waited thirty years for that key.';
  if (f.boatSearched) return 'Oil can found, and the flint striker is in the cottage by the door. One more stop and you are ready for the lamp.';
  if (f.cottageSearched) return 'Flint in hand! The rowboat hides the oil can under its seat. The storm will not wait for either of us, keeper.';
  if (f.metBeak) return 'Still here, still handsome. Crate by the path, boat on the shore, cottage by the door — the island keeps its tools in plain sight.';
  return 'CAW! You are the new keeper, then. The great lamp is dark, the Merryweather sails in with the storm, and the key to the lighthouse is lost in my island. Start with the supply crate by the path.';
}

export function talkToBeak(state) {
  state.flags.metBeak = true;
  say(state, 'Captain Beak', beakLine(state));
}

export function crateLine(state) {
  if (state.flags.crateOpen) return 'The crate stands open, empty but for straw and the smell of tar.';
  return 'Inside, under a coil of rope: the brass key to the lighthouse, green with salt and heavy as a promise.';
}

export function boatLine(state) {
  if (state.flags.boatSearched) return 'The rowboat rocks on the shingle. Its seat is empty now — the oil can is yours.';
  return 'Under the rowboat\u2019s seat, wrapped in sailcloth: an oil can, still sloshing. The lamp will drink well tonight.';
}

export function cottageLine(state) {
  if (state.flags.cottageSearched) return 'The cottage is tidy: a kettle, a chart, and a bunk made with navy corners. The flint striker is already in your pocket.';
  return 'On the hook by the cottage door hangs the flint striker, kept dry in an oilskin pouch. Old Keeper Maren never left without it.';
}

export function doorLockedLine() {
  return 'Locked tight. Thirty years of salt in the keyhole, and the brass key is the only thing that ever fit it.';
}

export function doorOpenLine() {
  return 'The key turns like it was oiled yesterday. The lighthouse door swings open, and the stairwell smells of lamp oil and old storms.';
}

export function lampDryLine() {
  return 'The great lamp sits dark and dry. It needs oil first — and a spark after.';
}

export function lampFilledLine() {
  return 'The oil glugs in and the wick drinks it up. One spark from the flint striker and Gull Rock will shine again.';
}

export function lampLitLine() {
  return 'The flint catches! The lamp blooms gold, the lenses turn, and the beam sweeps out across the black water.';
}

export function logbookLine(state) {
  if (state.flags.logbookRead) return 'Maren\u2019s last entry: “If the lamp ever goes dark, trust the gull. He knows where everything is.”';
  return 'Maren\u2019s logbook, last entry in a careful hand: “Storm coming. The Merryweather sails tonight. If the lamp ever goes dark, trust the gull — he knows where everything is.”';
}

export function windowLine(state) {
  if (state.flags.lampLit) return 'Through the lamp room window the beam turns, gold and steady, and far out the Merryweather answers with her own lantern.';
  return 'Through the salt-stained glass: black water, a rising wind, and — far out — the running lights of the Merryweather, sailing straight for the rocks.';
}
