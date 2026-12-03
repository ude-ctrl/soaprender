import { expect, test } from 'vitest';
import { catalog } from '../src/content/catalog';
import { historicalItem, revisionFor, lote07Revision } from '../src/engine/presentation';
import snapshots from '../src/content/ca-v02-lote07-legacy.json';
import first from '../src/content/ca-002-legacy.json';
import second from '../src/content/ca-v02-lotes02-05-legacy.json';
import third from '../src/content/ca-v02-lote06-legacy.json';
test('CA lote 07: conserva versões anteriores, metadados e chaves', () => {
  expect(Object.keys(snapshots)).toHaveLength(36);
  for (const [id, snapshot] of Object.entries(snapshots)) {
    const item = catalog.items.get(id)!;
    expect(item).toBeDefined();
    expect([first, second, third].some(map => Object.hasOwn(map, id))).toBe(false);
    expect(revisionFor(id)).toBe(lote07Revision);
    expect(historicalItem(item).data).toEqual(snapshot);
    expect(historicalItem(item, lote07Revision)).toBe(item);
    if (item.kind === 'question' && 'gabarito' in snapshot) {
      expect(item.data.gabarito).toBe(snapshot.gabarito);
      expect(item.data.origem).toBe(snapshot.origem);
      expect(Object.keys(item.data.analise_distratores).sort().join('')).toBe('ABCDE'.replace(item.data.gabarito, ''));
    } else if (item.kind === 'card' && 'tags' in snapshot) {
      expect(item.data.tags).toEqual(snapshot.tags);
    }
  }
  expect(catalog.bundle.unidades).toHaveLength(45);
  expect(catalog.bundle.unidades.flatMap(u => u.questoes)).toHaveLength(628);
  expect(catalog.bundle.unidades.flatMap(u => u.flashcards)).toHaveLength(1027);
  for (const id of ["CG-POR-01-CA07-Q001","CG-POR-07-CA07-Q001","CG-POR-08-CA07-Q001"]) expect(catalog.items.has(id)).toBe(false);
});
test('determinações executivas e escopo da norma', () => {
  const getQ = (id: string) => { const item = catalog.items.get(id)!; if (item.kind !== 'question') throw new Error(id); return item.data; };
  expect(getQ('CG-POR-05-Q001').analise_distratores.A).toContain('acertará');
  expect(getQ('CG-POR-05-Q001').analise_distratores.A).toContain('acertaria');
  expect(getQ('CG-POR-03-Q002').enunciado).toContain('engaiolar');
  expect(getQ('CG-POR-07-Q002').alternativas.B).toContain('Na manhã da reunião');
  const card = catalog.items.get('CG-POR-01-FC006')!;
  expect(card.kind).toBe('card');
  if (card.kind === 'card') expect(card.data.frente).toBe('Como verificar uma questão que menciona dados do edital?');
  expect(revisionFor(card.id)).toBeUndefined();
  expect(catalog.units.get('CG-POR-08')!.teoria_md).toContain('art. 1º, §3º');
  expect(catalog.units.get('CG-POR-03')!.teoria_md).toContain('elétron/elétrons');
});

test('preserva a tabela de orações adverbiais e a nota fora dela', () => {
  const theory = catalog.units.get('CG-POR-07')!.teoria_md;
  expect(theory).toContain('| Comparação | Trabalhou como um pesquisador trabalha. |\n| Conformidade | Agiu conforme a equipe orientou. |\n\nA oração comparativa');
});
