import { currentRevision as revisionFor, renderRevision as historicalItem } from '../engine/ca003Presentation';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, BookOpen, CalendarClock, ChartNoAxesCombined, Check, CheckCircle2, CircleAlert, Clock3, Eye, Layers3, Undo2, X, Zap } from 'lucide-react';
import { curriculum as catalog, type Item } from '../content/catalog';
import { letters, type Letter } from '../content/schema';
import { displayLetter, labelForFeedback, presentationOrder } from '../engine/presentation';
import { day, ratings, schedule, type Rating, type Review, type StudyAttempt } from '../engine/progress';
import { useVisual } from '../store/visual';
import { studySound } from './studySound';
import { useStudy } from '../store/study';
import { emptyDraft, type Draft, type PracticeSession } from '../store/session';
import { Editorial, Media, Prose } from './Content';
import { useCourseUI } from './courseUI';
import { IconButton, useImmersion } from './LayoutControls';

const ratingLabels: Record<Rating, string> = { again: 'Errei', hard: 'Difícil', good: 'Bom', easy: 'Fácil' };
const difficultyLabels: Record<string, string> = { basica: 'básica', intermediaria: 'intermediária' };
const arenaSeconds = 90;

export function Practice({ session, attempts, reviews, onEdit, onExit, immersive, onImmersion }: {
  session: PracticeSession; attempts: StudyAttempt[]; reviews: ReadonlyMap<string, Review>;
  onEdit: (change: (current: PracticeSession) => PracticeSession) => void; onExit: () => void;
  immersive: boolean; onImmersion: (active: boolean) => void;
}) {
  const arena = useStudy(state => state.progress.intensity === 'arena');
  const { area, button } = useImmersion(immersive, onImmersion);
  const { index, itemIds } = session;
  const item = catalog.items.get(itemIds[index]);
  const submissionId = `${session.id}:${index}`;
  const recorded = attempts.filter(attempt => attempt.submissionId?.startsWith(`${session.id}:`));
  const result = recorded.find(attempt => attempt.submissionId === submissionId);
  const invalidated = itemIds.slice(0, index).some((id, position) => catalog.items.has(id) &&
    !recorded.some(attempt => attempt.submissionId === `${session.id}:${position}`));
  useEffect(() => {
    if (invalidated) onEdit(current => ({ ...current, id: crypto.randomUUID(), index: 0, draft: emptyDraft }));
  }, [invalidated, session.id]);
  let combo = 0;
  let correct = 0;
  for (const attempt of recorded) {
    combo = attempt.rating === 'again' ? 0 : combo + 1;
    if (attempt.rating !== 'again') correct++;
  }

  if (invalidated) return null;
  // Keep legacy ordinals stable: presentation order and submission IDs use them.
  if (!item && index < itemIds.length) return <section className="panel prose">
    <h2>Item transferido para orientação</h2>
    <p>Consulte Edital → Orientação ao candidato. O histórico permanece disponível.</p>
    <button className="primary" onClick={()=>onEdit(s=>({...s,index:s.index+1,draft:emptyDraft}))}>Continuar sessão</button>
  </section>;
  if (!item) return <section className="panel session-end">
    <CheckCircle2 size={30} />
    <h2>Sessão concluída</h2>
    <p>{recorded.length} itens praticados · {correct} respostas corretas ou recuperadas.</p>
    <button className="primary" onClick={onExit}>Voltar</button>
  </section>;

  const revision = revisionFor(item.id);
  const oldDraft = !result && revision && session.draft.editorialRevision !== revision &&
    (session.draft.answer !== null || session.draft.excluded.length > 0 || session.draft.revealedAt !== undefined);
  if (oldDraft) return <section className="panel prose" aria-label="Revisão editorial">
    <h2>Este item foi revisado</h2><p>Seu rascunho anterior foi preservado. Confira-o antes de iniciar a versão corrigida.</p>
    {session.draft.answer && <p>Escolha original {session.draft.answer}: {item.kind === 'question' && historicalItem(item).kind === 'question' &&
      (historicalItem(item, session.draft.editorialRevision).data as typeof item.data).alternativas[session.draft.answer]}</p>}
    {session.draft.excluded.length > 0 && <p>Alternativas originais eliminadas: {session.draft.excluded.join(', ')}.</p>}
    {session.draft.revealedAt !== undefined && <p>A resposta do cartão anterior já havia sido revelada.</p>}
    <button className="primary" onClick={() => onEdit(current => ({ ...current, draft: { ...emptyDraft, editorialRevision: revision } }))}>Iniciar versão revisada</button>
  </section>;
  const historical = Boolean(result && revision && result.editorialRevision !== revision);
  const shown = historical ? historicalItem(item, result?.editorialRevision) : item;
  return <div className="practice-shell" ref={area}>
    <Prompt key={submissionId} item={shown} historical={historical} presentationVersion={result ? result.presentationVersion : session.presentationVersion} ordinal={itemIds.slice(0,index+1).filter(id=>catalog.items.has(id)).length} total={itemIds.filter(id=>catalog.items.has(id)).length} immersionControl={button}
      previousReview={reviews.get(item.id)} arena={arena} combo={combo} recovery={session.recovery}
      draft={session.draft} submissionId={submissionId} result={result}
      onDraft={patch => onEdit(current => ({ ...current, draft: { ...current.draft, ...patch, editorialRevision: revision } }))}
      onNext={() => {
        if (index + 1 >= itemIds.length) onImmersion(false);
        onEdit(current => ({ ...current, index: index + 1, draft: emptyDraft }));
        window.scrollTo(0, 0);
      }} />
  </div>;
}

function intervalLabel(milliseconds: number) {
  const days = Math.ceil(milliseconds / day);
  if (milliseconds > day) return `em ${days} dias`;
  if (milliseconds === day) return 'em 1 dia';
  const minutes = Math.max(1, Math.ceil(milliseconds / 60_000));
  if (minutes < 60) return `em ${minutes} min`;
  const hours = Math.ceil(minutes / 60);
  return `em ${hours} h`;
}

export function Prompt({ item, ordinal, total, arena, combo, recovery, previousReview, immersionControl,
  draft, submissionId, result, onDraft, onNext, historical, presentationVersion, recordOverride, disabled = false }: {
  recordOverride?: (attempt: StudyAttempt) => Promise<boolean>; disabled?: boolean;
  item: Item; ordinal: number; total: number; arena: boolean; combo: number; recovery: boolean;
  previousReview?: Review; immersionControl: ReactNode; historical: boolean; presentationVersion?: 1;
  draft: Draft; submissionId: string; result?: StudyAttempt; onDraft: (patch: Partial<Draft>) => void; onNext: () => void;
}) {
  const { revealedAt, excluded, confidence, deadline } = draft;
  const answer = result?.choice ?? draft.answer;
  const order = presentationOrder(submissionId, presentationVersion);
  const [showFeedback, setShowFeedback] = useState(true);
  const [showReview, setShowReview] = useState(true);
  const [saving, setSaving] = useState(false);
  const [seconds, setSeconds] = useState(arenaSeconds);
  const geoRecord = useStudy(state => state.record);
  const record = recordOverride ?? geoRecord;
  const {catalog, Art, pedagogy} = useCourseUI();
  const { settings } = useVisual();
  const systemReduced = useReducedMotion();
  const reduced = systemReduced || settings.motion === 'reduce';
  const heading = useRef<HTMLHeadingElement>(null);
  const feedback = useRef<HTMLButtonElement>(null);
  const revealed = useRef<HTMLDivElement>(null);
  const submitted = useRef(false);
  const isQuestion = item.kind === 'question';
  const timed = arena && isQuestion && !result;

  useEffect(() => { heading.current?.focus({ preventScroll: true }); }, []);
  useEffect(() => {
    if (!timed) {
      if (!arena && deadline !== undefined) onDraft({ deadline: undefined });
      return;
    }
    if (deadline === undefined) {
      onDraft({ deadline: Date.now() + arenaSeconds * 1000 });
      return;
    }
    const tick = () => setSeconds(Math.max(0, Math.ceil((deadline - Date.now()) / 1000)));
    tick();
    const timer = window.setInterval(tick, 250);
    return () => window.clearInterval(timer);
  }, [timed, deadline, arena]);
  useEffect(() => {
    if (!result || !feedback.current) return;
    const sideBySide = window.matchMedia('(min-width: 1120px)').matches;
    feedback.current.focus({ preventScroll: sideBySide });
    if (sideBySide) {
      const toolbar = feedback.current.closest('.practice-shell')?.querySelector('.practice-toolbar');
      if (toolbar && toolbar.getBoundingClientRect().top < 56) toolbar.scrollIntoView({ block: 'start' });
    }
  }, [result]);
  useEffect(() => { if (revealedAt !== undefined) revealed.current?.focus(); }, [revealedAt]);

  function attempt(rating: Rating, at: number): StudyAttempt {
    return { submissionId, choice: isQuestion ? answer ?? undefined : undefined, itemId: item.id, rating, at, wasRecovery: recovery, confidence: isQuestion ? confidence : undefined, editorialRevision: pedagogy ? undefined : revisionFor(item.id), presentationVersion };
  }

  async function grade(rating: Rating) {
    if (submitted.current || result || disabled) return;
    submitted.current = true;
    setSaving(true);
    if (await record(attempt(rating, Date.now())) && settings.sound === 'on' && isQuestion) {
      studySound(rating !== 'again', Number(settings.volume));
    }
    submitted.current = false;
    setSaving(false);
  }

  const success = result && result.rating !== 'again';
  const nextButton = <div className="next-action"><button className="primary" onClick={onNext}>
    {ordinal === total ? 'Ver resultado' : 'Próximo item'} <ArrowRight size={17} />
  </button></div>;
  const discipline = catalog.disciplines.find(entry => entry.disciplina_id === item.unit.disciplina_id);
  const hasAside = !isQuestion || Boolean(result);

  return <>
    <header className="practice-toolbar">
      <div className="practice-heading">
        <p className="eyebrow">{isQuestion ? 'Prática dirigida — FCC' : 'Flashcards inteligentes'}</p>
        <h1>{isQuestion ? `Questão ${ordinal} de ${total}` : 'Reforce o que aprendeu'}</h1>
        <p>{isQuestion ? item.unit.titulo : 'Recupere a resposta antes de conferir.'}</p>
      </div>
      <div className="practice-tools">
        <div className="practice-meta">
          {arena && combo > 1 && <span className="xp"><Zap size={15} /> Combo ×{combo}</span>}
          {timed && <span className="training-clock"><Clock3 size={16} /> {seconds}s</span>}
          <div className="immerse-control">{immersionControl}</div>
        </div>
        {isQuestion && <progress className="session-progress" value={ordinal - (result ? 0 : 1)} max={total}
          aria-label="Questões respondidas nesta sessão" />}
      </div>
    </header>
    <div className={`practice-layout ${hasAside ? 'practice-has-aside' : ''} ${isQuestion ? 'question-layout' : 'flashcard-layout'}`}>
      <div className="practice-column">
      <section className={`practice ${isQuestion ? 'question-sheet' : 'flashcard-sheet'}`}>
        {!isQuestion && <Art className="card-art" />}
        {timed && <div className="timer" aria-hidden="true">
          <motion.div initial={false} animate={{ scaleX: seconds / arenaSeconds }} transition={{ duration: reduced ? 0 : .2 }} />
        </div>}
        {timed && seconds === 0 && <p className="training-clock" role="status">Tempo de treino encerrado. Você ainda pode responder.</p>}
        <div className="practice-context">
          {item.kind === 'question' && <p className="eyebrow">{item.data.origem === 'inedita_padrao_fcc' ? 'Questão inédita · padrão FCC' :
            `Origem: ${item.data.origem.replaceAll('_', ' ')}`} · {difficultyLabels[item.data.dificuldade] ?? item.data.dificuldade}</p>}
          {!isQuestion && <p className="card-discipline"><Layers3 size={18} /> {discipline?.nome}</p>}
          <Editorial status={item.unit.status} />
          {!isQuestion && <span className="card-position">{ordinal} / {total}</span>}
        </div>
        {historical && <p role="status" className="editorial">Registro histórico: versão anterior à revisão editorial. O resultado original foi preservado. Para estudar o conteúdo corrigido, inicie nova prática.</p>}
        <h2 ref={heading} tabIndex={-1} className="prompt-title">{isQuestion ? item.data.enunciado : item.data.frente}</h2>
        {(isQuestion || revealedAt !== undefined) && <Media url={item.data.mediaUrl} caption={item.data.mediaCaption} />}
        {item.kind === 'question' ? <>
          <fieldset className="options">
            <legend className="sr-only">Escolha uma alternativa</legend>
            {order.map(letter => {
              const visibleLetter = displayLetter(order, letter);
              const correct = Boolean(result) && letter === item.data.gabarito;
              const wrong = Boolean(result) && letter === answer && !correct;
              const eliminated = !result && excluded.includes(letter);
              return <div className={`option-row ${correct ? 'correct' : wrong ? 'wrong' : ''} ${eliminated ? 'eliminated' : ''}`} key={letter}>
                <label className="option">
                  <input type="radio" name={item.id} value={letter} checked={answer === letter}
                    disabled={Boolean(result) || eliminated || saving} onChange={() => onDraft({ answer: letter })} />
                  <span className="letter">{visibleLetter}</span><span className="option-text">{item.data.alternativas[letter]}</span>
                  {!result && answer === letter && <Check size={17} aria-hidden="true" />}
                  {correct && <CheckCircle2 size={18} aria-label="Resposta correta" />}
                  {wrong && <CircleAlert size={18} aria-label="Resposta incorreta" />}
                </label>
                {!result && <IconButton label={`${eliminated ? 'Restaurar' : 'Eliminar'} alternativa ${visibleLetter}`}
                  icon={eliminated ? Undo2 : X} disabled={saving} onClick={() => {
                    if (eliminated) onDraft({ excluded: excluded.filter(value => value !== letter) });
                    else onDraft({ excluded: [...excluded, letter], answer: answer === letter ? null : answer });
                  }} />}
              </div>;
            })}
          </fieldset>
          {!result && <div className="answer-controls">
            <label>Confiança
              <select disabled={saving} value={confidence} onChange={event => onDraft({ confidence: event.target.value as typeof confidence })}>
                <option value="know">Sei</option><option value="think">Acho que sei</option><option value="guess">Chutei</option>
              </select>
            </label>
            <button className="primary" disabled={!answer || saving || disabled} onClick={() => {
              if (answer) grade(answer === item.data.gabarito ? 'good' : 'again');
            }}>Confirmar resposta <ArrowRight size={16} /></button>
          </div>}
          {result && nextButton}
        </> : <>
          {revealedAt !== undefined && <motion.div ref={revealed} tabIndex={-1} className="card-answer"
            initial={reduced ? false : { opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduced ? 0 : .2 }}>
            <h2>Resposta</h2><Prose>{item.data.verso}</Prose>
            {!result && <>
              <h3>Como foi sua recuperação?</h3>
              <div className="ratings">
                {ratings.map(rating => {
                  const preview = schedule(previousReview, attempt(rating, revealedAt));
                  return <button key={rating} disabled={saving || disabled} onClick={() => grade(rating)}>
                    <strong>{ratingLabels[rating]}</strong><small>{intervalLabel(preview.due - revealedAt)}</small>
                  </button>;
                })}
              </div>
            </>}
            {result && previousReview && <p role="status" className="review-result">
              <CalendarClock size={18} /> Próxima revisão {intervalLabel(previousReview.due - result.at)}.
            </p>}
          </motion.div>}
        </>}
      </section>
      {!isQuestion && revealedAt === undefined && <div className="card-reveal">
        <button className="primary" onClick={() => onDraft({ revealedAt: Date.now() })}><Eye size={20} /> Mostrar resposta</button>
      </div>}
      {!isQuestion && result && nextButton}
      </div>
      {item.kind === 'question' && result && <aside className="practice-feedback" aria-label="Feedback da questão" data-result={success ? 'correct' : 'incorrect'}>
        <button ref={feedback} className="panel-toggle" aria-expanded={showFeedback}
          onClick={() => setShowFeedback(!showFeedback)}>{success ? <CheckCircle2 size={18} /> : <CircleAlert size={18} />}
          <span>{success ? 'Resposta correta' : 'Revise esta resposta'}</span><span aria-hidden="true">{showFeedback ? '−' : '+'}</span>
        </button>
        {showFeedback && <div className="feedback-copy">
          <h2><BookOpen size={21} /> Gabarito {labelForFeedback(order, item.data.gabarito)}</h2>{presentationVersion === 1 && <p className="muted">As explicações mantêm as letras originais do banco, indicadas junto às alternativas apresentadas.</p>}<Prose>{item.data.justificativa_gabarito}</Prose>
          <details open={settings.distractors === 'open'}><summary>Análise dos distratores</summary>
          <dl>{order.filter(letter => letter !== item.data.gabarito).map(letter =>
            <div key={letter}><dt>Alternativa {labelForFeedback(order, letter)}</dt><dd>{item.data.analise_distratores[letter]}</dd></div>)}</dl></details>
          {item.data.referencia_prova && <small>{item.data.referencia_prova}</small>}
        </div>}
      </aside>}
      {item.kind === 'card' && <aside className="flashcard-aside" aria-label="Progresso e revisão dos flashcards">
        <section className="practice-review card-progress">
          <h2><ChartNoAxesCombined size={22} /> Seu progresso</h2>
          <p className="card-tally"><strong>{ordinal - (result ? 0 : 1)}</strong> / {total}</p>
          <progress value={ordinal - (result ? 0 : 1)} max={total} aria-label="Itens avaliados nesta sessão" />
          <p className="muted">Itens avaliados nesta sessão.</p>
        </section>
        <section className="practice-review">
          <button className="panel-toggle" aria-expanded={showReview} onClick={() => setShowReview(!showReview)}>
            <CalendarClock size={21} /><span>Repetição espaçada</span><span aria-hidden="true">{showReview ? '−' : '+'}</span>
          </button>
          {showReview && <p>{!previousReview ? 'A primeira avaliação define a próxima revisão deste cartão.' :
            previousReview.due <= Date.now() ? 'Revisão disponível neste cartão.' :
              `Próxima revisão ${intervalLabel(previousReview.due - Date.now())}.`}</p>}
        </section>
      </aside>}
    </div>
  </>;
}
