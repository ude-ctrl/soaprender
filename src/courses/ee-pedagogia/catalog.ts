import changes from '../../content/ca003-PED.json';
import { administrative, revise, practiceView } from '../../content/ca003';
import { z } from 'zod';
import raw from './bundle.json';
import { unitSchema, disciplineSchema, authorialQuestionSchema, type Flashcard } from '../../content/schema';
const vfSchema = z.looseObject({ vf_id: z.string().min(1), afirmacao: z.string().min(1), gabarito: z.boolean(), explicacao: z.string().min(1), tags: z.array(z.string()) });
const pedQuestion = authorialQuestionSchema;
const pedUnit = unitSchema.extend({ questoes: z.array(pedQuestion).min(1), arcade_vf: z.array(vfSchema).optional() });
const schema = z.looseObject({
  bundle_version: z.literal('2.6.0'), release_ca: z.string(),
  resumo_cobertura: z.looseObject({total_unidades_edital:z.number(), unidades_populadas:z.number(),total_questoes:z.number(),total_flashcards:z.number(),total_arcade_vf:z.number()}),
  edital:z.looseObject({blocos:z.array(z.looseObject({disciplinas:z.array(disciplineSchema)}))}),
  unidades:z.array(pedUnit),
});
export type Unit = z.infer<typeof pedUnit>;
export type VF = z.infer<typeof vfSchema>;
export type Kind = 'question'|'card'|'vf';
export type Item = { id:string; unit:Unit } & ({kind:'question';data:z.infer<typeof pedQuestion>}|{kind:'card';data:Flashcard}|{kind:'vf';data:VF});
export function createCatalog(input: unknown) {
  const bundle=schema.parse(input), units=new Map<string, Unit>(), items=new Map<string,Item>();
  const disciplines=bundle.edital.blocos.flatMap(b=>b.disciplinas);
  const add=(item:Item)=>{if(items.has(item.id))throw Error('ID duplicado: '+item.id);items.set(item.id,item)};
  for(const u of bundle.unidades){
    if(units.has(u.topico_id))throw Error('Unidade duplicada');units.set(u.topico_id,u);
    for(const data of u.questoes)add({id:data.questao_id,unit:u,kind:'question',data});
    for(const data of u.flashcards)add({id:data.card_id,unit:u,kind:'card',data});
    for(const data of u.arcade_vf??[])add({id:data.vf_id,unit:u,kind:'vf',data});
  }
  const covered=new Set<string>();
  for(const d of disciplines)for(const t of d.unidades){
    const u=units.get(t.id);if(!u||covered.has(t.id)||u.disciplina_id!==d.disciplina_id||u.slug!==t.slug||u.status!==t.status)throw Error('Vínculo inválido '+t.id);covered.add(t.id);
  }
  const counts={question:0,card:0,vf:0};for(const i of items.values())counts[i.kind]++;
  const c=bundle.resumo_cobertura;
  if(covered.size!==units.size||units.size!==c.total_unidades_edital||units.size!==c.unidades_populadas||counts.question!==c.total_questoes||counts.card!==c.total_flashcards||counts.vf!==c.total_arcade_vf)throw Error('Cobertura divergente');
  return {bundle,units,items,disciplines,counts};
}
export const catalog=createCatalog(raw);

// Keep the pre-CA edition available for old attempts and v1 backup validation.
export const revised = createCatalog(revise(raw,changes));
export const reviewedIds = new Set(changes.filter(r=>r.kind!=='unidade').map(r=>r.id));
export const excluded = administrative('PED');
const active = practiceView(revised.bundle,excluded);
active.resumo_cobertura.total_questoes = active.unidades.reduce((n,u)=>n+u.questoes.length,0);
active.resumo_cobertura.total_flashcards = active.unidades.reduce((n,u)=>n+u.flashcards.length,0);
export const curriculum = createCatalog(active);
export const course={id:'ee-pedagogia',release:catalog.bundle.release_ca,name:'EE-Pedagogia',capabilities:['question','card','vf'] as const};
export const labels:Record<Kind,string>={question:'Questões',card:'Flashcards',vf:'Verdadeiro ou falso'};
export const list=(u:Unit,k:Kind)=>[...curriculum.items.values()].filter(i=>i.unit.topico_id===u.topico_id&&i.kind===k);
export const assets=import.meta.glob('./media/**/*.svg',{eager:true,query:'?url',import:'default'}) as Record<string,string>;
export function mediaUrl(url:string){const key='./'+url.replace(/^\.\//,'');return assets[key]}
