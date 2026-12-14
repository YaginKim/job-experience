// Parts shared by the school-office (행정실) scenes: the room, a desk, paper, the
// visitor window and the phone. Every drawing notes its origin.
import { OUT } from './common.js';

export { OUT };
export const INK = '#2f3a44';
export const WOOD = '#c9a06a';
export const WOOD_D = '#a3773f';

/** pale painted wall, grey wainscot and a tiled floor */
export function office({ floor = 760 } = {}) {
  return `
    <rect width="1600" height="900" fill="#eef0ea"/>
    <rect y="${floor - 120}" width="1600" height="120" fill="#dde2d6"/><path d="M0 ${floor - 120}H1600" stroke="#b7bca9" stroke-width="5"/>
    <rect y="${floor}" width="1600" height="${900 - floor}" fill="#b7b1a4"/>
    ${Array.from({ length: 17 }, (_, i) => `<path d="M${i * 100} ${floor}V900" stroke="#a49e90" stroke-width="2"/>`).join('')}
    <path d="M0 ${floor + 70}H1600" stroke="#a49e90" stroke-width="2"/>
    <path d="M0 ${floor}H1600" stroke="#857f72" stroke-width="5"/>`;
}

/** a wooden desk: top at y from x0 to x1, legs to the floor */
export const desk = (x0, x1, y, floor = 760) => `
  <rect x="${x0}" y="${y}" width="${x1 - x0}" height="26" rx="5" fill="${WOOD}" ${OUT}/>
  <rect x="${x0 + 16}" y="${y + 26}" width="${x1 - x0 - 32}" height="${Math.min(120, floor - y - 26)}" fill="${WOOD_D}" ${OUT}/>
  <rect x="${x0 + 24}" y="${y + 26}" width="22" height="${floor - y - 26}" fill="${WOOD_D}" ${OUT}/>
  <rect x="${x1 - 46}" y="${y + 26}" width="22" height="${floor - y - 26}" fill="${WOOD_D}" ${OUT}/>`;

/**
 * a sheet of paper (origin = middle). `title` is the big line, `lines` the small ones
 * (strings), `tag` a coloured corner label like '개인정보'.
 */
export function paperSvg(id, { w = 150, h = 200, title = '', lines = [], obj = '', tag = '', tagColor = '#c0392b', fill = '#fff', fs = 0 } = {}) {
  const tfs = fs || (String(title).length > 9 ? 15 : 18);
  return `<g id="${id}"${obj ? ` data-obj="${obj}"` : ''}>
    <rect x="${-w / 2 - 8}" y="${-h / 2 - 8}" width="${w + 16}" height="${h + 16}" fill="#fff" opacity=".01"/>
    <rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="4" fill="${fill}" ${OUT}/>
    ${title ? `<text y="${-h / 2 + 34}" text-anchor="middle" font-size="${tfs}" font-weight="900" fill="${INK}">${title}</text>` : ''}
    ${lines.length ? lines.map((l, i) => `<text x="${-w / 2 + 14}" y="${-h / 2 + 62 + i * 22}" font-size="14" font-weight="700" fill="#5f6b75">${l}</text>`).join('')
      : Array.from({ length: Math.max(0, Math.floor((h - 70) / 22)) }, (_, i) => `<path d="M${-w / 2 + 16} ${-h / 2 + 58 + i * 22}H${w / 2 - 16 - (i % 3) * 14}" stroke="#c9ced3" stroke-width="5" stroke-linecap="round"/>`).join('')}
    ${tag ? `<rect x="${w / 2 - 78}" y="${-h / 2 - 12}" width="84" height="26" rx="6" fill="${tagColor}"/><text x="${w / 2 - 36}" y="${-h / 2 + 6}" text-anchor="middle" font-size="14" font-weight="900" fill="#fff">${tag}</text>` : ''}
  </g>`;
}

/** the visitor window (민원 창구): counter top at y with a glass panel above, from x0 to x1 */
export const windowCounter = (x0, x1, y, floor = 760) => `
  <rect x="${x0}" y="${y - 330}" width="${x1 - x0}" height="16" fill="#8e9ba6" ${OUT}/>
  <rect x="${x0 + 10}" y="${y - 314}" width="${x1 - x0 - 20}" height="${314 - 120}" fill="#d9eef8" opacity=".45"/>
  <path d="M${x0 + 40} ${y - 290}l60 -0M${x0 + 40} ${y - 270}l30 0" stroke="#fff" stroke-width="6" opacity=".8"/>
  <rect x="${x0}" y="${y}" width="${x1 - x0}" height="24" rx="5" fill="${WOOD}" ${OUT}/>
  <rect x="${x0 + 12}" y="${y + 24}" width="${x1 - x0 - 24}" height="${floor - y - 24}" fill="#dfe3d8" ${OUT}/>
  <rect x="${(x0 + x1) / 2 - 80}" y="${y + 50}" width="160" height="40" rx="8" fill="#3f7d4e"/><text x="${(x0 + x1) / 2}" y="${y + 78}" text-anchor="middle" font-size="20" font-weight="900" fill="#fff">민원 창구</text>`;

/** a desk phone (origin = middle of the base). The handset is its own group `#<id>Hand`. */
export const phoneSvg = (id, { obj = '' } = {}) => `<g id="${id}">
  <path d="M-110 40L-90 -30H90L110 40Z" fill="#3b4a57" ${OUT}/>
  ${Array.from({ length: 12 }, (_, i) => `<rect x="${-36 + (i % 3) * 26}" y="${-18 + Math.floor(i / 3) * 13}" width="18" height="9" rx="3" fill="#c9d1d8"/>`).join('')}
  <rect x="50" y="-20" width="30" height="16" rx="4" fill="#7cf0a0" class="lamp"/>
  <g id="${id}Hand"${obj ? ` data-obj="${obj}"` : ''}><rect x="-130" y="-90" width="260" height="70" fill="#fff" opacity=".01"/>
    <path d="M-110 -40Q-112 -78 -80 -78H80Q112 -78 110 -40L86 -36Q84 -56 64 -56H-64Q-84 -56 -86 -36Z" fill="#2f3a44" ${OUT}/></g>
</g>`;

/** a stack of paper seen from the side (origin = bottom middle); n sheets */
export const stackSvg = (id, { w = 150, n = 10, obj = '' } = {}) => `<g id="${id}"${obj ? ` data-obj="${obj}"` : ''}>
  <rect x="${-w / 2 - 6}" y="${-n * 3 - 20}" width="${w + 12}" height="${n * 3 + 26}" fill="#fff" opacity=".01"/>
  ${Array.from({ length: n }, (_, i) => `<rect x="${-w / 2 + (i % 2) * 3}" y="${-(i + 1) * 3 - 2}" width="${w}" height="5" fill="${i % 2 ? '#fff' : '#f2f4f6'}" stroke="#9aa3ab" stroke-width="1"/>`).join('')}
</g>`;
