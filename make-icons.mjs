import sharp from 'sharp';
import fs from 'fs';

fs.mkdirSync('public/icons', { recursive: true });

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
  <rect width="100" height="100" rx="20" fill="#0f0f0f"/>
  <text x="50" y="68" font-size="60" text-anchor="middle">🏋️</text>
</svg>`;

const buf = Buffer.from(svg);

for (const size of [72, 192, 512]) {
  await sharp(buf).resize(size, size).png().toFile(`public/icons/icon-${size}.png`);
  console.log(`✅ icon-${size}.png 생성 완료`);
}