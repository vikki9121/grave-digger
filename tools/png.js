// Minimal PNG read/write (8-bit RGBA only), so the art tools need no dependencies.
import fs from 'node:fs';
import zlib from 'node:zlib';

const SIGNATURE = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

function crc(buf) {
  let c = ~0;
  for (const v of buf) {
    c ^= v;
    for (let i = 0; i < 8; i++) c = c & 1 ? (c >>> 1) ^ 0xedb88320 : c >>> 1;
  }
  return ~c >>> 0;
}

function chunk(type, data) {
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type), data]);
  const check = Buffer.alloc(4);
  check.writeUInt32BE(crc(body));
  return Buffer.concat([length, body, check]);
}

export function image(w, h) {
  return { w, h, data: Buffer.alloc(w * h * 4) };
}

// Reads only what writePng produces: RGBA with unfiltered rows.
export function readPng(file) {
  const buf = fs.readFileSync(file);
  let at = SIGNATURE.length;
  let w = 0;
  let h = 0;
  const packed = [];
  while (at < buf.length) {
    const length = buf.readUInt32BE(at);
    const type = buf.toString('ascii', at + 4, at + 8);
    const data = buf.subarray(at + 8, at + 8 + length);
    if (type === 'IHDR') {
      w = data.readUInt32BE(0);
      h = data.readUInt32BE(4);
      if (data[8] !== 8 || data[9] !== 6) throw new Error(`${file}: expected 8-bit RGBA`);
    }
    if (type === 'IDAT') packed.push(data);
    at += length + 12;
  }
  const raw = zlib.inflateSync(Buffer.concat(packed));
  const out = image(w, h);
  for (let y = 0; y < h; y++) {
    const row = y * (w * 4 + 1);
    if (raw[row] !== 0) throw new Error(`${file}: filtered PNG rows are not supported`);
    raw.copy(out.data, y * w * 4, row + 1, row + 1 + w * 4);
  }
  return out;
}

export function writePng(file, { w, h, data }) {
  const raw = Buffer.alloc((w * 4 + 1) * h);
  for (let y = 0; y < h; y++) data.copy(raw, y * (w * 4 + 1) + 1, y * w * 4, (y + 1) * w * 4);
  const header = Buffer.alloc(13);
  header.writeUInt32BE(w, 0);
  header.writeUInt32BE(h, 4);
  header[8] = 8;
  header[9] = 6;
  fs.writeFileSync(
    file,
    Buffer.concat([SIGNATURE, chunk('IHDR', header), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]),
  );
}
