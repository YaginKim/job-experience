import * as THREE from 'three';
import { buildProp, buildPropAsync, propSize } from './props.js';
import { createControls } from './controls.js';
import { floorMaterial, wallMaterial, wallTrim, ceilingMaterial } from './surfaces.js';

const EYE = 1.6;
const PLAYER_R = 0.3;
const REACH = 2.3;
const JUMP_V = 4.2;   // m/s → about 0.7 m high
const GRAVITY = 12;

function markerTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const x = c.getContext('2d');
  x.fillStyle = '#ffcc00'; x.beginPath(); x.arc(64, 64, 54, 0, Math.PI * 2); x.fill();
  x.lineWidth = 8; x.strokeStyle = '#7a5600'; x.stroke();
  x.fillStyle = '#3d2b00'; x.font = 'bold 84px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('!', 64, 70);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// rotated footprint (axis-aligned box) of a prop
function footprint(p) {
  const [w, d] = propSize(p.type);
  const r = ((p.rot % 360) + 360) % 360;
  const swap = (r > 45 && r < 135) || (r > 225 && r < 315);
  const hw = (swap ? d : w) / 2; const hd = (swap ? w : d) / 2;
  return { minX: p.x - hw, maxX: p.x + hw, minZ: p.z - hd, maxZ: p.z + hd };
}

export function createWorld(container, job) {
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#20242b');
  const camera = new THREE.PerspectiveCamera(70, 1, 0.05, 100);
  camera.rotation.order = 'YXZ';

  const { width: W, depth: D, floor, wall } = job.place;
  const H = 3;

  scene.add(new THREE.HemisphereLight('#fffaf0', '#8a8278', 1.5));
  const sun = new THREE.DirectionalLight('#ffffff', 1.2); sun.position.set(W * 0.3, 6, D * 0.4); scene.add(sun);
  scene.add(new THREE.AmbientLight('#fff4e0', 0.35));

  const floorMesh = new THREE.Mesh(new THREE.PlaneGeometry(W, D), floorMaterial(job.place.floorStyle, floor, W, D, renderer));
  floorMesh.rotation.x = -Math.PI / 2; scene.add(floorMesh);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(W, D), ceilingMaterial(W, D, renderer));
  ceil.rotation.x = Math.PI / 2; ceil.position.y = H; scene.add(ceil);
  const trim = wallTrim(job.place.wallStyle);
  const baseMat = new THREE.MeshStandardMaterial({ color: trim.base, roughness: 0.6 });
  const railMat = trim.rail && new THREE.MeshStandardMaterial({ color: trim.rail.color, roughness: 0.6 });
  const walls = [
    [W, 0, -D / 2, 0], [W, 0, D / 2, Math.PI], [D, -W / 2, 0, Math.PI / 2], [D, W / 2, 0, -Math.PI / 2],
  ];
  const wallFor = wallMaterial(job.place.wallStyle, wall, renderer);
  for (const [len, x, z, ry] of walls) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(len, H), wallFor(len)); m.position.set(x, H / 2, z); m.rotation.y = ry; scene.add(m);
    const b = new THREE.Mesh(new THREE.BoxGeometry(len, 0.12, 0.03), baseMat); b.position.set(x, 0.06, z); b.rotation.y = ry; b.translateZ(0.015); scene.add(b);
    if (railMat) { const rl = new THREE.Mesh(new THREE.BoxGeometry(len, 0.05, 0.03), railMat); rl.position.set(x, trim.rail.y, z); rl.rotation.y = ry; rl.translateZ(0.015); scene.add(rl); }
  }
  // ceiling light panels
  for (let x = -W / 2 + 2; x < W / 2 - 1; x += 3) for (let z = -D / 2 + 2; z < D / 2 - 1; z += 3) {
    const p = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.04, 0.6), new THREE.MeshStandardMaterial({ color: '#ffffff', emissive: '#fffbe8', emissiveIntensity: 0.9 }));
    p.position.set(x, H - 0.02, z); scene.add(p);
  }

  const propObjs = new Map();
  const colliders = [];
  for (const p of job.place.props) {
    const g = new THREE.Group();
    g.add(buildProp(p.type));
    swapToModel(p.id, p.type, g);
    g.position.set(p.x, 0, p.z);
    g.rotation.y = THREE.MathUtils.degToRad(p.rot || 0);
    scene.add(g);
    propObjs.set(p.id, { prop: p, group: g });
    if (p.type !== 'door' && p.type !== 'whiteboard') colliders.push(footprint(p));
  }

  // Swap the simple shapes for the free 3D models once they have loaded.
  let disposed = false;
  function swapToModel(id, type, g) {
    buildPropAsync(type).then((m) => {
      if (disposed) return;
      g.clear(); g.add(m);
      const s = markers.get(id);
      if (s) s.userData.baseY = markerY(g);
    });
  }
  function markerY(g) {
    const box = new THREE.Box3().setFromObject(g);
    return Math.min(box.max.y + 0.45, H - 0.3);
  }

  // markers
  const markerTex = markerTexture();
  const markers = new Map();
  function setMarkers(propIds) {
    const want = new Set(propIds);
    for (const [id, s] of markers) if (!want.has(id)) { scene.remove(s); markers.delete(id); }
    for (const id of want) {
      if (markers.has(id) || !propObjs.has(id)) continue;
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: markerTex, depthTest: false, transparent: true }));
      s.scale.set(0.36, 0.36, 0.36); s.renderOrder = 10;
      s.userData.baseY = markerY(propObjs.get(id).group);
      const { prop } = propObjs.get(id);
      s.position.set(prop.x, s.userData.baseY, prop.z);
      scene.add(s); markers.set(id, s);
    }
  }

  // highlight of the targeted prop
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.55, 0.7, 40), new THREE.MeshBasicMaterial({ color: '#ffcc00', transparent: true, opacity: 0.8, side: THREE.DoubleSide }));
  ring.rotation.x = -Math.PI / 2; ring.position.y = 0.01; ring.visible = false; scene.add(ring);

  const sp = job.place.spawn || { x: 0, z: 0, rot: 0 };
  const player = { x: sp.x, z: sp.z, y: 0, vy: 0 };
  camera.position.set(player.x, EYE, player.z);
  camera.rotation.y = THREE.MathUtils.degToRad(sp.rot || 0);

  const controls = createControls(renderer.domElement, camera);

  function collide(nx, nz) {
    nx = Math.max(-W / 2 + PLAYER_R, Math.min(W / 2 - PLAYER_R, nx));
    nz = Math.max(-D / 2 + PLAYER_R, Math.min(D / 2 - PLAYER_R, nz));
    for (const c of colliders) {
      const cx = Math.max(c.minX, Math.min(nx, c.maxX));
      const cz = Math.max(c.minZ, Math.min(nz, c.maxZ));
      const dx = nx - cx; const dz = nz - cz;
      const dist = Math.hypot(dx, dz);
      if (dist < PLAYER_R) {
        if (dist > 1e-4) { nx = cx + (dx / dist) * PLAYER_R; nz = cz + (dz / dist) * PLAYER_R; } else {
          // inside: push out along the shortest axis
          const pushes = [[c.minX - PLAYER_R, nz], [c.maxX + PLAYER_R, nz], [nx, c.minZ - PLAYER_R], [nx, c.maxZ + PLAYER_R]];
          pushes.sort((a, b) => Math.hypot(a[0] - nx, a[1] - nz) - Math.hypot(b[0] - nx, b[1] - nz));
          [nx, nz] = pushes[0];
        }
      }
    }
    return [nx, nz];
  }

  let activeIds = new Set();
  let target = null;

  function findTarget() {
    const fwd = new THREE.Vector3(); camera.getWorldDirection(fwd); fwd.y = 0; fwd.normalize();
    let best = null; let bestScore = Infinity;
    for (const id of activeIds) {
      const o = propObjs.get(id); if (!o) continue;
      const f = footprint(o.prop);
      const cx = Math.max(f.minX, Math.min(player.x, f.maxX));
      const cz = Math.max(f.minZ, Math.min(player.z, f.maxZ));
      const dist = Math.hypot(cx - player.x, cz - player.z);
      if (dist > REACH) continue;
      const to = new THREE.Vector3(o.prop.x - player.x, 0, o.prop.z - player.z).normalize();
      const facing = fwd.dot(to);
      if (facing < 0.1 && dist > 0.8) continue;
      const score = dist - facing;
      if (score < bestScore) { bestScore = score; best = id; }
    }
    return best;
  }

  function resize() {
    const w = container.clientWidth; const h = container.clientHeight;
    renderer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix();
  }
  const ro = new ResizeObserver(resize); ro.observe(container); resize();

  // Close-up: the camera glides to stand in front of a prop (for hands-on tasks).
  let focus = null;
  function focusOn(id, ms = 750) {
    const o = propObjs.get(id);
    if (!o) return Promise.resolve();
    const a = THREE.MathUtils.degToRad(o.prop.rot || 0);
    const box = new THREE.Box3().setFromObject(o.group);
    const top = Number.isFinite(box.max.y) ? box.max.y : 1.2;
    const look = new THREE.Vector3(o.prop.x, Math.max(0.8, top * 0.7), o.prop.z);
    const pos = new THREE.Vector3(o.prop.x + Math.sin(a) * 1.15, look.y + 0.35, o.prop.z + Math.cos(a) * 1.15);
    const dummy = new THREE.PerspectiveCamera(); dummy.position.copy(pos); dummy.lookAt(look);
    ring.visible = false;
    return new Promise((resolve) => {
      focus = {
        t0: performance.now(), ms, resolve, saved: camera.rotation.clone(),
        fromPos: camera.position.clone(), fromQ: camera.quaternion.clone(), toPos: pos, toQ: dummy.quaternion.clone(),
      };
    });
  }
  function unfocus() {
    if (!focus) return;
    camera.rotation.copy(focus.saved);
    focus.resolve?.(); focus = null;
  }

  let t = 0;
  function update(dt) {
    if (focus) {
      const k = Math.min(1, (performance.now() - focus.t0) / focus.ms);
      const e = k < 0.5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2;
      camera.position.lerpVectors(focus.fromPos, focus.toPos, e);
      camera.quaternion.slerpQuaternions(focus.fromQ, focus.toQ, e);
      if (k >= 1 && focus.resolve) { focus.resolve(); focus.resolve = null; }
      renderer.render(scene, camera);
      return;
    }
    t += dt;
    if (controls.enabled) {
      const mv = controls.movement(dt);
      const [nx, nz] = collide(player.x + mv.x, player.z + mv.z);
      player.x = nx; player.z = nz;
      if (controls.consumeJump() && player.y === 0) player.vy = JUMP_V;
    }
    if (player.y > 0 || player.vy > 0) {
      player.vy -= GRAVITY * dt; player.y += player.vy * dt;
      if (player.y <= 0) { player.y = 0; player.vy = 0; }
    }
    const moving = controls.enabled ? Math.min(1, Math.hypot(player.x - camera.position.x, player.z - camera.position.z) * 20) : 0;
    const bob = player.y === 0 ? Math.sin(t * 9) * 0.015 * moving : 0;
    camera.position.set(player.x, EYE + player.y + bob, player.z);
    for (const s of markers.values()) s.position.y = s.userData.baseY + Math.sin(t * 3) * 0.08;
    target = findTarget();
    if (target) { const p = propObjs.get(target).prop; ring.position.set(p.x, 0.01, p.z); const [w, d] = propSize(p.type); ring.scale.setScalar(Math.max(w, d) / 1.2 + 0.3); ring.visible = true; } else ring.visible = false;
    renderer.render(scene, camera);
  }

  return {
    update,
    controls,
    setActiveProps(ids) { activeIds = new Set(ids); setMarkers(ids); },
    getTarget: () => target,
    focusOn,
    unfocus,
    getPlayer: () => ({ x: player.x, z: player.z, y: player.y, yaw: camera.rotation.y }),
    propLabel: id => propObjs.get(id)?.prop.label || '',
    dispose() {
      disposed = true;
      ro.disconnect(); controls.dispose(); renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
