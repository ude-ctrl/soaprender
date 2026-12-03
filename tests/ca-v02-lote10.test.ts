import { expect, test } from 'vitest';
import { catalog } from '../src/content/catalog';
import { historicalItem, revisionFor, lote10Revision, presentationOrder, displayLetter } from '../src/engine/presentation';
import snapshots from '../src/content/ca-v02-lote10-legacy.json';
test('L10: versões, chaves, ordem, metadados e inventário',()=>{
  expect(Object.keys(snapshots)).toHaveLength(19);
  for(const [id,snapshot] of Object.entries(snapshots)){
    const item=catalog.items.get(id)!;expect(item).toBeDefined();
    expect(revisionFor(id)).toBe(lote10Revision);
    expect(historicalItem(item).data).toEqual(snapshot);
    expect(historicalItem(item,lote10Revision)).toBe(item);
    if(item.kind==='question' && 'gabarito' in snapshot){
      expect(item.data.gabarito).toBe(snapshot.gabarito);expect(item.data.origem).toBe(snapshot.origem);
      expect(Object.keys(item.data.analise_distratores).sort().join('')).toBe('ABCDE'.replace(item.data.gabarito,''));
      const order=presentationOrder(id,1);expect(order['ABCDE'.indexOf(displayLetter(order,item.data.gabarito))]).toBe(item.data.gabarito);
    }else if(item.kind==='card' && 'tags' in snapshot)expect(item.data.tags).toEqual(snapshot.tags);
  }
  expect(catalog.bundle.unidades).toHaveLength(45);
  expect(catalog.bundle.unidades.flatMap(u=>u.questoes)).toHaveLength(628);
  expect(catalog.bundle.unidades.flatMap(u=>u.flashcards)).toHaveLength(1027);
  for(const id of ["RED-FCC-01-CA10-T001","RED-FCC-02-CA10-T001","RED-FCC-03-CA10-T001","RED-FCC-04-CA10-T001"])expect(catalog.items.has(id)).toBe(false);
  for(let n=1;n<=4;n++){const u=catalog.units.get('RED-FCC-0'+n)!;expect(u.questoes).toHaveLength(13);expect(u.flashcards).toHaveLength(20);}
});
test('L10: regras materiais e protocolo didático, sem nota oficial',()=>{
  const a=catalog.units.get('RED-FCC-01')!.teoria_md;
  const d=catalog.units.get('RED-FCC-04')!.teoria_md;
  expect(a).toContain('até sete linhas constitui hipótese expressa de nota zero');
  expect(a).toContain('conforme 10.7');
  expect(a).toContain('alíneas l e m');
  expect(d).toContain('pontuação relativa ao domínio da norma-padrão (10.9)');
  expect(d).toContain('serão desconsiderados');
  expect(d).toContain('Protocolo de devolutiva didática (não oficial)');
  expect(d).toContain('não verificáveis');
  expect(d).toContain('não equivalente à nota FCC');
  expect(d).toContain('Solicitar nova versão pelo próprio candidato');
  expect(d.indexOf('Faça uma primeira tentativa')).toBeLessThan(d.indexOf('Redija de 20 a 30 linhas'));
});
