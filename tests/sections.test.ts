import { expect, test } from 'vitest';
import { buildIndex, extractSections, normalize, search, snippet, unitStart } from '../src/content/sections';

const fixture = { topico_id: 'CE-TEST-01', titulo: 'Cartografia', edital_subtopicos: ['Projeções'],
  teoria_md: ['---','topico_id: CE-TEST-01','---','Introdução exclusiva.', '# Escála', 'Corpo com geodésia e [fonte](https://urloculta.example).',
    '## Escala', 'Mais conteúdo.', '# Escala-2', 'Texto.', '# Escála', 'Texto final.', '## ☀', 'Sol.', '## ☀', 'Outro.',
    '~~~md', '# falso titulo', '~~~'].join('\n') };
test('extrai seções com IDs determinísticos, sem título falso ou front matter', () => {
  const sections = extractSections(fixture);
  expect(sections[0].sectionId).toBe(unitStart(fixture.topico_id));
  expect(sections.filter(s => s.level).map(s => s.level)).toEqual([2,3,2,2,3,3]);
  expect(new Set(sections.map(s => s.sectionId)).size).toBe(sections.length);
  expect(extractSections(fixture)).toEqual(sections);
  expect(sections.some(s => s.title === 'falso titulo')).toBe(false);
  expect(sections.map(s => s.plainText).join(' ')).not.toContain('urloculta');
});
test('busca ordenada, normalização, metadados, corpo, zero e múltiplos termos', () => {
  const idx = buildIndex([fixture]);
  expect(search(idx, 'CE-TEST-01')[0].section).toBeUndefined();
  expect(search(idx, 'GEODÉSIA cartografia')[0].section?.title).toBe('Escála');
  expect(search(idx, 'projecoes').length).toBeGreaterThan(0);
  expect(search(idx, 'urloculta')).toEqual([]);
  expect(search(idx, '  ')).toEqual([]);
  expect(normalize('Projeções,  UTC!')).toBe('projecoes utc');
  expect(snippet('a'.repeat(170) + ' geodésia ' + 'b'.repeat(200), 'geodesia').length).toBeLessThanOrEqual(160);
});
test('mais de vinte resultados e ausência de conteúdo avaliativo no índice', () => {
  const many = { ...fixture, teoria_md: Array.from({ length: 25 }, (_, i) => '# Seção ' + i + '\ncorpo único').join('\n'),
    questoes: [{ justificativa_gabarito: 'segredoavaliativo' }] };
  const index = buildIndex([many]);
  expect(search(index, 'corpo único')).toHaveLength(25);
  expect(search(index, 'segredoavaliativo')).toEqual([]);
});

test('contexto não multiplica seções e código exato retorna somente unidade', () => {
  const many = { ...fixture, teoria_md: Array.from({ length: 25 }, (_, i) => '# Seção ' + i + '\ncorpo comum').join('\n') + '\n# Geodésia\ntermo exclusivo' };
  const idx = buildIndex([many]);
  expect(search(idx, 'CE-TEST-01')).toHaveLength(1);
  expect(search(idx, 'cartografia')).toHaveLength(1);
  expect(search(idx, 'cartografia geodésia').map(x => x.section?.title)).toEqual(['Geodésia']);
  expect(search(idx, 'CE-TEST-01 geodésia').map(x => x.section?.title)).toEqual(['Geodésia']);
  expect(search(idx, 'corpo comum')).toHaveLength(25);
});
