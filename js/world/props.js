// Catalog of placeable props, built from simple shapes.
// Every builder returns a THREE.Group whose origin sits on the floor at the prop's center.
import * as THREE from 'three';
import { buildModelGroup } from './models.js';
import { PROP_MODELS } from './prop-models.js';
import { PROP_SIZES } from './prop-sizes.js';

const matCache = new Map();
function mat(color, opts = {}) {
  const key = color + JSON.stringify(opts);
  if (!matCache.has(key)) matCache.set(key, new THREE.MeshStandardMaterial({ color, roughness: 0.75, metalness: 0.05, ...opts }));
  return matCache.get(key);
}

function box(g, w, h, d, color, x = 0, y = 0, z = 0, opts) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(color, opts));
  m.position.set(x, y + h / 2, z);
  g.add(m);
  return m;
}

function cyl(g, r, h, color, x = 0, y = 0, z = 0, opts, rTop) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rTop ?? r, r, h, 20), mat(color, opts));
  m.position.set(x, y + h / 2, z);
  g.add(m);
  return m;
}

function legs(g, w, d, h, color, inset = 0.06, t = 0.05) {
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(g, t, h, t, color, sx * (w / 2 - inset), 0, sz * (d / 2 - inset));
}

function table(g, w, d, h, top, leg) {
  box(g, w, 0.05, d, top, 0, h - 0.05, 0);
  legs(g, w, d, h - 0.05, leg);
}

const BOOK_COLORS = ['#b6423a', '#2f5d8a', '#3f7d4e', '#d1a13b', '#6b4c8a', '#c96f2d', '#2b6f73', '#8a3b5c'];
function books(g, x0, x1, y, z, depth, rng) {
  let x = x0;
  while (x < x1 - 0.04) {
    const w = 0.03 + rng() * 0.035;
    const h = 0.2 + rng() * 0.1;
    box(g, w, h, depth, BOOK_COLORS[Math.floor(rng() * BOOK_COLORS.length)], x + w / 2, y, z);
    x += w + 0.004;
  }
}
function seeded(seed) { let s = seed; return () => ((s = (s * 9301 + 49297) % 233280) / 233280); }

function chair(g, x = 0, z = 0, ry = 0, color = '#4a5568') {
  const c = new THREE.Group();
  box(c, 0.42, 0.05, 0.42, color, 0, 0.43, 0);
  box(c, 0.42, 0.45, 0.05, color, 0, 0.48, -0.19);
  legs(c, 0.42, 0.42, 0.43, '#333', 0.04, 0.035);
  c.position.set(x, 0, z); c.rotation.y = ry;
  g.add(c);
}

/** Wheelchair in plain shapes, facing +Z. */
function smallChair(g, x, y, z) {
  for (const s of [-1, 1]) { const w = cyl(g, 0.3, 0.03, '#3b3d40', x + s * 0.28, y, z - 0.17); w.rotation.z = Math.PI / 2; w.position.y = y + 0.3; const c = cyl(g, 0.075, 0.028, '#3b3d40', x + s * 0.23, y, z + 0.24); c.rotation.z = Math.PI / 2; c.position.y = y + 0.075; box(g, 0.022, 0.42, 0.022, '#c6cbce', x + s * 0.23, y + 0.5, z - 0.26); box(g, 0.022, 0.022, 0.46, '#c6cbce', x + s * 0.23, y + 0.46, z); box(g, 0.05, 0.032, 0.3, '#232427', x + s * 0.24, y + 0.71, z - 0.03); box(g, 0.15, 0.014, 0.15, '#1b1c1f', x + s * 0.12, y + 0.09, z + 0.42); }
  box(g, 0.42, 0.06, 0.42, '#24407a', x, y + 0.47, z); box(g, 0.44, 0.36, 0.02, '#24407a', x, y + 0.53, z - 0.26);
}

function screen(g, x, y, z, ry = 0) {
  const s = new THREE.Group();
  box(s, 0.5, 0.32, 0.03, '#1d1f24', 0, 0.08, 0);
  box(s, 0.46, 0.27, 0.005, '#7fb2e6', 0, 0.105, 0.017, { emissive: '#2a5a8a', emissiveIntensity: 0.6 });
  box(s, 0.06, 0.08, 0.06, '#1d1f24', 0, 0, 0);
  box(s, 0.2, 0.01, 0.14, '#1d1f24', 0, 0, 0);
  s.position.set(x, y, z); s.rotation.y = ry;
  g.add(s);
}

export const PROP_TYPES = {
  // ---------- 공통 ----------
  table: { name: '테이블', build(g) { table(g, 1.4, 0.8, 0.75, '#d8c3a5', '#6d5a45'); } },
  desk: { name: '사무 책상', build(g) {
    table(g, 1.4, 0.7, 0.74, '#e9e4da', '#8a8f98');
    box(g, 0.4, 0.6, 0.6, '#c9ccd2', 0.45, 0, 0.02);
    screen(g, -0.15, 0.74, -0.15);
    box(g, 0.45, 0.02, 0.15, '#2b2d31', -0.15, 0.74, 0.15);
    chair(g, -0.15, 0.6, Math.PI);
  } },
  chair: { name: '의자', build(g) { chair(g); } },
  shelf: { name: '선반', build(g) {
    for (const y of [0.05, 0.6, 1.15, 1.7]) box(g, 1.6, 0.04, 0.5, '#9aa3ad', 0, y, 0);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(g, 0.04, 1.8, 0.04, '#6d757e', sx * 0.78, 0, sz * 0.23);
    const r = seeded(7);
    for (const y of [0.09, 0.64, 1.19]) for (let i = 0; i < 3; i++) box(g, 0.35, 0.25 + r() * 0.15, 0.35, ['#c9a26b', '#b98d55', '#d7b47e'][i], -0.5 + i * 0.5, y, 0);
  } },
  cabinet: { name: '서류 캐비닛', build(g) {
    box(g, 0.5, 1.3, 0.6, '#8d99a6');
    for (let i = 0; i < 4; i++) { box(g, 0.46, 0.28, 0.01, '#a7b2bd', 0, 0.06 + i * 0.31, 0.3); box(g, 0.14, 0.03, 0.02, '#e2e6ea', 0, 0.22 + i * 0.31, 0.31); }
  } },
  box: { name: '상자 더미', build(g) {
    box(g, 0.5, 0.4, 0.5, '#c9a26b', -0.12, 0, -0.1); box(g, 0.45, 0.35, 0.45, '#b98d55', 0.18, 0, 0.15); box(g, 0.4, 0.3, 0.4, '#d7b47e', -0.05, 0.4, -0.05);
  } },
  plant: { name: '화분', build(g) {
    cyl(g, 0.18, 0.35, '#b5653e', 0, 0, 0, {}, 0.22);
    const s = new THREE.Mesh(new THREE.SphereGeometry(0.35, 16, 12), mat('#4f8a4b')); s.position.y = 0.75; s.scale.y = 1.2; g.add(s);
  } },
  trash: { name: '쓰레기통', build(g) {
    cyl(g, 0.2, 0.6, '#5d6f7f'); cyl(g, 0.22, 0.04, '#3e4b57', 0, 0.6);
  } },
  sink: { name: '개수대', build(g) {
    box(g, 1.2, 0.85, 0.6, '#c3c8ce'); box(g, 0.6, 0.02, 0.4, '#6f7a85', 0, 0.85, 0);
    cyl(g, 0.02, 0.3, '#dfe3e7', 0, 0.85, -0.22); box(g, 0.02, 0.02, 0.15, '#dfe3e7', 0, 1.13, -0.15);
  } },
  counter: { name: '카운터', build(g) {
    box(g, 2, 1.0, 0.7, '#7a5a3e'); box(g, 2.06, 0.05, 0.76, '#e9dccb', 0, 1.0, 0);
  } },
  computer: { name: '컴퓨터 책상', build(g) {
    table(g, 1, 0.6, 0.74, '#e9e4da', '#8a8f98'); screen(g, 0, 0.74, -0.1); box(g, 0.45, 0.02, 0.15, '#2b2d31', 0, 0.74, 0.15);
  } },
  whiteboard: { name: '게시판', build(g) {
    box(g, 1.6, 1.0, 0.04, '#f6f7f8', 0, 1.0, 0); box(g, 1.66, 0.05, 0.08, '#a0a7ae', 0, 0.97, 0.02);
    const r = seeded(3); for (let i = 0; i < 6; i++) box(g, 0.25, 0.2, 0.01, ['#ffe28a', '#a8e0ff', '#ffc2d1'][i % 3], -0.55 + (i % 3) * 0.55, 1.2 + Math.floor(i / 3) * 0.4 + r() * 0.05, 0.025);
  } },
  fridge: { name: '냉장고', build(g) {
    box(g, 0.8, 1.9, 0.7, '#dfe4e8', 0, 0, 0, { metalness: 0.3, roughness: 0.4 }); box(g, 0.02, 1.86, 0.01, '#9aa5ad', 0, 0.02, 0.355);
    box(g, 0.03, 0.4, 0.04, '#8a949c', -0.08, 1.0, 0.37); box(g, 0.03, 0.4, 0.04, '#8a949c', 0.08, 1.0, 0.37);
  } },
  door: { name: '출입문', build(g) {
    box(g, 1.0, 2.1, 0.06, '#8b6a4b'); box(g, 0.06, 0.06, 0.08, '#e3c27a', 0.38, 1.0, 0.04);
  } },

  // ---------- 조립 작업장 ----------
  workbench: { name: '조립 작업대', build(g) {
    table(g, 1.8, 0.8, 0.9, '#5f7a95', '#3e4a56');
    box(g, 1.8, 0.6, 0.04, '#8fa3b5', 0, 0.9, -0.38);
    const r = seeded(11); for (let i = 0; i < 6; i++) box(g, 0.12, 0.05, 0.08, ['#e0b24a', '#c45c4a', '#5a9a6a'][i % 3], -0.7 + i * 0.28, 0.9, 0.1 + r() * 0.1);
    box(g, 0.4, 0.18, 0.3, '#3a3f45', 0.4, 0.9, -0.15);
  } },
  conveyor: { name: '컨베이어', build(g) {
    box(g, 3, 0.08, 0.6, '#2b2f34', 0, 0.75, 0);
    for (let i = 0; i < 4; i++) { box(g, 0.06, 0.75, 0.06, '#7a838c', -1.3 + i * 0.86, 0, 0.25); box(g, 0.06, 0.75, 0.06, '#7a838c', -1.3 + i * 0.86, 0, -0.25); }
    box(g, 3, 0.1, 0.04, '#e0b24a', 0, 0.78, 0.32); box(g, 3, 0.1, 0.04, '#e0b24a', 0, 0.78, -0.32);
    for (let i = 0; i < 3; i++) box(g, 0.35, 0.25, 0.3, '#c9a26b', -1 + i * 1, 0.83, 0);
  } },
  partsbin: { name: '부품 선반', build(g) {
    for (const y of [0.05, 0.55, 1.05, 1.55]) box(g, 1.6, 0.04, 0.5, '#6d7f91', 0, y, 0);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(g, 0.04, 1.75, 0.04, '#3e4a56', sx * 0.78, 0, sz * 0.23);
    const cols = ['#d9534f', '#f0ad4e', '#5bc0de', '#5cb85c', '#337ab7'];
    for (let r = 0; r < 3; r++) for (let i = 0; i < 5; i++) box(g, 0.26, 0.2, 0.4, cols[(i + r) % 5], -0.6 + i * 0.3, 0.09 + r * 0.5, 0);
  } },
  inspection: { name: '검사대', build(g) {
    table(g, 1.2, 0.7, 0.9, '#f0f2f4', '#8a8f98');
    cyl(g, 0.02, 0.5, '#3a3f45', -0.4, 0.9, -0.2); box(g, 0.3, 0.06, 0.15, '#3a3f45', -0.28, 1.38, -0.2);
    box(g, 0.24, 0.02, 0.1, '#fff6c8', -0.28, 1.37, -0.2, { emissive: '#fff2a0', emissiveIntensity: 1 });
    box(g, 0.3, 0.1, 0.2, '#7fb2e6', 0.2, 0.9, 0);
  } },
  packing: { name: '포장대', build(g) {
    table(g, 1.6, 0.8, 0.85, '#c9a26b', '#6d5a45');
    box(g, 0.45, 0.3, 0.35, '#d7b47e', -0.4, 0.85, 0); box(g, 0.2, 0.12, 0.2, '#a3a9b0', 0.35, 0.85, 0.1);
    cyl(g, 0.07, 0.05, '#b48a4a', 0.55, 0.85, -0.2);
  } },
  boxbench: { name: '종이상자 작업대', build(g) {
    table(g, 1.8, 0.9, 0.85, '#e7e3d6', '#5f9d86');
    box(g, 0.8, 0.02, 0.34, '#c9a26b', -0.08, 0.85, 0.05); box(g, 0.34, 0.08, 0.8, '#b98e5f', 0.68, 0.85, 0); box(g, 0.4, 0.07, 0.34, '#d7b47e', -0.68, 0.85, 0.05);
    cyl(g, 0.05, 0.08, '#f0efe9', 0.3, 0.85, -0.32);
  } },
  farmhook: { name: '위생복 걸이와 거울', build(g) { box(g, 0.62, 1.5, 0.24, '#c4cacd', -0.29, 0, -0.05); box(g, 0.5, 1.5, 0.05, '#cfe0e6', 0.36, 0.35, -0.12); box(g, 0.2, 0.12, 0.14, '#ffffff', -0.44, 1.5, -0.05); } },
  soaktub: { name: '씨앗 불리는 통', build(g) { cyl(g, 0.5, 0.42, '#8c3b28', 0.05, 0, 0.2, {}, 0.58); cyl(g, 0.5, 0.03, '#6a4a36', 0.05, 0.36, 0.2); box(g, 0.72, 0.62, 0.42, '#c4cacd', -0.6, 0, -0.32); for (let i = 0; i < 3; i++) box(g, 0.18, 0.28, 0.13, ['#d9902f', '#3a8f4d', '#8a4fa0'][i], -0.82 + i * 0.22, 0.62, -0.32); } },
  drum: { name: '드럼 재배기', build(g) { box(g, 1.3, 0.4, 1.3, '#8d959a', 0, 0, 0); box(g, 1.25, 1.25, 1.25, '#c4cacd', 0, 0.44, -0.02); box(g, 1.05, 1.05, 0.06, '#cfd6a0', 0, 0.54, 0.62); box(g, 0.05, 1.2, 0.08, '#3a4147', 0, 0.46, 0.64); box(g, 1.2, 0.05, 0.08, '#3a4147', 0, 1.04, 0.64); } },
  growrack: { name: 'LED 재배 선반', build(g) { for (const [x, z] of [[-0.74, -0.3], [0.74, -0.3], [-0.74, 0.3], [0.74, 0.3]]) box(g, 0.04, 2, 0.04, '#c4cacd', x, 0, z); for (let i = 0; i < 5; i++) { box(g, 1.5, 0.03, 0.62, '#aeb6ba', 0, 0.28 + i * 0.36, 0); for (const s of [-1, 1]) { box(g, 0.62, 0.07, 0.5, i % 2 ? '#2358b8' : '#cf2f28', s * 0.36, 0.31 + i * 0.36, 0); box(g, 0.56, 0.05, 0.44, '#b9c878', s * 0.36, 0.37 + i * 0.36, 0); } } } },
  washtank: { name: '새싹 세척대', build(g) { table(g, 1.5, 0.8, 0.86, '#c4cacd', '#8d959a'); box(g, 0.9, 0.02, 0.62, '#7f9a8c', -0.22, 0.86, 0); box(g, 0.42, 0.17, 0.34, '#cf2f28', 0.5, 0.86, 0); } },
  packbench: { name: '새싹 포장대', build(g) { table(g, 1.9, 0.82, 0.86, '#c4cacd', '#8d959a'); for (const x of [-0.66, -0.12]) { box(g, 0.52, 0.2, 0.36, '#1f9a86', x, 0.86, -0.16); box(g, 0.46, 0.06, 0.3, '#b9c878', x, 1.04, -0.16); } box(g, 0.28, 0.09, 0.3, '#ffffff', 0.34, 0.86, 0.02); box(g, 0.24, 0.14, 0.17, '#fafbf9', 0.72, 0.86, -0.2); } },
  kitbench: { name: '원예 키트 작업대', build(g) { table(g, 1.7, 0.78, 0.76, '#c39a68', '#a87f50'); for (const [x, c] of [[-0.56, '#d978a4'], [-0.3, '#4f94cf'], [-0.04, '#5fae62']]) cyl(g, 0.1, 0.06, c, x, 0.76, -0.22); box(g, 0.4, 0.16, 0.3, '#eebc2c', 0.6, 0.76, -0.18); } },
  classtable: { name: '원예 수업 탁자', build(g) { table(g, 2.2, 0.92, 0.74, '#cda878', '#a87f50'); for (const [x, z] of [[-0.62, -0.2], [0.55, -0.2], [-0.62, 0.22], [0.55, 0.22]]) { cyl(g, 0.06, 0.1, '#b8623e', x, 0.74, z); cyl(g, 0.07, 0.08, '#87b04a', x, 0.84, z); } for (const [x, z] of [[-0.62, -0.75], [0.55, -0.75], [-0.62, 0.78], [0.55, 0.78]]) box(g, 0.4, 0.45, 0.38, '#cda878', x, 0, z); } },
  buckets: { name: '원료 통', build(g) {
    for (const [x, z] of [[-0.2, -0.18], [0.17, -0.2], [-0.04, 0.19]]) { cyl(g, 0.132, 0.37, '#e07a1f', x, 0, z, {}, 0.156); cyl(g, 0.146, 0.07, '#2c6e50', x, 0.1, z); }
  } },
  pallet: { name: '팔레트 적재', build(g) {
    box(g, 1.2, 0.14, 1.0, '#a37b4f');
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) box(g, 0.55, 0.45, 0.45, '#c9a26b', -0.28 + i * 0.57, 0.14, -0.23 + j * 0.47);
    box(g, 0.55, 0.45, 0.45, '#d7b47e', 0, 0.59, 0);
  } },

  // ---------- 카페 ----------
  cafecounter: { name: '주문 카운터', build(g) {
    box(g, 2.2, 1.0, 0.7, '#3f3a36'); box(g, 2.26, 0.05, 0.76, '#d9c7a8', 0, 1.0, 0);
    screen(g, -0.6, 1.05, 0, Math.PI); box(g, 0.2, 0.12, 0.2, '#2b2d31', 0.6, 1.05, 0.05);
    box(g, 0.5, 0.25, 0.4, '#f4efe6', 0.1, 1.05, 0, { transparent: true, opacity: 0.6 });
  } },
  espresso: { name: '커피 머신', build(g) {
    box(g, 1.4, 0.9, 0.7, '#4a3f38'); box(g, 1.44, 0.04, 0.74, '#d9c7a8', 0, 0.9, 0);
    box(g, 0.7, 0.45, 0.45, '#c8ccd0', -0.2, 0.94, -0.05, { metalness: 0.6, roughness: 0.3 });
    box(g, 0.66, 0.06, 0.1, '#2b2d31', -0.2, 1.05, 0.2);
    cyl(g, 0.09, 0.3, '#2b2d31', 0.45, 0.94, -0.05, {}, 0.06);
    for (let i = 0; i < 3; i++) cyl(g, 0.04, 0.08, '#ffffff', 0.25 + i * 0.1, 0.94, 0.22);
  } },
  pastry: { name: '디저트 진열장', build(g) {
    box(g, 1.2, 0.8, 0.6, '#4a3f38');
    box(g, 1.2, 0.45, 0.6, '#d8eef5', 0, 0.8, 0, { transparent: true, opacity: 0.35 });
    const cols = ['#e8b86d', '#a0522d', '#f2c6d0', '#7a4a2e'];
    for (let i = 0; i < 4; i++) cyl(g, 0.09, 0.08, cols[i], -0.42 + i * 0.28, 0.84, 0);
  } },
  cafetable: { name: '카페 테이블', build(g) {
    cyl(g, 0.4, 0.04, '#e9dccb', 0, 0.72, 0); cyl(g, 0.04, 0.72, '#2b2d31'); cyl(g, 0.22, 0.03, '#2b2d31');
    chair(g, 0, -0.6, 0, '#8a6a4b'); chair(g, 0, 0.6, Math.PI, '#8a6a4b');
    cyl(g, 0.04, 0.09, '#ffffff', 0.12, 0.76, 0.05);
  } },

  // ---------- 도서관 ----------
  bookshelf: { name: '서가', build(g) {
    box(g, 1.8, 2.0, 0.04, '#8a6a4b', 0, 0, -0.2);
    for (const sx of [-1, 1]) box(g, 0.04, 2.0, 0.45, '#8a6a4b', sx * 0.88, 0, 0);
    const r = seeded(Math.floor(Math.random() * 1000) + 1);
    for (let i = 0; i < 5; i++) { box(g, 1.76, 0.03, 0.45, '#9c7b59', 0, 0.05 + i * 0.4, 0); books(g, -0.86, 0.86, 0.08 + i * 0.4, 0.02, 0.3, r); }
  } },
  returnbox: { name: '반납함', build(g) {
    box(g, 0.8, 1.0, 0.6, '#2f5d8a'); box(g, 0.6, 0.06, 0.02, '#1a1a1a', 0, 0.8, 0.3);
    box(g, 0.5, 0.12, 0.01, '#ffffff', 0, 0.55, 0.305);
  } },
  loandesk: { name: '대출 데스크', build(g) {
    box(g, 2.2, 1.0, 0.8, '#9c7b59'); box(g, 2.26, 0.05, 0.86, '#efe6d8', 0, 1.0, 0);
    screen(g, -0.5, 1.05, -0.05, Math.PI); box(g, 0.15, 0.08, 0.2, '#2b2d31', 0.2, 1.05, 0);
    books(g, 0.45, 0.95, 1.05, 0, 0.22, seeded(5));
  } },
  bookcart: { name: '북트럭', build(g) {
    for (const y of [0.15, 0.55, 0.95]) box(g, 0.9, 0.03, 0.45, '#6d7f91', 0, y, 0);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(g, 0.03, 1.0, 0.03, '#3e4a56', sx * 0.43, 0.05, sz * 0.2);
    const r = seeded(9); books(g, -0.42, 0.42, 0.18, 0, 0.25, r); books(g, -0.42, 0.42, 0.58, 0, 0.25, r);
  } },
  readingtable: { name: '열람 테이블', build(g) {
    table(g, 2.0, 1.0, 0.75, '#c9ab84', '#6d5a45');
    for (const x of [-0.5, 0.5]) { chair(g, x, -0.7, 0, '#5b6b7a'); chair(g, x, 0.7, Math.PI, '#5b6b7a'); }
    box(g, 0.25, 0.04, 0.18, '#b6423a', -0.4, 0.75, 0.1); box(g, 0.22, 0.05, 0.16, '#2f5d8a', 0.5, 0.75, -0.15);
  } },

  // ---------- 학교 행정실 ----------
  copier: { name: '복사기', build(g) {
    box(g, 0.9, 0.9, 0.7, '#d6d9dd'); box(g, 0.9, 0.25, 0.7, '#e9ebee', 0, 0.9, 0);
    box(g, 0.3, 0.05, 0.25, '#7fb2e6', 0.2, 1.15, 0.15, { emissive: '#2a5a8a', emissiveIntensity: 0.5 });
    box(g, 0.5, 0.03, 0.35, '#ffffff', -0.2, 0.75, 0.4);
  } },
  mailbox: { name: '우편물 분류함', build(g) {
    box(g, 1.4, 1.5, 0.4, '#a37b4f', 0, 0.3, 0);
    for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) box(g, 0.24, 0.3, 0.02, '#5a4330', -0.56 + c * 0.28, 0.38 + r * 0.36, 0.2);
    table(g, 1.4, 0.4, 0.3, '#a37b4f', '#5a4330');
  } },
  phone: { name: '전화 책상', build(g) {
    table(g, 1.2, 0.7, 0.74, '#e9e4da', '#8a8f98');
    box(g, 0.22, 0.07, 0.2, '#2b2d31', 0.3, 0.74, 0); box(g, 0.2, 0.04, 0.06, '#3a3d42', 0.3, 0.81, -0.05);
    box(g, 0.3, 0.01, 0.22, '#ffffff', -0.2, 0.74, 0.05); chair(g, 0, 0.55, Math.PI);
  } },
  visitordesk: { name: '민원 창구', build(g) {
    box(g, 2.0, 1.05, 0.6, '#5f7a95'); box(g, 2.06, 0.05, 0.66, '#eef1f4', 0, 1.05, 0);
    box(g, 2.0, 0.5, 0.02, '#dff1ff', 0, 1.1, -0.1, { transparent: true, opacity: 0.35 });
    box(g, 0.3, 0.15, 0.02, '#ffffff', 0, 1.65, -0.1);
  } },

  // ---------- 급식실 ----------
  servingline: { name: '배식대', build(g) {
    box(g, 2.6, 0.85, 0.8, '#b9c0c7', 0, 0, 0, { metalness: 0.5, roughness: 0.35 });
    const foods = ['#f4f1e8', '#c0392b', '#6aa84f', '#e69138'];
    for (let i = 0; i < 4; i++) { box(g, 0.55, 0.12, 0.5, '#8f979f', -0.96 + i * 0.64, 0.85, 0, { metalness: 0.6 }); box(g, 0.5, 0.02, 0.45, foods[i], -0.96 + i * 0.64, 0.95, 0); }
    box(g, 2.6, 0.03, 0.4, '#dfe8ee', 0, 1.35, -0.15, { transparent: true, opacity: 0.4 });
    for (const sx of [-1, 1]) box(g, 0.03, 0.5, 0.03, '#8f979f', sx * 1.25, 0.85, -0.15);
  } },
  stove: { name: '조리대 (국솥)', build(g) {
    box(g, 1.4, 0.8, 0.8, '#8f979f', 0, 0, 0, { metalness: 0.5, roughness: 0.4 });
    cyl(g, 0.45, 0.55, '#c8ccd0', 0, 0.8, 0, { metalness: 0.7, roughness: 0.3 });
    cyl(g, 0.4, 0.02, '#c47a3a', 0, 1.34, 0);
  } },
  preptable: { name: '식재료 검수대', build(g) {
    table(g, 1.8, 0.8, 0.85, '#c8ccd0', '#8f979f');
    box(g, 0.5, 0.25, 0.35, '#5aa05a', -0.5, 0.85, 0); box(g, 0.45, 0.2, 0.35, '#e06666', 0.1, 0.85, 0.05);
    box(g, 0.3, 0.05, 0.25, '#ffffff', 0.6, 0.85, 0); box(g, 0.2, 0.1, 0.15, '#3a3f45', 0.6, 0.9, 0);
  } },
  trayrack: { name: '식판 수거대', build(g) {
    for (let i = 0; i < 6; i++) box(g, 1.4, 0.02, 0.6, '#8f979f', 0, 0.1 + i * 0.2, 0, { metalness: 0.5 });
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(g, 0.04, 1.3, 0.04, '#6d757e', sx * 0.68, 0, sz * 0.28);
    for (let i = 0; i < 4; i++) box(g, 0.45, 0.03, 0.32, '#d0d6dc', -0.4 + (i % 2) * 0.8, 0.13 + Math.floor(i / 2) * 0.2, 0);
  } },
  dishwasher: { name: '식기 세척기', build(g) {
    box(g, 1.4, 1.5, 0.8, '#b9c0c7', 0, 0, 0, { metalness: 0.5, roughness: 0.35 });
    box(g, 1.0, 0.7, 0.02, '#8f979f', 0, 0.4, 0.41); box(g, 0.3, 0.12, 0.02, '#2b2d31', 0.4, 1.25, 0.41);
    box(g, 0.08, 0.04, 0.02, '#5cb85c', 0.4, 1.3, 0.42, { emissive: '#5cb85c', emissiveIntensity: 1 });
  } },
  handwash: { name: '손 씻는 곳', build(g) {
    box(g, 1.0, 0.85, 0.5, '#dfe4e8'); box(g, 0.5, 0.02, 0.32, '#9aa5ad', 0, 0.85, 0);
    cyl(g, 0.02, 0.28, '#c8ccd0', 0, 0.85, -0.18); box(g, 0.6, 0.5, 0.02, '#dceef8', 0, 1.25, -0.24, { metalness: 0.1, roughness: 0.15 });
    box(g, 0.08, 0.18, 0.08, '#7fbfa0', 0.35, 0.85, -0.1);
  } },

  // ---------- 스팀 세차장 ----------
  washcar: { name: '자동차', build(g) {
    box(g, 1.76, 0.62, 4.1, '#2272cf', 0, 0.28, 0, { metalness: 0.3, roughness: 0.25 }); box(g, 1.5, 0.52, 2.4, '#22303a', 0, 0.9, -0.4, { roughness: 0.15 }); box(g, 1.44, 0.06, 2.2, '#14171a', 0, 1.42, -0.45);
    for (const sx of [-1, 1]) for (const z of [1.21, -1.39]) { const w = cyl(g, 0.334, 0.22, '#1b1d1f', sx * 0.8, 0.224, z); w.rotation.z = Math.PI / 2; const h = cyl(g, 0.2, 0.23, '#b9bec2', sx * 0.8, 0.219, z, { metalness: 0.7, roughness: 0.3 }); h.rotation.z = Math.PI / 2; }
    box(g, 1.0, 0.3, 0.04, '#17191b', 0, 0.42, 2.05); for (const sx of [-1, 1]) { box(g, 0.34, 0.06, 0.04, '#fff6d8', sx * 0.62, 0.78, 2.04); box(g, 0.34, 0.07, 0.04, '#b3211c', sx * 0.62, 0.8, -2.04); }
  } },
  steamer: { name: '스팀 세차기', build(g) {
    box(g, 0.66, 0.84, 0.74, '#c4cacd', 0, 0.12, 0, { metalness: 0.6, roughness: 0.35 }); box(g, 0.6, 0.34, 0.02, '#22313a', 0, 0.58, 0.375); cyl(g, 0.05, 0.18, '#8f979f', -0.18, 0.96, -0.2);
    const d = cyl(g, 0.07, 0.02, '#f4f6f6', 0.17, 0.78, 0.39); d.rotation.x = Math.PI / 2; box(g, 0.1, 0.05, 0.02, '#c43b2c', -0.02, 0.8, 0.39);
  } },
  gearrack: { name: '보호 장비 걸이', build(g) {
    for (const sx of [-1, 1]) box(g, 0.04, 1.9, 0.04, '#8f979f', sx * 0.88); box(g, 1.8, 0.03, 0.36, '#b9c0c7', 0, 1.87, 0); box(g, 1.1, 0.03, 0.36, '#b9c0c7', -0.32, 0.14, 0);
    box(g, 0.42, 1.1, 0.03, '#22324a', -0.52, 0.55, 0.14); box(g, 0.16, 0.34, 0.06, '#b8221c', -0.08, 1.34, 0.14); for (const sx of [-0.6, -0.44]) box(g, 0.1, 0.34, 0.22, '#1c1f22', sx, 0.17, 0.06); box(g, 0.48, 1.42, 0.02, '#cfe0e6', 0.6, 0.42, 0.03, { roughness: 0.1 });
  } },
  matrack: { name: '발판 세척대', build(g) {
    table(g, 1.6, 0.7, 0.78, '#c4cacd', '#8f979f'); for (const sx of [-1, 1]) box(g, 0.04, 0.8, 0.04, '#8f979f', sx * 0.76, 0.78, -0.28); box(g, 1.56, 0.03, 0.03, '#8f979f', 0, 1.52, -0.22); for (const x of [-0.52, 0]) box(g, 0.44, 0.6, 0.02, '#1b1d1f', x, 0.88, -0.21);
  } },
  washbench: { name: '걸레·세제 작업대', build(g) {
    table(g, 1.6, 0.7, 0.86, '#c4cacd', '#8f979f'); ['#2f6fc0', '#e2b62c', '#6d7378'].forEach((c, i) => box(g, 0.24, 0.12, 0.18, c, -0.56 + i * 0.32, 0.86, 0)); ['#4aa3d6', '#2f3438', '#57b487'].forEach((c, i) => cyl(g, 0.04, 0.22, c, 0.36 + i * 0.15, 0.86, 0));
  } },
  // ---------- 제빵실 ----------
  cafeoven: { name: '카페 오븐', build(g) {
    box(g, 0.9, 0.7, 0.7, '#aeb6ba'); box(g, 0.9, 0.78, 0.7, '#c4cacd', 0, 0.72, 0); box(g, 0.6, 0.5, 0.02, '#8a4a20', -0.08, 0.84, 0.36, { emissive: '#a5521c', emissiveIntensity: 0.6 }); box(g, 0.6, 0.03, 0.05, '#dfe3e5', -0.08, 1.38, 0.38); box(g, 0.14, 0.56, 0.02, '#23272a', 0.36, 0.82, 0.36);
  } },
  deckoven: { name: '3단 데크 오븐', build(g) {
    box(g, 1.34, 1.72, 0.92, '#c4cacd'); for (let i = 0; i < 3; i++) { box(g, 0.92, 0.2, 0.02, '#7a3d18', -0.13, 0.46 + i * 0.4, 0.47, { emissive: '#a5521c', emissiveIntensity: 0.5 }); box(g, 0.92, 0.03, 0.05, '#c5281f', -0.13, 0.43 + i * 0.4, 0.5); box(g, 0.26, 0.3, 0.02, '#23272a', 0.5, 0.42 + i * 0.4, 0.47); }
  } },
  floormixer: { name: '반죽기', build(g) {
    box(g, 0.48, 0.09, 0.62, '#cdd5d9'); box(g, 0.24, 0.95, 0.2, '#cdd5d9', 0, 0.09, -0.2); box(g, 0.34, 0.28, 0.62, '#cdd5d9', 0, 0.97, 0); cyl(g, 0.16, 0.3, '#dfe3e5', 0, 0.44, 0.12, {}, 0.19); cyl(g, 0.2, 0.18, '#eef2f3', 0, 0.75, 0.12, { transparent: true, opacity: 0.35 }, 0.13);
  } },
  scaletable: { name: '계량 작업대', build(g) {
    table(g, 1.8, 0.8, 0.86, '#c4cacd', '#8f979f'); box(g, 0.28, 0.11, 0.3, '#f3f3f0', 0, 0.86, 0.12); cyl(g, 0.1, 0.1, '#dfe3e5', 0, 0.97, 0.12, {}, 0.16); ['#c9a063', '#7fa9c9', '#6b3a20'].forEach((c, i) => cyl(g, 0.06, 0.16, c, -0.62 + i * 0.16, 0.86, -0.1));
  } },
  pantable: { name: '패닝 작업대', build(g) {
    table(g, 1.8, 0.8, 0.86, '#c4cacd', '#8f979f'); box(g, 0.58, 0.02, 0.38, '#26241f', 0.05, 0.86, 0.08); for (let i = 0; i < 8; i++) cyl(g, 0.03, 0.045, '#f7f1e6', -0.15 + (i % 4) * 0.133, 0.88, i < 4 ? 0 : 0.165, {}, 0.04);
  } },
  packtable: { name: '포장 작업대', build(g) {
    table(g, 1.8, 0.7, 0.86, '#c4cacd', '#8f979f'); for (let i = 0; i < 4; i++) box(g, 0.176, 0.05, 0.1, '#c69a68', -0.4 + i * 0.26, 0.86, 0.05); box(g, 0.6, 0.02, 0.4, '#e3e6e6', -0.42, 0.86, -0.1);
  } },
  hangwall: { name: '벽면 옷걸이', build(g) {
    for (const sx of [-1, 0, 1]) box(g, 0.04, 2.3, 0.04, '#e9e8e4', sx * 1.18, 0, -0.27); box(g, 2.4, 0.03, 0.42, '#f2f1ec', 0, 1.98, -0.08); box(g, 2.3, 0.025, 0.025, '#b9bec1', 0, 1.65, 0.03); for (let i = 0; i < 16; i++) box(g, 0.05, 0.72, 0.44, ['#93b4d2', '#eceae4', '#a86a43', '#27324c'][Math.floor(i / 4)], -1.05 + i * 0.14, 0.9, 0.03);
  } },
  foldtable: { name: '옷 진열대', build(g) {
    table(g, 2.2, 1, 0.8, '#f0efec', '#f0efec'); for (let i = 0; i < 6; i++) for (const b of [-1, 1]) box(g, 0.26, 0.05 + ((i * 3 + b + 1) % 4) * 0.03, 0.32, ['#eceae4', '#dd6a62', '#27324c', '#93b4d2', '#4f6d57', '#e2a6b2'][(i + b + 6) % 6], -0.88 + i * 0.35, 0.8, b * 0.25);
  } },
  tagtable: { name: '상품 준비대', build(g) {
    table(g, 1.6, 0.7, 0.86, '#f0efec', '#b9bec1'); box(g, 0.4, 0.2, 0.3, '#c9d8de', -0.52, 0.86, -0.02); box(g, 0.3, 0.03, 0.36, '#e2a6b2', 0.05, 0.86, 0.05); for (let i = 0; i < 3; i++) box(g, 0.42, 0.3, 0.42, '#c69a68', -0.5 + i * 0.5, 0.18, 0);
  } },
  shopcounter: { name: '옷가게 계산대', build(g) {
    box(g, 1.8, 0.94, 0.6, '#f4f3f0'); box(g, 1.8, 0.04, 0.66, '#c9a272', 0, 0.94, 0); box(g, 0.36, 0.25, 0.03, '#26272c', 0.5, 1.13, -0.1); box(g, 0.05, 0.16, 0.05, '#e9e8e4', 0.5, 0.98, -0.13); cyl(g, 0.045, 0.045, 0.05, '#b9bec1', -0.18, 0.98, 0.02);
  } },
  fitmirror: { name: '전신 거울', build(g) {
    box(g, 0.88, 1.98, 0.03, '#c9a272', 0, 0.1, -0.1); box(g, 0.76, 1.86, 0.01, '#cfe0e6', 0, 0.16, -0.08, { roughness: 0.08, metalness: 0.4 });
  } },
  shopshelf: { name: '티셔츠 선반', build(g) {
    box(g, 1.8, 2.12, 0.03, '#f4f3f0', 0, 0, -0.21); for (let i = 0; i < 5; i++) box(g, 0.022, 2.12, 0.43, '#f0efec', -0.89 + i * 0.445); for (let k = 0; k < 5; k++) { box(g, 1.76, 0.022, 0.43, '#f0efec', 0, 0.1 + k * 0.4, 0); for (let c = 0; c < 4; c++) box(g, 0.27, 0.14, 0.33, ['#eceae4', '#93b4d2', '#dd6a62', '#27324c'][c], -0.665 + c * 0.445, 0.12 + k * 0.4, 0.03); }
  } },
  gondola: { name: '편의점 진열대', build(g) {
    box(g, 1.8, 0.1, 0.84, '#2c2e31'); box(g, 1.8, 1.4, 0.03, '#2c2e31', 0, 0.1, 0); [[0.14, 0.41], [0.5, 0.37], [0.82, 0.34], [1.12, 0.31]].forEach(([y, d], k) => { box(g, 1.78, 0.02, d * 2, '#45484c', 0, y - 0.02, 0); for (const s of [-1, 1]) for (let i = 0; i < 6; i++) box(g, 0.26, 0.2, 0.05, ['#c8281e', '#f0c030', '#2f6fb0', '#e9dcc0', '#8a3f6b', '#f2a52a'][(i + k + (s > 0 ? 0 : 3)) % 6], -0.73 + i * 0.292, y, s * (d - 0.05)); });
  } },
  cooler: { name: '음료·냉동 냉장고', build(g) {
    box(g, 2.4, 2.1, 0.06, '#f2f3f1', 0, 0, -0.36); box(g, 2.4, 0.13, 0.76, '#191a1c'); box(g, 2.4, 0.2, 0.76, '#191a1c', 0, 1.94, 0); for (const x of [-1.18, -0.4, 0.4, 1.18]) box(g, 0.04, 2, 0.74, '#191a1c', x, 0.1, 0); [0.22, 0.56, 0.9, 1.22, 1.52].forEach((y, k) => { for (let i = 0; i < 24; i++) cyl(g, 0.03, 0.2, ['#bfe0f2', '#b3261e', '#3a9a5a', '#f08a24', '#dfeef4'][(Math.floor(i / 5) + k) % 5], -1.12 + i * 0.0975, y, 0.26); }); box(g, 2.3, 1.75, 0.01, '#cfe0e6', 0, 0.16, 0.38, { transparent: true, opacity: 0.18 });
  } },
  chiller: { name: '도시락·우유 냉장 진열대', build(g) {
    box(g, 2.4, 0.4, 0.84, '#2c2e31'); box(g, 2.4, 1.65, 0.05, '#f2f3f1', 0, 0.4, -0.38); box(g, 2.4, 0.2, 0.5, '#2c2e31', 0, 1.85, -0.17); for (const [y, d] of [[0.78, 0.44], [1.08, 0.4], [1.38, 0.36]]) { box(g, 2.32, 0.02, d, '#f2f3f1', 0, y - 0.02, -0.36 + d / 2); for (let i = 0; i < 14; i++) box(g, 0.12, 0.11, 0.1, ['#2f6fb0', '#f4b6c4', '#8a5a3c', '#f4ecd8'][(i + Math.round(y * 10)) % 4], -1.05 + i * 0.162, y, -0.42 + d); } for (let i = 0; i < 8; i++) box(g, 0.23, 0.05, 0.17, '#33241c', -0.98 + i * 0.28, 0.41, 0.1);
  } },
  convcounter: { name: '편의점 계산대', build(g) {
    box(g, 2, 0.9, 0.64, '#f2f3f1'); box(g, 2.02, 0.04, 0.72, '#b6c23c', 0, 0.9, 0); box(g, 0.36, 0.25, 0.03, '#191a1c', 0.42, 1.09, -0.06); box(g, 0.05, 0.16, 0.05, '#191a1c', 0.42, 0.94, -0.09); box(g, 0.46, 0.27, 0.32, '#b9bfc2', -0.86 + 0.06, 0.94, -0.1);
  } },
  eatbar: { name: '먹고 가는 자리', build(g) {
    box(g, 2, 0.035, 0.48, '#b6c23c', 0, 0.825, 0); for (const s of [-1, 1]) box(g, 0.05, 0.82, 0.38, '#f2f3f1', s * 0.94, 0, 0); for (let i = 0; i < 3; i++) { cyl(g, 0.18, 0.03, '#b6c23c', -0.62 + i * 0.62, 0.6, 0.36); cyl(g, 0.02, 0.6, '#c9ced0', -0.62 + i * 0.62, 0, 0.36); }
  } },
  bins: { name: '분리수거함', build(g) {
    for (const [i, c] of ['#45484c', '#2f6fb8', '#8d9a26'].entries()) { box(g, 0.43, 0.9, 0.4, c, -0.45 + i * 0.45); box(g, 0.2, 0.1, 0.02, '#191a1c', -0.45 + i * 0.45, 0.76, 0.2); } box(g, 1.35, 0.03, 0.42, '#b6c23c', 0, 0.9, 0);
  } },
  handcart: { name: '물건 손수레', build(g) {
    box(g, 0.9, 0.03, 0.6, '#2f6fb8', 0, 0.17, 0); for (const a of [-1, 1]) for (const b of [-1, 1]) cyl(g, 0.06, 0.04, '#1c1d1e', a * 0.33, 0.04, b * 0.2); box(g, 0.02, 0.8, 0.5, '#c9ced0', -0.47, 0.2, 0); box(g, 0.42, 0.28, 0.44, '#c69a68', -0.18, 0.2, 0); box(g, 0.42, 0.3, 0.46, '#c69a68', 0.26, 0.2, 0); box(g, 0.4, 0.26, 0.4, '#b98c5a', -0.16, 0.48, 0);
  } },
  mopset: { name: '청소 도구', build(g) {
    box(g, 0.66, 0.05, 0.02, '#b9bfc2', 0, 1.36, -0.18); for (const [x, c] of [[-0.22, '#5d6a72'], [0.24, '#e6e4db']]) { cyl(g, 0.012, 1.3, '#c9ced0', x, 0.12, -0.1); box(g, 0.3, 0.12, 0.05, c, x, 0, -0.1); } cyl(g, 0.12, 0.25, '#2f6fb8', 0.18, 0, 0.06);
  } },
  gearhook: { name: '작업복 걸이와 거울', build(g) {
    box(g, 0.82, 0.07, 0.02, '#c39a68', -0.3, 1.72, -0.15); box(g, 0.52, 1.56, 0.03, '#c39a68', 0.36, 0.32, -0.14); box(g, 0.46, 1.5, 0.01, '#cfdde2', 0.36, 0.35, -0.12); box(g, 0.5, 0.9, 0.03, '#4a3f9a', -0.46, 0.72, -0.1); box(g, 0.2, 0.36, 0.05, '#7fa9d6', -0.12, 1.3, -0.1);
  } },
  toolwall: { name: '도구 벽과 작업대', build(g) {
    box(g, 2, 0.05, 0.62, '#c39a68', 0, 0.81, 0); for (const a of [-0.95, 0.95]) box(g, 0.05, 0.81, 0.56, '#b9bfc2', a, 0, 0); box(g, 2, 0.9, 0.02, '#dfe3e2', 0, 1.08, -0.28); ['#e07a2a', '#b9bfc2', '#9a7448', '#c8322a', '#c39a68', '#d9b93a'].forEach((c, i) => box(g, 0.05, 0.24, 0.03, c, -0.8 + i * 0.32, 1.48, -0.25)); box(g, 0.44, 0.34, 0.54, '#2c4468', -0.72, 0.46, 0);
  } },
  washbay: { name: '스팀 세척대', build(g) {
    box(g, 1.9, 0.06, 0.95, '#c4cacd', 0, 0.76, 0); for (const a of [-0.9, 0.9]) for (const b of [-0.42, 0.42]) box(g, 0.04, 0.76, 0.04, '#b9bfc2', a, 0, b); box(g, 1.9, 1, 0.02, '#c4cacd', 0, 0.82, -0.46); box(g, 0.62, 0.18, 0.02, '#2f6fa8', -0.4, 1.45, -0.44); cyl(g, 0.3, 0.03, '#3b3d40', -0.3, 0.83, 0); cyl(g, 0.02, 0.34, '#1d1f22', 0.66, 1.0, -0.3);
  } },
  chairstand: { name: '휠체어 정비 받침대', build(g) {
    box(g, 1.3, 0.3, 1.35, '#3c5f7c'); smallChair(g, 0, 0.3, -0.08);
  } },
  pumpmat: { name: '바람 넣는 자리', build(g) {
    box(g, 1.5, 0.014, 0.95, '#3c5f7c'); cyl(g, 0.3, 0.03, '#3b3d40', -0.22, 0.02, 0.08); cyl(g, 0.02, 0.62, '#1d1f22', 0.42, 0.01, 0); box(g, 0.26, 0.03, 0.03, '#9a7448', 0.42, 0.64, 0); box(g, 0.26, 0.02, 0.06, '#1d1f22', 0.42, 0.01, 0);
  } },
  parkrow: { name: '휠체어 세워 두는 곳', build(g) {
    for (const x of [-0.86, 0, 0.86]) smallChair(g, x, 0, -0.12);
  } },
  waitbench: { name: '기다리는 의자', build(g) {
    for (let i = 0; i < 3; i++) { box(g, 0.5, 0.07, 0.45, '#7fa79c', (i - 1) * 0.53, 0.4, 0.02); box(g, 0.5, 0.34, 0.06, '#7fa79c', (i - 1) * 0.53, 0.52, -0.24); } for (const a of [-0.62, 0.62]) box(g, 0.04, 0.4, 0.42, '#b9bfc2', a, 0, 0);
  } },
  mydesk: { name: '사무실 책상 (내 자리)', build(g) {
    table(g, 1.5, 0.75, 0.735, '#f3f2ee', '#d9dcdd'); box(g, 1.48, 0.44, 0.03, '#8fa3b0', 0, 0.755, -0.385); box(g, 0.38, 0.58, 0.54, '#e3e6e6', 0.5, 0.05, 0.02); box(g, 0.56, 0.34, 0.03, '#1b1d20', 0, 0.9, -0.2); box(g, 0.24, 0.17, 0.05, '#1b1d20', 0, 0.735, -0.22); chair(g, 0.05, 0.62, Math.PI, '#4f6b80');
  } },
  matedesk: { name: '사무실 책상 (옆자리)', build(g) {
    table(g, 1.5, 0.75, 0.735, '#f3f2ee', '#d9dcdd'); box(g, 1.48, 0.44, 0.03, '#8fa3b0', 0, 0.755, -0.385); box(g, 0.38, 0.58, 0.54, '#e3e6e6', 0.5, 0.05, 0.02); box(g, 0.56, 0.34, 0.03, '#1b1d20', 0, 0.9, -0.2); box(g, 0.24, 0.17, 0.05, '#1b1d20', 0, 0.735, -0.22); chair(g, 0.05, 0.62, Math.PI, '#4f6b80'); cyl(g, 0.05, 0.1, '#f4f5f4', -0.59, 0.735, -0.2); cyl(g, 0.1, 0.12, '#5d9148', -0.59, 0.84, -0.2);
  } },
  talkset: { name: '상담하는 자리', build(g) {
    box(g, 2.7, 0.012, 1.5, '#c9cdc9'); table(g, 0.9, 0.55, 0.42, '#c79f70', '#c79f70'); for (const s of [-1, 1]) { box(g, 0.6, 0.24, 0.66, '#8d9094', s * 0.98, 0.18, 0); box(g, 0.16, 0.6, 0.62, '#8d9094', s * 1.24, 0.3, 0); }
  } },
  pantry: { name: '차 마시는 곳', build(g) {
    box(g, 1.8, 0.865, 0.58, '#f4f5f4'); box(g, 1.8, 0.035, 0.62, '#c79f70', 0, 0.865, 0); box(g, 1.8, 0.03, 0.26, '#c79f70', 0, 1.48, -0.17); cyl(g, 0.08, 0.2, '#f4f5f4', -0.5, 0.9, 0); box(g, 0.44, 0.26, 0.34, '#3a4046', 0.62, 0.9, -0.08); for (let i = 0; i < 6; i++) cyl(g, 0.04, 0.09, ['#f4f5f4', '#3f8a8a', '#e08a3a'][i % 3], -0.7 + i * 0.13, 1.51, -0.16);
  } },
  infoboard: { name: '회사 게시판', build(g) {
    box(g, 1.97, 1.22, 0.03, '#c79f70', 0, 0.885, -0.03); box(g, 1.9, 1.15, 0.02, '#c79a63', 0, 0.92, -0.015); box(g, 0.56, 0.75, 0.005, '#fdeceb', -0.6, 1.14, 0); box(g, 0.6, 0.64, 0.005, '#e4ecf6', 0.08, 1.22, 0); box(g, 0.44, 0.38, 0.005, '#ffffff', 0.67, 1.55, 0);
  } },
  callspot: { name: '전화하는 자리', build(g) {
    box(g, 1, 0.03, 0.42, '#c79f70', 0, 0.83, 0); for (const a of [-0.47, 0.47]) box(g, 0.03, 0.83, 0.36, '#f4f5f4', a, 0, 0); box(g, 0.2, 0.05, 0.22, '#3a4046', 0.1, 0.86, 0); box(g, 0.88, 0.63, 0.01, '#f4f8fb', 0, 1.3, -0.2);
  } },
  stylemirror: { name: '전신 거울과 옷걸이', build(g) {
    box(g, 0.69, 1.69, 0.03, '#c79f70', -0.28, 0.245, -0.2); box(g, 0.62, 1.62, 0.01, '#cfdde2', -0.28, 0.28, -0.18); for (const a of [0.22, 0.82]) cyl(g, 0.013, 1.56, '#1b1d20', a, 0, -0.08); box(g, 0.6, 0.02, 0.02, '#1b1d20', 0.52, 1.545, -0.08); box(g, 0.42, 0.66, 0.08, '#2c3548', 0.36, 0.84, -0.08); box(g, 0.06, 0.58, 0.3, '#e08a3a', 0.62, 0.92, -0.08);
  } },
  packtable: { name: '준비물 책상', build(g) {
    table(g, 1.6, 0.7, 0.74, '#c79f70', '#d9dcdd'); box(g, 0.38, 0.27, 0.13, '#26364f', 0.42, 0.74, -0.05); box(g, 0.21, 0.01, 0.3, '#fbfbf8', -0.2, 0.74, 0.04); box(g, 0.24, 0.02, 0.31, '#2f6fa8', -0.55, 0.74, 0);
  } },
  introboard: { name: '바퀴 달린 하얀 칠판', build(g) {
    box(g, 1.76, 1.06, 0.045, '#c4cacd', 0, 0.89, -0.01); box(g, 1.7, 1, 0.05, '#f4f5f4', 0, 0.92, -0.005); for (const a of [-0.75, 0.75]) { box(g, 0.035, 0.9, 0.035, '#c4cacd', a, 0.03, -0.02); box(g, 0.04, 0.035, 0.52, '#c4cacd', a, 0.03, 0); }
  } },
  waitrow: { name: '기다리는 의자들', build(g) {
    for (let i = 0; i < 4; i++) chair(g, -0.87 + i * 0.58, 0, 0, '#4f6b80');
  } },
  reception: { name: '안내 데스크', build(g) {
    box(g, 1.7, 1.02, 0.6, '#6d4a30'); box(g, 1.74, 0.035, 0.62, '#f3f2ee', 0, 1.02, 0); cyl(g, 0.07, 0.12, '#f4f5f4', 0.62, 1.055, 0.1); cyl(g, 0.13, 0.16, '#5d9148', 0.62, 1.17, 0.1);
  } },
  posechair: { name: '앉기 연습 의자', build(g) {
    cyl(g, 0.62, 0.01, '#c9cdc9'); chair(g, 0, -0.1, 0, '#4f6b80');
  } },
  interview: { name: '면접 책상', build(g) {
    box(g, 2, 0.032, 0.75, '#c79f70', 0, 0.708, -0.55); for (const a of [-0.92, 0.92]) box(g, 0.04, 0.71, 0.65, '#c79f70', a, 0, -0.55); for (const a of [-0.5, 0.5]) chair(g, a, -1.27, 0, '#4f6b80'); for (const a of [-0.72, 0, 0.72]) chair(g, a, 0.95, Math.PI, '#4f6b80');
  } },
  carehook: { name: '앞치마 걸이와 거울', build(g) {
    box(g, 0.56, 1.56, 0.03, '#c79f6c', 0.36, 0.32, -0.14); box(g, 0.5, 1.5, 0.01, '#cfdde2', 0.36, 0.35, -0.12); box(g, 0.5, 0.07, 0.02, '#c79f6c', -0.42, 1.74, -0.15); box(g, 0.5, 0.86, 0.03, '#7fb1dc', -0.42, 0.74, -0.08); box(g, 0.26, 0.02, 0.18, '#c79f6c', -0.06, 1.04, -0.05); cyl(g, 0.036, 0.2, '#f4f5f4', -0.1, 1.06, 0);
  } },
  mealcart: { name: '배식 수레', build(g) {
    box(g, 0.02, 1.04, 0.66, '#c4cacd', -0.29, 0.14, 0); box(g, 0.02, 1.04, 0.66, '#c4cacd', 0.29, 0.14, 0); box(g, 0.63, 0.03, 0.69, '#c4cacd', 0, 1.18, 0); box(g, 0.6, 0.03, 0.66, '#c4cacd', 0, 0.12, 0); for (const y of [0.28, 0.5, 0.72, 0.94]) { box(g, 0.42, 0.015, 0.31, '#f1ead8', 0, y, 0.12); cyl(g, 0.06, 0.05, '#ffffff', -0.11, y + 0.012, 0.18); cyl(g, 0.06, 0.045, '#ffffff', 0.06, y + 0.012, 0.18); }
  } },
  linen: { name: '환자복 장과 세탁 수레', build(g) {
    box(g, 1.32, 1.85, 0.02, '#f0ece1', -0.28, 0, -0.22); for (const a of [-0.93, 0.37]) box(g, 0.025, 1.85, 0.46, '#d9c3a0', a, 0, 0); for (const y of [0.06, 0.42, 0.84, 1.28, 1.83]) box(g, 1.3, 0.025, 0.44, '#d9c3a0', -0.28, y, 0); for (const y of [0.87, 1.31]) for (const a of [-0.7, -0.28, 0.14]) box(g, 0.3, 0.18, 0.24, '#a9c6e0', a, y, 0.03); box(g, 0.4, 0.78, 0.36, '#3f6f9f', 0.75, 0.09, 0);
  } },
  bedauto: { name: '전동 침대', build(g) {
    box(g, 0.98, 0.06, 2, '#f0ece1', 0, 0.4, 0); box(g, 0.98, 0.62, 0.035, '#d9c3a0', 0, 0.36, -1.03); box(g, 0.98, 0.42, 0.035, '#d9c3a0', 0, 0.36, 1.03); for (const a of [-0.38, 0.38]) for (const b of [-0.78, 0.78]) cyl(g, 0.03, 0.4, '#c4cacd', a, 0, b); box(g, 0.9, 0.13, 1.9, '#f6f7f7', 0, 0.46, 0); box(g, 1, 0.1, 1.2, '#dcd6e4', 0, 0.56, 0.36); box(g, 0.6, 0.1, 0.38, '#f3f5f7', 0, 0.59, -0.75); for (const a of [-0.48, 0.48]) box(g, 0.02, 0.34, 1.3, '#dde1e3', a, 0.46, -0.08, { transparent: true, opacity: 0.55 }); box(g, 0.03, 0.19, 0.09, '#e8923a', 0.5, 0.72, 0.1);
  } },
  bedhand: { name: '손으로 돌리는 침대', build(g) {
    box(g, 0.98, 0.06, 2, '#f0ece1', 0, 0.4, 0); box(g, 0.98, 0.62, 0.035, '#d9c3a0', 0, 0.36, -1.03); box(g, 0.98, 0.42, 0.035, '#d9c3a0', 0, 0.36, 1.03); for (const a of [-0.38, 0.38]) for (const b of [-0.78, 0.78]) cyl(g, 0.03, 0.4, '#c4cacd', a, 0, b); box(g, 0.9, 0.13, 1.9, '#f6f7f7', 0, 0.46, 0); box(g, 1, 0.1, 1.2, '#dcd6e4', 0, 0.56, 0.36); box(g, 0.6, 0.1, 0.38, '#f3f5f7', 0, 0.59, -0.75); for (const a of [-0.48, 0.48]) box(g, 0.02, 0.34, 1.3, '#dde1e3', a, 0.46, -0.08, { transparent: true, opacity: 0.55 }); for (const a of [-0.2, 0.2]) box(g, 0.02, 0.02, 0.16, '#c4cacd', a, 0.33, 1.1);
  } },
  chairspot: { name: '휠체어 자리', build(g) {
    box(g, 0.9, 0.004, 1.2, '#e4e7e7'); smallChair(g, 0, 0, -0.05);
  } },
  keydesk: { name: '고객 접수대', build(g) {
    box(g, 1.4, 0.98, 0.54, '#dfe3e1'); box(g, 1.44, 0.04, 0.62, '#c9a878', 0, 0.98, 0); box(g, 0.4, 0.26, 0.03, '#22282b', 0.42, 1.12, -0.1); box(g, 0.6, 0.34, 0.02, '#f4f6f6', -0.29, 1.02, -0.27);
  } },
};

export const PROP_CATEGORIES = [
  ['공통', ['table', 'desk', 'chair', 'shelf', 'cabinet', 'box', 'plant', 'trash', 'sink', 'counter', 'computer', 'whiteboard', 'fridge', 'door']],
  ['조립 작업장', ['workbench', 'conveyor', 'partsbin', 'inspection', 'packing', 'boxbench', 'pallet', 'buckets']],
  ['카페', ['cafecounter', 'espresso', 'pastry', 'cafetable']],
  ['도서관', ['bookshelf', 'returnbox', 'loandesk', 'bookcart', 'readingtable']],
  ['학교 행정실', ['copier', 'mailbox', 'phone', 'visitordesk']],
  ['급식실', ['servingline', 'stove', 'preptable', 'trayrack', 'dishwasher', 'handwash']],
  ['스팀 세차장', ['washcar', 'steamer', 'gearrack', 'matrack', 'washbench', 'keydesk']],
  ['편의점', ['gondola', 'cooler', 'chiller', 'convcounter', 'eatbar', 'bins', 'handcart', 'mopset']],
  ['휠체어 정비실', ['gearhook', 'toolwall', 'washbay', 'chairstand', 'pumpmat', 'parkrow', 'waitbench']],
  ['회사 사무실', ['mydesk', 'matedesk', 'talkset', 'pantry', 'infoboard', 'callspot']],
  ['면접실', ['stylemirror', 'packtable', 'introboard', 'waitrow', 'reception', 'posechair', 'interview']],
  ['유리온실 농장', ['farmhook', 'soaktub', 'drum', 'growrack', 'washtank', 'packbench', 'kitbench', 'classtable']],
  ['병실', ['carehook', 'mealcart', 'linen', 'bedauto', 'bedhand', 'chairspot']],
  ['의류 매장', ['hangwall', 'foldtable', 'tagtable', 'shopcounter', 'fitmirror', 'shopshelf']],
  ['제빵실', ['deckoven', 'floormixer', 'scaletable', 'pantable', 'packtable', 'cafeoven']],
];

export function buildProp(type) {
  const def = PROP_TYPES[type] || PROP_TYPES.box;
  const g = new THREE.Group();
  def.build(g);
  return g;
}

export function propSize(type) {
  return PROP_SIZES[type] || PROP_SIZES.box;
}

const SHAPE_HELPERS = { box, cyl, books, screen, seeded, chair, table, mat };

/** Builds the prop from its free 3D models when it has them, else from shapes. */
export async function buildPropAsync(type) {
  const spec = PROP_MODELS[type];
  if (spec && PROP_TYPES[type]) {
    try {
      const g = await buildModelGroup(spec.parts);
      if (spec.keepShapes) PROP_TYPES[type].build(g);
      if (spec.shapes) spec.shapes(g, SHAPE_HELPERS);
      return g;
    } catch (e) { console.warn('모델을 불러오지 못해 도형으로 대신해요:', type, e); }
  }
  return buildProp(type);
}
