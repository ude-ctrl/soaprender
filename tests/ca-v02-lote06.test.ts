import { expect, test } from 'vitest';
import { catalog } from '../src/content/catalog';
import { historicalItem, revisionFor, lote06Revision } from '../src/engine/presentation';
import snapshots from '../src/content/ca-v02-lote06-legacy.json';
import first from '../src/content/ca-002-legacy.json';
import second from '../src/content/ca-v02-lotes02-05-legacy.json';
test('CA lote 06: preserva cada versão publicada e as chaves', () => {
  expect(Object.keys(snapshots)).toHaveLength(49);
  for (const id of Object.keys(snapshots)) {
    const item = catalog.items.get(id)!;
    expect(item).toBeDefined();
    expect(revisionFor(id)).toBe(lote06Revision);
    const latest = snapshots[id as keyof typeof snapshots];
    const original = (first as Record<string, unknown>)[id] ?? (second as Record<string, unknown>)[id] ?? latest;
    expect(historicalItem(item).data).toEqual(original);
    const prior = Object.hasOwn(first, id) ? 'ca-002-lote01' : Object.hasOwn(second, id) ? 'ca-v02-lotes02-05-p1' : undefined;
    const shown = historicalItem(item, prior);
    expect(shown.data).toEqual(latest);
    expect(historicalItem(item, lote06Revision)).toBe(item);
    if (item.kind === 'question' && shown.kind === 'question') {
      expect(item.data.gabarito).toBe(shown.data.gabarito);
      expect(Object.keys(item.data.analise_distratores).sort().join('')).toBe('ABCDE'.replace(item.data.gabarito,''));
    }
  }
  expect(catalog.bundle.unidades).toHaveLength(45);
  expect(catalog.bundle.unidades.flatMap(u => u.questoes)).toHaveLength(628);
  expect(catalog.bundle.unidades.flatMap(u => u.flashcards)).toHaveLength(1027);
});
