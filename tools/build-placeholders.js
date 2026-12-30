// Draws the stand-in art: tiles, parallax layers, HUD heart and pixel font.
// Run with: npm run placeholders. Replace any output PNG with real art of the same size.
import fs from 'node:fs';
import { image, writePng } from './png.js';

const OUT = 'public/assets/images';
const T = 32;

function painter(img) {
  const set = (x, y, color, alpha = 255) => {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 0 || y < 0 || x >= img.w || y >= img.h) return;
    const n = parseInt(color.slice(1), 16);
    img.data.set([n >> 16, (n >> 8) & 255, n & 255, alpha], (y * img.w + x) * 4);
  };
  const rect = (x, y, w, h, color, alpha) => {
    for (let i = 0; i < w; i++) for (let k = 0; k < h; k++) set(x + i, y + k, color, alpha);
  };
  const disc = (cx, cy, r, color, alpha) => {
    for (let y = -r; y <= r; y++) {
      for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r) set(cx + x, cy + y, color, alpha);
    }
  };
  const line = (x0, y0, x1, y1, width, color) => {
    for (let i = 0; i <= 60; i++) {
      rect(Math.round(x0 + ((x1 - x0) * i) / 60), Math.round(y0 + ((y1 - y0) * i) / 60), width, width, color);
    }
  };
  return { set, rect, disc, line };
}

// Repeatable "random" numbers, so rebuilding gives identical files.
function random(seed) {
  return () => (seed = (seed * 48271) % 2147483647) / 2147483647;
}

function save(name, img) {
  writePng(`${OUT}/${name}.png`, img);
}

// Tile numbers in the map are 1-based positions in this sheet (8 per row).
function buildTiles() {
  const img = image(T * 8, T * 2);
  const p = painter(img);
  const rnd = random(7);
  const at = (index) => ({ x: (index % 8) * T, y: Math.floor(index / 8) * T });
  const soil = (i, base, fleck) => {
    const { x, y } = at(i);
    p.rect(x, y, T, T, base);
    for (let n = 0; n < 22; n++) p.rect(x + Math.floor(rnd() * 30), y + Math.floor(rnd() * 30), 2, 2, fleck);
  };
  const stone = (x, y, w, h) => {
    p.rect(x, y, w, h, '#1b1726');
    p.rect(x + 1, y + 1, w - 2, h - 2, '#77738f');
    p.rect(x + 2, y + 2, w - 4, 2, '#a29ebb');
  };

  soil(0, '#3f2741', '#57385a'); // 1 ground with grass
  p.rect(0, 0, T, 6, '#2f7f6d');
  for (let x = 0; x < T; x += 4) p.rect(x, 6, 2, 3 + (x % 8), '#2f7f6d');
  p.rect(0, 0, T, 2, '#5fc7a0');
  soil(1, '#32203a', '#452c4c'); // 2 deep dirt
  stone(at(2).x, 0, T, 14); // 3 ledge (one-way)
  soil(3, '#5a3a3a', '#7d5348'); // 4 soft, diggable ground
  p.rect(at(3).x, 0, T, 3, '#b07a55');
  stone(at(4).x, 0, T, T); // 5 crypt block
  p.rect(at(4).x + 15, 4, 2, 24, '#4f4b66');

  let x = at(5).x; // 6 gravestone
  p.disc(x + 16, 14, 9, '#8b87a5');
  p.rect(x + 7, 14, 19, 18, '#8b87a5');
  p.rect(x + 12, 14, 9, 2, '#4f4b66');
  p.rect(x + 12, 20, 9, 2, '#4f4b66');
  x = at(6).x; // 7 cross
  p.rect(x + 13, 4, 6, 28, '#9793b0');
  p.rect(x + 6, 11, 20, 6, '#9793b0');
  x = at(7).x; // 8 iron fence
  for (let i = 3; i < T; i += 8) {
    p.rect(x + i, 8, 2, 24, '#1c1830');
    p.rect(x + i - 1, 6, 4, 3, '#1c1830');
  }
  p.rect(x, 14, T, 2, '#1c1830');
  p.rect(x, 27, T, 2, '#1c1830');
  const plank = at(10); // 11 floorboards
  p.rect(plank.x, plank.y, T, T, '#6b4430');
  for (let py = 0; py < T; py += 8) p.rect(plank.x, plank.y + py, T, 1, '#3f2619');
  p.rect(plank.x, plank.y, T, 3, '#a9744a');
  p.rect(plank.x + 15, plank.y + 8, 1, 8, '#3f2619');
  const brick = at(11); // 12 brick wall
  p.rect(brick.x, brick.y, T, T, '#8a4436');
  for (let by = 0; by < T; by += 8) {
    p.rect(brick.x, brick.y + by, T, 1, '#3d2028');
    for (let bx = (by % 16) / 2; bx < T; bx += 16) p.rect(brick.x + bx, brick.y + by, 1, 8, '#3d2028');
  }

  const row = at(8); // 9 grass tuft, 10 fog
  for (let i = 2; i < T; i += 3) p.line(row.x + i, row.y + 31, row.x + i + (rnd() * 6 - 3), row.y + 20 + rnd() * 8, 1, '#4fbf8a');
  const fog = at(9);
  for (let i = 0; i < 9; i++) p.disc(fog.x + 4 + Math.floor(rnd() * 24), fog.y + 24 + Math.floor(rnd() * 5), 5, '#7dff6a', 70);
  save('tiles', img);
}

function buildSky() {
  const img = image(640, 360);
  const p = painter(img);
  const rnd = random(11);
  const bands = ['#17122f', '#1d1a40', '#232450', '#29315f', '#2c3f68', '#2e4f70'];
  bands.forEach((color, i) => p.rect(0, i * 60, 640, 60, color));
  for (let n = 0; n < 90; n++) p.set(rnd() * 640, rnd() * 200, '#cfc9f0');
  // grinning moon
  p.disc(440, 78, 44, '#f4dc6a', 60);
  p.disc(440, 78, 38, '#f6e27a');
  for (const [dx, dir] of [[-14, 1], [14, -1]]) {
    p.disc(440 + dx, 68, 5, '#8a6a22');
    p.line(440 + dx - 7, 59 - dir * 3, 440 + dx + 7, 59 + dir * 3, 2, '#8a6a22');
  }
  for (let x = -22; x <= 22; x++) {
    const top = 86 + Math.round((22 * 22 - x * x) / 80);
    const bottom = 90 + Math.round((22 * 22 - x * x) / 30);
    p.rect(440 + x, top, 1, bottom - top, x % 7 === 0 ? '#8a6a22' : '#fff6c4');
    p.set(440 + x, top - 1, '#8a6a22');
    p.set(440 + x, bottom, '#8a6a22');
  }
  save('sky', img);
}

// Dead trees; drawn so the left and right edges join up when repeated.
function buildTrees() {
  const img = image(640, 220);
  const p = painter(img);
  const rnd = random(23);
  const branch = (x, y, angle, length, width) => {
    if (length < 8) return;
    const x1 = x + Math.cos(angle) * length;
    const y1 = y + Math.sin(angle) * length;
    p.line(x, y, x1, y1, width, '#131026');
    for (const turn of [-0.6, 0.55]) branch(x1, y1, angle + turn + (rnd() - 0.5) * 0.4, length * 0.68, Math.max(1, width - 2));
  };
  for (const x of [70, 230, 390, 545]) branch(x, 190, -Math.PI / 2 + (rnd() - 0.5) * 0.3, 48 + rnd() * 16, 8);
  for (let x = 0; x < 640; x++) p.rect(x, 180 + Math.round(Math.sin((x / 640) * Math.PI * 6) * 8), 1, 40, '#131026');
  save('trees', img);
}

function buildGraves() {
  const img = image(640, 120);
  const p = painter(img);
  const rnd = random(31);
  for (let x = 16; x < 620; x += 44) {
    const h = 30 + Math.floor(rnd() * 26);
    const top = 110 - h;
    if (rnd() < 0.4) {
      p.rect(x + 7, top, 5, h, '#3b3a62');
      p.rect(x, top + 8, 19, 5, '#3b3a62');
    } else {
      p.disc(x + 10, top + 10, 10, '#3b3a62');
      p.rect(x, top + 10, 21, h - 10, '#3b3a62');
    }
  }
  for (let n = 0; n < 150; n++) p.disc(Math.floor(rnd() * 640), 100 + Math.floor(rnd() * 18), 4 + Math.floor(rnd() * 9), '#3fae62', 90);
  save('graves', img);
}

// Two 32x28 frames: normal and squashed.
function buildBlob(name, body, shade, shine) {
  const img = image(64, 28);
  const p = painter(img);
  [0, 1].forEach((frame) => {
    const cx = frame * 32 + 16;
    const rx = 13 + frame;
    const ry = 13 - frame * 2;
    const cy = 27 - ry;
    for (let y = -ry; y <= ry; y++) {
      for (let x = -rx; x <= rx; x++) {
        const d = (x / rx) ** 2 + (y / ry) ** 2;
        if (d <= 1) p.set(cx + x, cy + y, d > 0.78 ? '#1b1024' : y > ry / 3 ? shade : body);
      }
    }
    p.rect(cx - 7, cy - ry + 3, 4, 2, shine);
    for (const eye of [-7, 2]) {
      p.rect(cx + eye, cy - 3, 4, 5, '#ffffff');
      p.rect(cx + eye, cy - 2, 2, 3, '#1b1024');
    }
    p.rect(cx - 5, cy + 5, 9, 2, '#1b1024');
  });
  save(`blob-${name}`, img);
}

// Two 48x64 frames: open to attack, and shielded with the hourglass glowing.
function buildReaper() {
  const img = image(96, 64);
  const p = painter(img);
  [0, 1].forEach((frame) => {
    const x = frame * 48;
    if (frame === 1) p.disc(x + 24, 32, 23, '#b98cff', 70);
    for (let y = 18; y < 62; y++) {
      const half = 8 + Math.floor((y - 18) / 5);
      p.rect(x + 24 - half, y, half * 2, 1, '#2a1f3d');
      p.set(x + 24 - half, y, '#8f7fc0');
      p.set(x + 23 + half, y, '#8f7fc0');
    }
    p.disc(x + 24, 16, 13, '#3a2b55');
    p.disc(x + 22, 18, 8, '#0b0713');
    p.rect(x + 17, 16, 3, 2, frame ? '#ff6a6a' : '#f6e27a');
    p.rect(x + 24, 16, 3, 2, frame ? '#ff6a6a' : '#f6e27a');
    const sand = frame ? '#f6e27a' : '#6c6880';
    p.rect(x + 3, 30, 12, 2, '#c9a54a');
    p.rect(x + 3, 46, 12, 2, '#c9a54a');
    for (let k = 0; k < 7; k++) {
      p.rect(x + 4 + k * 0.7, 32 + k, 10 - k * 1.4, 1, sand);
      p.rect(x + 8 - k * 0.7, 39 + k, 2 + k * 1.4, 1, sand);
    }
  });
  save('reaper', img);
}

// Two 48x40 frames of a hooded rider on a scooter, facing left.
function buildRider() {
  const img = image(96, 40);
  const p = painter(img);
  [0, 1].forEach((frame) => {
    const x = frame * 48;
    for (const wheel of [11, 37]) {
      p.disc(x + wheel, 33, 6, '#171022');
      p.disc(x + wheel, 33, 2 + frame, '#8f8aa8');
    }
    p.rect(x + 10, 26, 28, 6, '#c0392f');
    p.rect(x + 6, 14, 4, 16, '#c0392f');
    p.rect(x + 3, 14, 10, 3, '#8f8aa8');
    for (let y = 10; y < 28; y++) p.rect(x + 20 - Math.floor((y - 10) / 5), y, 13 + Math.floor((y - 10) / 4), 1, '#2a1f3d');
    p.disc(x + 24, 9, 8, '#3a2b55');
    p.disc(x + 21, 10, 4, '#0b0713');
    p.rect(x + 18, 9, 2, 2, '#f6e27a');
    p.line(x + 22, 17, x + 9, 17, 2, '#3a2b55');
  });
  save('rider', img);
}

function buildSmallThings() {
  const ghost = image(40, 48);
  let p = painter(ghost);
  p.disc(16, 16, 14, '#e8fbff', 220);
  p.rect(2, 16, 29, 22, '#e8fbff', 220);
  for (let x = 2; x < 31; x += 10) p.disc(x + 4, 38, 4, '#e8fbff', 220);
  p.rect(9, 12, 4, 6, '#1b1024');
  p.rect(19, 12, 4, 6, '#1b1024');
  p.disc(30, 28, 8, '#c9a54a');
  p.disc(30, 28, 5, '#8fe3ff');
  p.line(34, 33, 38, 42, 3, '#8a5a34');
  save('ghost', ghost);

  const win = image(40, 48);
  p = painter(win);
  p.rect(0, 0, 40, 48, '#2a1c33');
  p.rect(3, 3, 34, 42, '#f6c75a');
  p.disc(20, 20, 8, '#2a1c33');
  p.rect(10, 29, 21, 16, '#2a1c33');
  p.rect(19, 3, 2, 14, '#2a1c33');
  save('window', win);

  const spit = image(12, 12);
  p = painter(spit);
  p.disc(6, 6, 5, '#2f9b3f');
  p.disc(5, 5, 3, '#9cff6a');
  save('spit', spit);

  const pot = image(14, 14);
  p = painter(pot);
  p.rect(2, 5, 10, 8, '#b5563a');
  p.rect(1, 3, 12, 3, '#d9714f');
  p.disc(7, 2, 2, '#5fc7a0');
  save('pot', pot);
}

function buildDusk() {
  const sky = image(640, 360);
  const p = painter(sky);
  const bands = ['#3b2a5e', '#5a3470', '#7d4178', '#a85374', '#cf6d6a', '#e89463'];
  bands.forEach((color, i) => p.rect(0, i * 60, 640, 60, color));
  p.disc(130, 90, 26, '#ffe0a0', 200);
  p.rect(0, 300, 640, 60, '#140c22'); // only ever seen down the pits
  save('sky-dusk', sky);
  buildHouses('houses-far', 240, '#4a3566', '#3c2a55', '#c98f62', 41);
  buildHouses('houses', 250, '#342349', '#251837', '#f6c75a', 57);
}

function buildHouses(name, height, color, roof, lit, seed) {
  const img = image(640, height);
  const p = painter(img);
  const rnd = random(seed);
  for (let x = 0; x < 640; x += 128) {
    const top = 50 + Math.floor(rnd() * 40);
    p.rect(x + 8, top, 108, height - top, color);
    for (let k = 0; k < 34; k++) p.rect(x + 62 - k * 1.9, top - 34 + k, k * 3.8, 1, roof);
    for (let wx = x + 20; wx < x + 100; wx += 28) {
      for (let wy = top + 14; wy < height - 30; wy += 30) if (rnd() < 0.7) p.rect(wx, wy, 14, 16, lit);
    }
  }
  save(name, img);
}

function buildSpiral() {
  const size = 736; // covers the screen's diagonal at any angle
  const img = image(size, size);
  const p = painter(img);
  const c = size / 2;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const turn = (Math.atan2(y - c, x - c) / Math.PI) * 3 + Math.hypot(x - c, y - c) / 34;
      p.set(x, y, ((turn % 2) + 2) % 2 < 1 ? '#0b2f3d' : '#13596a');
    }
  }
  save('spiral', img);
}

function buildRooms() {
  const house = image(640, 360);
  let p = painter(house);
  p.rect(0, 0, 640, 360, '#4a2c33');
  for (let x = 0; x < 640; x += 32) p.rect(x, 0, 12, 360, '#53323a');
  p.rect(0, 250, 640, 110, '#3a222a');
  p.rect(0, 250, 640, 4, '#7a4d45');
  for (const x of [70, 390]) {
    p.rect(x, 90, 90, 80, '#2a1822');
    p.rect(x + 4, 94, 82, 72, '#1d2a52');
    p.rect(x + 43, 94, 4, 72, '#2a1822');
    p.rect(x + 4, 128, 82, 4, '#2a1822');
  }
  p.disc(250, 120, 26, '#c9a54a');
  p.disc(250, 120, 22, '#efe3c2');
  p.rect(249, 104, 2, 17, '#2a1822');
  p.rect(249, 119, 13, 2, '#2a1822');
  for (let x = 520; x < 620; x += 34) p.disc(x, 190, 13, '#6f6a80');
  p.rect(505, 160, 125, 5, '#7a4d45');
  save('wall-house', house);

  const lab = image(640, 360);
  p = painter(lab);
  p.rect(0, 0, 640, 360, '#10261f');
  for (let x = 0; x < 640; x += 40) p.rect(x, 0, 2, 360, '#1b3d31');
  for (let y = 0; y < 360; y += 40) p.rect(0, y, 640, 2, '#1b3d31');
  const rnd = random(23);
  for (let i = 0; i < 26; i++) p.disc(Math.floor(rnd() * 600) + 20, Math.floor(rnd() * 320) + 20, 4 + rnd() * 8, '#4fbf5a', 60);
  save('wall-lab', lab);

  const door = image(24, 96);
  p = painter(door);
  p.rect(0, 0, 24, 96, '#2a1822');
  p.rect(2, 2, 20, 94, '#8a5a34');
  for (const y of [10, 54]) p.rect(5, y, 14, 34, '#6b4430');
  p.disc(18, 50, 2, '#f6d76a');
  save('door', door);

  const vial = image(14, 22);
  p = painter(vial);
  p.rect(4, 0, 6, 4, '#8a5a34');
  p.rect(5, 4, 4, 5, '#e8fbff');
  p.disc(7, 14, 7, '#e8fbff');
  p.disc(7, 15, 5, '#4fd6ff');
  save('vial', vial);

  const lever = image(28, 26);
  p = painter(lever);
  p.line(14, 20, 22, 4, 4, '#a29ebb');
  p.disc(22, 5, 4, '#f0574f');
  p.rect(2, 18, 24, 8, '#77738f');
  p.rect(2, 18, 24, 2, '#c9c5dd');
  save('lever', lever);
}

function buildHeart() {
  const rows = ['.##.##.', '#o####.', '#######', '#######', '.#####.', '..###..', '...#...'];
  const img = image(14, 14);
  const p = painter(img);
  rows.forEach((row, y) => [...row].forEach((c, x) => c !== '.' && p.rect(x * 2, y * 2, 2, 2, c === 'o' ? '#ffb3b8' : '#e8364f')));
  save('heart', img);
}

// 5x7 pixel letters; each string is the seven rows, 5 bits per row.
const GLYPHS = {
  ' ': '0000000', A: 'EHHVHHH', B: 'UHHUHHU', C: 'EHGGGHE', D: 'UHHHHHU', E: 'VGGUGGV', F: 'VGGUGGG',
  G: 'EHGNHHF', H: 'HHHVHHH', I: 'E44444E', J: '72222IC', K: 'HIKOKIH', L: 'GGGGGGV', M: 'HRLLHHH',
  N: 'HHPLJHH', O: 'EHHHHHE', P: 'UHHUGGG', Q: 'EHHHLID', R: 'UHHUKIH', S: 'FGGE11U', T: 'V444444',
  U: 'HHHHHHE', V: 'HHHHHA4', W: 'HHHLLLA', X: 'HHA4AHH', Y: 'HHA4444', Z: 'V1248GV',
  0: 'EHJLPHE', 1: '4C4444E', 2: 'EH1248V', 3: 'V2421HE', 4: '26AIV22', 5: 'VGU11HE', 6: '68GUHHE',
  7: 'V124888', 8: 'EHHEHHE', 9: 'EHHF12C', '-': '000V000', ':': '0400040', '?': 'EH12404',
  '!': '4444404', '.': '0000004', '/': '0112480', '`': '8420000',
};

function buildFont() {
  const chars = Object.keys(GLYPHS);
  // object keys list digits first; the game reads the same order from font.json
  const perRow = 16;
  const img = image(perRow * 6, Math.ceil(chars.length / perRow) * 8);
  const p = painter(img);
  chars.forEach((char, i) => {
    [...GLYPHS[char]].forEach((digit, y) => {
      const bits = parseInt(digit, 32);
      for (let x = 0; x < 5; x++) {
        if (bits & (16 >> x)) p.set((i % perRow) * 6 + x, Math.floor(i / perRow) * 8 + y, '#ffffff');
      }
    });
  });
  save('font', img);
  fs.writeFileSync(`${OUT}/font.json`, `${JSON.stringify({ chars: chars.join(''), width: 6, height: 8, charsPerRow: perRow })}\n`);
}

fs.mkdirSync(OUT, { recursive: true });
buildTiles();
buildSky();
buildTrees();
buildGraves();
buildHeart();
buildReaper();
buildRider();
buildSmallThings();
buildDusk();
buildSpiral();
buildRooms();
buildBlob('blue', '#4aa8ff', '#2a6fc4', '#bfe2ff');
buildBlob('red', '#f0574f', '#b02a36', '#ffc0b8');
buildBlob('green', '#6fd44f', '#3b9434', '#d6ffb0');
buildBlob('yellow', '#f4c93c', '#c98f22', '#fff1a8');
buildFont();
console.log(`Placeholder art written to ${OUT}`);
