import { ITEM_IDS } from './items.js';
import { CHEST_SLOTS } from './storage.js';

/**
 * Rideable transport. Vehicles live in the same entity list as mobs but skip
 * the animal AI: boats float, minecarts follow rails, and both are controlled
 * through the ordinary saddle/riding input.
 */
export const VEHICLES = Object.freeze({
  boat: {
    key: 'boat', name: 'Лодка', kind: 'vehicle', model: 'boat',
    vehicle: true, rideable: true, buoyant: true,
    health: 20, speed: 2.05, width: 1.4, height: 0.7,
    drops: [{ id: ITEM_IDS.BOAT, min: 1, max: 1 }],
  },
  chest_boat: {
    key: 'chest_boat', name: 'Лодка с сундуком', kind: 'vehicle', model: 'chest_boat',
    vehicle: true, rideable: true, buoyant: true, storage: CHEST_SLOTS,
    health: 20, speed: 1.85, width: 1.4, height: 0.7,
    drops: [{ id: ITEM_IDS.CHEST_BOAT, min: 1, max: 1 }],
  },
  minecart: {
    key: 'minecart', name: 'Вагонетка', kind: 'vehicle', model: 'minecart',
    vehicle: true, rideable: true, rail: true,
    health: 20, speed: 3.1, width: 1.05, height: 0.85,
    drops: [{ id: ITEM_IDS.MINECART, min: 1, max: 1 }],
  },
});

export const VEHICLE_LIST = Object.freeze(Object.values(VEHICLES));
