import { expect, test } from 'vitest';
import { createHash } from 'node:crypto';
import geo from '../seduc-ma-bundle.json';
import ped from '../src/courses/ee-pedagogia/bundle.json';
import geoRows from '../src/content/ca003-GEO.json';
import pedRows from '../src/content/ca003-PED.json';
import { revise, guidance, caRevision } from '../src/content/ca003';
import * as G from '../src/content/catalog';
import * as P from '../src/courses/ee-pedagogia/catalog';
import { currentRevision, renderRevision } from '../src/engine/ca003Presentation';
import { revisionFor } from '../src/engine/presentation';
import { parseBackup } from '../src/engine/storage';
import { initialProgress } from '../src/engine/progress';
import { makeBackup, parseBackup as parsePed, type Attempt } from '../src/courses/ee-pedagogia/state';
import { reviewQueue, reviewIndex, stats, mastery } from '../src/core/learning';

test('CA-003: entire approved post-images, not a sample; detached failure on a divergent field',()=>{
  const hash=(data:unknown)=>createHash('sha256').update(JSON.stringify(data)).digest('hex');
  expect(hash(revise(geo,geoRows))).toBe('4970f1e9531e4b888ed9b3b06a4698722a9ebc17cd31b8aa930d16351cb22420');
  expect(hash(revise(ped,pedRows))).toBe('c298f9ba3404b997805adcbb2200188cddd609a16919792ce99679eac78eac6e');
  const broken=structuredClone(geoRows);broken.at(-1)!.changes[0][1]='invalid';
  const before=hash(geo);
  expect(()=>revise(geo,broken)).toThrow(/Pré-imagem/);expect(hash(geo)).toBe(before);
  expect(geoRows.concat(pedRows).flatMap(r=>r.changes)).toHaveLength(140);
});

for(const [course,c,rows,nominal,active] of [['GEO',G,geoRows,1655,1643],['PED',P,pedRows,880,870]] as const){
 test(course+' all IDs, actual text, theory, keys, admin views and eligibility',()=>{
  expect([...c.revised.items.keys()]).toEqual([...c.catalog.items.keys()]);
  expect(c.revised.items.size).toBe(nominal);expect(c.curriculum.items.size).toBe(active);
  expect([...c.curriculum.items.keys()]).toEqual([...c.catalog.items.keys()].filter(id=>!c.excluded.has(id)));
  expect(guidance(course).filter(n=>n.aviso).flatMap(n=>n.origins)).toHaveLength(course==='GEO'?10:9);
  for(const [id,i] of c.catalog.items){
    const after=c.revised.items.get(id)!;
    if (i.kind!=='card' && after.kind!=='card') expect(after.data.gabarito).toBe(i.data.gabarito);
    if(c.excluded.has(id))expect(after.data).toEqual(i.data);
  }
  for(const r of rows){
    const target=r.kind==='unidade'?c.curriculum.units.get(r.id):c.curriculum.items.get(r.id)?.data;
    for(const [field,,value] of r.changes) expect(target).toHaveProperty(field,value);
  }
  expect(c.curriculum.items.get('CG-POR-04-Q004')?.data).toMatchObject({gabarito:'E'});
  expect(c.curriculum.items.get('CG-GHM-06-Q005')?.data).toMatchObject({gabarito:'B'});
  const history=[...c.excluded].map(itemId=>({itemId,at:1,rating:'again' as const}));
  const reviews=reviewIndex(history);
  expect(reviews.size).toBe(nominal-active);
  expect(reviewQueue([...c.curriculum.items.values()],reviews,Date.now())).toEqual([]);
  for(const unit of c.curriculum.units.values())expect(mastery(unit,reviews)).toBe(0);
  expect(stats(history).xp).toBe(2*history.length);
 });
}
test('Geo previous published versions resolve before CA-003; new attempts are versioned',()=>{
 for(const id of G.reviewedIds){
  const item=G.curriculum.items.get(id)!;
  expect(currentRevision(id)).toBe(caRevision);
  expect(renderRevision(item,caRevision)).toBe(item);
  expect(renderRevision(item,revisionFor(id)).data).toEqual(G.catalog.items.get(id)?.data);
 }
});
test('v1 legacy attempts and new revisions round trip with identical XP and schedule',()=>{
 const attempts=[...G.excluded,...G.reviewedIds].map((itemId,i)=>({itemId,at:i+1,rating:'again' as const,wasRecovery:false,submissionId:String(i)}));
 const before={...initialProgress,attempts,streakFreezes:3};
 const restored=parseBackup(JSON.stringify(before));
 expect(restored).toEqual(before);expect(reviewIndex(restored.attempts)).toEqual(reviewIndex(attempts));
 expect(stats(restored.attempts)).toEqual(stats(attempts));
 const pa:Attempt[]=[];
 for(const id of [...P.excluded,...P.reviewedIds]){
  const item=P.catalog.items.get(id)!;
  const base={itemId:id,at:1,submissionId:id,wasRecovery:false,rating:'good' as const};
  if(item.kind==='question')pa.push({...base,kind:'question',choice:item.data.gabarito});
  if(item.kind==='card')pa.push({...base,kind:'card'});
 }
 const all=pa.concat(pa.filter(a=>P.reviewedIds.has(a.itemId)).map(a=>({...a,submissionId:'new-'+a.itemId,editorialRevision:caRevision})));
 expect(parsePed(JSON.stringify(makeBackup(all))).attempts).toEqual(all);
 expect(()=>parseBackup(JSON.stringify(makeBackup(all)))).toThrow();
 expect(()=>parsePed(JSON.stringify(restored))).toThrow();
});
