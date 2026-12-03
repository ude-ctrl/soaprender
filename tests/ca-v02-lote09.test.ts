import { expect, test } from 'vitest';
import { catalog } from '../src/content/catalog';
import { historicalItem, revisionFor, lote09Revision, presentationOrder, displayLetter } from '../src/engine/presentation';
import snapshots from '../src/content/ca-v02-lote09-legacy.json';
import first from '../src/content/ca-002-legacy.json';
import second from '../src/content/ca-v02-lotes02-05-legacy.json';
import third from '../src/content/ca-v02-lote06-legacy.json';
test('L09: snapshots, chaves e inventário', () => {
  expect(Object.keys(snapshots)).toHaveLength(33);
  for (const [id, snapshot] of Object.entries(snapshots)) {
    const item=catalog.items.get(id)!;
    expect(item).toBeDefined();
    expect([first,second,third].some(map=>Object.hasOwn(map,id))).toBe(false);
    expect(revisionFor(id)).toBe(lote09Revision);
    expect(historicalItem(item).data).toEqual(snapshot);
    expect(historicalItem(item,lote09Revision)).toBe(item);
    if(item.kind==='question' && 'gabarito' in snapshot){
      expect(item.data.gabarito).toBe(snapshot.gabarito);
      expect(item.data.origem).toBe(snapshot.origem);
      expect(Object.keys(item.data.analise_distratores).sort().join('')).toBe('ABCDE'.replace(item.data.gabarito,''));
      const order=presentationOrder(id,1);
      expect(order['ABCDE'.indexOf(displayLetter(order,item.data.gabarito))]).toBe(item.data.gabarito);
    }else if(item.kind==='card' && 'tags' in snapshot)expect(item.data.tags).toEqual(snapshot.tags);
  }
  expect(catalog.bundle.unidades).toHaveLength(45);
  expect(catalog.bundle.unidades.flatMap(u=>u.questoes)).toHaveLength(628);
  expect(catalog.bundle.unidades.flatMap(u=>u.flashcards)).toHaveLength(1027);
  for(const id of ["CG-INF-01-CA09-Q001","CG-INF-02-CA09-Q001","CG-INF-03-CA09-Q001","CG-INF-04-CA09-Q001","CG-INF-05-CA09-Q001"])expect(catalog.items.has(id)).toBe(false);
  for(let n=1;n<=5;n++){const u=catalog.units.get('CG-INF-0'+n)!;expect(u.questoes).toHaveLength(13);expect(u.flashcards).toHaveLength(20);}
});
test('L09: sintaxe textual e cálculos de referência (não execução de Excel)',()=>{
  const theory=catalog.units.get('CG-INF-02')!.teoria_md;
  expect(theory).toContain('A4 contém `=""`');
  expect(theory).toContain('`CONT.NÚM(A1:A4)` retorna 1');
  expect(theory).toContain('`CONT.VALORES(A1:A4)` retorna 3');
  expect(theory).toContain('| `$A$1` | `$A$1` |');
  expect(theory).toContain('| `$A1` | `$A2` |');
  expect(theory).toContain('| `A$1` | `B$1` |');
  expect(theory).toContain('`=A3*$D$1`');
  const q=catalog.items.get('CG-INF-02-Q004')!;
  if(q.kind!=='question')throw Error('Q004');
  expect(q.data.enunciado).toContain('=SE(A1>=6;"Aprovado";"Reprovado")');
  expect(q.data.alternativas[q.data.gabarito]).toBe('Reprovado.');
  expect(5.9>=6).toBe(false);
  const cells=[7,'texto',undefined,''];
  expect(cells.filter(x=>typeof x==='number')).toHaveLength(1);
  expect(cells.filter(x=>x!==undefined)).toHaveLength(3);
  const candidate=[0,'pendente',undefined,'',12];
  expect(candidate.filter(x=>typeof x==='number')).toHaveLength(2);
  expect(candidate.filter(x=>x!==undefined)).toHaveLength(4);
  const card=catalog.items.get('CG-INF-01-FC004')!;
  if(card.kind!=='card')throw Error('FC004');
  expect(card.data.verso).toContain("`\\ / : * ? \" < > |`");
});
test('L09: precisão normativa e complementos de diagramas',()=>{
  const theory=catalog.units.get('CG-INF-05')!.teoria_md;
  expect(theory).toContain('Lei 15.352/2026');
  expect(theory).toContain('Agência Nacional de Proteção de Dados');
  expect(theory).toContain('art. 41 atribui a indicação ao controlador, ressalvadas dispensas regulatórias');
  expect(theory).toContain('art. 6º, trata a indicação pelo operador como facultativa');
  expect(theory).toContain('A LGPD não afirma literalmente');
  expect(catalog.units.get('CG-INF-04')!.teoria_md).toContain('cópia é dispensável');
  expect(catalog.units.get('CG-INF-02')!.teoria_md).toContain('não a movimentação ou o recorte');
});
