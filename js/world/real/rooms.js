// The realistic rooms by name. place.look in content.json picks one; everything that draws or bakes a room asks here.
import * as workshop from './workshop.js';
import * as cafe from './cafe.js';

const ROOMS = { real: workshop, cafe };
export const isReal = look => Object.hasOwn(ROOMS, look || '');
const of = place => ROOMS[place.look] || workshop;
export const describe = (place, sizeOf) => of(place).describe(place, sizeOf);
export const layoutKey = place => of(place).layoutKey(place);
export { packCharts, chartUV } from './workshop.js';
