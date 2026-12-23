// Renders .github/banner.png, the image at the top of the README, from svg/.
// 1280x640 is also the size GitHub recommends for the repository's social preview.
import sharp from 'sharp';
import { allFlags, path } from './lib.mjs';

const W = 1280;
const H = 640;
const COLS = 11;
const ROWS = 7;
const FLAG_W = 98;
const FLAG_H = 70;
const GAP = 16;

// One code per visible flag; the title card takes the middle of rows 3 to 5.
const codes = (
  'BR JP ZA CA SE KE MX GR KR JM CH ' +
  'AR NO IN GH CL FR CO TR UY PT VN ' +
  'DE SC TZ GB ' +
  'IS CR NZ PL ' +
  'PE NA IE BD ' +
  'VE GE HR BS CZ BB PH AT TT KN SK ' +
  'PG BE DO MK LA RO CD US HU BW KZ'
).split(' ');
const known = new Set(allFlags.map((f) => f.code));
for (const code of codes) if (!known.has(code)) throw new Error(`Unknown flag ${code}`);
if (new Set(codes).size !== codes.length) throw new Error('Repeated flag in the banner');

const cells = [];
for (let row = 0; row < ROWS; row++)
  for (let col = 0; col < COLS; col++)
    if (row < 2 || row > 4 || col < 2 || col > 8) cells.push({ row, col });
if (cells.length !== codes.length) throw new Error(`The banner needs ${cells.length} flags, got ${codes.length}`);

const mask = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${FLAG_W}" height="${FLAG_H}"><rect width="100%" height="100%" rx="7"/></svg>`);
const left = Math.round((W - (COLS * FLAG_W + (COLS - 1) * GAP)) / 2);
const top = Math.round((H - (ROWS * FLAG_H + (ROWS - 1) * GAP)) / 2);

const flags = await Promise.all(
  codes.map(async (code, i) => ({
    input: await sharp(path('svg', `${code}.svg`), { density: 72 * 8 })
      .resize(FLAG_W, FLAG_H)
      .composite([{ input: mask, blend: 'dest-in' }])
      .png()
      .toBuffer(),
    left: left + cells[i].col * (FLAG_W + GAP),
    top: top + cells[i].row * (FLAG_H + GAP),
  })),
);

// Title card, covering the middle of the wall.
const cw = 7 * FLAG_W + 6 * GAP + 2 * GAP;
const ch = 3 * FLAG_H + 2 * GAP + 2 * GAP;
const card = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <rect x="${(W - cw) / 2}" y="${(H - ch) / 2}" width="${cw}" height="${ch}" fill="#15171c"/>
  <g text-anchor="middle" font-family="Inter, 'Helvetica Neue', Arial, sans-serif">
    <text x="${W / 2}" y="322" font-size="104" font-weight="700" letter-spacing="-3" fill="#fff">flag-icons</text>
    <text x="${W / 2}" y="382" font-size="31" fill="#b4b9c3">${allFlags.length} flags · SVG · PNG · CSS · Sass · TypeScript</text>
  </g>
</svg>`);

await sharp({ create: { width: W, height: H, channels: 3, background: '#15171c' } })
  .composite([...flags, { input: card }])
  .png({ compressionLevel: 9, palette: true, quality: 95 })
  .toFile(path('.github/banner.png'));
console.log('banner: .github/banner.png');
