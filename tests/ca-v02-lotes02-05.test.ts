import { expect, test } from 'vitest';
import { catalog } from '../src/content/catalog';
import { historicalItem, revisionFor, nextEditorialRevision } from '../src/engine/presentation';
import { parseBackup } from '../src/engine/storage';
import { initialProgress, reviewIndex } from '../src/engine/progress';
import snapshots from '../src/content/ca-v02-lotes02-05-legacy.json';

test('lotes 02–05: histórico, chaves, alternativas e backups', () => {
  expect(catalog.bundle.unidades).toHaveLength(45);
  expect(catalog.bundle.unidades.flatMap(u => u.questoes)).toHaveLength(628);
  expect(catalog.bundle.unidades.flatMap(u => u.flashcards)).toHaveLength(1027);
  expect(Object.keys(snapshots)).toHaveLength(92);
  for (const id of Object.keys(snapshots)) {
    const item = catalog.items.get(id)!;
    expect(item).toBeDefined();
    expect(revisionFor(id)).toBe(nextEditorialRevision);
    const old = historicalItem(item);
    expect(old.data).toEqual(snapshots[id as keyof typeof snapshots]);
    expect(historicalItem(item, nextEditorialRevision)).toBe(item);
    if (item.kind === 'question' && old.kind === 'question') {
      expect(item.data.gabarito).toBe(old.data.gabarito);
      expect(Object.keys(item.data.alternativas).sort()).toEqual(['A','B','C','D','E']);
      expect(Object.keys(item.data.analise_distratores).sort()).toEqual(['A','B','C','D','E'].filter(l => l !== item.data.gabarito));
      const attempt = { itemId:id, choice:item.data.gabarito, rating:'good' as const, at:1000, wasRecovery:false };
      const revised = {...attempt, editorialRevision: nextEditorialRevision, presentationVersion:1 as const};
      expect(reviewIndex([attempt])).toEqual(reviewIndex([revised]));
      expect(parseBackup(JSON.stringify({...initialProgress,attempts:[attempt,revised]})).attempts).toEqual([attempt,revised]);
    }
  }
  expect(revisionFor('CG-GHM-04-Q001')).toBe('ca-002-lote01');
});

test('PNRH: preserva compensação a municípios e distingue veto ao art. 24', () => {
  for (const id of ['CE-GEO-10','CE-GEO-11']) {
    const text = catalog.units.get(id)!.teoria_md;
    expect(text).toMatch(/compensação a municípios/i);
    expect(text).toMatch(/art\. 24 (?:foi |tenha sido )?vetado/i);
    expect(text).not.toMatch(/inciso V vetado/i);
  }
});
