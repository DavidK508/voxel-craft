import { getItem, getMaxStack, isCreativeOnlyItem } from '../shared/items.js';
import { CHEST_SLOTS } from '../shared/storage.js';

const keyOf = (x, y, z) => `${x},${y},${z}`;

function normalizeStack(stack, creative = false) {
  if (!stack || !getItem(stack.id)) return null;
  if (isCreativeOnlyItem(stack.id) && !creative) return null;
  const count = Math.max(1, Math.min(getMaxStack(stack.id), Math.floor(Number(stack.count) || 1)));
  return {
    id: stack.id,
    count,
    ...(Number.isFinite(stack.durability) ? { durability: Math.max(0, stack.durability) } : {}),
  };
}

/**
 * Per-coordinate contents for placeable containers. The slot array returned by
 * `slotsAt` is the live storage: the chest UI mutates it directly, so saves can
 * simply serialise this map without a separate commit step.
 */
export class ContainerStorage {
  constructor({ creative = false } = {}) {
    this.creative = creative;
    this.containers = new Map();
    // Chests that have already been stocked (or were placed by a player) keep
    // their marker even when empty, so village loot is never handed out twice.
    this.looted = new Set();
  }

  slotsAt(x, y, z) {
    const key = keyOf(x, y, z);
    let slots = this.containers.get(key);
    if (!slots) {
      slots = new Array(CHEST_SLOTS).fill(null);
      this.containers.set(key, slots);
    }
    return slots;
  }

  has(x, y, z) {
    return this.containers.has(keyOf(x, y, z));
  }

  /** Marks a chest as already handled so generated loot cannot refill it. */
  markLooted(x, y, z) {
    this.looted.add(keyOf(x, y, z));
  }

  isLooted(x, y, z) {
    return this.looted.has(keyOf(x, y, z));
  }

  /** Returns the contents when a chest is broken, removing it from storage. */
  remove(x, y, z) {
    const key = keyOf(x, y, z);
    const slots = this.containers.get(key);
    this.containers.delete(key);
    this.looted.delete(key);
    return slots ?? null;
  }

  serialize() {
    const result = [];
    const keys = new Set([...this.containers.keys(), ...this.looted]);
    for (const key of keys) {
      const [x, y, z] = key.split(',').map(Number);
      if (![x, y, z].every(Number.isFinite)) continue;
      const slots = this.containers.get(key) ?? new Array(CHEST_SLOTS).fill(null);
      const items = [];
      for (let index = 0; index < slots.length; index++) {
        const stack = normalizeStack(slots[index], this.creative);
        if (stack) items.push({ slot: index, stack });
      }
      const looted = this.looted.has(key);
      if (!items.length && !looted) continue;
      result.push({ x, y, z, items, ...(looted ? { looted: true } : {}) });
    }
    return result;
  }

  deserialize(entries, { creative = this.creative } = {}) {
    this.creative = creative;
    this.containers.clear();
    this.looted.clear();
    if (!Array.isArray(entries)) return;
    for (const entry of entries) {
      const x = Math.floor(Number(entry?.x));
      const y = Math.floor(Number(entry?.y));
      const z = Math.floor(Number(entry?.z));
      if (![x, y, z].every(Number.isFinite)) continue;
      const slots = new Array(CHEST_SLOTS).fill(null);
      const items = Array.isArray(entry.items) ? entry.items : [];
      for (const item of items) {
        const index = Math.floor(Number(item?.slot));
        const stack = normalizeStack(item?.stack, this.creative);
        if (index >= 0 && index < CHEST_SLOTS && stack) slots[index] = stack;
      }
      const key = keyOf(x, y, z);
      if (slots.some(Boolean)) this.containers.set(key, slots);
      if (entry.looted === true) {
        this.looted.add(key);
        if (!this.containers.has(key)) this.containers.set(key, new Array(CHEST_SLOTS).fill(null));
      }
    }
  }

  clear() {
    this.containers.clear();
    this.looted.clear();
  }
}
