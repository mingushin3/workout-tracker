/**
 * Creates minimal placeholder PNG icons using only Node.js built-ins.
 * Run: node scripts/make-icons.mjs
 */
import { writeFileSync, mkdirSync } from "fs";
import { createHash } from "crypto";
import zlib from "zlib";

function writePNG(width, height, pixels) {
  // pixels: Uint8Array of RGBA, row-major
  const IHDR = makeChunk("IHDR", Buffer.from([
    (width >> 24) & 0xff, (width >> 16) & 0xff, (width >> 8) & 0xff, width & 0xff,
    (height >> 24) & 0xff, (height >> 16) & 0xff, (height >> 8) & 0xff, height & 0xff,
    8, // bit depth
    2, // color type: RGB
    0, 0, 0,
  ]));

  // Build raw image data (filter byte 0 per row)
  const raw = Buffer.alloc(height * (1 + width * 3));
  for (let y = 0; y < height; y++) {
    raw[y * (1 + width * 3)] = 0; // filter
    for (let x = 0; x < width; x++) {
      const si = (y * width + x) * 4;
      const di = y * (1 + width * 3) + 1 + x * 3;
      raw[di] = pixels[si];
      raw[di + 1] = pixels[si + 1];
      raw[di + 2] = pixels[si + 2];
    }
  }

  const compressed = zlib.deflateSync(raw, { level: 6 });
  const IDAT = makeChunk("IDAT", compressed);
  const IEND = makeChunk("IEND", Buffer.alloc(0));

  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), // PNG signature
    IHDR,
    IDAT,
    IEND,
  ]);
}

function makeChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeB = Buffer.from(type, "ascii");
  const crcInput = Buffer.concat([typeB, data]);
  const crc = crc32(crcInput);
  const crcB = Buffer.alloc(4);
  crcB.writeUInt32BE(crc >>> 0, 0);
  return Buffer.concat([len, typeB, data, crcB]);
}

function crc32(buf) {
  const table = crc32.table || (crc32.table = makeTable());
  let crc = 0xffffffff;
  for (const b of buf) crc = (table[(crc ^ b) & 0xff] ^ (crc >>> 8));
  return (crc ^ 0xffffffff) >>> 0;
}

function makeTable() {
  const t = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) c = (c & 1) ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[i] = c;
  }
  return t;
}

function drawIcon(size) {
  const pixels = new Uint8Array(size * size * 4);
  const cx = size / 2, cy = size / 2;
  const radius = size * 0.48;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const i = (y * size + x) * 4;
      const dx = x - cx, dy = y - cy;
      const dist = Math.sqrt(dx * dx + dy * dy);

      // Background: dark circle
      if (dist < radius) {
        pixels[i] = 15;   // R
        pixels[i+1] = 15; // G
        pixels[i+2] = 15; // B
        pixels[i+3] = 255;

        // Dumbbell bar
        const barH = size * 0.08;
        const barW = size * 0.44;
        if (Math.abs(dy) < barH / 2 && Math.abs(dx) < barW / 2) {
          pixels[i] = 34; pixels[i+1] = 197; pixels[i+2] = 94;
        }

        // Left plate
        const pw = size * 0.1, ph = size * 0.34;
        if (dx > -barW / 2 - pw - 2 && dx < -barW / 2 + 2 && Math.abs(dy) < ph / 2) {
          pixels[i] = 34; pixels[i+1] = 197; pixels[i+2] = 94;
        }
        // Right plate
        if (dx > barW / 2 - 2 && dx < barW / 2 + pw + 2 && Math.abs(dy) < ph / 2) {
          pixels[i] = 34; pixels[i+1] = 197; pixels[i+2] = 94;
        }
      } else {
        // transparent background → white for PWA compat
        pixels[i] = 15; pixels[i+1] = 15; pixels[i+2] = 15; pixels[i+3] = 0;
      }
    }
  }
  return pixels;
}

mkdirSync("public/icons", { recursive: true });

for (const size of [72, 192, 512]) {
  const pixels = drawIcon(size);
  const png = writePNG(size, size, pixels);
  writeFileSync(`public/icons/icon-${size}.png`, png);
  console.log(`✓ public/icons/icon-${size}.png (${png.length} bytes)`);
}
console.log("Done!");
