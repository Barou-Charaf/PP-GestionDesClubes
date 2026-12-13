// Compose the original photos and logos in SVG, then export one transparent WebP.
// Run from any directory with: node Frontend/scripts/build-collages.mjs
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { Buffer } from 'node:buffer';
import sharp from 'sharp';

const assets = new URL('../src/assets/', import.meta.url);
const output = new URL('collages/', assets);
mkdirSync(output, { recursive: true });

async function collage(name, width, height, layers) {
  const definitions = [];
  const images = layers.map(([file, x, y, w, h, radius = 24, fit = 'slice'], index) => {
    const mime = file.endsWith('.png') ? 'image/png' : 'image/jpeg';
    const data = readFileSync(new URL(file, assets)).toString('base64');
    definitions.push(`<clipPath id="clip${index}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${radius}"/></clipPath>`);
    return `<g filter="url(#shadow)"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${radius}" fill="white"/><image href="data:${mime};base64,${data}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid ${fit}" clip-path="url(#clip${index})"/></g>`;
  });
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}"><defs><filter id="shadow" x="-40%" y="-40%" width="180%" height="180%"><feDropShadow dx="-5" dy="10" stdDeviation="12" flood-color="#7e22fe" flood-opacity=".12"/></filter>${definitions.join('')}</defs>${images.join('')}</svg>`;
  // Render at twice the layout resolution for crisp high-density displays.
  // This locally authored SVG embeds the original photos, exceeding libxml's 10 MB limit.
  const image = await sharp(Buffer.from(svg), { density: 144, unlimited: true }).webp({ quality: 90 }).toBuffer();
  writeFileSync(new URL(`${name}.webp`, output), image);
}

await collage('hero', 960, 690, [
  ['Rotaract3.jpeg', 156, 157, 550, 373, 50],
  ['Geeks.jpeg', 706, 157, 225, 373, 0],
  ['enset.jpeg', 20, 32, 350, 263, 50],
  ['mechatronic.jpeg', 477, 82, 188, 94, 47],
  ['Rotaract.jpeg', 157, 389, 94, 94, 47],
  ['Rotaract2.jpeg', 391, 407, 376, 250, 50],
  ['emiu.png', 760, 489, 126, 94, 47],
]);
await collage('clubs', 420, 420, [
  ['ensetLogo.png', 71, 117, 64, 64, 0, 'meet'],
  ['one1.jpeg', 140, 50, 216, 270],
  ['Geeks.jpeg', 60, 173, 144, 192],
]);
await collage('events', 470, 420, [
  ['two1.jpeg', 75, 103, 360, 240],
  ['two2.jpeg', 190, 50, 144, 106],
  ['two3.png', 305, 272, 144, 106],
  ['two4.jpeg', 155, 275, 108, 77],
  ['two5.jpeg', 103, 314, 90, 64],
  ['two6.png', 25, 120, 126, 84],
]);
await collage('announcements', 490, 490, [
  ['three1.jpeg', 75, 122, 360, 277],
  ['three2.jpeg', 345, 201, 108, 79],
  ['three3.jpeg', 356, 82, 108, 79],
  ['Rotaract.jpeg', 235, 342, 108, 77],
  ['emiu.png', 103, 389, 90, 64],
  ['image.png', 195, 30, 137, 91, 46],
  ['mechatronic.jpeg', 25, 177, 126, 84],
]);
await collage('quote-logos-left', 180, 400, [
  ['emiu.png', 75, 25, 80, 80, 40],
  ['mechatronic.jpeg', 25, 175, 40, 40, 20],
  ['Rotaract.jpeg', 60, 290, 60, 60, 30],
]);
await collage('quote-logos-right', 180, 400, [
  ['three2.jpeg', 25, 25, 80, 80, 40],
  ['Rotaract.jpeg', 115, 175, 40, 40, 20],
  ['three3.jpeg', 60, 290, 60, 60, 30],
]);
