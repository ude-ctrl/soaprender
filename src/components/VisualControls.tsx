import { useLayoutEffect, useRef } from 'react';
import { Minus, Plus } from 'lucide-react';
import { useVisual, type BehaviorKey, type VisualKey } from '../store/visual';
import { useCourseUI } from './courseUI';
import { captureReadingPosition } from './readingPosition';

type Field = [VisualKey | BehaviorKey, string, Record<string, string> | [number, number, number, string]];
const fontSizeRange: [number, number, number, string] = [16, 24, 1, ' px'];
const fields: Field[] = [
  ['palette', 'Paleta', { classic: 'Verde botânico', emerald: 'Verde luminoso', comfort: 'Tons suaves' }],
  ['font', 'Família tipográfica', { serif: 'Source Serif 4', sans: 'Source Sans 3' }],
  ['size', 'Tamanho do texto', fontSizeRange],
  ['leading', 'Entrelinha', [1.5, 1.9, .05, '']],
  ['measure', 'Largura de leitura', [560, 840, 20, ' px']],
  ['weight', 'Peso dos títulos', [500, 700, 20, '']],
  ['align', 'Alinhamento', {left: 'À esquerda', justify: 'Justificado'}],
  ['density', 'Espaçamento', {compact: 'Compacto', balanced: 'Equilibrado', wide: 'Confortável'}],
  ['stroke', 'Espessura da borda', [1, 2, .25, ' px']],
  ['radius', 'Raio dos cantos', [3, 17, 1, ' px']],
  ['contrast', 'Contraste', { normal: 'Padrão', high: 'Reforçado' }],
  ['shadow', 'Sombras', { off: 'Sem sombra', on: 'Discretas' }],
  ['question', 'Questões', {editorial: 'Padrão', strong: 'Contraste reforçado'}],
  ['card', 'Flashcards', {editorial: 'Padrão', minimal: 'Minimalista', strong: 'Contraste reforçado'}],
];
const behaviorFields: Field[] = [
  ['distractors', 'Análise dos distratores', {closed: 'Sob demanda', open: 'Expandida ao responder'}],
  ['effect', 'Fundo do sumário', {none: 'Sem efeito', dim: 'Escurecer', blur: 'Desfocar'}],
  ['backdrop', 'Intensidade do fundo', {soft: 'Suave', medium: 'Moderada'}],
  ['progress', 'Progresso local', {quiet: 'Discreto', detail: 'Detalhado'}],
  ['motion', 'Movimento', {system: 'Seguir sistema', reduce: 'Reduzido'}],
  ['focusRing', 'Foco do teclado', {normal: 'Padrão', strong: 'Realçado'}],
  ['sound', 'Sons de acerto e erro', {off: 'Desativados', on: 'Ativados'}],
  ['volume', 'Volume', [0, 100, 5, '%']],
];

export function FontSizeShortcut() {
  const { settings, change } = useVisual();
  const [min, max, step] = fontSizeRange;
  const size = Number(settings.size);
  const decrease = useRef<HTMLButtonElement>(null);
  const increase = useRef<HTMLButtonElement>(null);

  function adjust(next: number) {
    if (next === max && document.activeElement === increase.current) decrease.current?.focus({ preventScroll: true });
    if (next === min && document.activeElement === decrease.current) increase.current?.focus({ preventScroll: true });
    change('size', String(next));
  }
  return <div className="font-size-shortcut" role="group" aria-label="Tamanho do texto">
    <button type="button" className="icon-button" title="Diminuir fonte" aria-label="Diminuir fonte"
      ref={decrease} disabled={size <= min} onClick={() => adjust(size - step)}><Minus size={16} /></button>
    <button type="button" className="icon-button" title="Aumentar fonte" aria-label="Aumentar fonte"
      ref={increase} disabled={size >= max} onClick={() => adjust(size + step)}><Plus size={16} /></button>
    <output className="sr-only">{size} px</output>
  </div>;
}

export function PreferenceFields({ group = 'visual' }: { group?: 'visual' | 'reading' | 'other-visual' | 'behavior' }) {
  const {pedagogy} = useCourseUI();
  const quick = ['size', 'leading'];
  const visible = group === 'behavior' ? behaviorFields : fields.filter(([key]) =>
    group === 'visual' || quick.includes(key) === (group === 'reading'));
  const { settings, change, auto, dark, select } = useVisual();
  return <div className="preference-fields">
    {(group === 'visual' || group === 'other-visual') && <label>Tema<select value={auto ? 'auto' : dark ? 'dark' : 'light'} onChange={event =>
      event.target.value === 'auto' ? change('theme','auto') : void select(event.target.value === 'dark' ? 'dark' : 'standard')}>
      <option value="light">Claro</option><option value="dark">Escuro</option><option value="auto">Automático</option>
    </select></label>}
    {visible.map(([key, label, options]) => <label key={key}>{label}
      {Array.isArray(options) ? <>
        <output>{settings[key]}{options[3]}</output><input type="range" aria-label={label} min={options[0]}
          max={options[1]} step={options[2]} value={settings[key]} onChange={e => change(key, e.target.value)}/>
      </> : <select value={settings[key]} onChange={e => change(key, e.target.value)}>
        {Object.entries(pedagogy && key === 'palette' ? {classic:'Azul-petróleo',emerald:'Azul luminoso',comfort:'Tons suaves'} : options).map(([id, text]) => <option value={id} key={id}>{text}</option>)}</select>}
    </label>)}
  </div>;
}

export function VisualSettings() {
  const { settings, dark, profile } = useVisual();
  useLayoutEffect(() => {
    const root = document.documentElement;
    const restore = root.dataset.size && root.dataset.size !== settings.size ? captureReadingPosition() : undefined;
    root.dataset.appearance = dark ? 'dark' : 'light';
    root.dataset.profile = profile;
    for (const [key, value] of Object.entries(settings)) root.dataset[key] = value;
    for (const key of ['size', 'measure', 'weight', 'leading', 'radius', 'stroke'] as const) {
      root.style.setProperty('--study-' + key, settings[key] + (key === 'weight' || key === 'leading' ? '' : 'px'));
    }
    restore?.();
  }, [dark, profile, settings]);
  return null;
}
