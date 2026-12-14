// Parts shared by the library scenes: the room, books (spine and cover), shelves, the desk.
// Every drawing has its origin noted beside it.
import { OUT } from './common.js';

export { OUT };
export const BOOK_COLORS = ['#c8553d', '#2f6aa5', '#4f9a5a', '#d9a33b', '#7a5aa5', '#3a8f9a', '#b8457a', '#5f7080'];

/** the library room: warm wall, wainscot, wooden floor */
export function room({ floor = 760, windows = true } = {}) {
  return `
    <rect width="1600" height="900" fill="#f3ead9"/>
    ${windows ? [0, 1, 2].map(i => `<rect x="${620 + i * 330}" y="70" width="210" height="130" rx="8" fill="#e3f1f8" stroke="#b99a6c" stroke-width="8"/><path d="M${725 + i * 330} 70V200M${620 + i * 330} 135H${830 + i * 330}" stroke="#b99a6c" stroke-width="5"/>`).join('') : ''}
    <rect y="${floor - 150}" width="1600" height="150" fill="#e6d5b8"/><path d="M0 ${floor - 150}H1600" stroke="#b99a6c" stroke-width="5"/>
    <rect y="${floor}" width="1600" height="${900 - floor}" fill="#c9a06a"/>
    ${Array.from({ length: 9 }, (_, i) => `<path d="M${i * 200} ${floor}V900" stroke="#b58a55" stroke-width="3"/>`).join('')}
    <path d="M0 ${floor}H1600" stroke="#8a6238" stroke-width="5"/>`;
}

/**
 * A book seen from the shelf side (origin = bottom middle). `label` is the call-number sticker,
 * `title` runs down the spine.
 */
export function spineSvg(id, { w = 62, h = 230, color = '#2f6aa5', label = '', title = '', obj = 'book', hit = true } = {}) {
  const space = h - 116;
  const tl = String(title).replace(/\s/g, '').slice(0, Math.max(0, Math.min(9, Math.floor(space / 13))));
  const fs = tl ? Math.min(20, w * 0.36, space / tl.length) : 0;
  return `<g id="${id}"${obj ? ` data-obj="${obj}"` : ''}>
    ${hit ? `<rect x="${-w / 2 - 8}" y="${-h - 8}" width="${w + 16}" height="${h + 16}" fill="#fff" opacity=".01"/>` : ''}
    <rect x="${-w / 2}" y="${-h}" width="${w}" height="${h}" rx="5" fill="${color}" ${OUT}/>
    <path d="M${-w / 2 + 6} ${-h + 16}H${w / 2 - 6}M${-w / 2 + 6} ${-h + 24}H${w / 2 - 6}" stroke="#fff" stroke-width="3" opacity=".5"/>
    ${tl ? `<text x="0" y="${-h + 34}" font-size="${fs.toFixed(1)}" font-weight="900" fill="#fff" style="writing-mode:vertical-rl;text-orientation:upright" text-anchor="start">${tl}</text>` : ''}
    ${label ? `<rect x="${-w / 2 + 4}" y="-70" width="${w - 8}" height="58" rx="4" fill="#fff" ${OUT}/><text y="-46" text-anchor="middle" font-size="${String(label).length > 4 ? 15 : 19}" font-weight="900" fill="#2f3a44">${String(label).split(' ')[0]}</text>${String(label).split(' ')[1] ? `<text y="-24" text-anchor="middle" font-size="14" font-weight="800" fill="#2f3a44">${String(label).split(' ')[1]}</text>` : ''}` : ''}
  </g>`;
}

/** a book seen from the front (origin = middle). damage: 'tear' | 'wet' | null */
export function coverSvg(id, { w = 120, h = 160, color = '#2f6aa5', title = '', obj = 'book', damage = null, sub = '' } = {}) {
  const dmg = damage === 'tear'
    ? `<path d="M${w / 2} ${-h / 2 + 30}L${w / 2 - 26} ${-h / 2 + 48}L${w / 2 - 8} ${-h / 2 + 62}L${w / 2 - 34} ${-h / 2 + 84}L${w / 2} ${-h / 2 + 96}Z" fill="#f3ead9" stroke="#4a3b33" stroke-width="3"/>`
    : damage === 'wet' ? `<path d="M${-w / 2 + 10} ${h / 2 - 60}Q${-w / 2 + 40} ${h / 2 - 90} ${-w / 2 + 70} ${h / 2 - 56}Q${-w / 2 + 96} ${h / 2 - 30} ${-w / 2 + 60} ${h / 2 - 12}Q${-w / 2 + 20} ${h / 2 - 4} ${-w / 2 + 10} ${h / 2 - 60}Z" fill="#6b4a26" opacity=".45"/><path d="M${-w / 2 + 6} ${h / 2 - 20}q10 -8 20 0t20 0t20 0" stroke="#6b4a26" stroke-width="3" fill="none" opacity=".5"/>` : '';
  return `<g id="${id}"${obj ? ` data-obj="${obj}"` : ''}>
    <rect x="${-w / 2 - 6}" y="${-h / 2 - 6}" width="${w + 12}" height="${h + 12}" fill="#fff" opacity=".01"/>
    <rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="6" fill="${color}" ${OUT}/>
    <rect x="${-w / 2}" y="${-h / 2}" width="12" height="${h}" fill="#000" opacity=".15"/>
    <rect x="${-w / 2 + 20}" y="${-h / 2 + 18}" width="${w - 34}" height="${Math.min(56, h * 0.36)}" rx="4" fill="#fff" opacity=".9"/>
    <text x="7" y="${-h / 2 + 44}" text-anchor="middle" font-size="${String(title).length > 6 ? 13 : 16}" font-weight="900" fill="#2f3a44">${String(title).slice(0, 9)}</text>
    ${sub ? `<text x="7" y="${-h / 2 + 64}" text-anchor="middle" font-size="12" font-weight="800" fill="#6b7680">${sub}</text>` : ''}
    ${dmg}
  </g>`;
}

/** a wooden bookshelf frame: x0,y0 top-left, rows of `rowH`; returns the y of each shelf board */
export function shelfSvg({ x0, y0, w, rows, rowH = 250, label = '' }) {
  const boards = Array.from({ length: rows }, (_, i) => y0 + (i + 1) * rowH);
  return {
    boards,
    svg: `<rect x="${x0 - 18}" y="${y0 - 18}" width="${w + 36}" height="${rows * rowH + 40}" rx="8" fill="#8a6238" ${OUT}/>
      <rect x="${x0}" y="${y0}" width="${w}" height="${rows * rowH}" fill="#6b4a26"/>
      ${boards.map(y => `<rect x="${x0 - 10}" y="${y}" width="${w + 20}" height="18" fill="#a3773f" ${OUT}/>`).join('')}
      ${label ? `<rect x="${x0 + w / 2 - 110}" y="${y0 - 58}" width="220" height="40" rx="8" fill="#fff" ${OUT}/><text x="${x0 + w / 2}" y="${y0 - 30}" text-anchor="middle" font-size="20" font-weight="900" fill="#2f3a44">${label}</text>` : ''}`,
  };
}

/** a book cart (origin = bottom middle of the wheels) */
export const cartSvg = (id, { w = 360, label = '북트럭' } = {}) => `<g id="${id}">
  <rect x="${-w / 2}" y="-200" width="${w}" height="16" fill="#5f7080" ${OUT}/><rect x="${-w / 2}" y="-60" width="${w}" height="16" fill="#5f7080" ${OUT}/>
  <path d="M${-w / 2 + 8} -200V-30M${w / 2 - 8} -200V-30" stroke="#5f7080" stroke-width="10"/>
  <circle cx="${-w / 2 + 24}" cy="-14" r="14" fill="#2f3a44"/><circle cx="${w / 2 - 24}" cy="-14" r="14" fill="#2f3a44"/>
  <text y="22" text-anchor="middle" font-size="18" font-weight="900" fill="#2f3a44">${label}</text></g>`;

/** a barcode scanner on its stand (origin = the red window) */
export const scannerSvg = (id, obj = '') => `<g id="${id}"${obj ? ` data-obj="${obj}"` : ''}>
  <rect x="-60" y="-20" width="120" height="70" rx="12" fill="#3b4a57" ${OUT}/><rect x="-44" y="-12" width="88" height="22" rx="6" fill="#e2463a" class="scan-win"/>
  <text y="38" text-anchor="middle" font-size="15" font-weight="900" fill="#fff">스캐너</text></g>`;

/** read a call number and title out of a line like "411 재미있는 수학" */
export const callOf = s => { const m = String(s || '').match(/^\s*(\d{1,3}(?:\.\d+)?)\s*(.*)$/); return m ? { num: m[1], title: m[2] || m[1] } : { num: '', title: String(s || '') }; };
