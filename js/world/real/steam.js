// Steam in the room: a few hundred soft patches that drift, rise, spread and fade. Moved here each frame, drawn as one batch.
const MAX = 420;

export function createSteam({ THREE, SH, U, defs, layer }) {
  const at = new Float32Array(MAX * 4); const how = new Float32Array(MAX * 4); const live = []; const g = new THREE.InstancedBufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); const A = new THREE.InstancedBufferAttribute(at, 4); const B = new THREE.InstancedBufferAttribute(how, 4); A.setUsage(THREE.DynamicDrawUsage); B.setUsage(THREE.DynamicDrawUsage); g.setAttribute('aAt', A); g.setAttribute('aHow', B); g.instanceCount = 0;
  const m = new THREE.ShaderMaterial({ vertexShader: SH.STEAM_VERT, fragmentShader: SH.STEAM_FRAG, defines: defs, uniforms: U, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor });
  const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = 14; mesh.layers.set(layer); mesh.visible = false;
  return {
    mesh, count: () => live.length,
    /** One patch at p (metres, room) moving with v (m/s). slow = how quickly the air stops it, rise = how it lifts afterwards. */
    puff(p, v, { size = 0.1, grow = 0.3, life = 1.6, alpha = 0.25, slow = 2.2, rise = 0.12 } = {}) { if (live.length >= MAX) live.shift(); live.push({ x: p[0], y: p[1], z: p[2], vx: v[0], vy: v[1], vz: v[2], size, grow, life, alpha, slow, rise, age: 0, turn: Math.random() * 6.28, spin: (Math.random() - 0.5) * 0.7, a: Math.random(), b: Math.random() }); },
    clear() { live.length = 0; },
    tick(dt, camera) {
      if (!live.length) { mesh.visible = false; return; } const d = Math.min(0.05, dt);
      for (let i = live.length - 1; i >= 0; i--) { const q = live[i]; q.age += d; if (q.age >= q.life) { live.splice(i, 1); continue; } const k = Math.exp(-q.slow * d); q.vx *= k; q.vz *= k; q.vy = q.vy * k + q.rise * (1 - k); q.x += q.vx * d; q.y += q.vy * d; q.z += q.vz * d; q.turn += q.spin * d; if (q.y < 0.04) q.y = 0.04; q.far = (q.x - camera.position.x) ** 2 + (q.y - camera.position.y) ** 2 + (q.z - camera.position.z) ** 2; }
      live.sort((a, b) => b.far - a.far); live.forEach((q, i) => { const t = q.age / q.life; at[i * 4] = q.x; at[i * 4 + 1] = q.y; at[i * 4 + 2] = q.z; at[i * 4 + 3] = q.size + q.grow * (1 - (1 - t) ** 2); how[i * 4] = q.alpha * Math.min(1, t * 9) * (1 - t) ** 1.3; how[i * 4 + 1] = q.turn; how[i * 4 + 2] = q.a; how[i * 4 + 3] = q.b; });
      g.instanceCount = live.length; A.needsUpdate = B.needsUpdate = true; mesh.visible = true;
    },
  };
}
