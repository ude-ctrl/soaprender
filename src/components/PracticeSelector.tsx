import { ArrowRight, CalendarClock, ChevronDown, Layers3, ListChecks, X } from 'lucide-react';
import { useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { Item } from '../content/catalog';
import { useCourseUI } from './courseUI';
import type { Unit } from '../content/schema';

export function PracticeSelector({ kind, suggested, suggestionLabel, dueCount, onDismiss, onStart, onReview }: {
  kind: Item['kind'] | 'vf'; suggested: Unit; suggestionLabel: string; dueCount: number;
  onDismiss: () => void; onStart: (unit: Unit) => void; onReview: () => void;
}) {
  const { catalog, vfCount } = useCourseUI();
  const dialog = useRef<HTMLDialogElement>(null);
  const [choosing, setChoosing] = useState(false);
  const [disciplineId, setDisciplineId] = useState(suggested.disciplina_id);
  const [unitId, setUnitId] = useState(suggested.topico_id);
  const eligible = kind === 'vf' ? catalog.disciplines.filter(d => d.unidades.some(u => vfCount?.(u.id))) : catalog.disciplines;
  const discipline = eligible.find(item => item.disciplina_id === disciplineId) ?? eligible[0];
  const selected = catalog.units.get(unitId) ?? suggested;
  const count = kind === 'vf' ? vfCount?.(selected.topico_id) ?? 0 : kind === 'question' ? selected.questoes.length : selected.flashcards.length;
  const Icon = kind === 'card' ? Layers3 : ListChecks;
  const itemLabel = kind === 'vf' ? 'V/F' : kind === 'question' ? 'questões' : 'flashcards';
  useLayoutEffect(() => {
    if (dialog.current && !dialog.current.open) dialog.current.showModal();
  }, []);

  function close(action: () => void) {
    dialog.current?.close();
    action();
  }

  return createPortal(<dialog ref={dialog} className="panel practice-selector" aria-labelledby="practice-selector-title"
    onCancel={event => { event.preventDefault(); close(onDismiss); }}>
    <header className="practice-selector-head">
      <div><p className="eyebrow"><Icon size={16} /> {kind === 'vf' ? 'Verdadeiro ou falso' : kind === 'question' ? 'Questões FCC' : 'Flashcards'}</p>
        <h2 id="practice-selector-title">Personalizar sessão de estudo</h2></div>
      <button className="icon-button" aria-label="Fechar seleção de estudo" onClick={() => close(onDismiss)}><X size={19} /></button>
    </header>
    <section className="practice-selection-feature" aria-label="Unidade selecionada">
      <p className="eyebrow">{selected === suggested ? suggestionLabel : 'Unidade selecionada'}</p>
      <p className="muted">{discipline.nome}</p>
      <h3>{selected.titulo}</h3>
      <p className="muted">{selected.topico_id} · {count} {itemLabel}</p>
      <button className="primary" disabled={!count} onClick={() => close(() => onStart(selected))}>
        Iniciar prática <ArrowRight size={17} />
      </button>
    </section>
    <button className="practice-selection-toggle" aria-expanded={choosing} aria-controls="practice-selection-fields"
      onClick={() => setChoosing(!choosing)}>Selecionar outra unidade <ChevronDown size={18} aria-hidden="true" /></button>
    {choosing && <div id="practice-selection-fields" className="practice-selection-fields">
      <label>Disciplina<select aria-label="Disciplina" value={disciplineId} onChange={event => {
        const next = eligible.find(item => item.disciplina_id === event.target.value);
        if (!next || !next.unidades.length) return;
        setDisciplineId(next.disciplina_id);
        setUnitId((kind === 'vf' ? next.unidades.find(u => vfCount?.(u.id)) : next.unidades[0])!.id);
      }}>{eligible.map(item => <option key={item.disciplina_id} value={item.disciplina_id}>{item.nome}</option>)}</select></label>
      <label>Unidade<select aria-label="Unidade" value={unitId} onChange={event => setUnitId(event.target.value)}>
        {discipline.unidades.filter(u => kind !== 'vf' || vfCount?.(u.id)).map(topic => <option key={topic.id} value={topic.id}>{topic.titulo}</option>)}
      </select></label>
    </div>}
    <button className="practice-selection-review" onClick={() => close(onReview)}>
      <CalendarClock size={18} /> <span>Revisões pendentes ({dueCount})</span><ArrowRight size={16} />
    </button>
  </dialog>, document.body);
}
