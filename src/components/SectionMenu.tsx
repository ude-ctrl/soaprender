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
export function jumpTo(id: string) {
  const target = document.getElementById(id);
  if (!target) return false;
  target.focus({ preventScroll: true });
  target.scrollIntoView({ block: 'start', behavior: 'instant' });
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
        const offset = variant === 'immersive' ? 76 : 130;
        let active = headings[0]?.sectionId ?? '';
        for (const section of headings) {
          const el = document.getElementById(section.sectionId);
          if (el && el.getBoundingClientRect().top <= offset) active = section.sectionId;
        }
        setCurrent(active);
      });
    }
    update(); window.addEventListener('scroll', update, { passive: true }); window.addEventListener('resize', update);
    return () => { cancelAnimationFrame(frame); window.removeEventListener('scroll', update); window.removeEventListener('resize', update); };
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
    <details ref={details} className={'section-menu-details section-menu-' + variant}><summary>Nesta unidade</summary>{navigation}</details>;
}
