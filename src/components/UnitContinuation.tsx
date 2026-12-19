import { ArrowLeft, ArrowRight, Layers3, ListChecks } from 'lucide-react';
import { type Item } from '../content/catalog';
import { useCourseUI } from './courseUI';
import type { Unit } from '../content/schema';

export function UnitContinuation({ unit, onPractice, onUnit, onBack }: {
  unit: Unit; onPractice: (kind: Item['kind']) => void; onUnit: (id: string) => void; onBack: () => void;
}) {
  const { catalog } = useCourseUI();
  const topics = catalog.disciplines.find(discipline => discipline.disciplina_id === unit.disciplina_id)?.unidades ?? [];
  const index = topics.findIndex(topic => topic.id === unit.topico_id);
  const previous = index > 0 ? topics[index - 1] : undefined;
  const next = index >= 0 ? topics[index + 1] : undefined;
  return <section className="unit-continuation" aria-label="Continuar estudo">
    <h2>Consolide seu aprendizado</h2>
    <div className="unit-practice-actions">
      <button disabled={!unit.questoes.length} onClick={() => onPractice('question')}><ListChecks size={18} />
        <span>Resolver questões<small>{unit.questoes.length} da unidade</small></span></button>
      <button disabled={!unit.flashcards.length} onClick={() => onPractice('card')}><Layers3 size={18} />
        <span>Praticar flashcards<small>{unit.flashcards.length} da unidade</small></span></button>
    </div>
    <nav className="unit-continuation-nav" aria-label="Navegação entre unidades">
      {previous && <button onClick={() => onUnit(previous.id)}><ArrowLeft size={18} />
        <span><small>Unidade anterior</small>{previous.titulo}</span></button>}
      {next ? <button className="unit-next" onClick={() => onUnit(next.id)}>
        <span><small>Próxima unidade</small>{next.titulo}</span><ArrowRight size={18} /></button> :
        <button className="unit-next" onClick={onBack}><span><small>Última unidade da disciplina</small>Voltar à trilha</span><ArrowRight size={18} /></button>}
    </nav>
  </section>;
}
