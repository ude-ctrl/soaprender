import { useEffect, useRef, useState } from 'react';
import { List } from 'lucide-react';
import type { Section } from '../content/sections';

type Branch = { section: Section; children: Branch[] };
function hierarchy(sections: Section[]) {
  const roots: Branch[] = [], stack: Branch[] = [];
  for (const section of sections.filter(s => s.level > 0)) {
    while (stack.length && stack[stack.length - 1].section.level >= section.level) stack.pop();
    const node: Branch = { section, children: [] };
    (stack.at(-1)?.children ?? roots).push(node); stack.push(node);
  }
  return roots;
}
function readerOffset() {
  const bar = document.querySelector('.reader-toolbar');
  const top = document.querySelector('.topbar');
  const control = document.querySelector('.is-immersive .reader-toolbar .immerse-control');
  return Math.max(0, bar?.getBoundingClientRect().bottom ?? 0, top?.getBoundingClientRect().bottom ?? 0,
    control?.getBoundingClientRect().bottom ?? 0) + 12;
}
export function jumpTo(id: string) {
  const target = document.getElementById(id);
  if (!target) return false;
  target.focus({ preventScroll: true });
  window.scrollTo({ top: Math.max(0, window.scrollY + target.getBoundingClientRect().top - readerOffset()), behavior: 'instant' });
  return true;
}

export function SectionMenu({ sections, variant }: { sections: Section[]; variant: 'inline' | 'immersive' }) {
  const headings = sections.filter(s => s.level > 0);
  const [current, setCurrent] = useState('');
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const destination = useRef<string | null>(null);
  useEffect(() => {
    let frame = 0;
    function update() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const offset = readerOffset() + 2;
        let active = headings[0]?.sectionId ?? '';
        if (window.scrollY > 0 && window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 3) {
          setCurrent(headings.at(-1)?.sectionId ?? ''); return;
        }
        for (const section of headings) {
          const el = document.getElementById(section.sectionId);
          if (el && el.getBoundingClientRect().top <= offset) active = section.sectionId;
        }
        setCurrent(active);
      });
    }
    const observer = new ResizeObserver(update);
    const toolbar = document.querySelector('.reader-toolbar');
    if (toolbar) observer.observe(toolbar);
    update(); window.addEventListener('scroll', update, { passive: true }); window.addEventListener('resize', update);
    return () => { observer.disconnect(); cancelAnimationFrame(frame); window.removeEventListener('scroll', update); window.removeEventListener('resize', update); };
  }, [sections, variant]);
  function list(branches: Branch[]) {
    return <ul>{branches.map(({ section, children }) => <li key={section.sectionId}>
      <button aria-current={section.sectionId === current ? 'location' : undefined} onClick={() => {
        destination.current = section.sectionId;
        dialog.current?.close();
      }}>{section.title || 'Seção sem título'}</button>
      {children.length > 0 && list(children)}
    </li>)}</ul>;
  }
  if (!headings.length) return null;
  const navigation = <nav aria-label="Nesta unidade" className="section-menu">{list(hierarchy(headings))}</nav>;
  return <span className={'icon-control toc-trigger section-menu-' + variant}>
    {variant === 'immersive' && <progress className="reading-progress" aria-label="Posição no sumário"
      value={Math.max(1, headings.findIndex(section => section.sectionId === current) + 1)} max={headings.length} />}
    <button ref={trigger} type="button" className="icon-button" aria-label="Sumário da unidade" aria-haspopup="dialog" onClick={() => {
      dialog.current?.showModal();
      dialog.current?.querySelector<HTMLButtonElement>('button[aria-current]')?.focus();
    }}><List size={17} strokeWidth={1.6} aria-hidden="true" /></button>
    <span className="tooltip" aria-hidden="true">Sumário da unidade</span>
    <dialog ref={dialog} className="toc-dialog" aria-label="Sumário da unidade" onClose={() => {
      const id = destination.current;
      destination.current = null;
      if (id) jumpTo(id);
      else trigger.current?.focus({ preventScroll: true });
    }}>
      <header><h2>Sumário</h2><button aria-label="Fechar sumário" onClick={() => dialog.current?.close()}>Fechar</button></header>
      {navigation}
    </dialog>
  </span>;
}
