// Rendering: the painted scenes of Gull Rock, drawn fresh every frame on one
// canvas — dusk sky, restless sea, the striped lighthouse, the keeper's cottage,
// Captain Beak the gull, and Wren the apprentice, plus the HUD, the dialogue
// bar and the inventory strip. No image files: every brush stroke is code.
import {
  GROUND_Y,
  ITEM_DEFS,
  LAMP_ROOM_HOTSPOTS,
  OUTSIDE_HOTSPOTS,
  SCENE_LAMP_ROOM,
  STAGE_HEIGHT,
  STAGE_WIDTH,
} from './config.js';
import { hasItem, taskList } from './state.js';
import { verbFor } from './puzzles.js';

const INK = '#241a12';
const PAPER = '#f7ead0';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function skyGradient(ctx, lit) {
  const g = ctx.createLinearGradient(0, 0, 0, 480);
  if (lit) {
    g.addColorStop(0, '#2b3a6e');
    g.addColorStop(0.55, '#c96a4a');
    g.addColorStop(1, '#f2b25c');
  } else {
    g.addColorStop(0, '#1c2340');
    g.addColorStop(0.55, '#4a3a5e');
    g.addColorStop(1, '#8a5570');
  }
  return g;
}

function drawSky(ctx, state, t) {
  ctx.fillStyle = skyGradient(ctx, state.flags.lampLit);
  ctx.fillRect(0, 0, STAGE_WIDTH, 480);
  // Low sun, sinking into the storm cloud.
  ctx.fillStyle = '#ffd98a';
  ellipse(ctx, 1080, 300, 46, 46);
  ctx.fillStyle = 'rgba(255, 217, 138, 0.25)';
  ellipse(ctx, 1080, 300, 80, 80);
  // Drifting storm cloud.
  ctx.fillStyle = 'rgba(46, 42, 66, 0.85)';
  const cx = 240 + Math.sin(t * 0.08) * 30;
  ellipse(ctx, cx, 92, 150, 34);
  ellipse(ctx, cx + 110, 108, 120, 30);
  ellipse(ctx, cx + 210, 88, 100, 28);
  // Early stars.
  ctx.fillStyle = 'rgba(255,255,255,0.7)';
  for (let i = 0; i < 14; i += 1) {
    const sx = (i * 173 + 60) % STAGE_WIDTH;
    const sy = 20 + ((i * 47) % 110);
    ctx.fillRect(sx, sy, 2, 2);
  }
}

function drawSea(ctx, t) {
  const g = ctx.createLinearGradient(0, 420, 0, 500);
  g.addColorStop(0, '#3d6a8a');
  g.addColorStop(1, '#1e3a52');
  ctx.fillStyle = g;
  ctx.fillRect(0, 420, STAGE_WIDTH, 80);
  ctx.strokeStyle = 'rgba(255, 240, 200, 0.35)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 4; row += 1) {
    ctx.beginPath();
    for (let x = 0; x <= STAGE_WIDTH; x += 16) {
      const y = 438 + row * 16 + Math.sin(x * 0.02 + t * 1.4 + row * 2.1) * 3;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  // The Merryweather, far out, running for the rocks.
  const shipX = 1180 - t * 1.2;
  ctx.fillStyle = '#1a1410';
  ctx.beginPath();
  ctx.moveTo(shipX - 34, 452);
  ctx.lineTo(shipX + 34, 452);
  ctx.lineTo(shipX + 24, 466);
  ctx.lineTo(shipX - 24, 466);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(shipX - 2, 420, 4, 34);
  ctx.fillStyle = '#f7ead0';
  ctx.beginPath();
  ctx.moveTo(shipX + 2, 422);
  ctx.lineTo(shipX + 26, 438);
  ctx.lineTo(shipX + 2, 438);
  ctx.closePath();
  ctx.fill();
}

function drawGround(ctx) {
  const g = ctx.createLinearGradient(0, GROUND_Y, 0, STAGE_HEIGHT);
  g.addColorStop(0, '#5d6b46');
  g.addColorStop(1, '#3a4a2c');
  ctx.fillStyle = g;
  ctx.fillRect(0, GROUND_Y, STAGE_WIDTH, STAGE_HEIGHT - GROUND_Y);
  // Rocky shore at the right.
  ctx.fillStyle = '#6b6f75';
  ctx.beginPath();
  ctx.moveTo(1000, GROUND_Y);
  ctx.lineTo(1280, GROUND_Y);
  ctx.lineTo(1280, 660);
  ctx.lineTo(1120, 640);
  ctx.lineTo(1020, 600);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#7d838c';
  ellipse(ctx, 1140, 580, 60, 18);
  ellipse(ctx, 1220, 610, 70, 20);
  // Footpath from cottage to lighthouse.
  ctx.fillStyle = '#8a7a5c';
  ctx.beginPath();
  ctx.moveTo(300, 720);
  ctx.quadraticCurveTo(430, 600, 600, 620);
  ctx.quadraticCurveTo(700, 632, 760, 720);
  ctx.closePath();
  ctx.fill();
}

function drawCottage(ctx, state) {
  const { x, y, w, h } = OUTSIDE_HOTSPOTS.cottage;
  ctx.fillStyle = '#7a5a3c';
  ctx.fillRect(x, y + 50, w, h - 50);
  ctx.fillStyle = '#a34a3a';
  ctx.beginPath();
  ctx.moveTo(x - 14, y + 56);
  ctx.lineTo(x + w / 2, y);
  ctx.lineTo(x + w + 14, y + 56);
  ctx.closePath();
  ctx.fill();
  // Warm window, and the flint's hook by the door.
  ctx.fillStyle = '#ffd98a';
  ctx.fillRect(x + 24, y + 78, 30, 30);
  ctx.fillStyle = '#3a2a1a';
  ctx.fillRect(x + 24, y + 91, 30, 3);
  ctx.fillRect(x + 37, y + 78, 3, 30);
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(x + 96, y + 84, 30, 50);
  if (!state.flags.cottageSearched) {
    ctx.fillStyle = '#c9c9c9';
    ctx.fillRect(x + 128, y + 96, 10, 16);
  }
  ctx.fillStyle = INK;
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText('KEEPER\u2019S COTTAGE', x + 6, y - 10);
}

function drawLighthouse(ctx, state, t) {
  const lit = state.flags.lampLit;
  // Tower.
  ctx.fillStyle = '#f2ead8';
  ctx.beginPath();
  ctx.moveTo(592, 480);
  ctx.lineTo(600, 210);
  ctx.lineTo(688, 210);
  ctx.lineTo(696, 480);
  ctx.closePath();
  ctx.fill();
  // Red bands.
  ctx.fillStyle = '#b03a2e';
  ctx.beginPath();
  ctx.moveTo(596, 400);
  ctx.lineTo(599, 330);
  ctx.lineTo(689, 330);
  ctx.lineTo(692, 400);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(598, 270);
  ctx.lineTo(600, 220);
  ctx.lineTo(688, 220);
  ctx.lineTo(690, 270);
  ctx.closePath();
  ctx.fill();
  // Lamp room: glass, roof, and the great lamp itself.
  ctx.fillStyle = '#2a2a30';
  ctx.beginPath();
  ctx.moveTo(584, 210);
  ctx.lineTo(644, 158);
  ctx.lineTo(704, 210);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = lit ? '#ffe9a8' : '#8a97a8';
  ctx.fillRect(596, 168, 96, 42);
  ctx.strokeStyle = '#2a2a30';
  ctx.lineWidth = 3;
  ctx.strokeRect(596, 168, 96, 42);
  ctx.beginPath();
  ctx.moveTo(644, 168);
  ctx.lineTo(644, 210);
  ctx.stroke();
  if (lit) {
    // The beam sweeps the sea, slow and golden.
    const angle = Math.sin(t * 0.35) * 0.5;
    ctx.save();
    ctx.translate(644, 189);
    ctx.rotate(angle);
    ctx.fillStyle = 'rgba(255, 233, 168, 0.28)';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(620, -70);
    ctx.lineTo(620, 70);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = 'rgba(255, 233, 168, 0.35)';
    ellipse(ctx, 644, 189, 70, 34);
  }
  // Door.
  const door = OUTSIDE_HOTSPOTS.door;
  ctx.fillStyle = state.flags.doorUnlocked ? '#5a3a22' : '#3a2a1a';
  ctx.fillRect(door.x, door.y, door.w, door.h);
  ctx.fillStyle = '#c9a24a';
  ctx.beginPath();
  ctx.arc(door.x + door.w - 14, door.y + 78, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = INK;
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText('GULL ROCK LIGHT', 570, 500);
}

function drawCrate(ctx, state) {
  const { x, y, w, h } = OUTSIDE_HOTSPOTS.crate;
  ctx.fillStyle = '#8a6a42';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = '#5a4026';
  ctx.lineWidth = 3;
  ctx.strokeRect(x, y, w, h);
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + w, y + h);
  ctx.moveTo(x + w, y);
  ctx.lineTo(x, y + h);
  ctx.stroke();
  if (state.flags.crateOpen) {
    ctx.fillStyle = '#3a2a1a';
    ctx.fillRect(x + 8, y + 6, w - 16, 14);
    ctx.fillStyle = '#d8c9a0';
    ctx.font = '13px Georgia, serif';
    ctx.fillText('straw & rope', x + w + 10, y + 44);
  } else {
    ctx.fillStyle = INK;
    ctx.font = 'bold 13px Georgia, serif';
    ctx.fillText('SUPPLY CRATE', x + 2, y - 10);
  }
}

function drawBoat(ctx, state) {
  const { x, y, w, h } = OUTSIDE_HOTSPOTS.boat;
  ctx.fillStyle = '#7a4a2e';
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + w, y);
  ctx.lineTo(x + w - 18, y + h);
  ctx.lineTo(x + 18, y + h);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#5a3420';
  ctx.fillRect(x + 50, y + 12, w - 100, 8);
  if (!state.flags.boatSearched) {
    ctx.fillStyle = '#4a4a52';
    ctx.fillRect(x + 70, y + 22, 26, 18);
  }
  ctx.fillStyle = INK;
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText('ROWBOAT', x + 52, y - 10);
}

/** Captain Beak, the gull who knows where everything is. */
function drawBeak(ctx, t) {
  const { x, y, h } = OUTSIDE_HOTSPOTS.beak;
  const bob = Math.sin(t * 2) * 3;
  const gx = x + 62;
  const gy = y + 60 + bob;
  // Perch rock.
  ctx.fillStyle = '#6b6f75';
  ellipse(ctx, gx, y + 104, 64, 14);
  // Body and wing.
  ctx.fillStyle = '#f4f4f0';
  ellipse(ctx, gx, gy, 34, 26);
  ctx.fillStyle = '#d8d8d2';
  ellipse(ctx, gx - 8, gy - 4, 24, 14);
  // Head, beak, eye, sailor's cap.
  ctx.fillStyle = '#f4f4f0';
  ellipse(ctx, gx + 26, gy - 22, 18, 15);
  ctx.fillStyle = '#e8a13a';
  ctx.beginPath();
  ctx.moveTo(gx + 40, gy - 26);
  ctx.lineTo(gx + 62, gy - 20);
  ctx.lineTo(gx + 40, gy - 15);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = INK;
  ellipse(ctx, gx + 30, gy - 26, 3, 3);
  ctx.fillStyle = '#2a4a6a';
  ctx.fillRect(gx + 10, gy - 40, 34, 8);
  ctx.fillRect(gx + 8, gy - 48, 38, 10);
  ctx.fillStyle = INK;
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText('CAPTAIN BEAK', x + 8, y + h + 16);
}

/** Wren, the keeper's apprentice, in a yellow oilskin coat. */
function drawWren(ctx, state, t) {
  const w = state.wren;
  const bob = w.walking ? Math.abs(Math.sin(t * 10)) * 4 : Math.sin(t * 2) * 1.5;
  const x = w.x;
  const y = w.y - bob;
  // Legs.
  ctx.strokeStyle = '#2a2a30';
  ctx.lineWidth = 6;
  const step = w.walking ? Math.sin(t * 10) * 8 : 0;
  ctx.beginPath();
  ctx.moveTo(x, y - 26);
  ctx.lineTo(x - 6 + step, y);
  ctx.moveTo(x, y - 26);
  ctx.lineTo(x + 6 - step, y);
  ctx.stroke();
  // Oilskin coat.
  ctx.fillStyle = '#e8b73a';
  ctx.beginPath();
  ctx.moveTo(x - 14, y - 26);
  ctx.lineTo(x + 14, y - 26);
  ctx.lineTo(x + 18, y - 62);
  ctx.lineTo(x - 18, y - 62);
  ctx.closePath();
  ctx.fill();
  // Head and sou'wester hat.
  ctx.fillStyle = '#e8b98a';
  ellipse(ctx, x, y - 70, 11, 11);
  ctx.fillStyle = '#e8b73a';
  ctx.beginPath();
  ctx.arc(x, y - 74, 13, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(x - 18, y - 76, 36, 4);
  // Lamp in hand while walking.
  ctx.fillStyle = '#ffd98a';
  ellipse(ctx, x + w.facing * 20, y - 40, 5, 7);
  ctx.strokeStyle = '#5a4026';
  ctx.lineWidth = 2;
  ctx.strokeRect(x + w.facing * 20 - 5, y - 47, 10, 14);
}

function drawHotspotGlow(ctx, state) {
  const hotspots = state.scene === SCENE_LAMP_ROOM ? LAMP_ROOM_HOTSPOTS : OUTSIDE_HOTSPOTS;
  const pulse = 0.55 + Math.sin(performance.now() / 350) * 0.2;
  for (const [id, hs] of Object.entries(hotspots)) {
    const active = state.hover === id;
    ctx.save();
    ctx.strokeStyle = active ? `rgba(255, 217, 138, 0.95)` : `rgba(255, 217, 138, ${pulse})`;
    ctx.lineWidth = active ? 4 : 2;
    ctx.setLineDash([8, 6]);
    roundRect(ctx, hs.x - 4, hs.y - 4, hs.w + 8, hs.h + 8, 10);
    ctx.stroke();
    ctx.restore();
    if (active) {
      ctx.fillStyle = 'rgba(20, 16, 10, 0.85)';
      const label = `${verbFor(state, id)} ${hs.label}`;
      ctx.font = 'bold 15px Georgia, serif';
      const tw = ctx.measureText(label).width;
      const lx = Math.min(Math.max(hs.x + hs.w / 2 - tw / 2 - 10, 8), STAGE_WIDTH - tw - 28);
      const ly = hs.y - 34 < 8 ? hs.y + hs.h + 10 : hs.y - 34;
      roundRect(ctx, lx, ly, tw + 20, 26, 6);
      ctx.fill();
      ctx.fillStyle = '#ffe9a8';
      ctx.fillText(label, lx + 10, ly + 18);
    }
  }
}

function drawLampRoom(ctx, state, t) {
  const lit = state.flags.lampLit;
  // Stone walls and floor.
  ctx.fillStyle = lit ? '#6a5638' : '#4a4038';
  ctx.fillRect(0, 0, STAGE_WIDTH, STAGE_HEIGHT);
  ctx.fillStyle = lit ? '#8a7350' : '#5d5348';
  for (let i = 0; i < 6; i += 1) ctx.fillRect(0, 90 + i * 90, STAGE_WIDTH, 4);
  ctx.fillStyle = '#3a2f26';
  ctx.fillRect(0, 560, STAGE_WIDTH, 160);
  // Windows on the sea.
  for (const wx of [120, 980]) {
    ctx.fillStyle = '#1c2340';
    ctx.fillRect(wx, 120, 150, 190);
    ctx.fillStyle = '#ffd98a';
    ellipse(ctx, wx + 110, 170, 22, 22);
    ctx.strokeStyle = '#2a2a30';
    ctx.lineWidth = 4;
    ctx.strokeRect(wx, 120, 150, 190);
    ctx.beginPath();
    ctx.moveTo(wx + 75, 120);
    ctx.lineTo(wx + 75, 310);
    ctx.moveTo(wx, 215);
    ctx.lineTo(wx + 150, 215);
    ctx.stroke();
  }
  // The great lamp on its brass stand.
  const lamp = LAMP_ROOM_HOTSPOTS.lamp;
  ctx.fillStyle = '#8a6a2a';
  ctx.fillRect(lamp.x + 70, lamp.y + 200, 60, 60);
  ctx.fillRect(lamp.x + 40, lamp.y + 250, 120, 14);
  ctx.strokeStyle = '#2a2a30';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(lamp.x, lamp.y + 40);
  ctx.lineTo(lamp.x + 200, lamp.y + 40);
  ctx.lineTo(lamp.x + 200, lamp.y + 200);
  ctx.lineTo(lamp.x, lamp.y + 200);
  ctx.closePath();
  ctx.stroke();
  ctx.fillStyle = lit ? '#ffe9a8' : state.flags.lampFilled ? '#7a8a9a' : '#5d6a78';
  ctx.fillRect(lamp.x + 4, lamp.y + 44, 192, 152);
  if (lit) {
    ctx.fillStyle = 'rgba(255, 233, 168, 0.3)';
    ellipse(ctx, lamp.x + 100, lamp.y + 120, 190, 130);
    ctx.fillStyle = '#fff6d8';
    ellipse(ctx, lamp.x + 100, lamp.y + 120, 46, 56);
  } else if (state.flags.lampFilled) {
    ctx.fillStyle = '#e8dcc0';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.fillText('full of oil — needs a spark', lamp.x - 10, lamp.y + 280);
  } else {
    ctx.fillStyle = '#e8dcc0';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.fillText('dry — the wick is thirsty', lamp.x - 4, lamp.y + 280);
  }
  // Logbook on its lectern.
  const lb = LAMP_ROOM_HOTSPOTS.logbook;
  ctx.fillStyle = '#5a4026';
  ctx.fillRect(lb.x + 60, lb.y + 50, 10, 40);
  ctx.fillStyle = '#f2ead8';
  ctx.save();
  ctx.translate(lb.x + 65, lb.y + 48);
  ctx.rotate(-0.08);
  ctx.fillRect(-55, -18, 110, 36);
  ctx.restore();
  ctx.fillStyle = INK;
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText('KEEPER\u2019S LOGBOOK', lb.x, lb.y - 10);
  // Stairs down.
  const st = LAMP_ROOM_HOTSPOTS.stairs;
  ctx.fillStyle = '#3a2f26';
  ctx.fillRect(st.x, st.y, st.w, st.h);
  ctx.fillStyle = '#8a7350';
  for (let i = 0; i < 8; i += 1) ctx.fillRect(st.x + 8, st.y + 12 + i * 30, st.w - 16, 12);
  ctx.fillStyle = INK;
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText('STAIRS DOWN', st.x + 4, st.y + st.h + 16);
  ctx.fillStyle = '#e8dcc0';
  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillText('The Lamp Room', 40, 84);
  ctx.font = '16px Georgia, serif';
  ctx.fillText('The great lamp waits above the sea.', 40, 110);
}

function drawHud(ctx, state) {
  // Top bar: title, tasks, storm clock.
  ctx.fillStyle = 'rgba(20, 16, 10, 0.82)';
  ctx.fillRect(0, 0, STAGE_WIDTH, 44);
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 19px Georgia, serif';
  ctx.fillText('The Last Light of Gull Rock', 16, 29);
  const tasks = taskList(state);
  ctx.font = '15px Georgia, serif';
  ctx.fillStyle = '#f7ead0';
  ctx.fillText(`Tasks ${tasks.filter((t) => t.done).length}/${tasks.length}`, 430, 29);
  tasks.forEach((task, i) => {
    ctx.fillStyle = task.done ? '#8fd68a' : '#c9b890';
    ctx.fillText(task.done ? '✓' : '○', 520 + i * 22, 29);
  });
  // Storm clock.
  const mins = Math.floor(state.timeLeft / 60);
  const secs = Math.floor(state.timeLeft % 60);
  const clock = `Storm in ${mins}:${String(secs).padStart(2, '0')}`;
  ctx.fillStyle = state.timeLeft < 60 ? '#ff9a7a' : '#f7ead0';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.fillText(clock, 1080, 29);
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.fillRect(1020, 34, 240, 5);
  ctx.fillStyle = state.timeLeft < 60 ? '#e05a3a' : '#8fd68a';
  ctx.fillRect(1020, 34, 240 * (state.timeLeft / 300), 5);
  if (state.toast) {
    ctx.fillStyle = 'rgba(20, 16, 10, 0.8)';
    const tw = ctx.measureText(state.toast).width;
    roundRect(ctx, STAGE_WIDTH / 2 - tw / 2 - 12, 54, tw + 24, 28, 8);
    ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    ctx.font = '15px Georgia, serif';
    ctx.fillText(state.toast, STAGE_WIDTH / 2 - tw / 2, 73);
  }
}

function drawInventory(ctx, state) {
  const y = STAGE_HEIGHT - 64;
  ctx.fillStyle = 'rgba(20, 16, 10, 0.88)';
  ctx.fillRect(0, y, STAGE_WIDTH, 64);
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText('INVENTORY', 16, y + 26);
  ctx.font = '13px Georgia, serif';
  ctx.fillStyle = '#c9b890';
  ctx.fillText('click an object, then click where to use it', 16, y + 46);
  state.inventory.forEach((id, i) => {
    const x = 300 + i * 150;
    const selected = state.selectedItem === id;
    ctx.fillStyle = selected ? '#ffe9a8' : '#3a2f26';
    roundRect(ctx, x, y + 8, 140, 48, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? '#fff6d8' : '#8a7350';
    ctx.lineWidth = 2;
    roundRect(ctx, x, y + 8, 140, 48, 8);
    ctx.stroke();
    drawItemIcon(ctx, id, x + 24, y + 32);
    ctx.fillStyle = selected ? INK : '#f7ead0';
    ctx.font = 'bold 14px Georgia, serif';
    ctx.fillText(ITEM_DEFS[id].name, x + 44, y + 32);
  });
  if (state.inventory.length === 0) {
    ctx.fillStyle = '#c9b890';
    ctx.font = '15px Georgia, serif';
    ctx.fillText('Empty — the island keeps its tools in plain sight.', 300, y + 32);
  }
}

function drawItemIcon(ctx, id, x, y) {
  ctx.save();
  ctx.translate(x, y);
  if (id === 'key') {
    ctx.strokeStyle = '#c9a24a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(-4, 0, 7, 0, Math.PI * 2);
    ctx.moveTo(3, 0);
    ctx.lineTo(14, 0);
    ctx.moveTo(10, 0);
    ctx.lineTo(10, 6);
    ctx.moveTo(14, 0);
    ctx.lineTo(14, 6);
    ctx.stroke();
  } else if (id === 'oil') {
    ctx.fillStyle = '#4a4a52';
    ctx.fillRect(-8, -8, 16, 18);
    ctx.fillRect(2, -14, 8, 8);
    ctx.fillStyle = '#c9a24a';
    ctx.fillRect(-8, 2, 16, 4);
  } else if (id === 'flint') {
    ctx.fillStyle = '#8a8a8a';
    ctx.beginPath();
    ctx.moveTo(-8, 6);
    ctx.lineTo(0, -8);
    ctx.lineTo(9, 6);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffd98a';
    ctx.beginPath();
    ctx.moveTo(10, -2);
    ctx.lineTo(14, -8);
    ctx.lineTo(16, -2);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawDialogue(ctx, state) {
  if (!state.dialogue || state.over) return;
  const y = STAGE_HEIGHT - 64 - 92;
  ctx.fillStyle = 'rgba(247, 234, 208, 0.96)';
  roundRect(ctx, 180, y, 920, 84, 10);
  ctx.fill();
  ctx.strokeStyle = '#8a7350';
  ctx.lineWidth = 2;
  roundRect(ctx, 180, y, 920, 84, 10);
  ctx.stroke();
  ctx.fillStyle = '#8a3a2a';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.fillText(state.dialogue.speaker, 204, y + 26);
  ctx.fillStyle = INK;
  ctx.font = '17px Georgia, serif';
  wrapText(ctx, state.dialogue.line, 204, y + 52, 872, 22);
  ctx.fillStyle = '#8a7350';
  ctx.font = '13px Georgia, serif';
  ctx.fillText('click to continue', 1000, y + 72);
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let yy = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, yy);
      line = word;
      yy += lineHeight;
    } else line = test;
  }
  ctx.fillText(line, x, yy);
}

function drawTitle(ctx, state) {
  ctx.fillStyle = 'rgba(12, 10, 18, 0.72)';
  ctx.fillRect(0, 0, STAGE_WIDTH, STAGE_HEIGHT);
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 52px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('The Last Light', STAGE_WIDTH / 2, 220);
  ctx.fillText('of Gull Rock', STAGE_WIDTH / 2, 286);
  ctx.fillStyle = '#f7ead0';
  ctx.font = '20px Georgia, serif';
  ctx.fillText('A point-and-click adventure in one stormy night', STAGE_WIDTH / 2, 340);
  ctx.font = '17px Georgia, serif';
  ctx.fillText('The great lamp is dark. The Merryweather sails in with the storm.', STAGE_WIDTH / 2, 380);
  ctx.fillText('Find the key, the oil and the flint — and light the lamp before the storm closes in.', STAGE_WIDTH / 2, 408);
  ctx.fillStyle = '#e8b73a';
  roundRect(ctx, STAGE_WIDTH / 2 - 130, 448, 260, 56, 10);
  ctx.fill();
  ctx.fillStyle = INK;
  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillText('Click to begin', STAGE_WIDTH / 2, 484);
  ctx.fillStyle = '#c9b890';
  ctx.font = '15px Georgia, serif';
  ctx.fillText('Click hotspots to walk and act. Click an inventory object, then where to use it.', STAGE_WIDTH / 2, 540);
  ctx.textAlign = 'left';
}

function drawEnd(ctx, state) {
  ctx.fillStyle = state.won ? 'rgba(20, 40, 20, 0.78)' : 'rgba(20, 12, 20, 0.8)';
  ctx.fillRect(0, 0, STAGE_WIDTH, STAGE_HEIGHT);
  ctx.textAlign = 'center';
  ctx.fillStyle = state.won ? '#ffe9a8' : '#ff9a7a';
  ctx.font = 'bold 46px Georgia, serif';
  ctx.fillText(state.won ? 'The Light Held!' : 'The Light Never Came', STAGE_WIDTH / 2, 250);
  ctx.fillStyle = '#f7ead0';
  ctx.font = '19px Georgia, serif';
  const mins = Math.floor(state.timeLeft / 60);
  const secs = Math.floor(state.timeLeft % 60);
  const score = state.won
    ? `Tasks ${taskList(state).filter((t) => t.done).length}/4  ·  Storm held off with ${mins}:${String(secs).padStart(2, '0')} to spare`
    : 'The Merryweather struck the rocks in the dark. The gull says nothing at all.';
  ctx.fillText(score, STAGE_WIDTH / 2, 310);
  if (state.won) {
    ctx.fillText('Far out to sea, the Merryweather turns for safe water, her lantern dipping twice in thanks.', STAGE_WIDTH / 2, 344);
    ctx.fillText('Old Keeper Maren would have called that a good night\u2019s work.', STAGE_WIDTH / 2, 374);
  }
  ctx.fillStyle = '#e8b73a';
  roundRect(ctx, STAGE_WIDTH / 2 - 130, 420, 260, 56, 10);
  ctx.fill();
  ctx.fillStyle = INK;
  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillText('Play again', STAGE_WIDTH / 2, 456);
  ctx.textAlign = 'left';
}

/** Draw one frame of the game. `t` is seconds since the page loaded. */
export function drawGame(ctx, state, t) {
  ctx.clearRect(0, 0, STAGE_WIDTH, STAGE_HEIGHT);
  if (state.scene === SCENE_LAMP_ROOM) {
    drawLampRoom(ctx, state, t);
  } else {
    drawSky(ctx, state, t);
    drawSea(ctx, t);
    drawGround(ctx);
    drawCottage(ctx, state);
    drawLighthouse(ctx, state, t);
    drawCrate(ctx, state);
    drawBoat(ctx, state);
    drawBeak(ctx, t);
    drawWren(ctx, state, t);
  }
  if (!state.over) drawHotspotGlow(ctx, state);
  drawHud(ctx, state);
  drawDialogue(ctx, state);
  drawInventory(ctx, state);
  if (!state.started) drawTitle(ctx, state);
  if (state.over) drawEnd(ctx, state);
}

export { STAGE_WIDTH, STAGE_HEIGHT };
