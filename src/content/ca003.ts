import notes from './ca003-notes.json';

export type Course = 'GEO' | 'PED';
export const caRevision = 'ca-003-v1.0';
type Delta = {ref:string; unit:string; id:string; kind:string; changes:string[][]};
type Source = {unidades: {topico_id:string; questoes:{questao_id:string}[]; flashcards:{card_id:string}[]}[]};

// Apply only the reviewed literal strings to a detached copy. A failed precondition
// aborts the entire catalog, before any partial version can reach a session.
export function revise<T extends Source>(source:T, rows:Delta[]):T {
  const copy = structuredClone(source);
  for (const row of rows) {
    const u = copy.unidades.find(u => u.topico_id === row.unit);
    const target = row.kind === 'unidade' && row.unit === row.id ? u :
      row.kind === 'questoes' ? u?.questoes.find(q => q.questao_id === row.id) :
      row.kind === 'flashcards' ? u?.flashcards.find(f => f.card_id === row.id) : undefined;
    if (!target) throw Error('Alvo ausente: '+row.ref);
    for (const [path, before, after] of row.changes) {
      if (!/^(teoria_md|enunciado|frente|verso|justificativa_gabarito|(alternativas|analise_distratores)\.[A-E])$/.test(path))
        throw Error('Campo não autorizado: '+row.ref);
      const [parent, child] = path.split('.');
      const obj = target as Record<string,unknown>;
      const fields = child ? obj[parent] as Record<string,unknown> : obj;
      if (fields[child || parent] !== before || !after) throw Error('Pré-imagem divergente: '+row.ref);
      fields[child || parent] = after;
    }
  }
  return copy;
}

export function guidance(course:Course) {
  return notes.map(note => ({...note,origins:note.ocorrencias_origem.filter(x=>x.curso===course)}))
    .filter(note=>note.origins.length);
}

export function administrative(course:Course) {
  return new Set(guidance(course).flatMap(note=>note.origins.map(x=>x.id)));
}

// An independent prospective view. Canonical coverage, IDs and attempts are never rewritten.
export function practiceView<T extends Source>(source:T, excluded:Set<string>):T {
  const copy = structuredClone(source);
  for (const u of copy.unidades) {
    u.questoes = u.questoes.filter(q=>!excluded.has(q.questao_id));
    u.flashcards = u.flashcards.filter(f=>!excluded.has(f.card_id));
    if (!u.questoes.length || !u.flashcards.length) throw Error('Unidade sem prática: '+u.topico_id);
  }
  return copy;
}
