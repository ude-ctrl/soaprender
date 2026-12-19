import { useSyncExternalStore } from 'react';
import type { Item as UIItem } from '../../content/catalog';
import type { Unit as UIUnit } from '../../content/schema';
import type { CourseUI } from '../../components/courseUI';
import { buildIndex } from '../../content/sections';
import { profiles, standard, behavior, type Profile, type VisualKey, type BehaviorKey } from '../../store/visual';
import { catalog as original, curriculum as catalog, mediaUrl } from './catalog';
import { namespace, defaultPrefs, type Prefs } from './state';

// Presentation-only projection. Never saved into the catalog/backup:
// missing exam reference is displayed as absence, not invented provenance.
const units = new Map<string, UIUnit>([...catalog.units].map(([id, u]) => [id, {
  ...u, questoes: u.questoes.map(q => ({...q, referencia_prova: q.referencia_prova ?? ''}))
}]));
const items = new Map<string, UIItem>();
for(const u of units.values()){
  for(const data of u.questoes) items.set(data.questao_id,{id:data.questao_id,unit:u,kind:'question',data});
  for(const data of u.flashcards) items.set(data.card_id,{id:data.card_id,unit:u,kind:'card',data});
}
// Retain the curricular blocks, without claiming the historical weights are current.
const blocks = catalog.bundle.edital.blocos;
const disciplines = blocks.flatMap(b => b.disciplinas.map(d => ({...d, block:String(b.nome),weight:0})));
const viewCatalog = {archive:original.items,units, items, disciplines, bundle:{unidades:[...units.values()],resumo_cobertura:catalog.bundle.resumo_cobertura}};
let index:ReturnType<typeof buildIndex> | undefined;

export function PedagogyArt({className='mission-art'}:{className?:string}){
 // Same approved pedagogical book/network drawing as the institutional portal.
 return <svg className={className} viewBox="0 0 350 130" fill="none" aria-hidden="true">
 <g stroke="currentColor" strokeWidth="1"><path d="M175 85Q120 60 77 83V109Q125 89 175 122Q225 89 273 109V83Q230 60 175 85ZM175 85V122M175 71V36M175 58L119 24M175 58L231 24M119 24L83 46M231 24L267 46"/><circle cx="175" cy="30" r="9"/><circle cx="119" cy="24" r="8"/><circle cx="231" cy="24" r="8"/><circle cx="83" cy="46" r="6"/><circle cx="267" cy="46" r="6"/><path d="M91 91q40-15 73 7m25 0q33-22 73-7M91 99q40-15 73 7m25 0q33-22 73-7"/></g><circle cx="175" cy="30" r="3.5" fill="var(--ornament)"/></svg>
}
function RailArt(){return <PedagogyArt className="contour-art"/>}
export function courseUI(reset:CourseUI['reset']):CourseUI {
 return {catalog:viewCatalog,name:'Especialista em Educação · Supervisão Escolar',pedagogy:true,Art:PedagogyArt,RailArt,index:()=>index??=buildIndex(units.values()),key:(key)=>namespace+key,media:mediaUrl,reset,vfCount:id=>catalog.units.get(id)?.arcade_vf?.length??0};
}

const key=namespace+'visual.v2';
const event='soaprender-pedagogia-visual';
let memory='';
const read=()=>{try{return localStorage.getItem(key)??memory}catch{return memory}};
const media=window.matchMedia('(prefers-color-scheme: dark)');
function subscribe(listener:()=>void){
 window.addEventListener(event,listener);window.addEventListener('storage',listener);media.addEventListener('change',listener);
 return()=>{window.removeEventListener(event,listener);window.removeEventListener('storage',listener);media.removeEventListener('change',listener)};
}
function write(value:Record<string,string>){memory=JSON.stringify(value);try{localStorage.setItem(key,memory)}catch{/* memory-only */}window.dispatchEvent(new Event(event))}
function legacy(p:Prefs):Record<string,string>{
 const overrides:Record<string,string>={paper:p.theme==='escuro'?'dark':p.theme==='conforto'?'comfort':'standard',theme:'manual'};
 if(p.font!==defaultPrefs.font)overrides.font=p.font;
 if(p.size==='compact')overrides.size='16';else if(p.size==='large')overrides.size='23';
 if(p.density==='compact')overrides.density='compact';
 if(p.contrast)overrides.contrast='high';
 // Respect saved choices; absent legacy preference uses approved institutional default.
 try{if(localStorage.getItem(namespace+'prefs'))overrides.effect=p.overlay}catch{}
 if(p.sound)overrides.sound='on';
 return overrides;
}
function decode(raw:string,p:Prefs){if(!raw)return legacy(p);try{return Object.fromEntries(Object.entries(JSON.parse(raw)).filter((e):e is [string,string]=>typeof e[1]==='string'))}catch{return legacy(p)}}
export function usePedVisual(p:Prefs){
 const raw=useSyncExternalStore(subscribe,read);
 const systemDark=useSyncExternalStore(subscribe,()=>media.matches);
 const saved=decode(raw,p), auto=saved.theme==='auto';
 const profile:Profile=auto&&systemDark||!auto&&saved.paper==='dark'?'dark':saved.paper==='comfort'?'comfort':'standard';
 const dark=profile==='dark', base=profiles[profile], settings={...base,...behavior};
 for(const k of Object.keys(settings) as (VisualKey|BehaviorKey)[])if(saved[k]!==undefined)settings[k]=saved[k];
 const custom=auto||(Object.keys(base) as VisualKey[]).some(k=>settings[k]!==base[k]);
 function change(k:VisualKey|BehaviorKey|'theme',v:string){write({...decode(read(),p),[k]:v})}
 async function select(next:Profile){const current=decode(read(),p);for(const k of Object.keys(standard))delete current[k];write({...current,paper:next,theme:'manual'})}
 return {profile,dark,auto,settings,custom,change,select};
}
