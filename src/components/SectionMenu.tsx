import { useEffect, useRef, useState } from 'react';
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

export function SectionMenu({ sections, variant }: { sections: Section[]; variant: 'side' | 'inline' | 'immersive' }) {
  const headings = sections.filter(s => s.level > 0);
  const [current, setCurrent] = useState('');
  const details = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    let frame = 0;
    function update() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const offset = readerOffset() + 2;
        let active = '';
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
        if (details.current) details.current.open = false;
        jumpTo(section.sectionId);
      }}>{section.title || 'Seção sem título'}</button>
      {children.length > 0 && list(children)}
    </li>)}</ul>;
  }
  if (!headings.length) return null;
  const navigation = <nav aria-label="Nesta unidade" className="section-menu">{list(hierarchy(headings))}</nav>;
  return variant === 'side' ? <section className="section-menu-panel"><h3>Nesta unidade</h3>{navigation}</section> :
    <details ref={details} className={'section-menu-details section-menu-' + variant} onKeyDown={event => {
      if (event.key === 'Escape' && details.current?.open) { event.preventDefault(); event.stopPropagation(); details.current.open = false; details.current.querySelector('summary')?.focus(); }
    }}><summary>Nesta unidade</summary>{navigation}</details>;
}
