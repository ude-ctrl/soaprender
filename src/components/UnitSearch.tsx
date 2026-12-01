import { ArrowUpRight, Search, X } from 'lucide-react';
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { getStudyIndex } from '../content/studyIndex';
import { normalize, search, snippet } from '../content/sections';
import { IconButton } from './LayoutControls';

export function UnitSearch({ onSelect, disabled }: { onSelect: (unitId: string, sectionId?: string) => void; disabled: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const priorFocus = useRef<HTMLElement | null>(null);
  const selected = useRef(false);
  const title = useId(), help = useId();
  const [query, setQuery] = useState('');
  const [limit, setLimit] = useState(20);
  const [opened, setOpened] = useState(false);
  const index = useMemo(() => opened ? getStudyIndex() : undefined, [opened]);
  const matches = useMemo(() => index ? search(index, query) : [], [index, query]);
  const hasQuery = Boolean(normalize(query));

  function open() {
    if (disabled || dialog.current?.open) return;
    if (document.querySelector('dialog[open]')) return;
    priorFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    selected.current = false;
    setQuery(''); setLimit(20); setOpened(true);
    dialog.current?.showModal();
    field.current?.focus();
  }
  useEffect(() => {
    const listener = (event: KeyboardEvent) => {
      if (disabled || !(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== 'k') return;
      if (document.querySelector('dialog[open]')) return;
      event.preventDefault(); open();
    };
    window.addEventListener('keydown', listener);
    return () => window.removeEventListener('keydown', listener);
  }, [disabled]);
  useEffect(() => { if (disabled && dialog.current?.open) dialog.current.close(); }, [disabled]);

  return <div className="unit-search">
    <button ref={trigger} className="search-trigger" disabled={disabled} onClick={open} aria-label="Buscar unidade ou assunto"
      aria-keyshortcuts="Control+K Meta+K" aria-describedby={disabled ? help : undefined}
      title={disabled ? 'Saia da sessão para buscar conteúdo' : undefined}>
      <Search size={18} /><span>Buscar unidade ou assunto</span>
    </button>
    {!disabled && <kbd className="search-shortcut" aria-hidden="true">Ctrl K</kbd>}
    {disabled && <span id={help} className="search-disabled-note">Saia da sessão para buscar conteúdo</span>}
    {createPortal(<dialog ref={dialog} className="panel search-dialog" aria-labelledby={title} onClose={() => {
      setOpened(false);
      if (!selected.current) {
        const target = trigger.current?.getClientRects().length ? trigger.current : priorFocus.current;
        target?.focus({ preventScroll: true });
      }
    }}>
      <div className="search-header"><h2 id={title}>Buscar unidade ou assunto</h2>
        <IconButton label="Fechar busca" icon={X} onClick={() => dialog.current?.close()} />
      </div>
      <input ref={field} type="search" value={query} placeholder="Título, código ou assunto" aria-label="Título, código ou assunto"
        autoComplete="off" onChange={event => { setQuery(event.target.value); setLimit(20); }} />
      {index?.limited && <p className="muted">Parte do índice de texto indisponível. A busca por metadados continua disponível.</p>}
      <p className="muted" role="status">{!hasQuery ? 'Digite um título, código ou assunto.' : matches.length ?
        matches.length + (matches.length === 1 ? ' resultado' : ' resultados') : 'Nenhum resultado. Tente outro termo ou código da unidade.'}</p>
      <ul className="search-results">{matches.slice(0, limit).map(({ unit, section }) => {
        const excerpt = snippet(section?.plainText ?? '', query) || snippet(unit.edital_subtopicos.join(' · '), query);
        return <li key={unit.topico_id + ':' + (section?.sectionId ?? 'unit')}>
          <button onClick={() => { selected.current = true; dialog.current?.close(); onSelect(unit.topico_id, section?.sectionId); }}>
            <span>{unit.titulo}<small>{unit.topico_id}{section?.title ? ' · ' + section.title : ''}</small>
              {excerpt && <span className="search-excerpt">{excerpt}</span>}</span><ArrowUpRight size={16} />
          </button>
        </li>;
      })}</ul>
      {matches.length > limit && <button onClick={() => setLimit(value => value + 20)}>Mostrar mais</button>}
    </dialog>, document.body)}
  </div>;
}
