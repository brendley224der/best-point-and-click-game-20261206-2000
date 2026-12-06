// The Last Light of Gull Rock — shared constants and the painted-scene layout.
// All coordinates are in the game's fixed 1280x720 stage; the canvas scales to fit.
export const STAGE_WIDTH = 1280;
export const STAGE_HEIGHT = 720;
export const GROUND_Y = 500;
export const STORM_SECONDS = 300;
export const WALK_SPEED = 340;
export const SCENE_OUTSIDE = 'outside';
export const SCENE_LAMP_ROOM = 'lamp-room';

/** The three tasks the keeper must finish before the storm closes in. */
export const TASKS = [
  { id: 'key', label: 'Find the brass key' },
  { id: 'oil', label: 'Fetch the oil can' },
  { id: 'flint', label: 'Fetch the flint striker' },
  { id: 'light', label: 'Light the great lamp' },
];

// Hotspot rectangles on the outside scene (x, y, w, h in stage pixels).
export const OUTSIDE_HOTSPOTS = {
  crate: { x: 88, y: 478, w: 120, h: 84, walkTo: { x: 190, y: 556 }, label: 'Supply crate' },
  beak: { x: 1000, y: 118, w: 130, h: 110, walkTo: { x: 1010, y: 556 }, label: 'Captain Beak' },
  boat: { x: 1060, y: 500, w: 170, h: 62, walkTo: { x: 1120, y: 556 }, label: 'Rowboat' },
  cottage: { x: 268, y: 428, w: 150, h: 134, walkTo: { x: 340, y: 556 }, label: 'Keeper\u2019s cottage' },
  door: { x: 596, y: 330, w: 88, h: 150, walkTo: { x: 640, y: 556 }, label: 'Lighthouse door' },
  lampWindow: { x: 592, y: 168, w: 96, h: 84, walkTo: { x: 640, y: 556 }, label: 'Lamp room window' },
};

// Hotspot rectangles inside the lamp room.
export const LAMP_ROOM_HOTSPOTS = {
  lamp: { x: 540, y: 180, w: 200, h: 260, walkTo: { x: 640, y: 560 }, label: 'The great lamp' },
  logbook: { x: 130, y: 420, w: 150, h: 90, walkTo: { x: 205, y: 560 }, label: 'Keeper\u2019s logbook' },
  stairs: { x: 1060, y: 270, w: 110, h: 240, walkTo: { x: 1100, y: 560 }, label: 'Stairs down' },
};

export const ITEM_DEFS = {
  key: { name: 'Brass Key', blurb: 'Heavy, salt-stained, warm from the sun.' },
  oil: { name: 'Oil Can', blurb: 'Sloshes. Enough for one good lighting.' },
  flint: { name: 'Flint Striker', blurb: 'Strikes a spark on the first try.' },
};
