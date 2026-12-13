// Loads free CC0 3D models (Kenney) from assets/models and assembles props from them.
// A prop's `model` is a list of parts; each part is scaled to a target size and placed
// in the prop's local frame (front faces +z, origin on the floor at the prop's center).
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const BASE = new URL('../../assets/models/', import.meta.url);
const loader = new GLTFLoader();
const cache = new Map();

export function loadModel(file) {
  if (!cache.has(file)) {
    cache.set(file, loader.loadAsync(new URL(file + '.glb', BASE).href).then((gltf) => {
      const root = gltf.scene;
      root.traverse((o) => {
        if (o.isMesh) {
          const ms = Array.isArray(o.material) ? o.material : [o.material];
          for (const m of ms) { if (m.metalness > 0.5) m.metalness = 0.3; m.roughness = Math.max(m.roughness ?? 1, 0.55); }
        }
      });
      return root;
    }));
  }
  return cache.get(file);
}

/**
 * part: { f: file name without .glb, x, z, y=0, r=0 (deg),
 *         fit: [w, h, d] target size in meters before rotation (null = keep proportion),
 *         or k: uniform scale factor }
 */
export async function buildModelGroup(parts) {
  const g = new THREE.Group();
  const objs = await Promise.all(parts.map((p) => loadModel(p.f)));
  parts.forEach((p, i) => {
    const inner = objs[i].clone(true);
    const box = new THREE.Box3().setFromObject(inner);
    const size = box.getSize(new THREE.Vector3());
    const sc = fitScale(size, p);
    const c = box.getCenter(new THREE.Vector3());
    inner.position.set(-c.x, -box.min.y, -c.z);
    const holder = new THREE.Group();
    holder.add(inner);
    holder.scale.set(sc[0], sc[1], sc[2]);
    const wrap = new THREE.Group();
    wrap.add(holder);
    wrap.position.set(p.x || 0, p.y || 0, p.z || 0);
    wrap.rotation.y = THREE.MathUtils.degToRad(p.r || 0);
    g.add(wrap);
  });
  return g;
}

export function fitScale(size, p) {
  if (!p.fit) return [p.k || 1, p.k || 1, p.k || 1];
  const dims = [size.x, size.y, size.z];
  const ks = p.fit.map((t, i) => (t == null || !dims[i] ? null : t / dims[i]));
  const known = ks.filter((v) => v != null);
  const avg = known.length ? known.reduce((a, b) => a + b, 0) / known.length : 1;
  return ks.map((v) => v ?? avg);
}

export function modelFiles(types) {
  const set = new Set();
  for (const def of Object.values(types)) for (const p of def.model || []) set.add(p.f);
  return [...set].sort();
}
