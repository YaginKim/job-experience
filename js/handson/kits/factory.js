// Parts shared by the assembly-workshop scenes: the room, the fan and its parts,
// boxes, the hard hat and a few tools. Every drawing has its origin noted beside it.
import { OUT, personSvg } from './common.js';

export { OUT };

/** the workshop room: wall, a window strip, the floor with a yellow-black safety line */
export function workshop({ floor = 760, bench = null } = {}) {
  return `
    <rect width="1600" height="900" fill="#dfe5ea"/>
    <rect y="0" width="1600" height="60" fill="#cfd7de"/>
    ${[0, 1, 2, 3, 4, 5].map(i => `<rect x="${560 + i * 170}" y="80" width="130" height="70" rx="6" fill="#eef5fa" stroke="#b7c2cb" stroke-width="5"/>`).join('')}
    <rect y="${floor}" width="1600" height="${900 - floor}" fill="#aeb7bf"/>
    <path d="M0 ${floor}H1600" stroke="#7d8892" stroke-width="5"/>
    <g opacity=".9">${Array.from({ length: 41 }, (_, i) => `<path d="M${i * 40} ${floor + 6}h20l-14 16h-20z" fill="#f2c230"/>`).join('')}</g>
    ${bench ? `<rect x="${bench.x0}" y="${bench.y}" width="${bench.x1 - bench.x0}" height="26" rx="6" fill="#c9a06a" ${OUT}/>
      <rect x="${bench.x0 + 10}" y="${bench.y + 26}" width="${bench.x1 - bench.x0 - 20}" height="${floor - bench.y - 26}" fill="#8d9aa6" ${OUT}/>
      <path d="M${bench.x0 + 10} ${bench.y + 70}H${bench.x1 - 10}" stroke="#7a8794" stroke-width="4"/>` : ''}`;
}

// ---------------------------------------------------------------- the fan
// Base: origin = bottom middle. Pole: origin = its bottom. Motor, blade, guard: origin = the fan's middle.
export const FAN = { poleAt: -30, mid: -362, guardR: 142 };
export const part = {
  base: () => `<path d="M-125 0Q-128 -34 -62 -40H62Q128 -34 125 0Z" fill="#5f7080" ${OUT}/><path d="M-26 -40V-52H26V-40" fill="#4d5c69" ${OUT}/><path d="M-92 -16H92" stroke="#fff" stroke-width="4" opacity=".25"/>
    <rect x="-86" y="-28" width="30" height="16" rx="5" fill="#2f3a44"/>`,
  pole: () => `<rect x="-15" y="-262" width="30" height="262" rx="8" fill="#d9dee3" ${OUT}/><rect x="-8" y="-248" width="7" height="234" fill="#fff" opacity=".6"/>`,
  motor: () => `<rect x="-24" y="30" width="48" height="44" fill="#8796a3" ${OUT}/><circle r="60" fill="#e9edf0" ${OUT}/><circle r="40" fill="#c9d1d8"/><circle r="11" fill="#6b7a88"/>`,
  blade: (c = '#8fd0f0') => `<g class="fan-spin">${[0, 120, 240].map(a => `<path transform="rotate(${a})" d="M0 -10C44 -58 44 -118 0 -126C-36 -118 -32 -58 0 -10Z" fill="${c}" stroke="#3f6f8a" stroke-width="4"/>`).join('')}<circle r="22" fill="#5a9cc0" ${OUT}/></g>`,
  guard: () => `<circle r="142" fill="#fff" opacity=".01"/><circle r="142" fill="none" stroke="#4d5964" stroke-width="7"/>
    ${Array.from({ length: 16 }, (_, i) => { const a = i * Math.PI / 8; return `<path d="M${(26 * Math.cos(a)).toFixed(1)} ${(26 * Math.sin(a)).toFixed(1)}L${(140 * Math.cos(a)).toFixed(1)} ${(140 * Math.sin(a)).toFixed(1)}" stroke="#4d5964" stroke-width="3"/>`; }).join('')}
    <circle r="92" fill="none" stroke="#4d5964" stroke-width="3"/><circle r="26" fill="#eef1f3" ${OUT}/>`,
};

/** a screw head seen from the front (origin = its middle); loose = sticking out and tilted */
export const screw = (loose = false) => loose
  ? `<g class="screw"><rect x="-3" y="-2" width="16" height="7" fill="#9aa4ad" transform="rotate(-24)"/><path d="M2 -1l2 6M7 -3l2 6M12 -5l2 6" stroke="#6b7680" stroke-width="2" transform="rotate(-24)"/><g transform="translate(15 -8) rotate(-24)"><ellipse rx="5" ry="10" fill="#c7ced4" ${OUT}/></g></g>`
  : `<g class="screw"><circle r="9" fill="#c7ced4" ${OUT}/><path d="M-6 0H6M0 -6V6" stroke="#4a3b33" stroke-width="3"/></g>`;

/**
 * A whole fan (origin = bottom middle of the base). `loose` puts a loose screw on the
 * base ('base') or under the guard ('guard'); `upto` draws only the first parts (3 = no blade, no guard).
 */
export function fanSvg(id, { obj = '', loose = null, upto = 5, scale = 1, extra = '' } = {}) {
  const ps = [
    `<g transform="translate(0 ${FAN.poleAt})">${part.pole()}</g>`,
    `<g>${part.base()}</g><g transform="translate(40 -22)">${screw(loose === 'base')}</g>`,
    `<g transform="translate(0 ${FAN.mid})">${part.motor()}</g>`,
    `<g transform="translate(0 ${FAN.mid})" class="fan-blade">${part.blade()}</g>`,
    `<g transform="translate(0 ${FAN.mid})">${part.guard()}</g><g transform="translate(0 ${FAN.mid + FAN.guardR})">${screw(loose === 'guard')}</g>`,
  ];
  return `<g id="${id}"${obj ? ` data-obj="${obj}"` : ''}><g transform="scale(${scale})">${ps.slice(0, upto).join('')}${extra}</g></g>`;
}
/** where the loose screw of fanSvg sits, from the fan's origin */
export const looseAt = (kind, scale = 1) => kind === 'base' ? { x: 40 * scale, y: -22 * scale } : { x: 0, y: (FAN.mid + FAN.guardR) * scale };

// ---------------------------------------------------------------- other things
/** a hard hat over a personSvg head (person's own coordinates) */
export const hardHat = (c = '#f2c230') => `<g class="hat"><path d="M-74 -284Q-74 -356 0 -358Q74 -356 74 -284Z" fill="${c}" ${OUT}/><path d="M-12 -356V-292M12 -356V-292" stroke="#fff" stroke-width="6" opacity=".45"/><rect x="-88" y="-294" width="176" height="16" rx="8" fill="${c}" ${OUT}/></g>`;

/**
 * A whole worker standing up, with arms, legs, safety shoes and a hard hat
 * (origin = bottom middle of the shirt; the feet reach 200 below it). The face is in #id .face.
 */
export function workerSvg(id, { shirt = '#2f4858', hat = '#f2c230', legs = true } = {}) {
  const arm = `<path d="M-112 -176Q-152 -168 -160 -110L-166 -24H-124L-120 -108Z" fill="${shirt}" ${OUT}/><circle cx="-144" cy="-14" r="24" fill="#f0a830" ${OUT}/>`;
  return `<g id="${id}">
    ${arm}<g transform="scale(-1 1)">${arm}</g>
    ${legs ? `<rect x="-96" y="-6" width="86" height="176" fill="#3d4f63" ${OUT}/><rect x="10" y="-6" width="86" height="176" fill="#3d4f63" ${OUT}/>
    ${[-1, 1].map(s => `<g transform="translate(${s * 56} 166)"><rect x="-56" y="0" width="112" height="34" rx="14" fill="#3a2e28" ${OUT}/><rect x="-40" y="4" width="80" height="12" rx="6" fill="#f2c230"/></g>`).join('')}` : ''}
    ${personSvg(`${id}Body`, { shirt })}${hat ? hardHat(hat) : ''}
  </g>`;
}

/** a cardboard box (origin = bottom middle) */
export const boxSvg = (id, { w = 190, h = 130, obj = 'box', label = '', sub = '', color = '#c99a62' } = {}) => `
  <g id="${id}"${obj ? ` data-obj="${obj}"` : ''}>
    <rect x="${-w / 2}" y="${-h}" width="${w}" height="${h}" rx="6" fill="${color}" ${OUT}/>
    <rect x="-14" y="${-h}" width="28" height="${h}" fill="#e6c48f" opacity=".85"/>
    ${label ? `<rect x="${-w / 2 + 14}" y="${-h + 18}" width="${Math.min(110, w - 40)}" height="${sub ? 54 : 38}" rx="5" fill="#fff" ${OUT}/>
      <text x="${-w / 2 + 14 + Math.min(110, w - 40) / 2}" y="${-h + 45}" text-anchor="middle" font-size="22" font-weight="900" fill="#2f3a44">${label}</text>
      ${sub ? `<text x="${-w / 2 + 14 + Math.min(110, w - 40) / 2}" y="${-h + 66}" text-anchor="middle" font-size="13" font-weight="800" fill="#6b7680">${sub}</text>` : ''}` : ''}
  </g>`;

/** a screwdriver standing on its tip (origin = the tip) */
export const driverSvg = (id, obj = 'driver') => `<g id="${id}"${obj ? ` data-obj="${obj}"` : ''}>
  <rect x="-5" y="-96" width="10" height="92" fill="#c7ced4" ${OUT}/><path d="M-5 -4L0 4L5 -4Z" fill="#9aa4ad"/>
  <rect x="-17" y="-182" width="34" height="90" rx="12" fill="#e2463a" ${OUT}/><path d="M-6 -172V-102M6 -172V-102" stroke="#fff" stroke-width="4" opacity=".35"/></g>`;

/** a walkie-talkie (origin = its middle) */
export const radioSvg = (id, obj = 'radio') => `<g id="${id}"${obj ? ` data-obj="${obj}"` : ''}>
  <rect x="18" y="-92" width="12" height="44" rx="5" fill="#2f3a44"/>
  <rect x="-38" y="-56" width="76" height="120" rx="14" fill="#3b4a57" ${OUT}/><rect x="-26" y="-40" width="52" height="30" rx="5" fill="#9fd7b0"/>
  ${[0, 1, 2].map(i => `<path d="M-22 ${8 + i * 12}H22" stroke="#26313a" stroke-width="5" stroke-linecap="round"/>`).join('')}
  <text y="94" text-anchor="middle" font-size="17" font-weight="900" fill="#3b4a57">무전기</text></g>`;
