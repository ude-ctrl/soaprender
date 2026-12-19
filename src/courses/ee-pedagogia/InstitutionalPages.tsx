import { useState } from 'react';
import { Download, Upload, RotateCcw, ArrowRight, BookOpen } from 'lucide-react';
import { Confirm } from '../../components/Settings';
import { Personalization } from '../../components/Personalization';
import { PreferenceFields } from '../../components/VisualControls';
import { Editorial, safeUrl } from '../../components/Content';
import { catalog, labels, type Item } from './catalog';
import { makeBackup, parseBackup, type Attempt } from './state';
import type { Study } from './useStudy';

export function PedSettings({study,onCourses}:{study:Study;onCourses:()=>void}){
 const [imported,setImported]=useState<Attempt[]|null>(null),[reset,setReset]=useState(false),[scope,setScope]=useState('all'),[message,setMessage]=useState('');
 function download(){const url=URL.createObjectURL(new Blob([JSON.stringify(makeBackup(study.attempts),null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='soaprender-ee-pedagogia-backup.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
 return <><header className="page-heading"><h1>Configurações</h1></header><Personalization/>
 <section className="panel preferences"><h2>Comportamento da prática</h2><details className="advanced"><summary>Preferências de estudo e acessibilidade</summary><PreferenceFields group="behavior"/></details></section>
 <section className="panel preferences"><h2>Dados locais</h2><p>Exporte um backup do histórico deste curso; as preferências e sessões permanecem neste navegador.</p><div className="actions"><button disabled={!study.ready} onClick={download}><Download size={17}/> Exportar progresso</button><label className="file-button"><Upload size={17}/> Importar progresso<input className="sr-only" aria-label="Importar progresso" type="file" accept=".json,application/json" onChange={async e=>{const f=e.target.files?.[0];e.target.value='';if(!f)return;try{setImported(parseBackup(await f.text()).attempts);setMessage('')}catch{setMessage('Arquivo inválido ou incompatível com este curso. Nenhum dado alterado.')}}}/></label></div>
 {message&&<p role="status">{message}</p>}
 <div className="actions"><label className="ped-reset-scope">Escopo do reset <select value={scope} onChange={e=>setScope(e.target.value)}><option value="all">Curso inteiro</option>{[...catalog.units.values()].map(u=><option key={u.topico_id} value={u.topico_id}>{u.titulo}</option>)}</select></label><button className="danger" disabled={!study.ready} onClick={()=>setReset(true)}><RotateCcw size={17}/> {scope==='all'?'Reset geral':'Reset da unidade'}</button></div>
 </section>
 <section className="panel preferences"><h2>Cursos</h2><button onClick={onCourses}><BookOpen size={17}/> Voltar aos cursos</button></section>
 {imported&&<Confirm title="Importar progresso?" action="Substituir" onCancel={()=>setImported(null)} onConfirm={async()=>{if(!await study.change(()=>imported))return false;setMessage('Progresso importado.');return true}}>O backup substituirá apenas o histórico de EE-PEDAGOGIA. Geografia e preferências não serão modificadas.</Confirm>}
 {reset&&<Confirm title="Zerar progresso de Pedagogia?" action="Zerar progresso" onCancel={()=>setReset(false)} onConfirm={async()=>{if(!await study.change(a=>scope==='all'?[]:a.filter(x=>catalog.items.get(x.itemId)?.unit.topico_id!==scope)))return false;setMessage('Histórico apagado.');return true}}>Somente as tentativas e revisões do escopo escolhido serão apagadas. Geografia permanece intacta.</Confirm>}
 </>
}
function correct(a:Attempt){const i=catalog.items.get(a.itemId);return a.kind!=='card'&&i?.kind!=='card'&&a.choice===i?.data.gabarito}
export function PedPerformance({study}:{study:Study}){
 const q=study.attempts.filter(a=>a.kind==='question'),v=study.attempts.filter(a=>a.kind==='vf'),c=study.attempts.filter(a=>a.kind==='card');
 return <section className="standard-page ped-vf-panel"><h2>Indicadores por modalidade</h2><dl className="performance-metrics">
 <div><dt>Questões · histórico</dt><dd>{q.length}</dd><small>{q.filter(correct).length} acertos · {q.length-q.filter(correct).length} erros</small></div>
 <div><dt>Flashcards</dt><dd>{c.length}</dd><small>Autoavaliações</small></div>
 <div><dt>V/F · histórico</dt><dd>{v.length}</dd><small>{v.filter(correct).length} acertos · {v.length-v.filter(correct).length} erros</small></div>
 <div><dt>Acurácia V/F</dt><dd>{v.length?Math.round(100*v.filter(correct).length/v.length)+'%':'—'}</dd><small>Sem XP ou agendamento automático.</small></div></dl>
 <h2>Histórico</h2><ul className="performance-list ped-history">{[...study.attempts].reverse().map(a=><li key={a.submissionId}><div><strong>{a.itemId} · {labels[a.kind]}</strong><p className="muted">{new Date(a.at).toLocaleString('pt-BR')} · {a.kind==='vf'?(a.choice?'Verdadeiro':'Falso'):a.rating}</p></div></li>)}</ul>{!study.attempts.length&&<p className="muted">Nenhuma tentativa registrada.</p>}</section>
}
export function VFErrors({study,recover,onSelect}:{study:Study;recover:(i:Item)=>void;onSelect:()=>void}){
 const latest=new Map([...study.attempts].filter(a=>a.kind==='vf').sort((a,b)=>a.at-b.at).map(a=>[a.itemId,a]));
 const errors=[...latest.values()].filter(a=>!correct(a));
 return <section className="panel review-list ped-vf-panel"><h2>V/F — Caderno de erros ({errors.length})</h2><p className="muted">Recuperação manual, sem agendamento automático.</p><button className="primary" onClick={onSelect}>Praticar V/F <ArrowRight size={17}/></button>
 {errors.length?<ul>{errors.map(a=>{const item=catalog.items.get(a.itemId)!;return item.kind==='vf'&&<li key={a.itemId}><button onClick={()=>recover(item)}><span><small>{item.unit.titulo}</small>{item.data.afirmacao}</span><ArrowRight size={16}/></button></li>})}</ul>:<p>Nenhum erro V/F pendente.</p>}</section>
}
export function PedExamGuide(){
 const r=catalog.bundle.status_referencia as {referencia:string;data_verificacao:string;observacao:string;fonte_tce:string;fonte_original:string;fonte_retificacao:string};
 return <section className="panel prose"><h2>Referência curricular histórica e provisória</h2><Editorial status="em_auditoria"/><p>{r.referencia}.</p><p>Verificação registrada pelo CA em {r.data_verificacao}. {r.observacao}</p><ul>{[['Ato localizado no TCE-MA',r.fonte_tce],['Cópia do edital',r.fonte_original],['Cópia da retificação',r.fonte_retificacao]].map(([name,url])=><li key={name}><a href={safeUrl(url)}>{name}</a></li>)}</ul><h2>Trilha do acervo</h2><ul>{catalog.disciplines.map(d=><li key={d.disciplina_id}>{d.nome} · {d.unidades.length} unidades</li>)}</ul></section>
}
