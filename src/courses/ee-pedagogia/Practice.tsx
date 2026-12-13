import {useEffect,useRef,useState} from 'react';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {ratings,schedule,reviewIndex} from '../../core/learning';
import {catalog,labels,type Kind} from './catalog';
import {newDraft,type Attempt,type Session} from './state';
import type {Study} from './useStudy';
export const ratingLabels={again:'Errei',hard:'Difícil',good:'Bom',easy:'Fácil'};
export function Practice({session,skey,study,go}:{session:Session;skey:string;study:Study;go:(s:string)=>void}){
 const i=catalog.items.get(session.ids[session.index])!,d=session.draft;
 const confirmed=study.attempts.find(a=>a.submissionId===d.submissionId),feedback=useRef<HTMLDivElement>(null),answer=useRef<HTMLDivElement>(null);
 const [busy,setBusy]=useState(false);
 const save=(delta:Partial<typeof d>)=>study.save(skey,{...session,draft:{...d,...delta}});
 useEffect(()=>{if(confirmed)feedback.current?.focus({preventScroll:true});else if(d.revealed)answer.current?.focus({preventScroll:true})},[confirmed?.submissionId,d.revealed]);
 const choice=confirmed&&'choice'in confirmed?confirmed.choice:d.choice;
 const correct=i.kind==='question'?i.data.gabarito:i.kind==='vf'?i.data.gabarito:null;
 const reviews=reviewIndex(study.attempts.filter(a=>a.kind!=='vf'));
 async function commit(rating?:typeof ratings[number]){
  if(confirmed||busy||!study.ready)return;
  const base={itemId:i.id,submissionId:d.submissionId,at:Date.now(),wasRecovery:session.recovery};
  let a:Attempt;
  if(i.kind==='card'&&rating&&d.revealed)a={...base,kind:'card',rating};
  else if(i.kind==='question'&&typeof choice==='string')a={...base,kind:'question',choice,rating:choice===correct?'good':'again',confidence:d.confidence};
  else if(i.kind==='vf'&&typeof choice==='boolean')a={...base,kind:'vf',choice};
  else return;
  setBusy(true);const ok=await study.record(a);setBusy(false);
  if(ok&&study.prefs.sound){try{const ctx=new AudioContext(),osc=ctx.createOscillator(),gain=ctx.createGain();gain.gain.value=.05;osc.frequency.value=520;osc.connect(gain).connect(ctx.destination);osc.start();osc.stop(ctx.currentTime+.13);osc.onended=()=>{void ctx.close()}}catch{/* optional */}}
 }
 function next(){if(!confirmed)return;if(session.index+1<session.ids.length){study.save(skey,{...session,index:session.index+1,draft:newDraft(session.ids[session.index+1])});window.scrollTo(0,0)}else{study.save(skey,undefined);go('review')}}
 return <div className="practice"><div className="pagehead"><div className="eyebrow">{i.unit.topico_id} · {labels[i.kind]} {session.index+1} de {session.ids.length}</div><h1>{i.unit.titulo}</h1><p className="muted">Em auditoria editorial · {i.kind==='question'?'Questão autoral no padrão FCC (não oficial)':i.kind==='vf'?'Recuperação complementar (não é formato oficial FCC)':'Recuperação ativa'}</p></div>
 <div className="toolbar"><button onClick={()=>go('select/'+i.kind)}>Trocar unidade</button><button onClick={()=>go('unit/'+i.unit.topico_id)}>Ver teoria</button></div>
 {i.kind==='card'?<><section className="panel flash"><div className="eyebrow">Pergunta</div><div className="practice-text"><Markdown remarkPlugins={[remarkGfm]}>{i.data.frente}</Markdown></div>{d.revealed||confirmed?<div ref={answer} tabIndex={-1} className="practice-text"><div className="line"/><div className="eyebrow">Resposta</div><Markdown remarkPlugins={[remarkGfm]}>{i.data.verso}</Markdown></div>:<button className="primary" onClick={()=>save({revealed:true})}>Revelar resposta</button>}</section>
 {(d.revealed||confirmed)&&<><h3>Como foi sua recuperação?</h3><div className="buttonrow">{ratings.map(r=>{const due=schedule(reviews.get(i.id),{itemId:i.id,at:Date.now(),rating:r}).due;return <button key={r} disabled={!!confirmed||busy||!study.ready} onClick={()=>void commit(r)}>{ratingLabels[r]}<small style={{display:'block'}}>{confirmed?'':new Date(due).toLocaleString('pt-BR')}</small></button>})}</div></>}
 {confirmed&&<div className="feedback" ref={feedback} role="status" tabIndex={-1}>Autoavaliação registrada.</div>}</>:<section className="panel">
 <div className="practice-text"><Markdown remarkPlugins={[remarkGfm]}>{i.kind==='question'?i.data.enunciado:i.data.afirmacao}</Markdown></div>
 {(i.kind==='question'?(['A','B','C','D','E'] as const):[true,false]).map(val=>{const checked=choice===val,excluded=d.excluded.includes(String(val)),label=typeof val==='boolean'?(val?'Verdadeiro':'Falso'):i.kind==='question'?i.data.alternativas[val]:'';return <div key={String(val)} className="optionrow"><button className={'option '+(confirmed?(val===correct?'correct':checked?'incorrect':''):'')} disabled={!!confirmed||excluded} aria-pressed={checked} onClick={()=>save({choice:val})}><span>{typeof val==='boolean'?(val?'V':'F'):val}</span><span>{label}{confirmed&&val===correct?' · Correta':confirmed&&checked?' · Sua resposta':''}</span></button>{i.kind==='question'&&!confirmed&&<button aria-label={(excluded?'Restaurar ':'Eliminar ')+val} onClick={()=>save({excluded:excluded?d.excluded.filter(x=>x!==val):[...d.excluded,String(val)],choice:choice===val?null:choice})}>{excluded?'↩':'×'}</button>}</div>})}
 {i.kind==='question'&&!confirmed&&<label>Confiança <select value={d.confidence} onChange={e=>save({confidence:e.target.value as typeof d.confidence})}><option value="know">Sei</option><option value="think">Acho que sei</option><option value="guess">Chute</option></select></label>}
 <div className="buttonrow"><button className="primary" disabled={choice===null||!!confirmed||busy||!study.ready} onClick={()=>void commit()}>Confirmar resposta</button></div>
 {confirmed&&<div className="feedback" role="status" ref={feedback} tabIndex={-1}><b>{choice===correct?'Resposta correta':'Resposta incorreta'}</b><p>Gabarito: {typeof correct==='boolean'?(correct?'Verdadeiro':'Falso'):correct}</p><Markdown remarkPlugins={[remarkGfm]}>{i.kind==='question'?i.data.justificativa_gabarito:i.data.explicacao}</Markdown>{i.kind==='question'&&<details><summary>Analisar distratores</summary>{Object.entries(i.data.analise_distratores).map(([k,v])=><p key={k}><b>{k}. </b>{v}</p>)}</details>}</div>}
 </section>}
 <div className="buttonrow" style={{marginTop:16}}><button onClick={()=>go('select/'+i.kind)}>Suspender</button><button className="primary" onClick={next} disabled={!confirmed}>{session.index+1===session.ids.length?'Encerrar sessão':'Próximo item'}</button>{confirmed&&<button onClick={()=>study.save(skey,{...session,draft:newDraft(i.id)})}>Nova tentativa</button>}</div>
 </div>
}
export function kindFrom(s:string):Kind|undefined{return s==='question'||s==='card'||s==='vf'?s:undefined}
