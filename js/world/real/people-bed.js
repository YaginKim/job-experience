// How a lifelike person (people.js) lies in a hospital bed. Needs no 3D library, so that the tests can read the tasks.
/** How somebody lies in a bed: their node stands in the frame of the backrest (its hinge at the hips, y along the back), the legs stay on the lower half. Degrees. */
export const BED_ARMS = { up: [2, 0, 10], low: [-52, -44, 0], hand: [0, -30, 0] };
/** Where the node stands in that frame: the hips a little above the hinge, the back on the mattress. hip = how high the hips are when they stand. */
export const bedSpot = hip => [0, 0.05 - hip, 0.225];
/** How far the pillow lifts the neck and the head. */
export const PILLOW = [15, 9];
export function bedPose(p, { back = 0, knee = 0 }) { const k = knee * Math.PI / 180; const calf = knee + Math.asin(Math.min(1, 0.38 * Math.sin(k) / 0.54)) * 180 / Math.PI; for (const [e, m] of [['_l', 1], ['_r', -1]]) { p.turn('thigh' + e, -back - knee, 0, 2 * m); p.turn('calf' + e, calf, 0, 0); p.turn('foot' + e, 24, 0, 0); } }
