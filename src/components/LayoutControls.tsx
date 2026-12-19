import { PersonalizationDialog } from './PersonalizationDialog';
import { useCourseUI } from './courseUI';
import { Maximize, Minimize, type LucideIcon } from 'lucide-react';
import { useEffect, useLayoutEffect, useRef, useSyncExternalStore, type ButtonHTMLAttributes, type Ref } from 'react';

const fallbackValues = new Map<string, string>();
const layoutEvent = 'soaprender-layout-change';

function subscribe(listener: () => void) {
  window.addEventListener('storage', listener);
  window.addEventListener(layoutEvent, listener);
  return () => {
    window.removeEventListener('storage', listener);
    window.removeEventListener(layoutEvent, listener);
  };
}

export function usePreference<T extends string | boolean>(key: string, fallback: T, values: readonly T[]) {
  const {key: editionKey} = useCourseUI();
  const storageKey = editionKey(`soaprender.layout.${key}`);
  const value = useSyncExternalStore(subscribe, () => {
    let saved = fallbackValues.get(storageKey);
    try { saved = localStorage.getItem(storageKey) ?? saved; } catch { /* Memory-only layout. */ }
    return values.find(candidate => String(candidate) === saved) ?? fallback;
  });
  function setValue(next: T) {
    fallbackValues.set(storageKey, String(next));
    try { localStorage.setItem(storageKey, String(next)); } catch { /* Memory-only layout. */ }
    window.dispatchEvent(new Event(layoutEvent));
  }
  return [value, setValue] as const;
}

export function IconButton({ label, icon: Icon, buttonRef, className = '', ...props }:
  ButtonHTMLAttributes<HTMLButtonElement> & { label: string; icon: LucideIcon; buttonRef?: Ref<HTMLButtonElement> }) {
  return <span className="icon-control">
    <button {...props} type="button" ref={buttonRef} aria-label={label} className={`icon-button ${className}`}><Icon size={18} /></button>
    <span className="tooltip" aria-hidden="true">{label}</span>
  </span>;
}

export function useImmersion(active: boolean, onChange: (active: boolean) => void, reading = false) {
  const area = useRef<HTMLDivElement>(null);
  const control = useRef<HTMLButtonElement>(null);
  const position = useRef<{ block?: Element; offset: number; y: number }>(undefined);

  function toggle(next: boolean) {
    const content = area.current?.querySelector('.reader-copy, .practice');
    const blocks = content?.querySelectorAll('h1, h2, h3, p, li, .option, .card-answer, figure, .table-scroll');
    const block = blocks && Array.from(blocks).find(element => element.getBoundingClientRect().bottom > 115);
    position.current = { block, offset: block?.getBoundingClientRect().top ?? 0, y: window.scrollY };
    onChange(next);
  }

  useLayoutEffect(() => {
    const anchor = position.current;
    if (!anchor) return;
    position.current = undefined;
    control.current?.focus({ preventScroll: true });
    window.scrollTo(0, anchor.block?.isConnected ?
      window.scrollY + anchor.block.getBoundingClientRect().top - anchor.offset : anchor.y);
  }, [active]);

  useEffect(() => {
    if (!active) return;
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !event.defaultPrevented && !document.querySelector('dialog[open]')) toggle(false);
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [active, onChange]);

  return { area, button: <>{active && <PersonalizationDialog reading={reading} />}<IconButton label={active ? 'Sair do Foco Total' : 'Foco Total'}
    icon={active ? Minimize : Maximize} buttonRef={control} aria-pressed={active} onClick={() => toggle(!active)} /></> };
}
