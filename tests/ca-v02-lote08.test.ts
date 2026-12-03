import { expect, test } from 'vitest';
import { readFileSync } from 'node:fs';
import { catalog } from '../src/content/catalog';
import { historicalItem, revisionFor, lote08Revision, presentationOrder, displayLetter } from '../src/engine/presentation';
import snapshots from '../src/content/ca-v02-lote08-legacy.json';
import first from '../src/content/ca-002-legacy.json';
import second from '../src/content/ca-v02-lotes02-05-legacy.json';
import third from '../src/content/ca-v02-lote06-legacy.json';
test('L08: snapshots, chaves, ordem e inventário preservados', () => {
  expect(Object.keys(snapshots)).toHaveLength(33);
  for (const [id, snapshot] of Object.entries(snapshots)) {
    const item = catalog.items.get(id)!;
    expect(item).toBeDefined();
    expect([first, second, third].some(map => Object.hasOwn(map, id))).toBe(false);
    expect(revisionFor(id)).toBe(lote08Revision);
    expect(historicalItem(item).data).toEqual(snapshot);
    expect(historicalItem(item, lote08Revision)).toBe(item);
    if (item.kind === 'question' && 'gabarito' in snapshot) {
      expect(item.data.gabarito).toBe(snapshot.gabarito);
      expect(item.data.origem).toBe(snapshot.origem);
      expect(Object.keys(item.data.analise_distratores).sort().join('')).toBe('ABCDE'.replace(item.data.gabarito,''));
      const order = presentationOrder(id, 1);
      expect(order['ABCDE'.indexOf(displayLetter(order, item.data.gabarito))]).toBe(item.data.gabarito);
    } else if (item.kind === 'card' && 'tags' in snapshot) expect(item.data.tags).toEqual(snapshot.tags);
  }
  expect(catalog.bundle.unidades).toHaveLength(45);
  expect(catalog.bundle.unidades.flatMap(u => u.questoes)).toHaveLength(628);
  expect(catalog.bundle.unidades.flatMap(u => u.flashcards)).toHaveLength(1027);
  for (const id of ["CG-RLM-01-CA08-Q001","CG-RLM-02-CA08-Q001","CG-RLM-03-CA08-Q001","CG-RLM-04-CA08-Q001","CG-RLM-05-CA08-Q001"]) expect(catalog.items.has(id)).toBe(false);
  for (let n=1;n<=5;n++) {
    const unit=catalog.units.get('CG-RLM-0'+n)!;
    expect(unit.questoes).toHaveLength(13);
    expect(unit.flashcards).toHaveLength(20);
  }
});
test('L08: cálculos de referência e correções pedagógicas', () => {
  const q=(id:string)=>{const item=catalog.items.get(id)!;if(item.kind!=='question')throw Error(id);return item.data;};
  const gcd=(a:number,b:number):number=>b?gcd(b,a%b):a;
  expect(gcd(12,6)).toBe(6);expect(gcd(48,72)).toBe(24);
  expect(48/24+72/24).toBe(5);
  expect(38+13).toBe(51);expect(12*2).toBe(24);expect(Math.hypot(6,8)).toBe(10);
  expect(-(4**2)+(-3)**2+2).toBe(-5);
  expect((3/4)*(3/5)).toBeCloseTo(9/20);
  expect((3/4)/(3/8)+2**2*3).toBe(14);
  expect(48/6).toBe(8);expect(100*1.2*.8).toBeCloseTo(96);expect(1.1**2).toBeCloseTo(1.21);
  expect((2+4+4+8+12)/5).toBe(6);expect(Math.sqrt(16)).toBe(4);expect((2+0+2)/3).toBeCloseTo(4/3);
  expect(q('CG-RLM-01-EXP-Q002').alternativas.C).toContain('Exatamente um');
  expect(q('CG-RLM-02-Q005').enunciado).not.toContain('também');
  expect(q('CG-RLM-03-EXP-Q007').analise_distratores.D).toContain('9/20');
  expect(q('CG-RLM-04-Q002').enunciado).toContain('desde o início por seis');
  expect(catalog.units.get('CG-RLM-03')!.teoria_md).toContain('MDC(12,6)=6');
  expect(catalog.units.get('CG-RLM-05')!.teoria_md).toContain('total 18');
});
test('T5: geometria e dados acessíveis do estímulo separado, sem resposta impressa', () => {
  const svg=readFileSync(new URL('../docs/auditoria/v0.2/CG-RLM-05-CA08-Q001.svg',import.meta.url),'utf8');
  const bars=[...svg.matchAll(/<rect x="(\d+)" y="(\d+)" width="(\d+)" height="(\d+)"\/>/g)].map(m=>m.slice(1).map(Number));
  expect(bars).toEqual([[100,88,120,232],[220,146,240,174],[460,88,120,232]]);
  const areas=bars.map(b=>b[2]/24*b[3]/58);
  expect(areas).toEqual([20,30,20]);expect(areas[1]/areas.reduce((a,b)=>a+b,0)*100).toBeCloseTo(42.857,2);
  expect(svg).toContain('Densidade de frequência (observações/minuto)');
  expect(svg).not.toContain('42,9%');
  expect(svg).not.toContain('total 70');
});
