import { expect, test } from 'vitest';
import { catalog } from '../src/content/catalog';

test('CA-002 mantém acervo e letras canônicas revisadas', () => {
  expect(catalog.units.size).toBe(45);
  expect([...catalog.items.values()].filter(i => i.kind === 'question')).toHaveLength(628);
  expect([...catalog.items.values()].filter(i => i.kind === 'card')).toHaveLength(1027);
  const keys = { 'CG-GHM-02-Q003':'D', 'CG-GHM-04-Q001':'A', 'CG-GHM-07-Q004':'C', 'CG-POR-07-Q002':'B',
    'CG-POR-03-Q002':'B', 'CE-GEO-14-Q004':'B', 'CE-GEO-14-EXP-Q004':'A', 'CE-GEO-03-Q004':'C', 'CE-GEO-03-Q005':'D' };
  for (const [id, letter] of Object.entries(keys)) {
    const item = catalog.items.get(id);
    expect(item?.kind).toBe('question');
    if (item?.kind === 'question') expect(item.data.gabarito).toBe(letter);
  }
});
test('CA-003/004/005: versões explícitas, valores corretos e justificativa coerente', () => {
  for (const id of ['CE-GEO-14', 'CG-GHM-02']) {
    const theory = catalog.units.get(id)!.teoria_md;
    expect(theory).toContain('a Caatinga não integra o estado nessa delimitação');
    expect(theory).toContain('2019, escala 1:250.000');
  }
  const quilombo = catalog.items.get('CG-GHM-04-Q001');
  if (quilombo?.kind !== 'question') throw new Error('Questão ausente');
  expect(quilombo.data.justificativa_gabarito).toContain('269.168');
  expect(quilombo.data.justificativa_gabarito).toContain('240.026');
  expect(quilombo.data.justificativa_gabarito).toContain('29.142');
  expect(240026 + 29142).toBe(269168);
  const portuguese = catalog.items.get('CG-POR-03-Q002');
  if (portuguese?.kind !== 'question') throw new Error('Questão ausente');
  expect(portuguese.data.enunciado).toContain('engaiolar');
  expect(portuguese.data.justificativa_gabarito).not.toContain('noitecer');
});
