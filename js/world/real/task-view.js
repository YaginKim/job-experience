// A task close-up inside the realistic room. The room keeps its baked light; the things the student
// moves are lit by the same probes and sun, and throw their own shadows, drawn afresh every frame.
import { taskLens } from './task-math.js';
import { dress, loadPerson } from './people.js';

const MOVE = 3; const FILM = 4; const GLASS = 5; // layers: things that cast shadows, see-through things, the magnifier

export function createTaskView({ THREE, SH, scene, renderer, U, defs, toGeometry, sunDir, camera, mirror, size, inside, msaa = () => 0 }, at, cfg) {
  const root = new THREE.Group(); root.position.set(at.x, 0, at.z); scene.add(root);
  // A task that does not need the prop's own face may look from another side when a wall is in the way.
  const spin = (ry, p) => [at.x + p[0] * Math.cos(ry) + p[2] * Math.sin(ry), at.z - p[0] * Math.sin(ry) + p[2] * Math.cos(ry)];
  let ry = at.ry; if (cfg.turn) ry = [0, Math.PI, Math.PI / 2, -Math.PI / 2].map(d => at.ry + d).find(a => inside(...spin(a, cfg.eye))) ?? at.ry;
  root.rotation.y = ry;
  if (cfg.slide) { // work that needs floor space moves along the wall until it fits into the room
    const fits = s => cfg.slide.every(x => inside(...spin(ry, [x + s, 0, 0.2]))); const s = Array.from({ length: 61 }, (_, i) => (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 0.1).find(fits) ?? 0; [root.position.x, root.position.z] = spin(ry, [s, 0, 0]);
  }
  root.updateMatrixWorld(true);
  const lens = taskLens(cfg); const toWorld = p => root.localToWorld(new THREE.Vector3(...p));
  const eye = toWorld(cfg.eye); const aim = toWorld(cfg.look); const pose = new THREE.PerspectiveCamera(); pose.position.copy(eye); pose.lookAt(aim);
  for (const l of [MOVE, FILM, GLASS]) camera.layers.enable(l); mirror.layers.enable(MOVE);

  // ---------------------------------------------------------------- shadows of moving things
  const mid = toWorld(cfg.center || cfg.look); const ext = cfg.ext || 1.3; const N = size()[0] * size()[1] > 1.6e6 ? 2048 : 1024; const depthMat = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide });
  const lamp = (dir, up, far) => {
    const cam = new THREE.OrthographicCamera(-ext, ext, ext, -ext, 0, far); cam.position.copy(mid).addScaledVector(dir, far / 2); cam.up.copy(up); cam.lookAt(mid); cam.updateMatrixWorld(); cam.updateProjectionMatrix(); cam.layers.set(MOVE);
    const rt = new THREE.WebGLRenderTarget(N, N, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }); rt.depthTexture = new THREE.DepthTexture(N, N, THREE.UnsignedIntType);
    const m = new THREE.Matrix4().set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(cam.projectionMatrix).multiply(cam.matrixWorldInverse); return { cam, rt, m, far };
  };
  const top = lamp(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, -1), 5); const sun = lamp(new THREE.Vector3(...sunDir), new THREE.Vector3(0, 1, 0), 6);
  U.uDynTopM.value.copy(top.m); U.uDynSunM.value.copy(sun.m); U.uDyn.value.set(1, 1 / (2 * ext), top.far, sun.far);

  // ---------------------------------------------------------------- things
  const own = new Set(); // everything to throw away at the end
  const material = (alpha, tex) => { const m = new THREE.ShaderMaterial({ vertexShader: SH.VERT, fragmentShader: SH.FRAG, defines: { ...defs, MOVING: 1 }, uniforms: { ...U, uAlpha: { value: alpha }, ...(tex ? { uAtlas: { value: tex } } : {}) }, transparent: alpha < 1, depthWrite: alpha >= 1 }); own.add(m); return m; };
  const solid = material(1);
  /** Puts a Geo into the room. paper = from sheet(); alpha < 1 makes it see-through (film, bags). */
  function mesh(geo, { parent = root, paper = null, alpha = 1, at: p = [0, 0, 0], rot = [0, 0, 0], layer = alpha < 1 ? FILM : MOVE, order = 0 } = {}) {
    const g = toGeometry([{ geo }]); own.add(g); const m = new THREE.Mesh(g, paper || alpha < 1 ? material(alpha, paper?.tex) : solid); m.frustumCulled = false; m.layers.set(layer); m.rotation.order = 'YXZ'; m.position.set(...p); m.rotation.set(...rot); m.renderOrder = order || (alpha < 1 ? 9 : 0); parent.add(m); return m;
  }
  const group = (parent = root) => { const g = new THREE.Group(); parent.add(g); return g; };
  /** A lifelike person (people.js) standing at the origin of parent. Hair stays out of the shadows: its cards would throw solid ones. */
  async function person(name, parent = root) { const d = await loadPerson(name); if (gone) return null; const p = dress(d, { U, defs, own, solid: MOVE, thin: FILM }); parent.add(p.node); ticks.add(() => { p.cover.value = msaa() ? 1 : 0; }); return p; }
  /** A printed sheet the kit can draw on again and again (work orders, check lists, labels). */
  function sheet(w, h, draw) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; const tex = new THREE.CanvasTexture(c); tex.anisotropy = 8; tex.generateMipmaps = true; tex.minFilter = THREE.LinearMipmapLinearFilter; own.add(tex);
    const s = { tex, redraw(...a) { const x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, w, h); draw(x, w, h, ...a); tex.needsUpdate = true; } }; s.redraw(); return s;
  }

  // ---------------------------------------------------------------- magnifier
  let zoom = null; const zoomCam = new THREE.PerspectiveCamera(); zoomCam.layers.set(0); for (const l of [1, MOVE, FILM]) zoomCam.layers.enable(l);
  /** A round glass of radius r; view.zoomAt(x, y, half, on) sets which part of the task picture it shows. */
  function glass(r, parent) {
    const rt = new THREE.WebGLRenderTarget(640, 640, { type: THREE.HalfFloatType, samples: 4 }); own.add(rt); const m = new THREE.ShaderMaterial({ vertexShader: SH.LENS_VERT, fragmentShader: SH.LENS_FRAG, uniforms: { uPic: { value: rt.texture }, uOn: { value: 1 } }, transparent: true, side: THREE.DoubleSide }); own.add(m);
    const g = new THREE.CircleGeometry(r, 48); own.add(g); const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.layers.set(GLASS); o.renderOrder = 30; parent.add(o); zoom = { rt, mat: m, x: 800, y: 450, half: 60, on: true }; return o;
  }
  const ticks = new Set(); let move = null; let gone = false; let k = lens.k; // k = half the height of the picture at 1 m

  let part = { s: 1, x: 800, y: 450 }; // the part of the task picture on the screen: see handson/zoom.js
  const view = {
    crop(v) { part = v; },
    /** Lets the camera draw only the enlarged part, so it is as sharp as the whole. */
    frame(cam, w, h) { if (part.s < 1.001) { if (cam.view?.enabled) cam.clearViewOffset(); return; } const k = Math.min(w / 1600, h / 900); const a = w / part.s; const b = h / part.s; cam.setViewOffset(w, h, w / 2 + (part.x - 800) * k - a / 2, h / 2 + (part.y - 450) * k - b / 2, a, b); },
    get closer() { return part.s; },
    /** people of the room who are not in their beds during this task */ up: cfg.up || [],
    root, lens, eye, quat: pose.quaternion.clone(), dist: Math.hypot(...cfg.look.map((v, i) => v - cfg.eye[i])), mesh, group, person, sheet, glass, GLASS,
    zoomAt(x, y, half) { Object.assign(zoom, { x, y, half }); }, zoomOn(v) { zoom.on = v; zoom.mat.uniforms.uOn.value = v ? 1 : 0; },
    fovNow: () => Math.atan(camera.aspect >= 16 / 9 ? k : k * 16 / 9 / camera.aspect) * 360 / Math.PI, fit(cam) { cam.fov = view.fovNow(); },
    /** Walks on to another close-up of the same place; the lens jumps at once, the camera follows. */
    aim(next, ms = 700) {
      const p0 = view.eye.clone(); const q0 = view.quat.clone(); const k0 = k; Object.assign(lens, taskLens(next)); const p1 = toWorld(next.eye); pose.position.copy(p1); pose.lookAt(toWorld(next.look)); const q1 = pose.quaternion.clone(); const d0 = view.dist; const d1 = Math.hypot(...next.look.map((v, i) => v - next.eye[i]));
      return new Promise((res) => { const t0 = performance.now(); move = () => { const t = Math.min(1, (performance.now() - t0) / ms); const e = t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2; view.eye.lerpVectors(p0, p1, e); view.quat.slerpQuaternions(q0, q1, e); k = k0 + (lens.k - k0) * e; view.dist = d0 + (d1 - d0) * e; if (t >= 1) { move = null; res(); } }; });
    },
    /** is this spot of the room between the camera and the work? Such props step aside for the task. */
    inWay(x, z, r) { const a = cfg.room; if (!a) return false; const p = root.worldToLocal(new THREE.Vector3(x, 0, z)); return p.x > a[0] - r && p.x < a[2] + r && p.z > a[1] - r && p.z < a[3] + r; },
    onTick(fn) { ticks.add(fn); return () => ticks.delete(fn); },
    tick(dt, t) { move?.(); for (const f of [...ticks]) f(dt, t); },
    before() {
      root.updateMatrixWorld(true); const keep = scene.overrideMaterial; scene.overrideMaterial = depthMat; U.uDynTop.value = U.uDynSun.value = null;
      for (const l of [top, sun]) { renderer.setRenderTarget(l.rt); renderer.clear(); renderer.render(scene, l.cam); } scene.overrideMaterial = keep; U.uDynTop.value = top.rt.depthTexture; U.uDynSun.value = sun.rt.depthTexture;
      if (zoom?.on) { // narrow view of one spot, from the same eye
        const [w, h] = size(); const s = Math.min(w / 1600, h / 900); const cx = w / 2 + (zoom.x - 800) * s; const cy = h / 2 + (zoom.y - 450) * s; const e = zoom.half * s;
        zoomCam.position.copy(camera.position); zoomCam.quaternion.copy(camera.quaternion); zoomCam.fov = camera.fov; zoomCam.aspect = w / h; zoomCam.near = 0.04; zoomCam.far = 100; zoomCam.setViewOffset(w, h, cx - e, cy - e, e * 2, e * 2); zoomCam.updateMatrixWorld(); renderer.setRenderTarget(zoom.rt); renderer.clear(); renderer.render(scene, zoomCam);
      }
    },
    dispose() { gone = true; camera.clearViewOffset(); scene.remove(root); for (const o of own) o.dispose(); for (const l of [top, sun]) { l.rt.depthTexture.dispose(); l.rt.dispose(); } depthMat.dispose(); U.uDyn.value.set(0, 0, 0, 0); U.uDynTop.value = U.uDynSun.value = null; ticks.clear(); },
  };
  return view;
}
