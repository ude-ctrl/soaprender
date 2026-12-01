import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkGfm from 'remark-gfm';
import type { Unit } from './schema';

type Node = {
  type: string; value?: string; alt?: string | null; depth?: number;
  children?: Node[]; data?: { hProperties?: Record<string, unknown> };
};
export type Section = { unitId: string; sectionId: string; title: string; level: number; plainText: string; order: number };
type Source = Pick<Unit, 'topico_id' | 'titulo' | 'edital_subtopicos' | 'teoria_md'>;

export const normalize = (value: string) => value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
  .replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
export const unitStart = (unitId: string) => unitId + '--inicio';
export const theoryMarkdown = (value: string) => value.replace(/^---\r?\n(?=topico_id:)[\s\S]*?\r?\n---\r?\n/, '');
const parser = unified().use(remarkParse).use(remarkGfm);
const clean = (value: string) => value.replace(/\s+/g, ' ').trim();
function plain(node: Node): string {
  if (['html', 'definition', 'yaml'].includes(node.type)) return '';
  if (node.type === 'image' || node.type === 'imageReference') return node.alt ?? '';
  if (node.value !== undefined) return node.value;
  const separator = ['root', 'list', 'listItem', 'table', 'tableRow', 'blockquote'].includes(node.type) ? ' ' : '';
  return (node.children ?? []).map(plain).join(separator);
}

export function processSections(tree: unknown, unitId: string): Section[] {
  const sections: Section[] = [];
  const used = new Set<string>();
  let current: Section = { unitId, sectionId: unitStart(unitId), title: '', level: 0, plainText: '', order: 0 };
  const flush = () => { current.plainText = clean(current.plainText); if (current.title || current.level || current.plainText) sections.push(current); };
  const walk = (node: Node) => {
    if (node.type === 'heading' && node.depth && node.depth <= 3) {
      flush();
      const title = clean(plain(node));
      const slug = normalize(title).replace(/ /g, '-') || 'secao';
      const prefix = unitId + '--sec-' + slug;
      let id = prefix, occurrence = 2;
      while (used.has(id)) id = prefix + '-' + occurrence++;
      used.add(id);
      current = { unitId, sectionId: id, title, level: node.depth + 1, plainText: '', order: sections.length };
      node.data = { ...node.data, hProperties: { ...node.data?.hProperties, id, tabIndex: -1 } };
    } else if (['root', 'blockquote', 'list', 'listItem'].includes(node.type)) {
      node.children?.forEach(walk);
    } else {
      current.plainText += ' ' + plain(node);
    }
  };
  walk(tree as Node); flush();
  return sections;
}

export function extractSections(unit: Source) {
  return processSections(parser.parse(theoryMarkdown(unit.teoria_md)), unit.topico_id);
}
export function remarkSectionIds(unitId: string) {
  return () => (tree: unknown) => { processSections(tree, unitId); };
}

type Entry = { unit: Source; section?: Section; unitOrder: number; id: string; title: string; topics: string; body: string; haystack: string };
export type SearchIndex = { entries: Entry[]; limited: boolean; sections: Map<string, Section[]> };
export function buildIndex(units: Iterable<Source>): SearchIndex {
  const entries: Entry[] = [], sections = new Map<string, Section[]>();
  let limited = false;
  Array.from(units).forEach((unit, unitOrder) => {
    const id = normalize(unit.topico_id), title = normalize(unit.titulo), topics = normalize(unit.edital_subtopicos.join(' '));
    const metadata = [id, title, topics].join(' ');
    entries.push({ unit, unitOrder, id, title, topics, body: '', haystack: metadata });
    try {
      const result = extractSections(unit);
      sections.set(unit.topico_id, result);
      for (const section of result) {
        const sectionTitle = normalize(section.title), body = normalize(section.plainText);
        entries.push({ unit, section, unitOrder, id, title: title + ' ' + sectionTitle, topics, body,
          haystack: [metadata, sectionTitle, body].join(' ') });
      }
    } catch { limited = true; }
  });
  return { entries, limited, sections };
}
export function search(index: SearchIndex, query: string) {
  const phrase = normalize(query), terms = phrase.split(' ').filter(Boolean);
  if (!terms.length) return [];
  const every = (value: string) => terms.every(term => value.includes(term));
  const score = (entry: Entry) => {
    if (!entry.section && phrase === entry.id) return 0;
    const titles = [normalize(entry.unit.titulo), normalize(entry.section?.title ?? '')];
    if (titles.some(title => title.includes(phrase))) return 1;
    if (every(entry.title)) return 2;
    if (every(entry.topics)) return 3;
    return 4;
  };
  return index.entries.filter(entry => every(entry.haystack)).map(entry => ({ entry, score: score(entry) }))
    .sort((a, b) => a.score - b.score || a.entry.unitOrder - b.entry.unitOrder ||
      (a.entry.section?.order ?? -1) - (b.entry.section?.order ?? -1) ||
      (a.entry.section?.sectionId ?? a.entry.unit.topico_id).localeCompare(b.entry.section?.sectionId ?? b.entry.unit.topico_id))
    .map(({ entry }) => entry);
}
export function snippet(text: string, query: string) {
  const terms = normalize(query).split(' ').filter(Boolean);
  const found = [...text.matchAll(/[\p{L}\p{N}\p{M}]+/gu)].find(match => terms.some(term => normalize(match[0]).includes(term)));
  if (!found || found.index === undefined) return '';
  const start = Math.max(0, found.index - 45), end = Math.min(text.length, start + 158);
  return (start ? '…' : '') + text.slice(start, end).trim() + (end < text.length ? '…' : '');
}
