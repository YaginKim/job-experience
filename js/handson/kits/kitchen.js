// Parts shared by the school-cafeteria scenes: the room, a steel counter, the worker,
// food trays (식판) and the food that goes in them. Every drawing notes its origin.
import { OUT, personSvg } from './common.js';

export { OUT };
export const STEEL = '#c9d1d8';
export const STEEL_D = '#8e9ba6';
const SKIN = '#f2c9a5';

/** white-tiled kitchen wall and grey tiled floor */
export function kitchen({ floor = 760 } = {}) {
  return `
    <rect width="1600" height="900" fill="#eef3f6"/>
    ${Array.from({ length: 16 }, (_, i) => `<path d="M${i * 100} 0V${floor}" stroke="#dbe3e8" stroke-width="2"/>`).join('')}
    ${Array.from({ length: Math.ceil(floor / 100) }, (_, i) => `<path d="M0 ${i * 100}H1600" stroke="#dbe3e8" stroke-width="2"/>`).join('')}
    <rect y="${floor}" width="1600" height="${900 - floor}" fill="#b8c2ca"/>
    ${Array.from({ length: 9 }, (_, i) => `<path d="M${i * 200} ${floor}V900" stroke="#a5b0b8" stroke-width="3"/>`).join('')}
    <path d="M0 ${floor}H1600" stroke="#7d8a95" stroke-width="5"/>`;
}

/** a stainless counter: top surface at y, from x0 to x1, down to the floor */
export const counter = (x0, x1, y, floor = 760) => `
  <rect x="${x0}" y="${y}" width="${x1 - x0}" height="22" rx="5" fill="${STEEL}" ${OUT}/>
  <rect x="${x0 + 12}" y="${y + 22}" width="${x1 - x0 - 24}" height="${floor - y - 22}" fill="${STEEL_D}" ${OUT}/>
  <path d="M${x0 + 30} ${y + 60}H${x1 - 30}" stroke="#a9b5bf" stroke-width="4"/>`;

/** the hygiene cap, to sit on personSvg's head */
export const capSvg = (id = '', style = '') => `<g${id ? ` id="${id}"` : ''}${style ? ` style="${style}"` : ''}>
  <path d="M-74 -262Q-80 -352 0 -352Q80 -352 74 -262Q40 -282 0 -282Q-40 -282 -74 -262Z" fill="#fff" ${OUT}/>
  <path d="M-72 -270Q0 -300 72 -270" stroke="#d6dde2" stroke-width="6" fill="none"/></g>`;

/** full-body worker with bare hands (origin = bottom of the shirt, feet reach +200) */
export function cookSvg(id, { shirt = '#6c9bd2', legs = true, hands = SKIN } = {}) {
  const arm = `<path d="M-112 -176Q-152 -168 -160 -110L-166 -24H-124L-120 -108Z" fill="${shirt}" ${OUT}/><circle class="hand" cx="-144" cy="-14" r="24" fill="${hands}" ${OUT}/>`;
  return `<g id="${id}">
    ${arm}<g transform="scale(-1 1)">${arm}</g>
    ${legs ? `<rect x="-96" y="-6" width="86" height="176" fill="#3d4f63" ${OUT}/><rect x="10" y="-6" width="86" height="176" fill="#3d4f63" ${OUT}/>
    ${[-1, 1].map(s => `<rect x="${s * 56 - 56}" y="166" width="112" height="34" rx="14" fill="#f4f4f4" ${OUT}/>`).join('')}` : ''}
    ${personSvg(`${id}Body`, { shirt })}
  </g>`;
}

/** a white hygiene gown that covers cookSvg's shirt and arms (same origin) */
export const gownSvg = (id, style = 'display:none') => {
  const arm = `<path d="M-112 -176Q-152 -168 -160 -110L-166 -38H-124L-120 -108Z" fill="#fff" ${OUT}/>`;
  return `<g id="${id}" style="${style}">${arm}<g transform="scale(-1 1)">${arm}</g>
    <path d="M-126 30V-112Q-126 -180 -62 -188H62Q126 -180 126 -112V30Z" fill="#fff" ${OUT}/>
    <path d="M0 -186V30" stroke="#d6dde2" stroke-width="4"/>${[-130, -80, -30].map(y => `<circle cx="14" cy="${y}" r="6" fill="#d6dde2"/>`).join('')}
    <path d="M-28 -188L0 -150L28 -188" fill="none" stroke="#d6dde2" stroke-width="6"/></g>`;
};

/** a pair of hands seen from above, palms down (origin = between them) */
export const handsSvg = (id, { color = SKIN, obj = '' } = {}) => `<g id="${id}"${obj ? ` data-obj="${obj}"` : ''}>
  <rect x="-170" y="-90" width="340" height="190" fill="#fff" opacity=".01"/>
  ${[-1, 1].map(s => `<g transform="translate(${s * 70} 0) scale(${s} 1)">
    <path d="M-40 90V30Q-58 -6 -52 -30L-40 -24L-30 10V-62Q-30 -74 -18 -74Q-6 -74 -6 -62V-8V-78Q-6 -90 6 -90Q18 -90 18 -78V-8V-70Q18 -82 30 -82Q42 -82 42 -70V0V-50Q42 -62 52 -62Q62 -62 62 -50V30Q62 70 40 90Z" class="skin" fill="${color}" ${OUT}/></g>`).join('')}
</g>`;

/** a stainless food tray (식판) seen from above, 260×170 (origin = middle).
 *  Wells: rice (bottom-left), soup (bottom-right), side A/B/C (top row). */
export const TRAY_WELLS = { rice: [-62, 34], soup: [62, 34], a: [-84, -42], b: [0, -42], c: [84, -42] };
export const traySvg = (id, { obj = '', name = '' } = {}) => `<g id="${id}"${obj ? ` data-obj="${obj}"` : ''}>
  <rect x="-130" y="-85" width="260" height="170" rx="22" fill="#dfe5ea" ${OUT}/>
  <rect x="-116" y="-4" width="108" height="76" rx="14" fill="#cfd7de"/><rect x="8" y="-4" width="108" height="76" rx="14" fill="#cfd7de"/>
  ${[-84, 0, 84].map(x => `<rect x="${x - 36}" y="-72" width="72" height="58" rx="12" fill="#cfd7de"/>`).join('')}
  <g class="food"></g>
  ${name ? `<rect x="-54" y="66" width="108" height="30" rx="8" fill="#fff" ${OUT}/><text y="87" text-anchor="middle" font-size="17" font-weight="900" fill="#2f3a44">${name}</text>` : ''}
</g>`;

/** food to drop into a tray well (origin = middle of the well) */
export const FOOD = {
  rice: '<ellipse rx="44" ry="28" fill="#fff" stroke="#e2e2d8" stroke-width="3"/><circle cx="-12" cy="-6" r="3" fill="#eee"/><circle cx="10" cy="6" r="3" fill="#eee"/>',
  soup: '<ellipse rx="46" ry="30" fill="#e0913a" opacity=".9"/><circle cx="-14" cy="-6" r="7" fill="#4f9a5a"/><rect x="6" y="2" width="14" height="10" rx="2" fill="#fff6d0"/>',
  kimchi: '<path d="M-26 8Q-30 -14 -8 -16Q4 -26 18 -14Q32 -4 22 12Q6 22 -12 18Z" fill="#d9472b"/><path d="M-12 -4Q0 2 12 -6" stroke="#f3c8a0" stroke-width="4" fill="none"/>',
  meat: '<path d="M-26 6Q-24 -16 0 -14Q24 -18 26 4Q18 20 -4 18Q-22 18 -26 6Z" fill="#8a4a2a"/><path d="M-14 -2Q0 6 14 -4" stroke="#c07a4a" stroke-width="4" fill="none"/><circle cx="10" cy="8" r="3" fill="#4f9a5a"/>',
  peanut: '<path d="M-26 6Q-24 -16 0 -14Q24 -18 26 4Q18 20 -4 18Q-22 18 -26 6Z" fill="#c9a06a"/>' + [[-10, -2], [6, 4], [14, -6], [-4, 10]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="6" ry="4" fill="#a8742f"/>`).join(''),
  alt: '<path d="M-26 6Q-24 -16 0 -14Q24 -18 26 4Q18 20 -4 18Q-22 18 -26 6Z" fill="#f2d27a"/><circle cx="-8" cy="0" r="6" fill="#e8a33b"/><circle cx="10" cy="2" r="6" fill="#e8a33b"/>',
  broc: '<circle cx="-6" cy="-4" r="11" fill="#3f8a3f"/><circle cx="8" cy="-6" r="10" fill="#4f9a5a"/><circle cx="2" cy="6" r="10" fill="#3f8a3f"/><path d="M2 8V20" stroke="#8fc07a" stroke-width="6"/>',
  brocS: '<circle cx="0" cy="0" r="10" fill="#3f8a3f"/><path d="M0 4V14" stroke="#8fc07a" stroke-width="5"/>',
  scraps: '<path d="M-22 4Q-18 -12 2 -10Q20 -14 22 4Q12 14 -4 12Q-18 12 -22 4Z" fill="#c8a070" opacity=".9"/><circle cx="-6" cy="-2" r="5" fill="#d9472b"/><circle cx="10" cy="2" r="4" fill="#fff"/>',
};
/** put a food drawing into a tray's well (s = portion size) */
export function fillWell(trayEl, well, food, s = 1) {
  const [x, y] = TRAY_WELLS[well];
  const layer = trayEl.querySelector('.food');
  layer.insertAdjacentHTML('beforeend', `<g class="w-${well}" transform="translate(${x} ${y}) scale(${s})">${FOOD[food]}</g>`);
}

/** a deep steel food bin seen from the front-top, with a label (origin = top middle) */
export const binSvg = (id, { label, food = 'rice', w = 170, obj = '' } = {}) => `<g id="${id}"${obj ? ` data-obj="${obj}"` : ''}>
  <rect x="${-w / 2}" y="0" width="${w}" height="90" rx="8" fill="${STEEL_D}" ${OUT}/>
  <ellipse cx="0" cy="6" rx="${w / 2 - 6}" ry="20" fill="#7d8a95"/>
  <g transform="translate(0 4) scale(${w / 110} .7)">${FOOD[food] || ''}</g>
  ${label ? `<rect x="-46" y="52" width="92" height="28" rx="6" fill="#fff"/><text y="72" text-anchor="middle" font-size="17" font-weight="900" fill="#2f3a44">${label}</text>` : ''}
</g>`;
