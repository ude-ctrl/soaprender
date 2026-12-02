import { letters, type Letter } from '../content/schema';
import type { Item } from '../content/catalog';
import legacy from '../content/ca-002-legacy.json';

export const editorialRevision = 'ca-002-lote01';
const originals = legacy as Record<string, unknown>;
export function revisionFor(id: string) {
  return Object.hasOwn(originals, id) ? editorialRevision : undefined;
}
export function historicalItem(item: Item, revision?: string): Item {
  if (!revisionFor(item.id) || revision === editorialRevision) return item;
  return { ...item, data: originals[item.id] } as Item;
}

// Stable Fisher-Yates: the existing persisted UUID + item index is the seed.
// Version 1 must remain immutable so resuming a session cannot move its choices.
export function presentationOrder(seed: string, version?: number): Letter[] {
  const order: Letter[] = [...letters];
  if (version !== 1) return order;
  let state = 2166136261;
  for (const char of seed) state = Math.imul(state ^ char.charCodeAt(0), 16777619) >>> 0;
  for (let i = order.length - 1; i > 0; i--) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    const j = Math.floor(state / 4294967296 * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}
export function displayLetter(order: readonly Letter[], canonical: Letter): Letter {
  return letters[order.indexOf(canonical)];
}
export function labelForFeedback(order: readonly Letter[], canonical: Letter) {
  const visible = displayLetter(order, canonical);
  return visible === canonical ? visible : visible + ' (original ' + canonical + ')';
}
