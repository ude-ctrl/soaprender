import { Guidance } from '../../components/Guidance';
import {useEffect,useLayoutEffect,useMemo,useRef,useState} from 'react';
import {ArrowLeft,BookOpen,CalendarClock,ChartNoAxesCombined,ChevronRight,FileText,Flame,House,Layers3,ListChecks,Map,Moon,PanelLeftClose,PanelLeftOpen,Settings2,Sun,Zap,ArrowRight} from 'lucide-react';
import {CourseUIContext,useCourseUI} from '../../components/courseUI';
import {VisualContext,useVisual} from '../../store/visual';
import {VisualSettings} from '../../components/VisualControls';
import {IconButton,usePreference} from '../../components/LayoutControls';
import {PersonalizationDialog} from '../../components/PersonalizationDialog';
import {UnitSearch} from '../../components/UnitSearch';
import {StudyHome,PerformancePage} from '../../components/StudyOverview';
import {StudyMap} from '../../components/Map';
import {UnitPage} from '../../components/UnitPage';
import {ReviewPage} from '../../components/ReviewPage';
import {FocusNavigation} from '../../components/FocusNavigation';
import {PracticeSelector} from '../../components/PracticeSelector';
import {mastery,reviewIndex,reviewQueue,stats} from '../../core/learning';
import type {Item as UIItem} from '../../content/catalog';
import type {Unit as UIUnit} from '../../content/schema';
import {curriculum as catalog,list,type Kind,type Item} from './catalog';
import {namespace} from './state';
import {useStudy,type Study} from './useStudy';
import {courseUI,usePedVisual} from './ui';
import {InstitutionalPractice} from './InstitutionalPractice';
import {PedSettings,PedPerformance,PedExamGuide,VFErrors} from './InstitutionalPages';
export const prefix='#/ee-pedagogia/';
const navigation=[
 {page:'home',label:'Início',icon:House},
 {page:'map',label:'Trilha',icon:Map},
 {page:'question',label:'Questões FCC',icon:ListChecks},
 {page:'review',label:'Revisões',icon:CalendarClock},
 {page:'card',label:'Flashcards',icon:Layers3},
 {page:'vf',label:'Verdadeiro ou falso',icon:ListChecks},
 {page:'performance',label:'Desempenho',icon:ChartNoAxesCombined},
 {page:'exam',label:'Edital',icon:FileText},
 {page:'settings',label:'Ajustes',icon:Settings2},
 {page:'courses',label:'Cursos',icon:BookOpen},
] as const;
type Nav=typeof navigation[number]['page'];
const kindFrom=(s:string):Kind|undefined=>s==='question'||s==='card'||s==='vf'?s:undefined;
function route(path:string){location.hash=prefix+path}
function resetScope(study:Study,unitId:string){return study.change(a=>a.filter(x=>catalog.items.get(x.itemId)?.unit.topico_id!==unitId))}
export function InstitutionalApp({hash}:{hash:string}){
 const study=useStudy(),visual=usePedVisual(study.prefs);
 const context=useMemo(()=>courseUI(id=>resetScope(study,id)),[study.change]);
 return <CourseUIContext.Provider value={context}><VisualContext.Provider value={visual}><VisualSettings/><CourseLayout hash={hash} study={study}/></VisualContext.Provider></CourseUIContext.Provider>
}
function CourseLayout({hash,study}:{hash:string;study:Study}){
 const {catalog:ui,name,RailArt}=useCourseUI(), {profile,select}=useVisual();
 const path=hash.slice(prefix.length),parts=path.split('/');
 const unit=ui.units.get(parts[1]??'');
 const reading=parts[0]==='unit'&&!!unit;
 const kind=kindFrom(parts[1]??'');
 const key=parts[0]==='recover'?'recover:'+parts[1]:kind+':'+parts[2];
 const active=parts[0]==='practice'&&kind&&catalog.units.has(parts[2])||parts[0]==='recover'&&catalog.items.has(parts[1]);
 const session=active?study.sessions[key]:undefined;
 const page=reading?'map':active?(parts[0]==='recover'?'review':kind):path==='trail'?'map':path==='progress'?'performance':path==='review'||path==='settings'||path==='exam'?path:'home';
 const [discipline,setDiscipline]=useState(()=>catalog.units.get(study.last)?.disciplina_id??'CE-PED');
 const [collapsed,setCollapsed]=usePreference('navigation',false,[true,false]);
 const [immersive,setImmersive]=useState(()=>{try{return sessionStorage.getItem(namespace+'immersive')==='true'}catch{return false}});
 useEffect(()=>{try{sessionStorage.setItem(namespace+'immersive',String(immersive))}catch{}},[immersive]);
 const [now,setNow]=useState(Date.now);
 const [intent,setIntent]=useState<{unitId:string;sectionId?:string;nonce:number}|null>(null);
 const nonce=useRef(0),previousPath=useRef(path);
 const learning=useMemo(()=>study.attempts.filter(a=>a.kind!=='vf'),[study.attempts]);
 const reviews=useMemo(()=>reviewIndex(learning),[learning]);
 const due=useMemo(()=>reviewQueue(ui.items.values(),reviews,now),[ui,reviews,now]);
 const scores=useMemo(()=>stats(learning,new Date(now)),[learning,now]);
 const suggested=ui.units.get(study.last)||unit||ui.bundle.unidades[0];
 const selection=parts[0]==='select'?kind:undefined;
 const eligible=selection==='vf'?[...ui.units.values()].filter(u=>catalog.units.get(u.topico_id)?.arcade_vf?.length):[...ui.units.values()];
 const selected=eligible.find(u=>u.topico_id===suggested.topico_id)??eligible[0];
 const lastRoute=useRef(''); const sessionReturn=useRef('');

 useEffect(()=>{const t=setInterval(()=>setNow(Date.now()),15000);return()=>clearInterval(t)},[]);
 useLayoutEffect(()=>{
  document.documentElement.dataset.course='ee-pedagogia';
  document.documentElement.dataset.intensity='focus';
  return()=>{delete document.documentElement.dataset.course;delete document.documentElement.dataset.intensity}
 },[]);
 useLayoutEffect(()=>{
  if(previousPath.current!==path){setNow(Date.now());previousPath.current=path;if(!reading)window.scrollTo(0,0)}
  if(!active&&!selection)lastRoute.current=path;
 },[path,reading,active,selection]);
 useEffect(()=>{
   if(!reading||!unit)return;
   study.markRead(unit.topico_id);setDiscipline(unit.disciplina_id);
   const scrollKey=namespace+'scroll:'+unit.topico_id;
   if(!intent||intent.unitId!==unit.topico_id){try{window.scrollTo(0,Number(sessionStorage.getItem(scrollKey)||0))}catch{}}
   const save=()=>{try{sessionStorage.setItem(scrollKey,String(window.scrollY))}catch{}};
   window.addEventListener('scroll',save,{passive:true});return()=>window.removeEventListener('scroll',save);
 },[reading,unit?.topico_id]);
 function go(p:string){setIntent(null);if(!p.startsWith('unit/')&&!p.startsWith('practice/')&&!p.startsWith('recover/')&&p!=='review')setImmersive(false);route(p)}
 function openUnit(id:string,sectionId?:string){
  if(!ui.units.has(id))return;setIntent({unitId:id,sectionId,nonce:++nonce.current});study.markRead(id);route('unit/'+id)
 }
 function chooseDiscipline(id:string){setDiscipline(id);if(path!=='trail')go('trail')}
 function open(k:Kind,u:UIUnit){
  const target=catalog.units.get(u.topico_id)!;const entries=list(target,k);if(!entries.length)return;
  const skey=k+':'+u.topico_id;
  sessionReturn.current=lastRoute.current;
  try{sessionStorage.setItem(namespace+'return:'+skey,sessionReturn.current)}catch{}
  study.start(skey,entries,k);study.markRead(u.topico_id);go('practice/'+k+'/'+u.topico_id)
 }
 function recover(item:Item){const skey='recover:'+item.id;try{sessionStorage.setItem(namespace+'return:'+skey,'review')}catch{};study.start(skey,[item],item.kind,true);go('recover/'+item.id)}
 function recoverGroup(items:UIItem[]){
  const first=items[0];if(!first)return;
  const skey='recover:'+first.id;
  const family=items.filter(i=>i.kind===first.kind).map(i=>catalog.items.get(i.id)!);
  try{sessionStorage.setItem(namespace+'return:'+skey,'review')}catch{}
  study.start(skey,family,first.kind,true);go('recover/'+first.id);
 }
 function openNav(t:Nav){if(t==='question'||t==='card'||t==='vf')go('select/'+t);else if(t==='courses'){try{sessionStorage.removeItem(namespace+'immersive')}catch{};if(import.meta.env.MODE==='pages')location.assign('../cursos/');else location.hash='#/'}else go(t==='home'?'':t==='map'?'trail':t==='performance'?'progress':t)}
 function exitSession(){let back='review';try{back=sessionStorage.getItem(namespace+'return:'+key)??'review'}catch{};go(back)}
 function onFocus(target:'question'|'card'|'review'){if(target==='review')go('review');else open(target,suggested)}
 function practiceUnit(k:Kind){if(unit)open(k,unit)}
 const section=navigation.find(n=>n.page===page)?.label??'Unidade de estudo';
 const disciplineName=reading&&ui.disciplines.find(d=>d.disciplina_id===unit.disciplina_id)?.nome;
 const sessionType=session?.kind;
 const invalid=path&&!reading&&!active&&!selection&&!['trail','review','progress','settings','exam'].includes(path);
 return <div className={`app-shell ${reading?'study-view reading-view':active?'study-view':''} ${collapsed?'nav-collapsed':''} ${immersive?'is-immersive':''}`}>
 {selection&&selected&&<PracticeSelector key={selection} kind={selection} suggested={selected} suggestionLabel={selected.topico_id===study.last?'Última unidade aberta':'Unidade sugerida'} dueCount={due.length} onDismiss={()=>go(lastRoute.current)} onStart={u=>open(selection,u)} onReview={()=>go('review')}/>}
 <a href="#main-content" className="skip-link" onClick={e=>{e.preventDefault();document.getElementById('main-content')?.focus()}}>Ir para o conteúdo</a>
 <aside className="site-sidebar">
  <button className="brand" onClick={()=>go('')} aria-label="SOaprender, início"><span className="brand-mark"><BookOpen size={34} strokeWidth={1.45}/></span><span className="brand-name">SOaprender</span></button>
  <IconButton className="nav-toggle" label={collapsed?'Expandir menu lateral':'Recolher menu lateral'} icon={collapsed?PanelLeftOpen:PanelLeftClose} aria-expanded={!collapsed} aria-controls="site-navigation" onClick={()=>setCollapsed(!collapsed)}/>
  <nav id="site-navigation" className="navigation" aria-label="Navegação principal">{navigation.map(({page:target,label,icon:Icon})=><button key={target} className={'nav-'+target} aria-label={label} aria-current={target===(session?.recovery?'review':sessionType??page)?'page':undefined} onClick={()=>openNav(target)}><Icon size={19}/><span className="nav-label">{label}</span>{target==='review'&&due.length>0&&<span className="nav-count" aria-hidden="true">{due.length}</span>}<span className="nav-tip" aria-hidden="true">{label}</span></button>)}</nav>
  <RailArt/><p className="sidebar-exam"><span>SEDUC–MA</span><small>EE-PEDAGOGIA</small></p>
 </aside>
 <div className="app-workspace">
  <header className="topbar"><div className="topbar-inner">
    <button className="brand mobile-brand" onClick={()=>go('')} aria-label="SOaprender, início"><span className="brand-mark"><BookOpen size={24} strokeWidth={1.5}/></span><span className="brand-name">SOaprender</span></button>
    <div className="topbar-section"><strong>{disciplineName||'SEDUC–MA / FCC'}</strong><ChevronRight size={15} aria-hidden="true"/><span>{reading?unit.topico_id:session?session.recovery?'Sessão de revisão':sessionType==='card'?'Flashcards':sessionType==='vf'?'V/F':'Questões FCC':page==='home'?'EE-PEDAGOGIA':section}</span></div>
    <UnitSearch onSelect={openUnit} disabled={Boolean(active)}/>
    <div className="top-controls">{!session&&<div className="hud"><span title={`${scores.streak} dias de prática consecutiva`}><Flame size={16}/> {scores.streak}</span><span className="xp" title={`Nível ${scores.level}`}><Zap size={16}/> {scores.xp} XP</span></div>}
     <PersonalizationDialog reading={reading}/><IconButton label={profile==='dark'?'Usar aparência clara':'Usar aparência escura'} icon={profile==='dark'?Sun:Moon} onClick={()=>void select(profile==='dark'?'standard':'dark')}/><IconButton className="mobile-settings" label="Abrir ajustes" icon={Settings2} onClick={()=>go('settings')}/>
    </div></div></header>
  <main id="main-content" tabIndex={-1} className={reading?'site-main reader-main':active?'site-main practice-main':'site-main'}>
    {immersive&&<FocusNavigation onTheory={()=>openUnit(suggested.topico_id)} onSelect={onFocus}/>}
    {active&&<p className="search-session-note muted">Saia da sessão para buscar conteúdo.</p>}
    {study.error&&<p className="storage-error" role="alert">{study.error}</p>}
     {study.sessionNotice&&<p role="status" className="muted">{study.sessionNotice}</p>}
    {reading&&unit?<UnitPage key={unit.topico_id} unit={unit} score={mastery(unit,reviews)} onBack={()=>go('trail')} onUnit={openUnit} onPractice={practiceUnit} immersive={immersive} onImmersion={setImmersive} intent={intent} vfAction={catalog.units.get(unit.topico_id)?.arcade_vf?.length?()=>open('vf',unit):undefined} extra={Boolean(catalog.units.get(unit.topico_id)?.arcade_vf?.length)&&<div className="unit-practice-actions"><button onClick={()=>open('vf',unit)}><ListChecks size={18}/><span>Verdadeiro ou falso<small>{catalog.units.get(unit.topico_id)?.arcade_vf?.length} da unidade</small></span></button></div>}/>:
     active?<><button className="back session-exit" onClick={exitSession}><ArrowLeft size={17}/> Sair da sessão</button>{session?<InstitutionalPractice key={key} session={session} skey={key} study={study} onExit={exitSession} immersive={immersive} onImmersion={setImmersive}/>:<section className="panel"><h1>Iniciar sessão</h1><button className="primary" onClick={()=>parts[0]==='recover'?recover(catalog.items.get(parts[1])!):open(kind!,ui.units.get(parts[2])!)}>Iniciar</button></section>}</>:
     path==='trail'?<StudyMap reviews={reviews} disciplineId={discipline} onDiscipline={chooseDiscipline} onUnit={openUnit}/>:
     path==='review'?<div className="standard-page"><ReviewPage immersive={immersive} onImmersion={setImmersive} due={due} reviews={reviews} onPractice={recoverGroup} extra={<VFErrors study={study} recover={recover} onSelect={()=>openNav('vf')}/>}/></div>:
     path==='progress'?<><PerformancePage reviews={reviews} attempts={learning} onDiscipline={chooseDiscipline}/><PedPerformance study={study}/></>:
     path==='settings'?<div className="standard-page"><PedSettings study={study} onCourses={()=>openNav('courses')}/><button className="guidance-mobile" onClick={()=>go('exam')}>Edital e orientação ao candidato</button></div>:
     path==='exam'?<div className="standard-page"><header className="page-heading"><h1>Edital e estratégia</h1></header><Guidance course="PED" attempts={learning}/><PedExamGuide/></div>:
     invalid?<section className="standard-page"><h1>Endereço inválido</h1><button onClick={()=>go('')}>Voltar ao início</button></section>:
     <><StudyHome reviews={reviews} due={due} attempts={learning} lastUnit={study.last} onUnit={openUnit} onDiscipline={chooseDiscipline} onPractice={openNav} onReview={()=>go('review')} onMap={()=>go('trail')} onPerformance={()=>go('progress')} onVF={()=>openNav('vf')}/></>}
  </main>
 </div>
 </div>
}
