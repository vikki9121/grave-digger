// Turns the hero cut-outs into one clean, game-sized sprite atlas.
// Run with: npm run art
import fs from 'node:fs';
import { image, readPng, writePng } from './png.js';

const SOURCE = 'art/hero';
const OUT = 'public/assets/atlases';
const SCALE = 96 / 298; // a 298px walking cut-out becomes a 96px hero
const CELL = { w: 128, h: 120 };
const FEET_Y = CELL.h - 2;

// Frame name -> cut-out file. Order sets the order in the atlas.
const FRAMES = ['lean', 'walk1', 'walk2', 'walk3', 'raise', 'dig'];

// Leftover dirt in front of the shovel, as fractions of the cut-out [x0, y0].
const DIRT = { dig: [0.6, 0.86], raise: [0.69, 0.86], lean: [0.68, 0.88] };

// Removes pixels of the listed region that look like brown soil.
function removeDirt(img, [fx, fy]) {
  for (let y = Math.floor(img.h * fy); y < img.h; y++) {
    for (let x = Math.floor(img.w * fx); x < img.w; x++) {
      const i = (y * img.w + x) * 4;
      const [r, g, b] = img.data.subarray(i, i + 3);
      const soil = r > b - 4 && r < 130 && g < 100 && b < 90;
      if (soil) img.data[i + 3] = 0;
    }
  }
}

// Keeps only the largest connected shape, which drops the loose specks.
function keepLargest(img) {
  const { w, h, data } = img;
  const seen = new Uint8Array(w * h);
  let best = [];
  for (let start = 0; start < w * h; start++) {
    if (seen[start] || !data[start * 4 + 3]) continue;
    const queue = [start];
    seen[start] = 1;
    for (let k = 0; k < queue.length; k++) {
      const p = queue[k];
      const x = p % w;
      for (const n of [p - w, p + w, x ? p - 1 : -1, x < w - 1 ? p + 1 : -1]) {
        if (n >= 0 && n < w * h && !seen[n] && data[n * 4 + 3]) {
          seen[n] = 1;
          queue.push(n);
        }
      }
    }
    if (queue.length > best.length) best = queue;
  }
  const keep = new Set(best);
  for (let p = 0; p < w * h; p++) if (!keep.has(p)) data[p * 4 + 3] = 0;
}

// Area-average shrink. Alpha is snapped to on/off so edges stay crisp.
function shrink(src, scale) {
  const out = image(Math.round(src.w * scale), Math.round(src.h * scale));
  for (let y = 0; y < out.h; y++) {
    for (let x = 0; x < out.w; x++) {
      let r = 0;
      let g = 0;
      let b = 0;
      let solid = 0;
      let total = 0;
      for (let sy = Math.floor(y / scale); sy < Math.min(src.h, Math.ceil((y + 1) / scale)); sy++) {
        for (let sx = Math.floor(x / scale); sx < Math.min(src.w, Math.ceil((x + 1) / scale)); sx++) {
          const i = (sy * src.w + sx) * 4;
          total++;
          if (!src.data[i + 3]) continue;
          r += src.data[i];
          g += src.data[i + 1];
          b += src.data[i + 2];
          solid++;
        }
      }
      if (solid * 2 < total) continue;
      out.data.set([r / solid, g / solid, b / solid, 255], (y * out.w + x) * 4);
    }
  }
  return out;
}

// Horizontal centre of the red shirt: a steadier anchor than the outline,
// because the shovel sticks out differently in every pose.
function shirtCentre(img) {
  let sum = 0;
  let count = 0;
  for (let p = 0; p < img.w * img.h; p++) {
    const [r, g, b, a] = img.data.subarray(p * 4, p * 4 + 4);
    if (a && r > 90 && g < r * 0.55 && b < r * 0.6) {
      sum += p % img.w;
      count++;
    }
  }
  return count ? sum / count : img.w / 2;
}

function blit(src, dst, dx, dy) {
  for (let y = 0; y < src.h; y++) {
    for (let x = 0; x < src.w; x++) {
      const i = (y * src.w + x) * 4;
      const tx = x + dx;
      const ty = y + dy;
      if (!src.data[i + 3] || tx < 0 || ty < 0 || tx >= dst.w || ty >= dst.h) continue;
      src.data.copy(dst.data, (ty * dst.w + tx) * 4, i, i + 4);
    }
  }
}

const atlas = image(CELL.w * FRAMES.length, CELL.h);
const frames = {};
FRAMES.forEach((name, n) => {
  const cut = readPng(`${SOURCE}/hero-${name}.png`);
  if (DIRT[name]) removeDirt(cut, DIRT[name]);
  keepLargest(cut);
  const small = shrink(cut, SCALE);
  const cell = image(CELL.w, CELL.h);
  blit(small, cell, Math.round(CELL.w / 2 - shirtCentre(small)), FEET_Y - small.h);
  blit(cell, atlas, n * CELL.w, 0);
  const rect = { x: n * CELL.w, y: 0, w: CELL.w, h: CELL.h };
  frames[name] = {
    frame: rect,
    rotated: false,
    trimmed: false,
    spriteSourceSize: { x: 0, y: 0, w: CELL.w, h: CELL.h },
    sourceSize: { w: CELL.w, h: CELL.h },
  };
});

fs.mkdirSync(OUT, { recursive: true });
writePng(`${OUT}/hero.png`, atlas);
fs.writeFileSync(`${OUT}/hero.json`, `${JSON.stringify({ frames, meta: { image: 'hero.png' } }, null, 2)}\n`);
console.log(`Wrote ${OUT}/hero.png (${atlas.w}x${atlas.h}, ${FRAMES.length} frames)`);
