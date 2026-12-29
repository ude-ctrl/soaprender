import {useEffect,useState,useRef} from 'react';
import {z} from 'zod';
import {historyRepo, namespace, defaultPrefs, prefsSchema, readLocal, type Attempt, type Prefs, type Session, sessionSchema,newDraft,reconcileSessions} from './state';
import {curriculum,type Item,type Kind} from './catalog';
const sessionsSchema=z.record(z.string(),sessionSchema);
export function useStudy(){
 const [attempts,setAttempts]=useState<Attempt[]>([]),[ready,setReady]=useState(false),[error,setError]=useState('');
 const [prefs,setPrefs]=useState(()=>readLocal('prefs',prefsSchema,defaultPrefs,localStorage));
 const [sessions,setSessions]=useState(()=>readLocal('sessions',sessionsSchema,{},sessionStorage));
 const sessionRef=useRef(sessions);
 const [sessionNotice,setSessionNotice]=useState('');
 const [last,setLast]=useState(()=>readLocal('last',z.string(),'',localStorage));
 const repo=useRef<ReturnType<typeof historyRepo>|null>(null),channel=useRef<BroadcastChannel|null>(null);
 function persistSessions(next:Record<string,Session>){
  sessionRef.current=next;setSessions(next);
  try{sessionStorage.setItem(namespace+'sessions',JSON.stringify(next))}catch{setError('Rascunho não foi salvo.')}
 }
 function syncSessions(history:Attempt[]){
  const next=reconcileSessions(sessionRef.current,history);
  if(next!==sessionRef.current){
   persistSessions(next);
   setSessionNotice('Uma sessão foi reiniciada porque o histórico anterior não está mais disponível.');
  }
 }
 useEffect(()=>{
  let active=true;const r=historyRepo(indexedDB);repo.current=r;
  const refresh=()=>{void r.transact().then(a=>{if(active){setAttempts(a);syncSessions(a);setReady(true)}}).catch(()=>{if(active){setError('Não foi possível ler o histórico.');setReady(false)}})};
  refresh();const bc=typeof BroadcastChannel!=='undefined'?new BroadcastChannel(namespace+'changed'):null;channel.current=bc;
  const sync=(e:StorageEvent)=>{if(e.key===namespace+'prefs')setPrefs(readLocal('prefs',prefsSchema,defaultPrefs,localStorage));if(e.key===namespace+'last')setLast(readLocal('last',z.string(),'',localStorage))};
  bc?.addEventListener('message',refresh);window.addEventListener('focus',refresh);window.addEventListener('storage',sync);
  return()=>{active=false;bc?.close();window.removeEventListener('focus',refresh);window.removeEventListener('storage',sync)};
 },[]);
 async function change(fn:(a:Attempt[])=>Attempt[]){
  try{if(!repo.current)throw Error();const a=await repo.current.transact(fn);setAttempts(a);setError('');syncSessions(a);channel.current?.postMessage('changed');return true}
  catch{setError('Não foi possível salvar. Nenhum sucesso de gravação confirmado.');return false}
 }
 function preferences(p:Prefs){try{localStorage.setItem(namespace+'prefs',JSON.stringify(p));setPrefs(p);setError('')}catch{setError('Preferências não foram salvas.');}}
 function save(key:string,s:Session|undefined){
  const next={...sessionRef.current};if(s)next[key]=s;else delete next[key];persistSessions(next);
 }
 function start(key:string,items:Item[],kind:Kind,recovery=false){items=items.filter(i=>curriculum.items.has(i.id));if(!items.length)return; if(!sessionRef.current[key])save(key,{kind,ids:items.map(i=>i.id),index:0,recovery,completed:{},draft:newDraft(items[0].id)});}
 function markRead(id:string){setLast(id);try{localStorage.setItem(namespace+'last',JSON.stringify(id))}catch{setError('Posição não salva.')}}
 return {attempts,ready,error,sessionNotice,prefs,preferences,sessions,save,start,last,markRead,change,record:(a:Attempt)=>change(current=>current.some(x=>x.submissionId===a.submissionId)?current:[...current,a])};
}
export type Study=ReturnType<typeof useStudy>;
