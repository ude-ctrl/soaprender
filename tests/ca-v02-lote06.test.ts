import { expect, test } from 'vitest';
import { catalog } from '../src/content/catalog';
import { historicalItem, revisionFor, lote06Revision } from '../src/engine/presentation';
import snapshots from '../src/content/ca-v02-lote06-legacy.json';
import first from '../src/content/ca-002-legacy.json';
import second from '../src/content/ca-v02-lotes02-05-legacy.json';
test('CA lote 06: preserva cada versão publicada e as chaves', () => {
  expect(Object.keys(snapshots)).toHaveLength(67);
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

test('Work GHM: Ramsar não exaustivo, Baixada sazonal e recortes corretos', () => {
  const ramsar = catalog.items.get('CG-GHM-04-Q002')!;
  const baixada = catalog.items.get('CG-GHM-02-Q005')!;
  if (ramsar.kind !== 'question' || baixada.kind !== 'question') throw new Error('questões ausentes');
  expect(ramsar.data.gabarito).toBe('D');
  expect(ramsar.data.justificativa_gabarito).toMatch(/não é exaustiva/);
  expect(baixada.data.gabarito).toBe('C');
  expect(baixada.data.analise_distratores.A).toMatch(/sazonalidade/);
  expect(catalog.units.get('CG-GHM-04')!.teoria_md).toContain('2337');
  expect(catalog.units.get('CG-GHM-03')!.teoria_md).toContain('subsídios sobre produtos');
  expect(catalog.items.has('CG-GHM-08-CA06-Q001')).toBe(false);
});
