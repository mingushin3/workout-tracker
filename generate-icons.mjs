/**
 * Run once to generate PWA icons: node generate-icons.mjs
 * Requires: npm install -D sharp (optional) OR uses canvas API
 *
 * This script creates simple green-on-black dumbbell icons.
 * If you have Node 18+ you can run it directly.
 */
import { createCanvas } from "canvas";
import { writeFileSync, mkdirSync } from "fs";

const sizes = [72, 192, 512];
mkdirSync("public/icons", { recursive: true });

for (const size of sizes) {
  const canvas = createCanvas(size, size);
  const ctx = canvas.getContext("2d");

  // Background
  ctx.fillStyle = "#0f0f0f";
  ctx.beginPath();
  ctx.roundRect(0, 0, size, size, size * 0.2);
  ctx.fill();

  // Dumbbell icon (simplified)
  ctx.fillStyle = "#22c55e";
  const cx = size / 2;
  const cy = size / 2;
  const barW = size * 0.45;
  const barH = size * 0.08;
  const plateW = size * 0.12;
  const plateH = size * 0.35;
  const r = size * 0.04;

  // bar
  ctx.fillRect(cx - barW / 2, cy - barH / 2, barW, barH);
  // left plate
  ctx.beginPath();
  ctx.roundRect(cx - barW / 2 - plateW, cy - plateH / 2, plateW, plateH, r);
  ctx.fill();
  // right plate
  ctx.beginPath();
  ctx.roundRect(cx + barW / 2, cy - plateH / 2, plateW, plateH, r);
  ctx.fill();

  writeFileSync(`public/icons/icon-${size}.png`, canvas.toBuffer("image/png"));
  console.log(`Created icon-${size}.png`);
}
