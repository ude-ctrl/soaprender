import { expect, test } from 'vitest';
import { catalog } from '../src/content/catalog';
import { historicalItem, revisionFor } from '../src/engine/presentation';
import l07 from '../src/content/ca-v02-lote07-legacy.json';
import l08 from '../src/content/ca-v02-lote08-legacy.json';
import l09 from '../src/content/ca-v02-lote09-legacy.json';
import l10 from '../src/content/ca-v02-lote10-legacy.json';
import a from '../src/content/ca-002-legacy.json';
import b from '../src/content/ca-v02-lotes02-05-legacy.json';
import c from '../src/content/ca-v02-lote06-legacy.json';
test('integração 07–10: 121 snapshots disjuntos e resolvidos sem perda de histórico',()=>{
  const seen=new Set<string>();
  for(const [rev, map] of [['ca-v02-lote07',l07],['ca-v02-lote08',l08],['ca-v02-lote09',l09],['ca-v02-lote10',l10]] as const){
    for(const [id, data] of Object.entries(map)){
      expect(seen.has(id)).toBe(false);seen.add(id);
      expect([a,b,c].some(old=>Object.hasOwn(old,id))).toBe(false);
      const item=catalog.items.get(id)!;
      expect(item).toBeDefined();expect(revisionFor(id)).toBe(rev);
      expect(historicalItem(item).data).toEqual(data);expect(historicalItem(item,rev)).toBe(item);
    }
  }
  expect(seen.size).toBe(121);
  expect(catalog.bundle.unidades).toHaveLength(45);
  expect(catalog.items.size).toBe(1655);
  expect([...catalog.items.keys()].filter(id=>/-CA(07|08|09|10)-[QT]/.test(id))).toEqual([]);
});
