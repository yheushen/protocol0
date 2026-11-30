// Draws the app icon: the Pubstad mark on a white rounded square, 1024 by 1024 px, into build/icon.png.
// The mark is only squares (the same mark as src/shell/Mark.tsx), so no font is needed.
// electron-builder makes the Mac and Windows icons from this file. Run: node scripts/make-icon.mjs
import { writeFileSync, mkdirSync } from 'node:fs';
import { deflateSync } from 'node:zlib';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const S = 1024;
const px = new Uint8Array(S * S * 4); // transparent
const set = (x, y, [r, g, b]) => {
  const i = (y * S + x) * 4;
  px[i] = r; px[i + 1] = g; px[i + 2] = b; px[i + 3] = 255;
};
const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];

// The white rounded square, with the margin macOS icons use (824 px inside 1024).
const M = 100, R = 185, IN = S - 2 * M;
const inRounded = (x, y) => {
  const cx = Math.min(Math.max(x, M + R), M + IN - R), cy = Math.min(Math.max(y, M + R), M + IN - R);
  return (x - cx) ** 2 + (y - cy) ** 2 <= R * R;
};
for (let y = M; y < M + IN; y++) for (let x = M; x < M + IN; x++) if (inRounded(x + 0.5, y + 0.5)) set(x, y, hex('#ffffff'));
// a soft line around it
for (let y = M - 2; y < M + IN + 2; y++) for (let x = M - 2; x < M + IN + 2; x++) {
  if (!inRounded(x + 0.5, y + 0.5) && px[(y * S + x) * 4 + 3] === 0) {
    const near = [[-3, 0], [3, 0], [0, -3], [0, 3]].some(([dx, dy]) => inRounded(x + dx + 0.5, y + dy + 0.5));
    if (near) set(x, y, hex('#dcdfe6'));
  }
}

// The mark: a viewBox of 30 units drawn 540 px wide in the middle.
const U = 18, O = (S - 30 * U) / 2;
const rect = (x, y, w, h, colour) => {
  for (let j = Math.round(O + y * U); j < Math.round(O + (y + h) * U); j++)
    for (let i = Math.round(O + x * U); i < Math.round(O + (x + w) * U); i++) set(i, j, hex(colour));
};
for (const [x, y] of [[0, 0], [11, 0], [22, 0], [0, 11], [11, 11]]) rect(x, y, 8, 8, '#1b32d1');
for (const [x, y] of [[22, 11], [0, 22], [11, 22], [22, 22]]) {
  // an empty square: a grey line of 1.2 units around white
  rect(x, y, 8, 8, '#8b8e98');
  rect(x + 1.2, y + 1.2, 8 - 2.4, 8 - 2.4, '#ffffff');
}

// PNG encoding
const crcTable = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
const crc = (buf) => {
  let c = 0xffffffff;
  for (const b of buf) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};
const chunk = (type, data) => {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type), data]);
  const c = Buffer.alloc(4); c.writeUInt32BE(crc(td));
  return Buffer.concat([len, td, c]);
};
const ihdr = Buffer.alloc(13);
ihdr.writeUInt32BE(S, 0); ihdr.writeUInt32BE(S, 4);
ihdr[8] = 8; ihdr[9] = 6; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
const raw = Buffer.alloc(S * (S * 4 + 1));
for (let y = 0; y < S; y++) {
  raw[y * (S * 4 + 1)] = 0;
  Buffer.from(px.buffer, y * S * 4, S * 4).copy(raw, y * (S * 4 + 1) + 1);
}
const png = Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
const out = resolve(dirname(fileURLToPath(import.meta.url)), '..', 'build', 'icon.png');
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, png);
console.log(`Wrote ${out} (${S} by ${S} px, ${png.length} bytes).`);
