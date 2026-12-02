import { expect, test } from 'vitest';
import { catalog } from '../src/content/catalog';
import { displayLetter, historicalItem, labelForFeedback, presentationOrder, revisionFor } from '../src/engine/presentation';
import { initialProgress, reviewIndex, type StudyAttempt } from '../src/engine/progress';
import { parseBackup } from '../src/engine/storage';

test('permutação estável por submissão, bijetiva e sem mudar letras canônicas', () => {
  const seen = new Set<string>();
  for (let i = 0; i < 100; i++) {
    const seed = 'session-test:' + i;
    const order = presentationOrder(seed, 1);
    expect(order).toEqual(presentationOrder(seed, 1));
    expect([...order].sort()).toEqual(['A','B','C','D','E']);
    expect(order.map(letter => displayLetter(order, letter))).toEqual(['A','B','C','D','E']);
    seen.add(order.join(''));
  }
  expect(seen.size).toBeGreaterThan(20);
  expect(presentationOrder('old')).toEqual(['A','B','C','D','E']);
  expect(labelForFeedback(['B','C','D','E','A'], 'B')).toBe('A (original B)');
});
test('revisão mantém versão histórica e gabarito, e backup v1 preserva os campos', () => {
  const item = catalog.items.get('CG-GHM-04-Q001')!;
  const old = historicalItem(item);
  expect(revisionFor(item.id)).toBe('ca-002-lote01');
  if (old.kind !== 'question' || item.kind !== 'question') throw new Error('questão ausente');
  expect(old.data.alternativas.A).not.toBe(item.data.alternativas.A);
  expect(old.data.gabarito).toBe(item.data.gabarito);
  expect(historicalItem(item, revisionFor(item.id))).toBe(item);
  const legacy: StudyAttempt = { itemId: item.id, choice: 'A', rating: 'good', at: 1000, wasRecovery: false };
  const revised = { ...legacy, submissionId: 'test:0', editorialRevision: revisionFor(item.id), presentationVersion: 1 as const };
  const progress = { ...initialProgress, attempts: [legacy, revised] };
  expect(parseBackup(JSON.stringify(progress))).toEqual(progress);
  expect(reviewIndex([legacy])).toEqual(reviewIndex([revised]));
});
