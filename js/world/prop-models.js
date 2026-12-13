// Which free 3D models (assets/models, Kenney, CC0) make up each prop.
// parts: see buildModelGroup in models.js. Sizes are in meters; front faces +z.
// shapes(g, H): extra simple shapes drawn with the helpers H from props.js.
// keepShapes: also draw the prop's original shapes, then add the parts on top.
// Props not listed here keep their simple shapes.

const F = (name) => `furniture/${name}`;
const chairAt = (x, z, r) => ({ f: F('chair'), k: 2.1, x, z, r });
const cabinets = (n, w, h, d, f = F('kitchenCabinet'), r = 0) =>
  Array.from({ length: n }, (_, i) => ({ f, fit: [w, h, d], x: (i - (n - 1) / 2) * w, r }));

export const PROP_MODELS = {
  // ---------- 공통 ----------
  table: { parts: [{ f: F('table'), fit: [1.4, 0.75, 0.8] }] },
  desk: { parts: [
    { f: F('desk'), fit: [1.4, 0.75, 0.7] },
    { f: F('computerScreen'), k: 2, x: -0.15, y: 0.75, z: -0.15 },
    { f: F('computerKeyboard'), k: 2, x: -0.15, y: 0.75, z: 0.13 },
    { f: F('chairDesk'), k: 1.6, x: 0.4, z: 0.3, r: 200 },
  ] },
  chair: { parts: [{ f: F('chair'), k: 2.1 }] },
  shelf: { parts: [
    { f: 'shop/shelf-boxes', fit: [0.8, 1.8, 0.5], x: -0.4 },
    { f: 'shop/shelf-boxes', fit: [0.8, 1.8, 0.5], x: 0.4 },
  ] },
  box: { parts: [
    { f: F('cardboardBoxClosed'), k: 2.2, x: -0.15, z: -0.12 },
    { f: F('cardboardBoxClosed'), k: 2, x: 0.2, z: 0.18, r: 20 },
    { f: F('cardboardBoxOpen'), k: 1.6, x: -0.12, y: 0.62, z: -0.1, r: -10 },
  ] },
  plant: { parts: [{ f: F('pottedPlant'), k: 2.2 }] },
  trash: { parts: [{ f: F('trashcan'), k: 1.8 }] },
  sink: { parts: [
    { f: F('kitchenSink'), fit: [0.6, 0.9, 0.6], x: -0.3 },
    { f: F('kitchenCabinetDrawer'), fit: [0.6, 0.9, 0.6], x: 0.3 },
  ] },
  counter: { parts: cabinets(4, 0.5, 1.0, 0.7) },
  computer: { parts: [
    { f: F('desk'), fit: [1.0, 0.75, 0.6] },
    { f: F('computerScreen'), k: 2, y: 0.75, z: -0.1 },
    { f: F('computerKeyboard'), k: 2, y: 0.75, z: 0.13 },
  ] },
  fridge: { parts: [{ f: F('kitchenFridgeLarge'), fit: [0.8, 1.9, 0.7] }] },

  // ---------- 조립 작업장 ----------
  workbench: {
    parts: [
      { f: F('table'), fit: [1.8, 0.9, 0.8] },
      { f: F('cardboardBoxOpen'), k: 1.5, x: 0.45, y: 0.9, z: -0.15 },
      { f: F('lampSquareTable'), k: 2, x: -0.7, y: 0.9, z: -0.25 },
    ],
    shapes(g, H) {
      H.box(g, 1.8, 0.6, 0.04, '#8fa3b5', 0, 0.9, -0.38);
      const r = H.seeded(11);
      for (let i = 0; i < 5; i++) H.box(g, 0.12, 0.05, 0.08, ['#e0b24a', '#c45c4a', '#5a9a6a'][i % 3], -0.55 + i * 0.2, 0.9, 0.1 + r() * 0.1);
    },
  },
  conveyor: { parts: [
    { f: 'factory/conveyor-long-sides', fit: [3, 0.85, 0.7] },
    { f: F('cardboardBoxClosed'), k: 1.6, x: -1, y: 0.85 },
    { f: F('cardboardBoxClosed'), k: 1.6, x: 0.1, y: 0.85, r: 15 },
    { f: F('cardboardBoxOpen'), k: 1.3, x: 1.05, y: 0.85 },
  ] },
  inspection: {
    parts: [
      { f: F('table'), fit: [1.2, 0.9, 0.7] },
      { f: F('lampSquareTable'), k: 2.4, x: -0.38, y: 0.9, z: -0.18 },
      { f: F('computerScreen'), k: 1.6, x: 0.25, y: 0.9, z: -0.15 },
    ],
    shapes(g, H) { H.box(g, 0.3, 0.1, 0.2, '#7fb2e6', 0.1, 0.9, 0.12); },
  },
  packing: {
    parts: [
      { f: F('table'), fit: [1.6, 0.85, 0.8] },
      { f: F('cardboardBoxOpen'), k: 1.9, x: -0.4, y: 0.85 },
      { f: F('cardboardBoxClosed'), k: 1.3, x: 0.3, y: 0.85, z: 0.1, r: -15 },
    ],
    shapes(g, H) { H.cyl(g, 0.07, 0.05, '#b48a4a', 0.6, 0.85, -0.2); },
  },
  pallet: {
    parts: [
      { f: F('cardboardBoxClosed'), fit: [0.55, 0.5, 0.45], x: -0.28, y: 0.14, z: -0.23 },
      { f: F('cardboardBoxClosed'), fit: [0.55, 0.5, 0.45], x: 0.29, y: 0.14, z: -0.23 },
      { f: F('cardboardBoxClosed'), fit: [0.55, 0.5, 0.45], x: -0.28, y: 0.14, z: 0.24 },
      { f: F('cardboardBoxClosed'), fit: [0.55, 0.5, 0.45], x: 0.29, y: 0.14, z: 0.24 },
      { f: F('cardboardBoxClosed'), fit: [0.55, 0.5, 0.45], y: 0.64, r: 10 },
    ],
    shapes(g, H) {
      for (const z of [-0.4, 0, 0.4]) H.box(g, 1.2, 0.1, 0.16, '#a37b4f', 0, 0, z);
      H.box(g, 1.2, 0.04, 1.0, '#b88d5c', 0, 0.1, 0);
    },
  },

  // ---------- 카페 ----------
  cafecounter: {
    parts: [
      ...cabinets(4, 0.55, 1.0, 0.7, F('kitchenCabinetDrawer'), 180),
      { f: F('computerScreen'), k: 1.8, x: -0.6, y: 1.0, r: 180 },
      { f: 'food/cup-coffee', fit: [0.09, null, null], x: 0.35, y: 1.0, z: 0.1 },
      { f: 'food/cup-coffee', fit: [0.09, null, null], x: 0.5, y: 1.0, z: 0.05 },
    ],
    shapes(g, H) { H.box(g, 2.26, 0.05, 0.76, '#d9c7a8', 0, 0.98, 0); },
  },
  espresso: {
    parts: [
      ...cabinets(2, 0.7, 0.9, 0.7),
      { f: F('kitchenCoffeeMachine'), k: 3, x: -0.25, y: 0.92, z: -0.05 },
      { f: F('kitchenBlender'), k: 2.2, x: 0.45, y: 0.92, z: -0.1 },
      { f: 'food/cup-coffee', fit: [0.09, null, null], x: 0.15, y: 0.92, z: 0.2 },
      { f: 'food/cup-tea', fit: [0.09, null, null], x: 0.3, y: 0.92, z: 0.2 },
    ],
    shapes(g, H) { H.box(g, 1.44, 0.04, 0.74, '#d9c7a8', 0, 0.9, 0); },
  },
  pastry: {
    parts: [
      { f: 'food/croissant', fit: [0.18, null, null], x: -0.42, y: 0.8 },
      { f: 'food/donut-sprinkles', fit: [0.15, null, null], x: -0.15, y: 0.8 },
      { f: 'food/cupcake', fit: [0.1, null, null], x: 0.1, y: 0.8 },
      { f: 'food/cake', fit: [0.22, null, null], x: 0.4, y: 0.8 },
    ],
    shapes(g, H) {
      H.box(g, 1.2, 0.8, 0.6, '#4a3f38');
      H.box(g, 1.2, 0.45, 0.6, '#d8eef5', 0, 0.8, 0, { transparent: true, opacity: 0.25 });
    },
  },
  cafetable: { parts: [
    { f: F('tableRound'), fit: [0.8, 0.74, 0.8] },
    chairAt(0, -0.6, 0), chairAt(0, 0.6, 180),
    { f: 'food/cup-coffee', fit: [0.09, null, null], x: 0.12, y: 0.74, z: 0.05 },
  ] },

  // ---------- 도서관 ----------
  loandesk: {
    parts: [
      ...cabinets(4, 0.55, 1.0, 0.8, F('kitchenCabinetDrawer'), 180),
      { f: F('computerScreen'), k: 1.8, x: -0.5, y: 1.02, z: -0.05, r: 180 },
      { f: F('books'), k: 2, x: 0.5, y: 1.02 },
      { f: F('books'), k: 2, x: 0.75, y: 1.02, r: 90 },
    ],
    shapes(g, H) { H.box(g, 2.26, 0.04, 0.86, '#efe6d8', 0, 0.99, 0); },
  },
  readingtable: { parts: [
    { f: F('table'), fit: [2.0, 0.75, 1.0] },
    chairAt(-0.5, -0.7, 0), chairAt(0.5, -0.7, 0), chairAt(-0.5, 0.7, 180), chairAt(0.5, 0.7, 180),
    { f: F('books'), k: 1.6, x: -0.4, y: 0.75, z: 0.1, r: 90 },
    { f: F('lampSquareTable'), k: 2, x: 0.6, y: 0.75, z: -0.25 },
  ] },

  // ---------- 학교 행정실 ----------
  phone: {
    parts: [
      { f: F('desk'), fit: [1.2, 0.74, 0.7] },
      { f: F('chairDesk'), k: 1.6, x: -0.35, z: 0.3, r: 160 },
      { f: F('radio'), k: 0.8, x: 0.3, y: 0.74, z: -0.05 },
    ],
    shapes(g, H) { H.box(g, 0.3, 0.01, 0.22, '#ffffff', -0.2, 0.74, 0.05); },
  },
  visitordesk: {
    parts: [
      ...cabinets(4, 0.5, 1.05, 0.6, F('kitchenCabinetDrawer'), 180),
      { f: F('computerScreen'), k: 1.8, x: 0.55, y: 1.07, r: 180 },
    ],
    shapes(g, H) {
      H.box(g, 2.06, 0.05, 0.66, '#eef1f4', 0, 1.03, 0);
      H.box(g, 2.0, 0.5, 0.02, '#dff1ff', 0, 1.1, -0.1, { transparent: true, opacity: 0.35 });
      H.box(g, 0.3, 0.15, 0.02, '#ffffff', 0, 1.65, -0.1);
    },
  },

  // ---------- 급식실 ----------
  servingline: {
    keepShapes: true,
    parts: [
      { f: 'food/pot-stew', fit: [0.4, null, null], x: -0.96, y: 0.95 },
      { f: 'food/bowl-soup', fit: [0.3, null, null], x: -0.32, y: 0.95 },
      { f: 'food/salad', fit: [0.3, null, null], x: 0.32, y: 0.95 },
      { f: 'food/plate-dinner', fit: [0.3, null, null], x: 0.96, y: 0.95 },
    ],
  },
  stove: { parts: [
    { f: F('kitchenStove'), fit: [1.4, 0.85, 0.8] },
    { f: 'food/pot-stew', fit: [0.8, null, null], y: 0.85 },
  ] },
  preptable: { parts: [
    { f: F('table'), fit: [1.8, 0.85, 0.8] },
    { f: 'food/cabbage', fit: [0.25, null, null], x: -0.6, y: 0.85 },
    { f: 'food/carrot', fit: [0.22, null, null], x: -0.3, y: 0.85, z: 0.1, r: 30 },
    { f: 'food/onion', fit: [0.12, null, null], x: -0.1, y: 0.85, z: -0.1 },
    { f: 'food/tomato', fit: [0.12, null, null], x: 0.1, y: 0.85, z: 0.1 },
    { f: 'food/meat-raw', fit: [0.3, null, null], x: 0.45, y: 0.85 },
    { f: 'food/cutting-board', fit: [0.4, null, null], x: 0.45, y: 0.85, z: 0.2 },
  ] },
  handwash: {
    parts: [
      { f: F('bathroomSink'), fit: [0.45, 0.85, 0.45], x: -0.25 },
      { f: F('bathroomSink'), fit: [0.45, 0.85, 0.45], x: 0.25 },
      { f: F('bathroomMirror'), fit: [0.8, 0.6, 0.06], y: 1.1, z: -0.22 },
    ],
    shapes(g, H) { H.box(g, 0.08, 0.18, 0.08, '#7fbfa0', 0.45, 0.85, -0.1); },
  },
};
