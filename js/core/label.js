// Text inside a round button: broken between words into the lines that allow the biggest letters, so that all of it stays inside the circle.

/** Width of a text in units of the font size, on the safe side (extra bold Pretendard or the system's Korean font). */
export function textWidth(t) { let w = 0; for (const c of t) w += /[\u1100-\u11ff\u3130-\u318f\uac00-\ud7a3\u4e00-\u9fff]/.test(c) ? 0.95 : c === ' ' ? 0.28 : /[.,·:;!'|()]/.test(c) ? 0.38 : /[0-9a-z]/.test(c) ? 0.62 : /[A-Z]/.test(c) ? 0.74 : 1.15; return w; }

const LINE = 1.16; // height of a line in units of the font size
/** Biggest font size at which these lines fit into a circle of radius r. */
function fits(lines, r, max, min) {
  const w = lines.map(textWidth); const ok = px => lines.every((_, i) => { const y = Math.abs(i - (lines.length - 1) / 2) * LINE * px + px * 0.46; return y < r && w[i] * px / 2 <= Math.sqrt(r * r - y * y); }); for (let px = max; px > min; px -= 0.5) if (ok(px)) return px; return min;
}
/** All ways to put the words on n lines, in order. */
function splits(words, n) { if (n === 1) return [[words.join(' ')]]; const out = []; for (let k = 1; k <= words.length - n + 1; k++) for (const rest of splits(words.slice(k), n - 1)) out.push([words.slice(0, k).join(' '), ...rest]); return out; }
/**
 * { lines, px } for a round button d pixels wide. A word is only broken when it is the whole text and very long.
 * Of two ways that allow nearly the same size, the one with fewer lines is taken.
 */
export function circleLabel(text, d = 108, { max = 22, min = 9, pad = 6 } = {}) {
  let words = String(text || '').trim().split(/\s+/).filter(Boolean); if (!words.length) return { lines: [''], px: max }; if (words.length === 1 && [...words[0]].length > 7) { const c = [...words[0]]; const h = Math.ceil(c.length / 2); words = [c.slice(0, h).join(''), c.slice(h).join('')]; } if (words.length > 9) words = [...words.slice(0, 8), words.slice(8).join(' ')];
  const r = d / 2 - pad; let best = null; for (let n = 1; n <= Math.min(4, words.length); n++) for (const lines of splits(words, n)) { const px = fits(lines, r, max, min); if (!best || px > best.px + 0.9) best = { lines, px }; } return best;
}
/** Writes a text into a round button; does nothing while it stays the same. */
export function setCircleLabel(button, text, d) { if (button.dataset.label === text) return; button.dataset.label = text; const { lines, px } = circleLabel(text, d || button.offsetWidth || 108); button.setAttribute('aria-label', text); button.style.fontSize = `${px}px`; button.replaceChildren(...lines.map((t) => { const s = document.createElement('span'); s.textContent = t; return s; })); }
