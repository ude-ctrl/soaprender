import { Guidance } from './components/Guidance';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, CalendarClock, ChartNoAxesCombined, BookOpen, ChevronRight, FileText, Flame, House, Layers3, ListChecks, Map, Moon, PanelLeftClose, PanelLeftOpen, Settings2, Sun, Zap } from 'lucide-react';
import { curriculum as catalog, type Item } from './content/catalog';
import { mastery, reviewIndex, reviewQueue, stats } from './engine/progress';
import { experimental } from './store/experiment';
import { useStudy } from './store/study';
import { useSessionCheckpoints, type Page } from './store/session';
import { Contours } from './components/EditorialArt';
import { UnitSearch } from './components/UnitSearch';
import { ExamGuide } from './components/Content';
import { IconButton, usePreference } from './components/LayoutControls';
import { StudyMap } from './components/Map';
import { Practice } from './components/Practice';
import { ReviewPage } from './components/ReviewPage';
import { FocusNavigation } from './components/FocusNavigation';
import { PersonalizationDialog } from './components/PersonalizationDialog';
import { VisualSettings } from './components/VisualControls';
import { useVisual } from './store/visual';
import { useViewCheckpoint } from './store/viewCheckpoint';
import { Settings } from './components/Settings';
import { PerformancePage, StudyHome } from './components/StudyOverview';
import { UnitPage } from './components/UnitPage';
import { PracticeSelector } from './components/PracticeSelector';

type NavTarget = Exclude<Page, 'unit'> | Item['kind'];
const navigation = [
  { page: 'home', label: 'Início', icon: House },
  { page: 'map', label: 'Trilha', icon: Map },
  { page: 'question', label: 'Questões FCC', icon: ListChecks },
  { page: 'review', label: 'Revisões', icon: CalendarClock },
  { page: 'card', label: 'Flashcards', icon: Layers3 },
  { page: 'performance', label: 'Desempenho', icon: ChartNoAxesCombined },
  { page: 'exam', label: 'Edital', icon: FileText },
  { page: 'settings', label: 'Ajustes', icon: Settings2 },
] as const;

export default function App() {
  const { progress, error, ready } = useStudy();
  const checkpoints = useSessionCheckpoints();
  const session = checkpoints.active;
  const { profile, select } = useVisual();
  const { previous, saveView } = useViewCheckpoint();
  const [page, setPage] = useState<Page>(() => session?.returnTo ?? previous?.page ?? 'home');
  const [discipline, setDiscipline] = useState(() => session?.discipline ?? previous?.discipline ?? 'CE-GEO');
  const [unitId, setUnitId] = useState(() => session?.unitId ?? previous?.unitId ?? '');
  const [now, setNow] = useState(Date.now);
  const [practiceSelection, setPracticeSelection] = useState<Item['kind'] | null>(null);
  const [collapsed, setCollapsed] = usePreference('navigation', false, [true, false]);
  const [immersive, setImmersive] = useState(previous?.immersive ?? false);
  const pendingScroll = useRef<number | null>(previous?.scrollY ?? null);
  const [readerIntent, setReaderIntent] = useState<{ unitId: string; sectionId?: string; nonce: number } | null>(null);
  const intentCounter = useRef(0);
  const reviews = useMemo(() => reviewIndex(progress.attempts), [progress.attempts]);
  const due = useMemo(() => reviewQueue(catalog.items.values(), reviews, now), [reviews, now]);
  const scores = useMemo(() => stats(progress.attempts, new Date(now)), [progress.attempts, now]);
  const unit = catalog.units.get(unitId);
  const activeUnit = session && catalog.items.get(session.itemIds[session.index] ?? session.itemIds[0])?.unit;

  useLayoutEffect(() => {
    document.documentElement.dataset.intensity = progress.intensity;
  }, [progress.appearance, progress.intensity]);
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 15_000);
    return () => window.clearInterval(timer);
  }, []);
  useLayoutEffect(() => {
    if (!ready || pendingScroll.current === null) return;
    window.scrollTo(0, pendingScroll.current);
    pendingScroll.current = null;
  });

  useEffect(() => {
    if (!ready) return;
    const save = () => saveView({ page, unitId, discipline, immersive, scrollY: window.scrollY });
    save();
    window.addEventListener('pagehide', save);
    return () => window.removeEventListener('pagehide', save);
  }, [ready, page, unitId, discipline, immersive, session, saveView]);

  function go(next: Page, position = 0) {
    pendingScroll.current = position;
    setReaderIntent(null);
    checkpoints.suspend();
    setImmersive(immersive && (next === 'unit' || next === 'review'));
    setPage(next);
    setNow(Date.now());
    if (!position) window.scrollTo(0, 0);
  }

  function openUnit(id: string, sectionId?: string) {
    const target = catalog.units.get(id);
    if (!target) return;
    pendingScroll.current = null;
    checkpoints.suspend();
    setDiscipline(target.disciplina_id);
    setUnitId(id);
    setPage('unit');
    setNow(Date.now());
    setReaderIntent({ unitId: id, sectionId, nonce: ++intentCounter.current });
  }

  function openDiscipline(id: string) {
    if (page === 'map') { setDiscipline(id); return; }
    setDiscipline(id);
    go('map');
  }

  function start(items: Item[], recovery: boolean) {
    checkpoints.start(items, recovery, { returnTo: page, scrollY: session?.scrollY ?? window.scrollY, unitId, discipline });
    pendingScroll.current = 0;
  }

  function resumeTheory() {
    const target = activeUnit || unit || catalog.bundle.unidades[0];
    if (page === 'unit' && target.topico_id === unitId) {
      if (session) go('unit', session.scrollY);
      return;
    }
    openUnit(target.topico_id);
  }

  function practiceUnit(kind: Item['kind'], target = unit) {
    if (!target) return;
    const items = [...catalog.items.values()].filter(item => item.unit === target && item.kind === kind);
    const dueIds = new Set(due.map(item => item.id));
    items.sort((a, b) => Number(dueIds.has(b.id)) - Number(dueIds.has(a.id)));
    start(items, false);
  }

  const last = progress.attempts.at(-1);
  const recentUnit = last && catalog.items.get(last.itemId)?.unit;
  const suggestedUnit = activeUnit || unit || recentUnit || catalog.bundle.unidades[0];
  const suggestionLabel = activeUnit ? 'Unidade da sessão' : unit ? 'Última unidade aberta' :
    recentUnit ? 'Última unidade praticada' : 'Unidade sugerida';

  function openNavigation(target: NavTarget) {
    if (target === 'question' || target === 'card') setPracticeSelection(target);
    else go(target);
  }

  function openFocusNavigation(target: 'question' | 'card' | 'review') {
    if (target === 'review') go('review');
    else practiceUnit(target, suggestedUnit);
  }

  const focusPractice = session && progress.intensity === 'focus';
  const exitSession = () => { if (session) go(session.returnTo, session.scrollY); };
  const section = navigation.find(item => item.page === page)?.label ?? 'Unidade de estudo';
  const reading = page === 'unit' && !session;
  const sessionType = session && catalog.items.get(session.itemIds[session.index] ?? session.itemIds[0])?.kind;
  const disciplineName = unit && catalog.disciplines.find(d => d.disciplina_id === unit.disciplina_id)?.nome;

  if (!ready) return <main className="site-main"><p role="status">Carregando seu progresso…</p></main>;

  return <div className={`app-shell ${reading ? 'study-view reading-view' : session ? 'study-view' : ''} ${collapsed ? 'nav-collapsed' : ''} ${immersive ? 'is-immersive' : ''}`}>
    <VisualSettings />
    {practiceSelection && <PracticeSelector kind={practiceSelection} suggested={suggestedUnit}
      suggestionLabel={suggestionLabel} dueCount={due.length} onDismiss={() => setPracticeSelection(null)}
      onStart={target => { setPracticeSelection(null); practiceUnit(practiceSelection, target); }}
      onReview={() => { setPracticeSelection(null); go('review'); }} />}
    <a href="#main-content" className="skip-link" onClick={event => { event.preventDefault(); document.getElementById('main-content')?.focus(); }}>Ir para o conteúdo</a>
    <aside className="site-sidebar">
      <button className="brand" onClick={() => go('home')} aria-label="SOaprender, início">
        <span className="brand-mark"><BookOpen size={34} strokeWidth={1.45} /></span><span className="brand-name">SOaprender</span>
      </button>
      <IconButton className="nav-toggle" label={collapsed ? 'Expandir menu lateral' : 'Recolher menu lateral'}
        icon={collapsed ? PanelLeftOpen : PanelLeftClose} aria-expanded={!collapsed} aria-controls="site-navigation"
        onClick={() => setCollapsed(!collapsed)} />
      <nav id="site-navigation" className="navigation" aria-label="Navegação principal">
        {navigation.map(({ page: target, label, icon: Icon }) => <button key={target} className={`nav-${target}`}
          aria-label={label} aria-current={(session ? target === (session.recovery ? 'review' : sessionType) :
            page === target || (target === 'map' && page === 'unit')) ? 'page' : undefined}
          onClick={() => openNavigation(target)}><Icon size={19} /><span className="nav-label">{label}</span>
          {target === 'review' && due.length > 0 && <span className="nav-count" aria-hidden="true">{due.length}</span>}
          <span className="nav-tip" aria-hidden="true">{label}</span>
        </button>)}
        {!experimental && <button className="nav-courses" aria-label="Cursos" onClick={()=>location.assign('./cursos/')}>
          <BookOpen size={19}/><span className="nav-label">Cursos</span><span className="nav-tip" aria-hidden="true">Cursos</span>
        </button>}
      </nav>
      <Contours />
      <p className="sidebar-exam"><span>SEDUC–MA</span><small>Professor de Geografia</small></p>
    </aside>
    <div className="app-workspace">
      <header className="topbar">
        <div className="topbar-inner">
          <button className="brand mobile-brand" onClick={() => go('home')} aria-label="SOaprender, início">
            <span className="brand-mark"><BookOpen size={24} strokeWidth={1.5} /></span><span className="brand-name">SOaprender</span>
          </button>
          <div className="topbar-section">
            <strong>{reading && disciplineName ? disciplineName : 'SEDUC–MA / FCC'}</strong>
            <ChevronRight size={15} aria-hidden="true" />
            <span>{reading ? unit?.topico_id : session ? session.recovery ? 'Sessão de revisão' : sessionType === 'card' ? 'Flashcards' : 'Questões FCC'
              : page === 'home' ? 'Professor de Geografia' : section}</span>
          </div>
          <UnitSearch onSelect={openUnit} disabled={Boolean(session)} />
          <div className="top-controls">
            {!focusPractice && <div className="hud">
              <span title={`${scores.streak} dias de prática consecutiva`}><Flame size={16} /> {scores.streak}</span>
              <span className="xp" title={`Nível ${scores.level}`}><Zap size={16} /> {scores.xp} XP</span>
            </div>}
            <PersonalizationDialog reading={reading} />
            <IconButton label={profile === 'dark' ? 'Usar aparência clara' : 'Usar aparência escura'}
              icon={profile === 'dark' ? Sun : Moon} onClick={() => void select(profile === 'dark' ? 'standard' : 'dark')} />
            <IconButton className="mobile-settings" label="Abrir ajustes" icon={Settings2} onClick={() => go('settings')} />
          </div>
        </div>
      </header>
      <main id="main-content" tabIndex={-1} className={reading ? 'site-main reader-main' : session ? 'site-main practice-main' : 'site-main'}>
        {experimental && <p className="environment-note">Edição experimental <span>· DE v1.4</span></p>}
        {immersive && <FocusNavigation onTheory={resumeTheory}
          onSelect={openFocusNavigation} />}
        {session && <p className="search-session-note muted">Saia da sessão para buscar conteúdo.</p>}
        {(error || checkpoints.error) && <p className="storage-error" role="alert">{error || checkpoints.error}</p>}
        {page === 'unit' && unit && <div hidden={Boolean(session)}><UnitPage key={unitId} unit={unit}
          score={mastery(unit, reviews)} onBack={() => go('map')} onPractice={practiceUnit} onUnit={openUnit}
          immersive={!session && immersive} onImmersion={setImmersive} intent={readerIntent} /></div>}
        {page === 'review' && <div className="standard-page" hidden={Boolean(session)}>
          <ReviewPage immersive={!session && immersive} onImmersion={setImmersive} due={due} reviews={reviews} onPractice={items => start(items, true)} />
        </div>}
        {session ? <>
          <button className="back session-exit" onClick={exitSession}><ArrowLeft size={17} /> Sair da sessão</button>
          <Practice session={session} attempts={progress.attempts} reviews={reviews} onEdit={change => checkpoints.edit(session, change)} onExit={exitSession}
            immersive={immersive} onImmersion={setImmersive} />
        </> : page === 'settings' ? <div className="standard-page"><Settings /><button className="guidance-mobile" onClick={()=>go('exam')}>Edital e orientação ao candidato</button></div> :
          page === 'exam' ? <div className="standard-page"><header className="page-heading"><h1>Edital e estratégia</h1></header><Guidance course="GEO" attempts={progress.attempts} /><ExamGuide /></div> :
          page === 'performance' ? <PerformancePage reviews={reviews} attempts={progress.attempts} onDiscipline={openDiscipline} /> :
          page === 'map' ? <StudyMap reviews={reviews} disciplineId={discipline} onDiscipline={openDiscipline} onUnit={openUnit} /> :
          page === 'home' ? <StudyHome reviews={reviews} due={due} attempts={progress.attempts} onUnit={openUnit}
            onDiscipline={openDiscipline} onPractice={openNavigation} onReview={() => go('review')} onMap={() => go('map')} onPerformance={() => go('performance')} /> : null}
      </main>
    </div>
  </div>;
}
