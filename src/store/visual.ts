import { createContext, useContext, useSyncExternalStore } from 'react';
import { editionKey } from './experiment';
import { useStudy } from './study';

export const profileNames = { standard: 'Padrão', dark: 'Escuro', comfort: 'Conforto' } as const;
export type Profile = keyof typeof profileNames;
export const standard = {
  font: 'serif', size: '18', leading: '1.7', measure: '760', weight: '560', align: 'left',
  palette: 'classic', density: 'balanced', contrast: 'normal', shadow: 'off', question: 'editorial',
  card: 'editorial', radius: '9', stroke: '1',
};
export const profiles = {
  standard,
  dark: { ...standard, palette: 'emerald', contrast: 'high', question: 'strong', card: 'strong', font: 'sans', shadow: 'on' },
  comfort: { ...standard, palette: 'comfort', size: '21', leading: '1.85', measure: '680', density: 'wide', card: 'minimal' },
};
export const behavior = {
  distractors: 'closed', sound: 'off', volume: '25', effect: 'blur', backdrop: 'soft', progress: 'quiet',
  motion: 'system', focusRing: 'normal',
};
export type VisualKey = keyof typeof standard;
export type BehaviorKey = keyof typeof behavior;
const storageKey = import.meta.env.VITE_PEDAGOGY ? 'soaprender:ee-pedagogia:v1:unused-geo-visual' : editionKey('preferences', 'soaprender.visual.v1');
const media = typeof window !== 'undefined' ? window.matchMedia('(prefers-color-scheme: dark)') : null;
let memory = '{}';
function read() {
  if (import.meta.env.VITE_PEDAGOGY) return memory;
  try {
    const saved = localStorage.getItem(storageKey);
    if (saved !== null || memory !== '{}') return saved ?? memory;
    const legacySize = localStorage.getItem(editionKey('soaprender.layout.reader-size'));
    if (legacySize === 'large') return '{"size":"22"}';
    if (legacySize === 'compact') return '{"size":"17"}';
    return memory;
  } catch { return memory; }
}
function decode(raw: string): Record<string, string> {
  try {
    const value = JSON.parse(raw);
    return Object.fromEntries(Object.entries(value).filter((entry): entry is [string, string] => typeof entry[1] === 'string'));
  } catch { return {}; }
}
function write(values: Record<string, string>) {
  memory = JSON.stringify(values);
  try { localStorage.setItem(storageKey, memory); } catch { /* Keep changes for this tab. */ }
  window.dispatchEvent(new Event('visual-preferences'));
}
function subscribe(listener: () => void) {
  window.addEventListener('visual-preferences', listener);
  window.addEventListener('storage', listener);
  media?.addEventListener('change', listener);
  return () => {
    window.removeEventListener('visual-preferences', listener);
    window.removeEventListener('storage', listener);
    media?.removeEventListener('change', listener);
  };
}
function useGeoVisual() {
  const saved = decode(useSyncExternalStore(subscribe, read));
  const systemDark = useSyncExternalStore(subscribe, () => media?.matches ?? false);
  const appearance = useStudy(state => state.progress.appearance);
  const preferences = useStudy(state => state.preferences);
  const dark = saved.theme === 'auto' ? systemDark : appearance === 'dark';
  const profile: Profile = dark ? 'dark' : saved.paper === 'comfort' ? 'comfort' : 'standard';
  const base = profiles[profile];
  const settings = { ...base, ...behavior };
  for (const key of Object.keys(settings) as (VisualKey | BehaviorKey)[]) {
    if (saved[key] !== undefined) settings[key] = saved[key];
  }
  const custom = saved.theme === 'auto' || (Object.keys(base) as VisualKey[]).some(key => settings[key] !== base[key]);
  function change(key: VisualKey | BehaviorKey | 'theme', value: string) {
    write({ ...decode(read()), [key]: value });
  }
  async function select(next: Profile) {
    const target = next === 'dark' ? 'dark' : 'light';
    if (appearance !== target && !await preferences(p => ({ ...p, appearance: target }))) return;
    const current = decode(read());
    for (const key of Object.keys(standard)) delete current[key];
    write({ ...current, paper: next, theme: 'manual' });
  }
  return { profile, custom, settings, dark, auto: saved.theme === 'auto', select, change };
}

export const VisualContext = createContext<ReturnType<typeof useGeoVisual> | null>(null);
export function useVisual() {
  const override = useContext(VisualContext);
  const legacy = useGeoVisual();
  return override ?? legacy;
}
