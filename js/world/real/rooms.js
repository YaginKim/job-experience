// The realistic rooms by name. place.look in content.json picks one; everything that draws or bakes a room asks here.
import * as workshop from './workshop.js';
import * as cafe from './cafe.js';
import * as meal from './meal.js';
import * as lib from './lib.js';
import * as wash from './wash.js';
import * as bakery from './bakery.js';
import * as shop from './shop.js';
import * as store from './store.js';
import * as ward from './ward.js';
import * as corp from './corp.js';
import * as care from './care.js';
import * as farm from './farm.js';

const ROOMS = { real: workshop, cafe, meal, lib, wash, bakery, shop, store, ward, corp, care, farm };
export const isReal = look => Object.hasOwn(ROOMS, look || '');
const of = place => ROOMS[place.look] || workshop;
export const describe = (place, sizeOf) => of(place).describe(place, sizeOf);
export const layoutKey = place => of(place).layoutKey(place);
export { packCharts, chartUV } from './workshop.js';
