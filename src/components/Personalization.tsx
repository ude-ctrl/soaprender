import { useId, useState } from 'react';
import { BookOpen, Layers3, ListChecks, Check } from 'lucide-react';
import { useCourseUI } from './courseUI';
import { useVisual, profileNames, type Profile } from '../store/visual';
import { PreferenceFields } from './VisualControls';

const descriptions = { standard: 'Identidade original', dark: 'Contraste reforçado', comfort: 'Leitura prolongada' };
const swatches = {
  standard: ['#082b24','#faf7f0','#075342','#855509'],
  dark: ['#06271f','#0a1819','#84e9c5','#f1c478'],
  comfort: ['#526b59','#eee9dc','#f8f5eb','#806329'],
};

export function Personalization({ reading = false }: { reading?: boolean }) {
  const title = useId();
  const { profile, custom, select } = useVisual();
  const [sample, setSample] = useState<'reading' | 'question' | 'card'>('reading');
  const [picked, setPicked] = useState('');
  const [revealed, setRevealed] = useState(false);
  const {catalog,pedagogy} = useCourseUI();
  const unit = catalog.bundle.unidades[0];
  const palette = pedagogy ? {standard:['#173d50','#f8f6f0','#175569','#93662e'],dark:['#173d50','#101f29','#91d1df','#e5bb83'],comfort:['#263f46','#eee9dc','#235b67','#805927']} : swatches;
  const concept = unit.sintese_fcc.conceitos_nucleares[0];
  const question = unit.questoes[0];
  const card = unit.flashcards[0];
  return <section className="personalization" aria-labelledby={title}>
    <h2 id={title}>{reading ? 'Ajustes de leitura' : 'Personalização'}</h2>
    {reading && <PreferenceFields group="reading" />}
    <fieldset className="profiles"><legend>Perfil visual</legend>
      {(Object.keys(profileNames) as Profile[]).map(id => <button key={id} aria-pressed={!custom && profile === id}
        onClick={() => void select(id)}><span className="profile-palette" aria-hidden="true">{palette[id].map(color =>
          <i key={color} style={{background: color}}/>)}</span><span>{profileNames[id]}{!custom && profile === id && <Check size={15}/>}</span><small aria-hidden="true">{descriptions[id]}</small></button>)}
    </fieldset>
    <p className="profile-state" role="status">{custom ? 'Personalizado' : 'Perfil · ' + profileNames[profile]}</p>
    <div className="sample-panel">
      <div className="sample-head"><h3>Prévia</h3><div className="swatches" aria-label="Paleta do perfil">
        {Object.entries({base:'Papel', surface:'Painel', text:'Texto', accent:'Identidade', gold:'Destaque'}).map(([token,label]) =>
          <span key={token} role="img" aria-label={label} title={label} style={{background: `var(--${token})`}} />)}
      </div></div>
      <div className="sample-tabs" role="group" aria-label="Amostra de estudo">
        <button aria-pressed={sample === 'reading'} onClick={() => setSample('reading')}><BookOpen size={16}/>Leitura</button>
        <button aria-pressed={sample === 'question'} onClick={() => setSample('question')}><ListChecks size={16}/>Questão</button>
        <button aria-pressed={sample === 'card'} onClick={() => setSample('card')}><Layers3 size={16}/>Flashcard</button>
      </div>
      <div className="sample-copy" aria-live="polite">
        {sample === 'reading' && <><h3>{concept.termo}</h3><p>{concept.definicao_precisa}</p></>}
        {sample === 'question' && <><p>{question.enunciado}</p><fieldset><legend className="sr-only">Alternativas de exemplo</legend>
          {Object.entries(question.alternativas).map(([letter, label]) => <label key={letter}>
            <input type="radio" name="sample-answer" checked={picked === letter} onChange={() => setPicked(letter)}/> {letter}. {label}
          </label>)}</fieldset></>}
        {sample === 'card' && <><h3>{card.frente}</h3>{revealed && <p>{card.verso}</p>}
          <button aria-expanded={revealed} onClick={() => setRevealed(!revealed)}>{revealed ? 'Ocultar resposta' : 'Mostrar resposta'}</button></>}
      </div>
      <p className="font-caption">Source Serif 4 · Source Sans 3 · Manrope</p>
    </div>
    <details className="advanced"><summary>Ajustes avançados de aparência</summary>
      <PreferenceFields group={reading ? 'other-visual' : 'visual'} />
    </details>
  </section>;
}
