import { useRef, useState, useEffect } from 'react';
import { ArrowRight, BookOpen, CheckCircle2, CircleAlert, Undo2, X } from 'lucide-react';
import { Prompt } from '../../components/Practice';
import { useImmersion, IconButton } from '../../components/LayoutControls';
import { Editorial, Prose } from '../../components/Content';
import { useCourseUI } from '../../components/courseUI';
import { useVisual } from '../../store/visual';
import { studySound } from '../../components/studySound';
import { reviewIndex } from '../../core/learning';
import type { StudyAttempt } from '../../engine/progress';
import type { Letter } from '../../content/schema';
import { catalog as original, curriculum as catalog, reviewedIds } from './catalog';
import { caRevision } from '../../content/ca003';
import { newDraft, type Session, type Attempt } from './state';
import type { Study } from './useStudy';

export function InstitutionalPractice({session,skey,study,onExit,immersive,onImmersion}:{
 session:Session;skey:string;study:Study;onExit:()=>void;immersive:boolean;onImmersion:(v:boolean)=>void;
}){
 const id=session.ids[session.index];
 const item=catalog.items.get(id);
 const revision=reviewedIds.has(id)?caRevision:undefined;
 const total=session.ids.filter(i=>catalog.items.has(i)).length;
 const ordinal=session.ids.slice(0,session.index+1).filter(i=>catalog.items.has(i)).length;
 const {catalog:ui}=useCourseUI();
 const {area,button}=useImmersion(immersive,onImmersion);
 const d=session.draft;
 const confirmed=study.attempts.find(a=>a.submissionId===d.submissionId&&a.itemId===id&&a.kind===session.kind);
 const [completedSubmission,setCompletedSubmission]=useState<string>();
 const complete=completedSubmission===d.submissionId&&(!!confirmed||!item);
 const revealTime=useRef({id:d.submissionId,at:Date.now()});
 if(revealTime.current.id!==d.submissionId)revealTime.current={id:d.submissionId,at:Date.now()};
 const reviews=reviewIndex(study.attempts.filter(a=>a.kind!=='vf'));
 const save=(delta:Partial<typeof d>)=>study.save(skey,{...session,draft:{...d,...delta,editorialRevision:revision}});
 function next(){
  if(item&&!confirmed)return;
  if(session.index+1<session.ids.length){
   const completed=session.completed!==undefined&&confirmed?{...session.completed,[session.index]:confirmed.submissionId}:session.completed;
   study.save(skey,{...session,completed,index:session.index+1,draft:newDraft(session.ids[session.index+1])});window.scrollTo(0,0)}
  else{setCompletedSubmission(d.submissionId);onImmersion(false);window.scrollTo(0,0)}
 }
 if(complete){return <section className="panel session-end"><CheckCircle2 size={30}/><h2>Sessão concluída</h2><p>{total} itens praticados.</p><button className="primary" onClick={()=>{study.save(skey,undefined);onExit()}}>Voltar</button></section>}
 if(!item)return <section className="panel prose"><h2>Item transferido para orientação</h2>
 <p>Consulte Edital → Orientação ao candidato. O histórico permanece disponível.</p>
 <button className="primary" onClick={next}>Continuar sessão</button></section>;
 if(item.kind==='vf')return <div className="practice-shell" ref={area}><VFPrompt key={d.submissionId} item={item} draft={d} result={confirmed?.kind==='vf'?confirmed:undefined} ready={study.ready} ordinal={ordinal} total={total} immersionControl={button} save={save} record={choice=>study.record({itemId:item.id,submissionId:d.submissionId,at:Date.now(),wasRecovery:session.recovery,kind:'vf',choice})} next={next}/></div>;
 const current=ui.items.get(item.id)!;
 const previous=original.items.get(item.id)!;
 const historical=Boolean(confirmed&&revision&&confirmed.editorialRevision!==revision);
 const display=historical?{...current,data:previous.data} as typeof current:current;
 if(study.ready&&!confirmed&&revision&&d.editorialRevision!==revision&&(d.choice!==null||d.revealed||d.excluded.length))
   return <section className="panel prose"><h2>Este item foi revisado</h2>
    <p>Seu rascunho anterior foi preservado. Confira-o antes de iniciar a versão corrigida.</p>
    {typeof d.choice==='string'&&previous.kind==='question'&&<p>Escolha original {d.choice}: {previous.data.alternativas[d.choice]}</p>}
    {d.excluded.length>0&&<p>Alternativas eliminadas: {d.excluded.join(', ')}</p>}
    {d.revealed&&<p>A resposta do cartão anterior já havia sido revelada.</p>}
    <button className="primary" onClick={()=>save(newDraft(id))}>Iniciar versão revisada</button></section>;
 const result=confirmed && confirmed.kind!=='vf'? confirmed:undefined;
 return <div className="practice-shell" ref={area}><Prompt key={d.submissionId} item={display} historical={historical} ordinal={ordinal} total={total} arena={false} combo={0} recovery={session.recovery} previousReview={reviews.get(item.id)} immersionControl={button}
 draft={{answer:typeof d.choice==='string'?d.choice:null,excluded:d.excluded.filter((l):l is Letter=>['A','B','C','D','E'].includes(l)),confidence:d.confidence,revealedAt:d.revealed?revealTime.current.at:undefined}}
 submissionId={d.submissionId} result={result} disabled={!study.ready}
 recordOverride={async(a:StudyAttempt)=>{
   const base={editorialRevision:revision,itemId:item.id,submissionId:d.submissionId,at:a.at,wasRecovery:session.recovery} as const;
   if(item.kind==='card'&&d.revealed)return study.record({...base,kind:'card',rating:a.rating});
   if(item.kind==='question'&&a.choice)return study.record({...base,kind:'question',choice:a.choice,rating:a.choice===item.data.gabarito?'good':'again',confidence:a.confidence});
   return false;
 }}
 onDraft={patch=>save({...('answer'in patch?{choice:patch.answer??null}:{}),...('excluded'in patch?{excluded:patch.excluded??[]}:{}),...('confidence'in patch?{confidence:patch.confidence??'think'}:{}),...('revealedAt'in patch?{revealed:patch.revealedAt!==undefined}:{})})} onNext={next}/></div>
}
function VFPrompt({item,draft,result,ready,ordinal,total,immersionControl,save,record,next}:{
 item:Extract<import('./catalog').Item,{kind:'vf'}>;draft:Session['draft'];result?:Extract<Attempt,{kind:'vf'}>;ready:boolean;ordinal:number;total:number;immersionControl:React.ReactNode;save:(p:Partial<Session['draft']>)=>void;record:(v:boolean)=>Promise<boolean>;next:()=>void;
}){
 const [saving,setSaving]=useState(false),[show,setShow]=useState(true);
 const submitLock=useRef(false),heading=useRef<HTMLHeadingElement>(null),feedback=useRef<HTMLButtonElement>(null);
 const {settings}=useVisual();
 const selected=result?.choice??draft.choice;
 const success=result&&result.choice===item.data.gabarito;
 useEffect(()=>{heading.current?.focus({preventScroll:true})},[]);
 useEffect(()=>{if(result)feedback.current?.focus({preventScroll:false})},[result]);
 async function confirm(){if(submitLock.current||result||typeof selected!=='boolean'||!ready)return;submitLock.current=true;setSaving(true);try{if(await record(selected)&&settings.sound==='on')studySound(selected===item.data.gabarito,Number(settings.volume))}finally{setSaving(false);submitLock.current=false}}
 return <>
  <header className="practice-toolbar"><div className="practice-heading"><p className="eyebrow">Verdadeiro ou falso</p><h1>Questão {ordinal} de {total}</h1><p>{item.unit.titulo}</p></div><div className="practice-tools"><div className="practice-meta"><div className="immerse-control">{immersionControl}</div></div><progress className="session-progress" value={ordinal-(result?0:1)} max={total} aria-label="Exercícios V/F respondidos nesta sessão"/></div></header>
  <div className={`practice-layout question-layout ${result?'practice-has-aside':''}`}><div className="practice-column"><section className="practice question-sheet"><div className="practice-context"><p className="eyebrow">Prática V/F · recuperação manual</p><Editorial status={item.unit.status}/></div><h2 className="prompt-title" ref={heading} tabIndex={-1}>{item.data.afirmacao}</h2>
  <fieldset className="options"><legend className="sr-only">Escolha verdadeiro ou falso</legend>{([true,false] as const).map(v=>{const label=v?'Verdadeiro':'Falso',correct=!!result&&v===item.data.gabarito,wrong=!!result&&v===selected&&!correct;return <div className={`option-row ${correct?'correct':wrong?'wrong':''}`} key={String(v)}><label className="option"><input type="radio" name={item.id} value={String(v)} checked={selected===v} disabled={!!result||saving} onChange={()=>save({choice:v})}/><span className="letter">{v?'V':'F'}</span><span className="option-text">{label}</span>{correct&&<CheckCircle2 size={18}/>} {wrong&&<CircleAlert size={18}/>}</label></div>})}</fieldset>
  {result?<div className="next-action"><button className="primary" onClick={next}>{ordinal===total?'Ver resultado':'Próximo item'} <ArrowRight size={17}/></button></div>:<div className="answer-controls"><button className="primary" disabled={typeof selected!=='boolean'||saving||!ready} onClick={()=>void confirm()}>Confirmar resposta <ArrowRight size={16}/></button></div>}
  </section></div>
  {result&&<aside className="practice-feedback" aria-label="Feedback V/F" data-result={success?'correct':'incorrect'}><button ref={feedback} className="panel-toggle" aria-expanded={show} onClick={()=>setShow(!show)}>{success?<CheckCircle2 size={18}/>:<CircleAlert size={18}/>}<span>{success?'Resposta correta':'Revise esta resposta'}</span><span aria-hidden="true">{show?'−':'+'}</span></button>{show&&<div className="feedback-copy"><h2><BookOpen size={21}/> Gabarito {item.data.gabarito?'Verdadeiro':'Falso'}</h2><Prose>{item.data.explicacao}</Prose><p className="muted">V/F: recuperação manual, sem XP ou agendamento automático.</p></div>}</aside>}
  </div>
 </>
}
