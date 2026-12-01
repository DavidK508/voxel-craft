import { getItem } from './items.js';
import { itemName, t } from './i18n.js';

/**
 * Vanilla-style villager careers. Each profession owns its own trade pool, so
 * talking to a farmer feels different from talking to a librarian.
 */
export const VILLAGER_PROFESSIONS = Object.freeze([
  {
    key: 'farmer', name: 'Фермер',
    offers: [
      { id: 'wheat', give: { id: 441, count: 16 }, get: { id: 440, count: 1 } },
      { id: 'carrot', give: { id: 445, count: 12 }, get: { id: 440, count: 1 } },
      { id: 'potato', give: { id: 446, count: 12 }, get: { id: 440, count: 1 } },
      { id: 'bread', give: { id: 440, count: 1 }, get: { id: 442, count: 4 } },
      { id: 'apple', give: { id: 440, count: 1 }, get: { id: 406, count: 3 } },
      { id: 'carrot_sale', give: { id: 440, count: 1 }, get: { id: 445, count: 5 } },
    ],
  },
  {
    key: 'librarian', name: 'Библиотекарь',
    offers: [
      { id: 'paper', give: { id: 482, count: 12 }, get: { id: 440, count: 1 } },
      { id: 'book_buy', give: { id: 483, count: 4 }, get: { id: 440, count: 1 } },
      { id: 'book_sale', give: { id: 440, count: 2 }, get: { id: 483, count: 2 } },
      { id: 'compass_sale', give: { id: 440, count: 3 }, get: { id: 484, count: 1 } },
      { id: 'clock_sale', give: { id: 440, count: 3 }, get: { id: 485, count: 1 } },
    ],
  },
  {
    key: 'blacksmith', name: 'Кузнец',
    offers: [
      { id: 'iron', give: { id: 403, count: 6 }, get: { id: 440, count: 1 } },
      { id: 'coal', give: { id: 401, count: 8 }, get: { id: 440, count: 1 } },
      { id: 'iron_sale', give: { id: 440, count: 2 }, get: { id: 403, count: 2 } },
      { id: 'diamond_sale', give: { id: 440, count: 8 }, get: { id: 405, count: 1 } },
    ],
  },
  {
    key: 'cleric', name: 'Священник',
    offers: [
      { id: 'redstone', give: { id: 449, count: 8 }, get: { id: 440, count: 1 } },
      { id: 'ender_pearl', give: { id: 425, count: 2 }, get: { id: 440, count: 1 } },
      { id: 'glowstone', give: { id: 440, count: 1 }, get: { id: 449, count: 4 } },
    ],
  },
  {
    key: 'butcher', name: 'Мясник',
    offers: [
      { id: 'porkchop', give: { id: 430, count: 8 }, get: { id: 440, count: 1 } },
      { id: 'beef', give: { id: 432, count: 6 }, get: { id: 440, count: 1 } },
      { id: 'leather', give: { id: 420, count: 6 }, get: { id: 440, count: 1 } },
      { id: 'cooked_sale', give: { id: 440, count: 1 }, get: { id: 431, count: 2 } },
    ],
  },
].map((profession) => Object.freeze({
  ...profession,
  offers: Object.freeze(profession.offers.map((offer) => Object.freeze({ ...offer, profession: profession.key }))),
})));

/** Every career's offers, kept for recipe-book style browsing. */
export const VILLAGER_OFFERS = Object.freeze(
  VILLAGER_PROFESSIONS.flatMap((profession) => profession.offers),
);

/** A villager keeps the same career on every visit, based on its position. */
export function professionForVillager(entity) {
  const x = Number(entity?.position?.x) || 0;
  const z = Number(entity?.position?.z) || 0;
  const seed = Math.abs(Math.floor(x * 31 + z * 17));
  return VILLAGER_PROFESSIONS[seed % VILLAGER_PROFESSIONS.length];
}

/** Every villager gets a stable set of four offers from its career. */
export function offersForVillager(entity) {
  const profession = professionForVillager(entity);
  const pool = profession.offers;
  const x = Number(entity?.position?.x) || 0;
  const z = Number(entity?.position?.z) || 0;
  const seed = Math.abs(Math.floor(x * 13 + z * 7)) % pool.length;
  return Array.from({ length: 4 }, (_, i) => pool[(seed + i) % pool.length]);
}

export function countItem(inventory, id) {
  let count = 0;
  for (const stack of inventory?.slots ?? []) {
    if (stack?.id === id) count += stack.count;
  }
  return count;
}

function consumeItems(inventory, id, count) {
  let left = count;
  for (let i = 0; i < (inventory?.slots?.length ?? 0) && left > 0; i++) {
    const stack = inventory.slots[i];
    if (stack?.id !== id) continue;
    const take = Math.min(stack.count, left);
    inventory.removeFromSlot(i, take);
    left -= take;
  }
  return left === 0;
}

/** Returns false when the trade is impossible, otherwise the leftover stack. */
export function performTrade(inventory, offer) {
  if (!inventory || !offer) return false;
  if (!consumeItems(inventory, offer.give.id, offer.give.count)) return false;
  return inventory.addStack({ id: offer.get.id, count: offer.get.count });
}

export function describeOffer(offer) {
  if (!offer) return '';
  const give = itemName(getItem(offer.give.id)) || '?';
  const get = itemName(getItem(offer.get.id)) || '?';
  return t('trade.offer', {
    giveCount: offer.give.count,
    give,
    getCount: offer.get.count,
    get,
  });
}
