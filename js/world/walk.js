// Walking rules shared by both kinds of world: prop footprints, collisions, and picking the task in front of you.
import { PROP_SIZES } from './prop-sizes.js';

export const PLAYER_R = 0.3;
const REACH = 2.3;

/** Rotated footprint (axis-aligned box) of a prop. */
export function footprint(p) {
  const [w, d] = PROP_SIZES[p.type] || PROP_SIZES.box;
  const r = ((p.rot % 360) + 360) % 360;
  const swap = (r > 45 && r < 135) || (r > 225 && r < 315);
  const hw = (swap ? d : w) / 2; const hd = (swap ? w : d) / 2;
  return { minX: p.x - hw, maxX: p.x + hw, minZ: p.z - hd, maxZ: p.z + hd };
}

export function collide(nx, nz, W, D, colliders) {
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

/** The prop with a task that the player is nearest to and facing. yaw as in camera.rotation.y. */
export function pickTarget(props, activeIds, x, z, yaw) {
  const fx = -Math.sin(yaw); const fz = -Math.cos(yaw);
  let best = null; let bestScore = Infinity;
  for (const p of props) {
    if (!activeIds.has(p.id)) continue;
    const f = footprint(p);
    const cx = Math.max(f.minX, Math.min(x, f.maxX)); const cz = Math.max(f.minZ, Math.min(z, f.maxZ));
    const dist = Math.hypot(cx - x, cz - z);
    if (dist > REACH) continue;
    const l = Math.hypot(p.x - x, p.z - z) || 1;
    const facing = (fx * (p.x - x) + fz * (p.z - z)) / l;
    if (facing < 0.1 && dist > 0.8) continue;
    const score = dist - facing;
    if (score < bestScore) { bestScore = score; best = p.id; }
  }
  return best;
}
