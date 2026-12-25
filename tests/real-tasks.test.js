// 사실적인 업무 화면: 작업장의 모든 업무에 장면이 있고, 모형과 시점 계산이 성한지 본다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { normalizeContent } from '../js/core/content.js';
import { hasRealKit } from '../js/handson/stage.js';
import { taskLens, hull, fingerShape, VW, VH } from '../js/world/real/task-math.js';
import * as P from '../js/world/real/task-props.js';
import * as CT from '../js/world/real/cafe-tools.js';
import * as CP from '../js/world/real/cafe-props.js';
import * as MT from '../js/world/real/meal-tools.js';
import * as MP from '../js/world/real/meal-props.js';
import * as LT from '../js/world/real/lib-tools.js';
import * as LP from '../js/world/real/lib-props.js';
import * as WP from '../js/world/real/wash-props.js';
import * as WC from '../js/world/real/wash-car.js';
import * as BP from '../js/world/real/bakery-props.js';
import * as SP from '../js/world/real/shop-props.js';
import * as KP from '../js/world/real/store-props.js';
import { GOODS } from '../js/world/real/store-layout.js';
import * as HP from '../js/world/real/ward-props.js';
import * as OP from '../js/world/real/corp-props.js';
import * as NP from '../js/world/real/care-props.js';
import * as FP from '../js/world/real/farm-props.js';
import * as XP from '../js/world/real/box-parts.js';
import { josa } from '../js/handson/kits/common.js';
import { isReal } from '../js/world/real/rooms.js';
import { Geo } from '../js/world/real/geo.js';

const jobs = normalizeContent(JSON.parse(readFileSync(new URL('../content/content.json', import.meta.url), 'utf8'))).jobs;
const tasks = jobs.filter(j => isReal(j.place.look)).flatMap(j => j.tasks);

test('작업장의 손 업무는 모두 사실적인 장면이 있다', () => {
  const missing = tasks.filter(t => t.type === 'handson' && !hasRealKit(t.handson.kit)).map(t => t.id); assert.deepEqual(missing, []);
});

test('장면마다 순서표와 시점이 있고, 순서는 그림 화면과 같다', async () => {
  for (const f of readdirSync(new URL('../js/handson/real/', import.meta.url)).filter(f => f.endsWith('.js') && f !== 'stage3.js')) {
    const m = await import(`../js/handson/real/${f}`); const flat = await import(`../js/handson/kits/${/^(cafe|espresso|meal|lib|wash|bread|shop|conv|wheel|rsp|itv|care|farm)-/.test(f) ? f : `fac-${f}`}`);
    assert.equal(typeof m.run, 'function', f); assert.ok(m.setup.sheet && m.setup.icon, f); assert.deepEqual(m.setup.steps, flat.STEPS, f);
    const { eye, look, fov } = m.setup.view; assert.ok([...eye, ...look, fov].every(Number.isFinite), f); const c = taskLens(m.setup.view).project(look); assert.ok(Math.abs(c.x - VW / 2) < 1 && Math.abs(c.y - VH / 2) < 1, f);
  }
});

test('화면 좌표와 작업대 좌표를 서로 바꿔도 같은 자리다', () => {
  const lens = taskLens({ eye: [0.2, 1.5, 1.3], look: [0.1, 1, 0], fov: 44 });
  for (const p of [[0, 0.85, 0.2], [0.4, 0.85, 0.1], [-0.3, 0.85, 0.3]]) { const s = lens.project(p); const q = lens.fold(s.x, s.y, { floor: 0.85, wall: -9 }); q.forEach((v, i) => assert.ok(Math.abs(v - p[i]) < 1e-6)); }
});

test('작은 부품도 손가락으로 누를 만큼 누르는 자리가 넓다', () => {
  const s = fingerShape(hull([{ x: 100, y: 100 }, { x: 104, y: 100 }, { x: 102, y: 106 }]), 10, 84); const xs = s.map(p => p.x); const ys = s.map(p => p.y);
  assert.ok(Math.max(...xs) - Math.min(...xs) >= 80); assert.ok(Math.max(...ys) - Math.min(...ys) >= 80);
});

test('업무에 쓰는 모형에 잘못된 좌표나 법선이 없다', () => {
  const plain = ['screw', 'bolt', 'driver', 'radio', 'flatBox', 'foamBlock', 'tapeGun', 'booklet', 'filmRoll', 'stopBox', 'stopCap', 'tower', 'dummy', 'dummyHands', 'boot', 'helmet', 'chinStrap', 'goggles', 'earphones', 'slippers', 'wrench', 'scissors', 'broom', 'boxBody'];
  const farm = [...['hairNet', 'gloves', 'netBox', 'hosePost', 'tapKnob', 'drumStand', 'drumLid', 'lidGlass', 'rackFrame', 'sinkWater', 'skimmer', 'scale', 'scoop', 'pack', 'dome', 'cupRim', 'cupGlass', 'pebbles', 'crateBox', 'soilBag', 'woodChair', 'flowerPot', 'seedling', 'plugTray', 'trowel', 'wateringCan', 'door', 'coldDoor', 'plantShelf', 'tray', 'basket', 'carton', 'lettuce', 'potted', 'pinch'].map(k => [`farm ${k}`, g => FP[k](g)]), ['leafBed', g => FP.leafBed(g, 2, 1.2)], ['tub', g => FP.tub(g, 1, 0.7, 0.4, { fill: [FP.F.water, 0.3] })], ['drumBody', g => FP.drumBody(g, FP.FILL)], ['punnets', g => FP.punnets(g, 5)], ['bowlOf', g => FP.bowlOf(g, FP.F.soil)], ['bagOf', g => FP.bagOf(g, FP.F.soil)], ['earth', g => FP.earth(g, 0.5, 1)], ...[0, 1, 2, 3].map(i => [`seedBag ${i}`, g => FP.seedBag(g, i, i > 1)]), ...['alfalfa', 'broccoli', 'redcab', 'radish'].map(k => [`sprouts ${k}`, g => FP.sprouts(g, 0.4, 0.3, 0.1, { kind: k })])];
  const all = [...farm, ...['blank', 'leftWall', 'midWalls', 'rightWall', 'flatOne', 'glueBrush', 'gluePot', 'handBrush', 'scrap'].map(k => [k, g => XP[k](g)]), ['blankPile', g => XP.blankPile(g, 5)], ['flatPile', g => XP.flatPile(g, 5, 0.6, true)], ...plain.map(k => [k, P[k]]), ...Object.entries(P.parts), ...Object.entries(P.binPile), ...Object.entries(P.scraps), ['wholeFan', g => P.wholeFan(g)], ['cargo', g => P.cargo(g, 0.4, 0.3, 0.3, 1)], ['arm', g => P.arm(g, 1)], ['glove', g => P.glove(g, -1)], ['gloveOn', P.gloveOn(1)], ['crumbs', P.crumbs(1, 4)]];
  for (const k of ['carton', 'beanBag', 'cloth', 'clothOn', 'tissue', 'brush', 'grounds', 'tamped', 'crumb', 'valve', 'jug', 'iceBin', 'scoop', 'domeLid', 'straw', 'payCard', 'coaster', 'discardBin', 'guest']) all.push([k, CT[k]]);
  for (const k of ['pitcher', 'cup', 'saucer', 'plate', 'paperCup', 'portafilter', 'wand', 'hopper', 'tamper', 'tampMat', 'knockBox', 'dishRack', 'spongePad', 'serveTray', 'cardReader', 'pager', 'posStand', 'fridgeDoor']) all.push([k, CP[k]]);
  for (const k of ['watch', 'ring', 'clothesStand', 'valuables', 'gloveBox', 'timerBody', 'milkCarton', 'milkCrate', 'porkBox', 'onionBox', 'probe', 'inkPad', 'carrot', 'potato', 'cabbage', 'knife', 'board', 'shovel', 'ricePaddle', 'ladle', 'tongs', 'leftovers', 'sprayBottle', 'ragCloth', 'mop', 'mopBucket', 'wasteBin', 'pegBasket']) all.push([k, MT[k]]);
  for (const s of [-1, 1]) all.push(['myHand', g => MT.myHand(g, s)], ['mitt', g => MT.mitt(g, s, MT.T.gown)], ['grip', g => MT.grip(g, s, MT.T.nitrile, MT.T.gown)], ['mitt grip', g => MT.grip(g, s, MT.T.mitt, MT.T.gown, { f: 1.3, cuff: MT.T.mittDk })]);
  for (const k of ['rice', 'soup', 'broc', 'egg', 'meat', 'kimchi', 'peanut']) all.push([k, g => MT.helping(g, k)], [`pan ${k}`, g => MP.foodPan(g, k)]);
  all.push(['person', g => MT.person(g)], ['cook', g => MT.person(g, { gown: true, cap: true, gloves: true, long: true })], ['sign', MT.wetSign(1)], ['blot', MT.blot(MT.T.mud, 3)], ['mealTray', g => MP.mealTray(g)], ['sprayGun', MP.sprayGun], ['dishHood', MP.dishHood]);
  for (const o of [{ long: true }, { mask: null }]) all.push(['guest', g => CT.guest(g, o)]);
  for (const k of ['handScanner', 'slipPrinter', 'libCard', 'slip', 'bookEnd', 'memoPad', 'pencil', 'pencilCase', 'wrapper', 'lostBox', 'pushPin', 'spiritLevel', 'bubble', 'aBoard', 'noiseMeter', 'bookBin', 'repairBox', 'screenFrame', 'sitter']) all.push([k, LT[k]]);
  all.push(['bookBody', g => LT.bookBody(g, 0.03, 0.24, 0.17, LT.B.pages)], ['sitter long', g => LT.sitter(g, { long: true })], ['plain bin', g => MT.wasteBin(g, -1)], ['libCart', g => LP.cart(g, false)], ['fullCart', g => LP.cart(g)]);
  for (const k of ['steamGun', 'steamer', 'gearrack', 'apron', 'boot', 'maskSet', 'goggles', 'rubberGlove', 'glovePair', 'matrack', 'bucket', 'towel', 'wiper', 'sprayer', 'washbench', 'detailBrush', 'carKey', 'keydesk', 'floorFan', 'vacuum', 'stool', 'hoseReel', 'cone', 'wheelStop', 'waterTank']) all.push([k, g => WP[k](g)]);
  all.push(['carBody', g => WC.carBody(g)], ['openDoor', g => WC.openDoor(g)], ['wheel', WC.wheel], ['floorMat', g => WC.floorMat(g)], ...WC.carGlass().map((p, i) => [`carGlass ${i}`, g => g.add(p.geo)]));
  for (const k of ['ovenDoor', 'sheetPan', 'foilCup', 'rawTop', 'coolTray', 'scaleBody', 'scoop', 'bigBowl', 'sieve', 'whisk', 'spatula', 'egg', 'eggHalf', 'yolk', 'butter', 'butterDish', 'measureCup', 'cupHandle', 'saltPot', 'mixBowl', 'beater', 'cage', 'floorMixer', 'liftLever', 'kraftBox', 'boxLid', 'boxLabel', 'chefHat', 'bakerApron', 'faceMask', 'baker', 'coatRail', 'trayRack', 'loaf', 'proofer', 'microwave', 'standMixer', 'utensils', 'flourSack', 'pantry', 'cafeOven', 'benchBrush', 'dustPan']) all.push([k, g => BP[k](g)]);
  for (const k of ['good', 'burnt', 'flat']) all.push([`muffin ${k}`, g => BP.muffin(g, 3, k)]); all.push(['bag', BP.pipingBag(0.5)], ['load', BP.load(BP.B.flour)], ['mound', BP.mound(BP.B.cocoa)], ['basket', BP.eggBasket(3)], ['jar', g => BP.jar(g, 'flour', BP.B.flour)]);
  for (const k of ['hanger', 'hangwall', 'foldtable', 'tagtable', 'shopcounter', 'fitmirror', 'shopshelf', 'door', 'hardTag', 'pin', 'opener', 'tagGun', 'tagGunFlat', 'stool', 'roundRack', 'saleStand', 'gate', 'dome', 'speaker', 'handbag', 'hat', 'lanyard', 'idCard', 'lintRoller', 'priceCard', 'careLabel', 'cardReader']) all.push([k, g => SP[k](g)]);
  for (const kind of ['tee', 'shirt', 'sweat', 'dress', 'pants', 'coat']) for (const lite of [true, 'mid', false]) all.push([`${kind} ${lite}`, g => SP.hung(g, { kind, lite, dye: lite ? 'breton' : 'navy', tag: true, mark: 2 })]); for (const top of [true, false]) all.push(['folded', g => SP.folded(g, 'coral', { top, art: 'g0', fine: top })]); all.push(['bag', g => SP.bag(g)], ['mannequin', g => SP.mannequin(g, { coat: 'brown' })], ['cubicles', g => SP.cubicles(g)], ['track', g => SP.track(g, 2, 3)], ['tub', g => SP.tub(g, 0.3, 0.2, 0.3, 'tags')], ['shoes', g => SP.shoes(g, 0, 0, 0)]);
  for (const k of ['bedBase', 'bedTop', 'bedBack', 'crank', 'remoteBox', 'overTable', 'bedside', 'strawCup', 'cupStraw', 'mealTray', 'spoonAt', 'callCord', 'drip', 'carehook', 'pumpBottle', 'maskAt', 'hungApron', 'mealcart', 'gownFold', 'linen', 'hamper', 'bedauto', 'bedhand', 'chairspot', 'door', 'familyBench', 'sink', 'tv', 'trashCan', 'lapFold']) all.push([k, g => NP[k](g)]); for (const [a, k] of [[0, 0], [45, 0], [55, 25], [70, 30]]) all.push([`bed ${a} ${k}`, g => NP.bed(g, { angle: a, knee: k, who: 1, electric: true })]); all.push(['curtain', g => NP.curtain(g, 1.9, 14)], ['lap rug', g => g.add(NP.lapSpread())]);
  for (const k of ['monitor', 'keyboard', 'mouse', 'phone', 'mug', 'tissue', 'plantPot', 'telephone', 'receiver', 'kettle', 'teaBag', 'officeChair', 'chair', 'armchair', 'workplace', 'talkset', 'pantry', 'infoboard', 'callspot', 'stylemirror', 'jacket', 'tee', 'shoes', 'slippers', 'comb', 'bag', 'packtable', 'introboard', 'waitrow', 'reception', 'posechair', 'interview', 'nameCard', 'bottle', 'door', 'copier', 'cooler', 'cabinet', 'coatStand']) all.push([k, g => OP[k](g)]); all.push(['shelf wall', g => OP.shelfWall(g, 4)], ['glass wall', g => OP.glassWall(g, 3, 2.3, 3)]); for (const [k, w] of Object.entries(OP.WHO)) all.push([`${k} seated`, g => OP.seated(g, w)], [`${k} standing`, g => OP.standing(g, w)]);
  for (const k of ['wheel', 'nut', 'caster', 'cushion', 'driver', 'spanner', 'hammer', 'scissors', 'brush', 'rag', 'pump', 'pumpHandle', 'pumpHead', 'apron', 'sleeves', 'gloves', 'gearhook', 'toolwall', 'washbay', 'chairstand', 'pumpmat', 'parkrow', 'waitbench', 'door', 'trolley', 'wheelRack', 'partShelf', 'dripStand', 'compressor', 'hangTag', 'wheelchair']) all.push([k, g => HP[k](g)]); for (const f of [0, 0.4, 1]) all.push([`wheelchair folded ${f}`, g => HP.wheelchair(g, { fold: f, fine: true })]); for (const s of [-1, 1]) for (const v of [false, true]) all.push([`foot ${s} ${v}`, g => HP.footrest(g, s, { up: v })], [`brake ${s} ${v}`, g => HP.brakeLever(g, s, v)]);
  for (const k of Object.keys(GOODS)) for (const fine of [true, false]) all.push([`good ${k} ${fine}`, g => KP.good(g, k, fine)]); for (const k of ['noodles', 'cooler', 'coolDoor', 'chiller', 'chest', 'convcounter', 'micro', 'gumRack', 'limeStool', 'eatbar', 'hotCorner', 'bins', 'binBag', 'cart', 'handcart', 'mopset', 'broom', 'dustpan', 'mop', 'bucket', 'shopBasket', 'pda', 'clipboard', 'vest', 'door', 'stockDoor', 'umbrellaStand']) all.push([k, g => KP[k](g)]); all.push(['open carton', g => KP.carton(g, 0.4, 0.2, 0.3, 9, true)], ['open bag', g => KP.binBag(g, KP.D.bagBlack, 1, false)]);
  for (const [name, fn] of all) {
    assert.equal(typeof fn, 'function', name); const g = new Geo(); fn(g); assert.ok(g.idx.length > 0, name); assert.ok(g.p.every(Number.isFinite), name); assert.ok(g.idx.every(i => i >= 0 && i < g.p.length / 3), name);
    for (let i = 0; i < g.n.length; i += 3) assert.ok(Math.abs(Math.hypot(g.n[i], g.n[i + 1], g.n[i + 2]) - 1) < 0.01, name);
  }
});
test('낱말 뒤에 알맞은 조사를 붙인다', () => {
  assert.deepEqual([['밥', '을/를'], ['불고기', '을/를'], ['국자', '으로/로'], ['연필', '으로/로'], ['집', '으로/로'], ['이도윤', '은/는'], ['최유나', '은/는']].map(([w, p]) => w + josa(w, p)), ['밥을', '불고기를', '국자로', '연필로', '집으로', '이도윤은', '최유나는']);
});
