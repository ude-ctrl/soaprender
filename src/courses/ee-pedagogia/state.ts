import {z} from 'zod';
import {ratings} from '../../core/learning';
import {CourseStorage} from '../../core/courseStorage';
import {catalog,course,curriculum} from './catalog';
const base=z.object({editorialRevision:z.literal('ca-003-v1.0').optional(),submissionId:z.string().min(1),itemId:z.string(),at:z.number().int().min(0).max(8640000000000000),wasRecovery:z.boolean()});
const attempt=z.discriminatedUnion('kind',[
  base.extend({kind:z.literal('question'),choice:z.enum(['A','B','C','D','E']),rating:z.enum(ratings),confidence:z.enum(['know','think','guess']).optional()}),
  base.extend({kind:z.literal('card'),rating:z.enum(ratings)}),
  base.extend({kind:z.literal('vf'),choice:z.boolean()})
]).superRefine((a,ctx)=>{
  const i=catalog.items.get(a.itemId);
  if(!i||i.kind!==a.kind || (a.kind==='question'&&i.kind==='question'&&a.rating!==(a.choice===i.data.gabarito?'good':'again')))ctx.addIssue({code:'custom',message:'Tentativa incompatível com catálogo'});
});
export type Attempt=z.infer<typeof attempt>;
export const historySchema=z.array(attempt).refine(a=>new Set(a.map(x=>x.submissionId)).size===a.length,'Submissão duplicada');
export const namespace='soaprender:ee-pedagogia:v1:';
export const backupSchema=z.object({courseId:z.literal(course.id),schemaVersion:z.literal(1),release:z.literal(course.release),attempts:historySchema});
export const prefsSchema=z.object({theme:z.enum(['padrao','escuro','conforto']),font:z.enum(['editorial','sans','serif']),size:z.enum(['profile','compact','large']),density:z.enum(['normal','compact']),contrast:z.boolean(),overlay:z.enum(['dim','blur','none']),sound:z.boolean()});
export type Prefs=z.infer<typeof prefsSchema>;
export const defaultPrefs:Prefs={theme:'padrao',font:'editorial',size:'profile',density:'normal',contrast:false,overlay:'dim',sound:false};
export const draftSchema=z.object({editorialRevision:z.literal('ca-003-v1.0').optional(),submissionId:z.string(),itemId:z.string(),choice:z.union([z.enum(['A','B','C','D','E']),z.boolean(),z.null()]),revealed:z.boolean(),excluded:z.array(z.string()),confidence:z.enum(['know','think','guess'])});
export type Draft=z.infer<typeof draftSchema>;
export const sessionSchema=z.object({kind:z.enum(['question','card','vf']),ids:z.array(z.string()).min(1),index:z.number().int().nonnegative(),recovery:z.boolean(),completed:z.record(z.string(),z.string().min(1)).optional(),draft:draftSchema}).refine(s=>s.index<s.ids.length&&s.draft.itemId===s.ids[s.index]&&s.ids.every(id=>catalog.items.get(id)?.kind===s.kind) && (s.draft.choice===null || (s.kind==='question'&&typeof s.draft.choice==='string') || (s.kind==='vf'&&typeof s.draft.choice==='boolean')));
export type Session=z.infer<typeof sessionSchema>;
export function newDraft(itemId:string):Draft{return {submissionId:crypto.randomUUID(),itemId,choice:null,revealed:false,excluded:[],confidence:'think'}}
// New sessions retain exact submission IDs by ordinal; older v1 checkpoints
// fall back to presence of a historical attempt for each previously visited active item.
export function reconcileSessions(sessions:Record<string,Session>, attempts:readonly Attempt[], draft:(id:string)=>Draft=newDraft) {
  const bySubmission=new Map(attempts.map(a=>[a.submissionId,a]));
  const byItem=new Set(attempts.map(a=>a.itemId));
  let next=sessions;
  for(const [key,s] of Object.entries(sessions)){
    const invalid=s.ids.slice(0,s.index).some((id,index)=>{
      if(!curriculum.items.has(id))return false;
      return s.completed===undefined ? !byItem.has(id) : bySubmission.get(s.completed[String(index)])?.itemId!==id;
    });
    if(invalid){
      if(next===sessions)next={...sessions};
      next[key]={...s,index:0,completed:{},draft:draft(s.ids[0])};
    }
  }
  return next;
}
export function readLocal<T>(key:string,schema:z.ZodType<T>,fallback:T,storage:Storage){try{const raw=storage.getItem(namespace+key);return raw?schema.parse(JSON.parse(raw)):fallback}catch{return fallback}}
export const historyRepo=(factory:IDBFactory)=>new CourseStorage<Attempt[]>(factory,namespace+'history',()=>[],v=>historySchema.parse(v));
export function parseBackup(text:string){return backupSchema.parse(JSON.parse(text))}
export function makeBackup(attempts:Attempt[]){return backupSchema.parse({courseId:course.id,schemaVersion:1,release:course.release,attempts})}
