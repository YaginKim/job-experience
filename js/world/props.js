// Catalog of placeable props, built from simple shapes.
// Every builder returns a THREE.Group whose origin sits on the floor at the prop's center.
import * as THREE from 'three';
import { buildModelGroup } from './models.js';
import { PROP_MODELS } from './prop-models.js';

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
  table: { name: '테이블', size: [1.4, 0.8], build(g) { table(g, 1.4, 0.8, 0.75, '#d8c3a5', '#6d5a45'); } },
  desk: { name: '사무 책상', size: [1.4, 0.7], build(g) {
    table(g, 1.4, 0.7, 0.74, '#e9e4da', '#8a8f98');
    box(g, 0.4, 0.6, 0.6, '#c9ccd2', 0.45, 0, 0.02);
    screen(g, -0.15, 0.74, -0.15);
    box(g, 0.45, 0.02, 0.15, '#2b2d31', -0.15, 0.74, 0.15);
    chair(g, -0.15, 0.6, Math.PI);
  } },
  chair: { name: '의자', size: [0.5, 0.5], build(g) { chair(g); } },
  shelf: { name: '선반', size: [1.6, 0.5], build(g) {
    for (const y of [0.05, 0.6, 1.15, 1.7]) box(g, 1.6, 0.04, 0.5, '#9aa3ad', 0, y, 0);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(g, 0.04, 1.8, 0.04, '#6d757e', sx * 0.78, 0, sz * 0.23);
    const r = seeded(7);
    for (const y of [0.09, 0.64, 1.19]) for (let i = 0; i < 3; i++) box(g, 0.35, 0.25 + r() * 0.15, 0.35, ['#c9a26b', '#b98d55', '#d7b47e'][i], -0.5 + i * 0.5, y, 0);
  } },
  cabinet: { name: '서류 캐비닛', size: [0.5, 0.6], build(g) {
    box(g, 0.5, 1.3, 0.6, '#8d99a6');
    for (let i = 0; i < 4; i++) { box(g, 0.46, 0.28, 0.01, '#a7b2bd', 0, 0.06 + i * 0.31, 0.3); box(g, 0.14, 0.03, 0.02, '#e2e6ea', 0, 0.22 + i * 0.31, 0.31); }
  } },
  box: { name: '상자 더미', size: [0.8, 0.8], build(g) {
    box(g, 0.5, 0.4, 0.5, '#c9a26b', -0.12, 0, -0.1); box(g, 0.45, 0.35, 0.45, '#b98d55', 0.18, 0, 0.15); box(g, 0.4, 0.3, 0.4, '#d7b47e', -0.05, 0.4, -0.05);
  } },
  plant: { name: '화분', size: [0.5, 0.5], build(g) {
    cyl(g, 0.18, 0.35, '#b5653e', 0, 0, 0, {}, 0.22);
    const s = new THREE.Mesh(new THREE.SphereGeometry(0.35, 16, 12), mat('#4f8a4b')); s.position.y = 0.75; s.scale.y = 1.2; g.add(s);
  } },
  trash: { name: '쓰레기통', size: [0.45, 0.45], build(g) {
    cyl(g, 0.2, 0.6, '#5d6f7f'); cyl(g, 0.22, 0.04, '#3e4b57', 0, 0.6);
  } },
  sink: { name: '개수대', size: [1.2, 0.6], build(g) {
    box(g, 1.2, 0.85, 0.6, '#c3c8ce'); box(g, 0.6, 0.02, 0.4, '#6f7a85', 0, 0.85, 0);
    cyl(g, 0.02, 0.3, '#dfe3e7', 0, 0.85, -0.22); box(g, 0.02, 0.02, 0.15, '#dfe3e7', 0, 1.13, -0.15);
  } },
  counter: { name: '카운터', size: [2, 0.7], build(g) {
    box(g, 2, 1.0, 0.7, '#7a5a3e'); box(g, 2.06, 0.05, 0.76, '#e9dccb', 0, 1.0, 0);
  } },
  computer: { name: '컴퓨터 책상', size: [1, 0.6], build(g) {
    table(g, 1, 0.6, 0.74, '#e9e4da', '#8a8f98'); screen(g, 0, 0.74, -0.1); box(g, 0.45, 0.02, 0.15, '#2b2d31', 0, 0.74, 0.15);
  } },
  whiteboard: { name: '게시판', size: [1.6, 0.1], build(g) {
    box(g, 1.6, 1.0, 0.04, '#f6f7f8', 0, 1.0, 0); box(g, 1.66, 0.05, 0.08, '#a0a7ae', 0, 0.97, 0.02);
    const r = seeded(3); for (let i = 0; i < 6; i++) box(g, 0.25, 0.2, 0.01, ['#ffe28a', '#a8e0ff', '#ffc2d1'][i % 3], -0.55 + (i % 3) * 0.55, 1.2 + Math.floor(i / 3) * 0.4 + r() * 0.05, 0.025);
  } },
  fridge: { name: '냉장고', size: [0.8, 0.7], build(g) {
    box(g, 0.8, 1.9, 0.7, '#dfe4e8', 0, 0, 0, { metalness: 0.3, roughness: 0.4 }); box(g, 0.02, 1.86, 0.01, '#9aa5ad', 0, 0.02, 0.355);
    box(g, 0.03, 0.4, 0.04, '#8a949c', -0.08, 1.0, 0.37); box(g, 0.03, 0.4, 0.04, '#8a949c', 0.08, 1.0, 0.37);
  } },
  door: { name: '출입문', size: [1.0, 0.1], build(g) {
    box(g, 1.0, 2.1, 0.06, '#8b6a4b'); box(g, 0.06, 0.06, 0.08, '#e3c27a', 0.38, 1.0, 0.04);
  } },

  // ---------- 조립 작업장 ----------
  workbench: { name: '조립 작업대', size: [1.8, 0.8], build(g) {
    table(g, 1.8, 0.8, 0.9, '#5f7a95', '#3e4a56');
    box(g, 1.8, 0.6, 0.04, '#8fa3b5', 0, 0.9, -0.38);
    const r = seeded(11); for (let i = 0; i < 6; i++) box(g, 0.12, 0.05, 0.08, ['#e0b24a', '#c45c4a', '#5a9a6a'][i % 3], -0.7 + i * 0.28, 0.9, 0.1 + r() * 0.1);
    box(g, 0.4, 0.18, 0.3, '#3a3f45', 0.4, 0.9, -0.15);
  } },
  conveyor: { name: '컨베이어', size: [3, 0.7], build(g) {
    box(g, 3, 0.08, 0.6, '#2b2f34', 0, 0.75, 0);
    for (let i = 0; i < 4; i++) { box(g, 0.06, 0.75, 0.06, '#7a838c', -1.3 + i * 0.86, 0, 0.25); box(g, 0.06, 0.75, 0.06, '#7a838c', -1.3 + i * 0.86, 0, -0.25); }
    box(g, 3, 0.1, 0.04, '#e0b24a', 0, 0.78, 0.32); box(g, 3, 0.1, 0.04, '#e0b24a', 0, 0.78, -0.32);
    for (let i = 0; i < 3; i++) box(g, 0.35, 0.25, 0.3, '#c9a26b', -1 + i * 1, 0.83, 0);
  } },
  partsbin: { name: '부품 선반', size: [1.6, 0.5], build(g) {
    for (const y of [0.05, 0.55, 1.05, 1.55]) box(g, 1.6, 0.04, 0.5, '#6d7f91', 0, y, 0);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(g, 0.04, 1.75, 0.04, '#3e4a56', sx * 0.78, 0, sz * 0.23);
    const cols = ['#d9534f', '#f0ad4e', '#5bc0de', '#5cb85c', '#337ab7'];
    for (let r = 0; r < 3; r++) for (let i = 0; i < 5; i++) box(g, 0.26, 0.2, 0.4, cols[(i + r) % 5], -0.6 + i * 0.3, 0.09 + r * 0.5, 0);
  } },
  inspection: { name: '검사대', size: [1.2, 0.7], build(g) {
    table(g, 1.2, 0.7, 0.9, '#f0f2f4', '#8a8f98');
    cyl(g, 0.02, 0.5, '#3a3f45', -0.4, 0.9, -0.2); box(g, 0.3, 0.06, 0.15, '#3a3f45', -0.28, 1.38, -0.2);
    box(g, 0.24, 0.02, 0.1, '#fff6c8', -0.28, 1.37, -0.2, { emissive: '#fff2a0', emissiveIntensity: 1 });
    box(g, 0.3, 0.1, 0.2, '#7fb2e6', 0.2, 0.9, 0);
  } },
  packing: { name: '포장대', size: [1.6, 0.8], build(g) {
    table(g, 1.6, 0.8, 0.85, '#c9a26b', '#6d5a45');
    box(g, 0.45, 0.3, 0.35, '#d7b47e', -0.4, 0.85, 0); box(g, 0.2, 0.12, 0.2, '#a3a9b0', 0.35, 0.85, 0.1);
    cyl(g, 0.07, 0.05, '#b48a4a', 0.55, 0.85, -0.2);
  } },
  pallet: { name: '팔레트 적재', size: [1.2, 1.0], build(g) {
    box(g, 1.2, 0.14, 1.0, '#a37b4f');
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) box(g, 0.55, 0.45, 0.45, '#c9a26b', -0.28 + i * 0.57, 0.14, -0.23 + j * 0.47);
    box(g, 0.55, 0.45, 0.45, '#d7b47e', 0, 0.59, 0);
  } },

  // ---------- 카페 ----------
  cafecounter: { name: '주문 카운터', size: [2.2, 0.7], build(g) {
    box(g, 2.2, 1.0, 0.7, '#3f3a36'); box(g, 2.26, 0.05, 0.76, '#d9c7a8', 0, 1.0, 0);
    screen(g, -0.6, 1.05, 0, Math.PI); box(g, 0.2, 0.12, 0.2, '#2b2d31', 0.6, 1.05, 0.05);
    box(g, 0.5, 0.25, 0.4, '#f4efe6', 0.1, 1.05, 0, { transparent: true, opacity: 0.6 });
  } },
  espresso: { name: '커피 머신', size: [1.4, 0.7], build(g) {
    box(g, 1.4, 0.9, 0.7, '#4a3f38'); box(g, 1.44, 0.04, 0.74, '#d9c7a8', 0, 0.9, 0);
    box(g, 0.7, 0.45, 0.45, '#c8ccd0', -0.2, 0.94, -0.05, { metalness: 0.6, roughness: 0.3 });
    box(g, 0.66, 0.06, 0.1, '#2b2d31', -0.2, 1.05, 0.2);
    cyl(g, 0.09, 0.3, '#2b2d31', 0.45, 0.94, -0.05, {}, 0.06);
    for (let i = 0; i < 3; i++) cyl(g, 0.04, 0.08, '#ffffff', 0.25 + i * 0.1, 0.94, 0.22);
  } },
  pastry: { name: '디저트 진열장', size: [1.2, 0.6], build(g) {
    box(g, 1.2, 0.8, 0.6, '#4a3f38');
    box(g, 1.2, 0.45, 0.6, '#d8eef5', 0, 0.8, 0, { transparent: true, opacity: 0.35 });
    const cols = ['#e8b86d', '#a0522d', '#f2c6d0', '#7a4a2e'];
    for (let i = 0; i < 4; i++) cyl(g, 0.09, 0.08, cols[i], -0.42 + i * 0.28, 0.84, 0);
  } },
  cafetable: { name: '카페 테이블', size: [1.6, 1.6], build(g) {
    cyl(g, 0.4, 0.04, '#e9dccb', 0, 0.72, 0); cyl(g, 0.04, 0.72, '#2b2d31'); cyl(g, 0.22, 0.03, '#2b2d31');
    chair(g, 0, -0.6, 0, '#8a6a4b'); chair(g, 0, 0.6, Math.PI, '#8a6a4b');
    cyl(g, 0.04, 0.09, '#ffffff', 0.12, 0.76, 0.05);
  } },

  // ---------- 도서관 ----------
  bookshelf: { name: '서가', size: [1.8, 0.45], build(g) {
    box(g, 1.8, 2.0, 0.04, '#8a6a4b', 0, 0, -0.2);
    for (const sx of [-1, 1]) box(g, 0.04, 2.0, 0.45, '#8a6a4b', sx * 0.88, 0, 0);
    const r = seeded(Math.floor(Math.random() * 1000) + 1);
    for (let i = 0; i < 5; i++) { box(g, 1.76, 0.03, 0.45, '#9c7b59', 0, 0.05 + i * 0.4, 0); books(g, -0.86, 0.86, 0.08 + i * 0.4, 0.02, 0.3, r); }
  } },
  returnbox: { name: '반납함', size: [0.8, 0.6], build(g) {
    box(g, 0.8, 1.0, 0.6, '#2f5d8a'); box(g, 0.6, 0.06, 0.02, '#1a1a1a', 0, 0.8, 0.3);
    box(g, 0.5, 0.12, 0.01, '#ffffff', 0, 0.55, 0.305);
  } },
  loandesk: { name: '대출 데스크', size: [2.2, 0.8], build(g) {
    box(g, 2.2, 1.0, 0.8, '#9c7b59'); box(g, 2.26, 0.05, 0.86, '#efe6d8', 0, 1.0, 0);
    screen(g, -0.5, 1.05, -0.05, Math.PI); box(g, 0.15, 0.08, 0.2, '#2b2d31', 0.2, 1.05, 0);
    books(g, 0.45, 0.95, 1.05, 0, 0.22, seeded(5));
  } },
  bookcart: { name: '북트럭', size: [0.9, 0.5], build(g) {
    for (const y of [0.15, 0.55, 0.95]) box(g, 0.9, 0.03, 0.45, '#6d7f91', 0, y, 0);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(g, 0.03, 1.0, 0.03, '#3e4a56', sx * 0.43, 0.05, sz * 0.2);
    const r = seeded(9); books(g, -0.42, 0.42, 0.18, 0, 0.25, r); books(g, -0.42, 0.42, 0.58, 0, 0.25, r);
  } },
  readingtable: { name: '열람 테이블', size: [2.0, 1.0], build(g) {
    table(g, 2.0, 1.0, 0.75, '#c9ab84', '#6d5a45');
    for (const x of [-0.5, 0.5]) { chair(g, x, -0.7, 0, '#5b6b7a'); chair(g, x, 0.7, Math.PI, '#5b6b7a'); }
    box(g, 0.25, 0.04, 0.18, '#b6423a', -0.4, 0.75, 0.1); box(g, 0.22, 0.05, 0.16, '#2f5d8a', 0.5, 0.75, -0.15);
  } },

  // ---------- 학교 행정실 ----------
  copier: { name: '복사기', size: [0.9, 0.7], build(g) {
    box(g, 0.9, 0.9, 0.7, '#d6d9dd'); box(g, 0.9, 0.25, 0.7, '#e9ebee', 0, 0.9, 0);
    box(g, 0.3, 0.05, 0.25, '#7fb2e6', 0.2, 1.15, 0.15, { emissive: '#2a5a8a', emissiveIntensity: 0.5 });
    box(g, 0.5, 0.03, 0.35, '#ffffff', -0.2, 0.75, 0.4);
  } },
  mailbox: { name: '우편물 분류함', size: [1.4, 0.4], build(g) {
    box(g, 1.4, 1.5, 0.4, '#a37b4f', 0, 0.3, 0);
    for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) box(g, 0.24, 0.3, 0.02, '#5a4330', -0.56 + c * 0.28, 0.38 + r * 0.36, 0.2);
    table(g, 1.4, 0.4, 0.3, '#a37b4f', '#5a4330');
  } },
  phone: { name: '전화 책상', size: [1.2, 0.7], build(g) {
    table(g, 1.2, 0.7, 0.74, '#e9e4da', '#8a8f98');
    box(g, 0.22, 0.07, 0.2, '#2b2d31', 0.3, 0.74, 0); box(g, 0.2, 0.04, 0.06, '#3a3d42', 0.3, 0.81, -0.05);
    box(g, 0.3, 0.01, 0.22, '#ffffff', -0.2, 0.74, 0.05); chair(g, 0, 0.55, Math.PI);
  } },
  visitordesk: { name: '민원 창구', size: [2.0, 0.6], build(g) {
    box(g, 2.0, 1.05, 0.6, '#5f7a95'); box(g, 2.06, 0.05, 0.66, '#eef1f4', 0, 1.05, 0);
    box(g, 2.0, 0.5, 0.02, '#dff1ff', 0, 1.1, -0.1, { transparent: true, opacity: 0.35 });
    box(g, 0.3, 0.15, 0.02, '#ffffff', 0, 1.65, -0.1);
  } },

  // ---------- 급식실 ----------
  servingline: { name: '배식대', size: [2.6, 0.8], build(g) {
    box(g, 2.6, 0.85, 0.8, '#b9c0c7', 0, 0, 0, { metalness: 0.5, roughness: 0.35 });
    const foods = ['#f4f1e8', '#c0392b', '#6aa84f', '#e69138'];
    for (let i = 0; i < 4; i++) { box(g, 0.55, 0.12, 0.5, '#8f979f', -0.96 + i * 0.64, 0.85, 0, { metalness: 0.6 }); box(g, 0.5, 0.02, 0.45, foods[i], -0.96 + i * 0.64, 0.95, 0); }
    box(g, 2.6, 0.03, 0.4, '#dfe8ee', 0, 1.35, -0.15, { transparent: true, opacity: 0.4 });
    for (const sx of [-1, 1]) box(g, 0.03, 0.5, 0.03, '#8f979f', sx * 1.25, 0.85, -0.15);
  } },
  stove: { name: '조리대 (국솥)', size: [1.4, 0.8], build(g) {
    box(g, 1.4, 0.8, 0.8, '#8f979f', 0, 0, 0, { metalness: 0.5, roughness: 0.4 });
    cyl(g, 0.45, 0.55, '#c8ccd0', 0, 0.8, 0, { metalness: 0.7, roughness: 0.3 });
    cyl(g, 0.4, 0.02, '#c47a3a', 0, 1.34, 0);
  } },
  preptable: { name: '식재료 검수대', size: [1.8, 0.8], build(g) {
    table(g, 1.8, 0.8, 0.85, '#c8ccd0', '#8f979f');
    box(g, 0.5, 0.25, 0.35, '#5aa05a', -0.5, 0.85, 0); box(g, 0.45, 0.2, 0.35, '#e06666', 0.1, 0.85, 0.05);
    box(g, 0.3, 0.05, 0.25, '#ffffff', 0.6, 0.85, 0); box(g, 0.2, 0.1, 0.15, '#3a3f45', 0.6, 0.9, 0);
  } },
  trayrack: { name: '식판 수거대', size: [1.4, 0.6], build(g) {
    for (let i = 0; i < 6; i++) box(g, 1.4, 0.02, 0.6, '#8f979f', 0, 0.1 + i * 0.2, 0, { metalness: 0.5 });
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(g, 0.04, 1.3, 0.04, '#6d757e', sx * 0.68, 0, sz * 0.28);
    for (let i = 0; i < 4; i++) box(g, 0.45, 0.03, 0.32, '#d0d6dc', -0.4 + (i % 2) * 0.8, 0.13 + Math.floor(i / 2) * 0.2, 0);
  } },
  dishwasher: { name: '식기 세척기', size: [1.4, 0.8], build(g) {
    box(g, 1.4, 1.5, 0.8, '#b9c0c7', 0, 0, 0, { metalness: 0.5, roughness: 0.35 });
    box(g, 1.0, 0.7, 0.02, '#8f979f', 0, 0.4, 0.41); box(g, 0.3, 0.12, 0.02, '#2b2d31', 0.4, 1.25, 0.41);
    box(g, 0.08, 0.04, 0.02, '#5cb85c', 0.4, 1.3, 0.42, { emissive: '#5cb85c', emissiveIntensity: 1 });
  } },
  handwash: { name: '손 씻는 곳', size: [1.0, 0.5], build(g) {
    box(g, 1.0, 0.85, 0.5, '#dfe4e8'); box(g, 0.5, 0.02, 0.32, '#9aa5ad', 0, 0.85, 0);
    cyl(g, 0.02, 0.28, '#c8ccd0', 0, 0.85, -0.18); box(g, 0.6, 0.5, 0.02, '#dceef8', 0, 1.25, -0.24, { metalness: 0.1, roughness: 0.15 });
    box(g, 0.08, 0.18, 0.08, '#7fbfa0', 0.35, 0.85, -0.1);
  } },
};

export const PROP_CATEGORIES = [
  ['공통', ['table', 'desk', 'chair', 'shelf', 'cabinet', 'box', 'plant', 'trash', 'sink', 'counter', 'computer', 'whiteboard', 'fridge', 'door']],
  ['조립 작업장', ['workbench', 'conveyor', 'partsbin', 'inspection', 'packing', 'pallet']],
  ['카페', ['cafecounter', 'espresso', 'pastry', 'cafetable']],
  ['도서관', ['bookshelf', 'returnbox', 'loandesk', 'bookcart', 'readingtable']],
  ['학교 행정실', ['copier', 'mailbox', 'phone', 'visitordesk']],
  ['급식실', ['servingline', 'stove', 'preptable', 'trayrack', 'dishwasher', 'handwash']],
];

export function buildProp(type) {
  const def = PROP_TYPES[type] || PROP_TYPES.box;
  const g = new THREE.Group();
  def.build(g);
  return g;
}

export function propSize(type) {
  return (PROP_TYPES[type] || PROP_TYPES.box).size;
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
