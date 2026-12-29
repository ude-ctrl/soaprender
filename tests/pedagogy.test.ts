import {describe,it,expect} from 'vitest';
import raw from '../src/courses/ee-pedagogia/bundle.json';
import {catalog,curriculum,createCatalog,mediaUrl,list} from '../src/courses/ee-pedagogia/catalog';
import {historySchema,makeBackup,parseBackup,namespace,reconcileSessions,type Session,type Attempt,type Draft} from '../src/courses/ee-pedagogia/state';
import {schedule,reviewIndex,stats} from '../src/core/learning';
import {schedule as geoSchedule} from '../src/engine/progress';
describe('EE-PED L08',()=>{
 it('preserves exact catalog and editorial metadata',()=>{
  expect(catalog.units.size).toBe(40);expect(catalog.items.size).toBe(880);
  expect(catalog.counts).toEqual({question:300,card:380,vf:200});
  expect(catalog.bundle).toEqual(raw);
  expect([...catalog.units.values()].filter(u=>list(u,'vf').length)).toHaveLength(10);
  expect([...catalog.units.values()].every(u=>u.status==='em_auditoria')).toBe(true);
  expect([...catalog.items.values()].filter(i=>i.kind==='question').every(i=>i.data.origem==='inedita_padrao_fcc')).toBe(true);
 });
 it('resolves all 14 source references and rejects path traversal',()=>{
  const urls=raw.unidades.flatMap(u=>[...u.teoria_md.matchAll(/\]\(([^)]*\.svg)\)/g)].map(m=>m[1]));
  expect(urls).toHaveLength(14);expect(urls.every(u=>!!mediaUrl(u))).toBe(true);expect(mediaUrl('../x.svg')).toBeUndefined();
 });
 it('rejects duplicate id and incorrect counts',()=>{
  const bad=structuredClone(raw);bad.unidades[0].questoes[1].questao_id=bad.unidades[0].questoes[0].questao_id;
  expect(()=>createCatalog(bad)).toThrow();expect(()=>createCatalog({...raw,resumo_cobertura:{...raw.resumo_cobertura,total_arcade_vf:201}})).toThrow();
 });
 it('validates false, rejects crossed modality, malformed and duplicate attempts',()=>{
  const vf=[...catalog.items.values()].find(i=>i.kind==='vf')!;
  const a={submissionId:'one',itemId:vf.id,kind:'vf' as const,choice:false,at:100,wasRecovery:false};
  expect(historySchema.parse([a])[0]).toEqual(a);expect(historySchema.safeParse([a,a]).success).toBe(false);
  expect(historySchema.safeParse([{...a,kind:'card',rating:'good'}]).success).toBe(false);
  expect(parseBackup(JSON.stringify(makeBackup([a]))).attempts).toEqual([a]);
  expect(()=>parseBackup(JSON.stringify({version:1,attempts:[]}))).toThrow();
  expect(()=>parseBackup(JSON.stringify({...makeBackup([a]),courseId:'geography'}))).toThrow();
  expect(namespace).toBe('soaprender:ee-pedagogia:v1:');
 });
 it('shares original scheduling, rating and stats rules',()=>{
  const a={itemId:'x',rating:'good' as const,at:86400000,wasRecovery:false};
  expect(schedule).toBe(geoSchedule);expect(schedule(undefined,a)).toEqual(geoSchedule(undefined,a));expect(reviewIndex([a]).get('x')?.interval).toBe(1);expect(stats([a],new Date(a.at)).xp).toBe(10);
 });
});

it('reconcilia sessões com submissões exatas e mantém checkpoints legados compatíveis',()=>{
 const items=[...curriculum.items.values()].filter(i=>i.kind==='question').slice(0,2);
 const [first,second]=items;
 if(first.kind!=='question')throw Error('questão esperada');
 const answer:Attempt={submissionId:'done',itemId:first.id,kind:'question',choice:first.data.gabarito,rating:'good',at:100,wasRecovery:false};
 const draft=(itemId:string):Draft=>({submissionId:'fresh',itemId,choice:null,revealed:false,excluded:[],confidence:'think'});
 const s:Session={kind:'question',ids:[first.id,second.id],index:1,recovery:false,completed:{'0':'done'},draft:draft(second.id)};
 const saved={session:s};
 expect(reconcileSessions(saved,[answer],draft)).toBe(saved);
 expect(reconcileSessions(saved,[{...answer,submissionId:'other'}],draft).session).toMatchObject({index:0,completed:{},draft:draft(first.id)});
 expect(reconcileSessions(saved,[],draft).session.index).toBe(0);
 const legacy={session:{...s,completed:undefined}};
 expect(reconcileSessions(legacy,[answer],draft)).toBe(legacy);
 expect(reconcileSessions(legacy,[],draft).session.index).toBe(0);
});
