import { letters, type Letter } from '../content/schema';
import type { Item } from '../content/catalog';
import legacy from '../content/ca-002-legacy.json';
import nextLegacy from '../content/ca-v02-lotes02-05-legacy.json';
import lote06Legacy from '../content/ca-v02-lote06-legacy.json';

import lote07Legacy from '../content/ca-v02-lote07-legacy.json';
import lote08Legacy from '../content/ca-v02-lote08-legacy.json';
import lote09Legacy from '../content/ca-v02-lote09-legacy.json';
import lote10Legacy from '../content/ca-v02-lote10-legacy.json';

export const editorialRevision = 'ca-002-lote01';
const originals = legacy as Record<string, unknown>;
const nextOriginals = nextLegacy as Record<string, unknown>;
export const nextEditorialRevision = 'ca-v02-lotes02-05-p1';
const lote06Originals = lote06Legacy as Record<string, unknown>;
export const lote06Revision = 'ca-v02-lote06';
const lote07Originals = lote07Legacy as Record<string, unknown>;
export const lote07Revision = 'ca-v02-lote07';
const lote08Originals = lote08Legacy as Record<string, unknown>;
export const lote08Revision = 'ca-v02-lote08';
const lote09Originals = lote09Legacy as Record<string, unknown>;
export const lote09Revision = 'ca-v02-lote09';
const lote10Originals = lote10Legacy as Record<string, unknown>;
export const lote10Revision = 'ca-v02-lote10';
export function revisionFor(id: string) {
  if (Object.hasOwn(lote07Originals, id)) return lote07Revision;
  if (Object.hasOwn(lote08Originals, id)) return lote08Revision;
  if (Object.hasOwn(lote09Originals, id)) return lote09Revision;
  if (Object.hasOwn(lote10Originals, id)) return lote10Revision;
  if (Object.hasOwn(lote06Originals, id)) return lote06Revision;
  if (Object.hasOwn(nextOriginals, id)) return nextEditorialRevision;
  if (Object.hasOwn(originals, id)) return editorialRevision;
  return undefined;
}
export function historicalItem(item: Item, revision?: string): Item {
  const current = revisionFor(item.id);
  if (!current || revision === current) return item;
  const id = item.id;
  // Lotes 07–10 have disjoint IDs and snapshots of the previously published text.
  if (current === lote07Revision) return { ...item, data: lote07Originals[id] } as Item;
  if (current === lote08Revision) return { ...item, data: lote08Originals[id] } as Item;
  if (current === lote09Revision) return { ...item, data: lote09Originals[id] } as Item;
  if (current === lote10Revision) return { ...item, data: lote10Originals[id] } as Item;
  // Preserve each published version; no revision denotes the earliest published text.
  if (revision === undefined) return { ...item, data: originals[id] ?? nextOriginals[id] ?? lote06Originals[id] } as Item;
  if (current === lote06Revision &&
      ((revision === editorialRevision && Object.hasOwn(originals, id)) ||
       (revision === nextEditorialRevision && Object.hasOwn(nextOriginals, id)))) {
    return { ...item, data: lote06Originals[id] } as Item;
  }
  return { ...item, data: originals[id] ?? nextOriginals[id] ?? lote06Originals[id] } as Item;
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
