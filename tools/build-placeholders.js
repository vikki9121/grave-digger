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
buildBlob('yellow', '#f4c93c', '#c98f22', '#fff1a8');
buildFont();
console.log(`Placeholder art written to ${OUT}`);
