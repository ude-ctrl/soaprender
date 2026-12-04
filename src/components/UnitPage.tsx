import { ArrowLeft, ArrowUpRight, Eye, FileText, Layers3, ListChecks, RotateCcw, Target, Type } from 'lucide-react';
import { createPortal } from 'react-dom';
import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { getStudyIndex } from '../content/studyIndex';
import { unitStart } from '../content/sections';
import { SectionMenu, jumpTo } from './SectionMenu';
import type { Item } from '../content/catalog';
import type { Unit } from '../content/schema';
import { useStudy } from '../store/study';
import { Editorial, Prose, Summary, Theory } from './Content';
import { useImmersion, usePreference } from './LayoutControls';
import { experimentKey } from '../store/experiment';
import { useVisual } from '../store/visual';
import { Confirm } from './Settings';

export function UnitPage({ unit, score, settingsHost, onBack, onPractice, immersive, onImmersion, intent }: {
  unit: Unit; score: number; settingsHost: HTMLDivElement | null; onBack: () => void; onPractice: (kind: Item['kind']) => void;
  immersive: boolean; onImmersion: (active: boolean) => void;
  intent?: { unitId: string; sectionId?: string; nonce: number } | null;
}) {
  const tabKey = experimentKey('reader-tab.' + unit.topico_id);
  const [tab, setTab] = useState<'theory' | 'summary'>(() => {
    try { return sessionStorage.getItem(tabKey) === 'summary' ? 'summary' : 'theory'; }
    catch { return 'theory'; }
  });
  useLayoutEffect(() => {
    try { sessionStorage.setItem(tabKey, tab); } catch { /* Optional reading checkpoint. */ }
  }, [tabKey, tab]);
  const [recallRevealed, setRecallRevealed] = useState(false);
  const [reset, setReset] = useState(false);
  const [right, setRight] = usePreference('reader-tools', false, [true, false]);
  const { settings: visual, change } = useVisual();
  const [compact, setCompact] = useState(() => window.matchMedia('(max-width: 1040px)').matches);
  const resetProgress = useStudy(state => state.reset);
  const { area, button } = useImmersion(immersive, onImmersion);
  const keyConcept = unit.sintese_fcc.conceitos_nucleares[0];
  const recall = unit.flashcards[0];
  const sections = getStudyIndex().sections.get(unit.topico_id) ?? [];
  const consumed = useRef<number | undefined>(undefined);
  const [notice, setNotice] = useState('');
  useLayoutEffect(() => {
    if (!intent || intent.unitId !== unit.topico_id || consumed.current === intent.nonce) return;
    if (tab !== 'theory') { setTab('theory'); return; }
    consumed.current = intent.nonce;
    const target = intent.sectionId ?? unitStart(unit.topico_id);
    if (!jumpTo(target)) { jumpTo(unitStart(unit.topico_id)); setNotice('Seção indisponível. Início da unidade aberto.'); }
    else setNotice('');
  }, [intent, tab, unit.topico_id]);

  useLayoutEffect(() => {
    const query = window.matchMedia('(max-width: 1040px)');
    const sync = () => setCompact(query.matches);
    query.addEventListener('change', sync);
    return () => query.removeEventListener('change', sync);
  }, []);

  const [mobileRight, setMobileRight] = useState(false);
  const showRight = compact ? mobileRight : right;

  function switchTab(next: 'theory' | 'summary') {
    setTab(next);
    window.scrollTo(0, 0);
  }

  const tools = <>
    <div className="reader-links">
      <button onClick={() => onPractice('card')}><Layers3 size={17} /> Flashcards <ArrowUpRight size={14} /></button>
      <button onClick={() => onPractice('question')}><ListChecks size={17} /> Questões <ArrowUpRight size={14} /></button>
    </div>
    <section className="reader-note"><h3><FileText size={19} /> Mapa da unidade</h3>
      <ul>{unit.edital_subtopicos.map(topic => <li key={topic}>{topic}</li>)}</ul>
    </section>
    {keyConcept && <div className="concept-note"><h3><Target size={20} /> Conceito-chave</h3><strong>{keyConcept.termo}</strong>
      <p>{keyConcept.definicao_precisa}</p></div>}
    {recall && <section className="reader-recall">
      <h3><Layers3 size={20} /> Fixe o conteúdo</h3>
      <div className="recall-card">
        <p>{recall.frente}</p>
        {recallRevealed && <Prose>{recall.verso}</Prose>}
        <button aria-expanded={recallRevealed} onClick={() => setRecallRevealed(!recallRevealed)}>
          <Eye size={18} /> {recallRevealed ? 'Ocultar resposta' : 'Ver resposta'}
        </button>
      </div>
    </section>}
  </>;

  const textSetting = <>
    <label className="type-control"><span><Type size={16} /> Tamanho do texto</span>
      <select value={visual.size} onChange={event => change('size', event.target.value)}>
        {Array.from({length: 9}, (_, i) => i + 16).map(n => <option key={n} value={n}>{n} px</option>)}
      </select>
    </label>
  </>;
  const settings = <>{textSetting}
    <button className="danger reader-reset" onClick={() => setReset(true)}><RotateCcw size={16} /> Reset desta unidade</button>
  </>;

  return <div ref={area} className="reader">
    <div className="reader-toolbar">
      <button className="back" onClick={onBack}><ArrowLeft size={17} /> Trilha</button>
      <div className="reader-primary-tools">
        <button aria-pressed={tab === 'theory'} onClick={() => switchTab('theory')}>Teoria</button>
        <button aria-pressed={tab === 'summary'} onClick={() => switchTab('summary')}>Síntese</button>
      </div>
      <div className="immerse-control">{tab === 'theory' && <SectionMenu sections={sections} variant={immersive ? 'immersive' : 'inline'} />}{(immersive || !settingsHost || compact) && <details name="reader-popover" className="reader-adjustments" onKeyDown={event => { if (event.key === 'Escape' && event.currentTarget.open) { event.preventDefault(); event.stopPropagation(); event.currentTarget.open = false; event.currentTarget.querySelector('summary')?.focus(); } }}><summary>Ajustes de leitura</summary><div>{immersive ? <>{textSetting}<div className="reader-links"><button onClick={() => onPractice('card')}>Flashcards</button><button onClick={() => onPractice('question')}>Questões</button></div></> : settings}</div></details>}{button}</div>
    </div>
    {settingsHost && !compact && !immersive && createPortal(<section className="reader-settings" aria-label="Ajustes de leitura">
      <h2>Ajustes de leitura</h2>
      {settings}
    </section>, settingsHost)}
    <div className={`reader-layout ${showRight ? 'with-tools' : ''}`}>
      <ReaderPanel title="Ferramentas" open={showRight} className="reader-tools" onToggle={() =>
        compact ? setMobileRight(!mobileRight) : setRight(!right)}>{tools}</ReaderPanel>
      <article className="reader-copy">
        <header className="page-heading reader-heading">
          <p className="eyebrow">{unit.topico_id} <span>·</span> {unit.tempo_leitura_min} min de leitura</p>
          <h1 id={unitStart(unit.topico_id)} tabIndex={-1}>{unit.titulo}</h1>
          <Editorial status={unit.status} />
          <p className="muted reader-domain">{score}% de domínio estimado</p>
          <details className="reader-subtopics"><summary>Subtópicos do edital</summary><ul className="reference-list">
            {unit.edital_subtopicos.map(topic => <li key={topic}>{topic}</li>)}</ul></details>
        </header>
        {notice && <p role="status" className="muted">{notice}</p>}
        <div>{tab === 'theory' ? <Theory unit={unit} /> : <Summary unit={unit} />}</div>
      </article>
    </div>
    {reset && <Confirm title="Zerar esta unidade?" action="Zerar unidade" onCancel={() => setReset(false)}
      onConfirm={() => resetProgress(unit.topico_id)}>
      As tentativas e as revisões desta unidade serão apagadas. O domínio e o XP serão recalculados.
    </Confirm>}
  </div>;
}

function ReaderPanel({ title, open, onToggle, className, children }: {
  title: string; open: boolean; onToggle: () => void; className: string; children: ReactNode;
}) {
  return <aside className={`reader-panel ${className}`} aria-label={title}>
    <button className="panel-toggle" aria-expanded={open} onClick={onToggle}>{title}<span aria-hidden="true">{open ? '−' : '+'}</span></button>
    {open && <div className="reader-panel-content">{children}</div>}
  </aside>;
}
