import {test,expect,type Page} from '@playwright/test';
import {readFileSync} from 'node:fs';
const raw=JSON.parse(readFileSync(new URL('../../src/courses/ee-pedagogia/bundle.json',import.meta.url),'utf8')) as typeof import('../../src/courses/ee-pedagogia/bundle.json');
const base='/pedagogy.html',route=base+'#/ee-pedagogia/';
const btn=(p:Page,name:string)=>p.getByRole('button',{name,exact:true});
const first=raw.unidades[0];
const vfUnit=raw.unidades.find(u=>u.arcade_vf?.length)!;
const vf=vfUnit.arcade_vf![0];
async function start(p:Page,kind:string,unit?:string){
 await p.goto(route+'select/'+kind);const d=p.getByRole('dialog',{name:'Personalizar sessão de estudo'});await expect(d).toBeVisible();
 if(unit){await d.getByRole('button',{name:'Selecionar outra unidade'}).click();const u=raw.unidades.find(u=>u.topico_id===unit)!;await d.getByLabel('Disciplina',{exact:true}).selectOption(u.disciplina_id);await d.getByLabel('Unidade',{exact:true}).selectOption(unit)}
 await d.getByRole('button',{name:'Iniciar prática'}).click();await expect(p.locator('.practice-shell')).toBeVisible();
}
async function answer(p:Page,value:string){await p.locator(`label.option:has(input[value="${value}"])`).click();await btn(p,'Confirmar resposta').click();await expect(p.locator('.practice-feedback')).toBeVisible()}
async function download(p:Page){await p.goto(route+'settings');const pending=p.waitForEvent('download');await btn(p,'Exportar progresso').click();const file=await(await pending).path();return file!}
test('portal, shared chrome, question/card/VF, draft confirmation and independent indicators',async({page})=>{
 const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(base);await expect(page.getByRole('heading',{name:'Escolha seu curso'})).toBeVisible();
 await expect(page.getByRole('link',{name:/Acessar Geografia/})).toHaveAttribute('href','./geografia/index.html');
 await page.getByRole('link',{name:/Acessar EE-Pedagogia/}).click();
 await expect(page.getByRole('heading',{name:'Seu plano de estudos'})).toBeVisible();await expect(page.locator('.discipline-list li')).toHaveCount(6);
 await start(page,'question',first.topico_id);const firstChoice=page.locator('label.option').first();await firstChoice.click();await page.reload();await expect(page.locator('.option input:checked')).toHaveCount(1);
 await btn(page,'Confirmar resposta').click();await expect(page.getByRole('complementary',{name:'Feedback da questão'})).toBeVisible();await page.reload();await expect(page.getByRole('complementary',{name:'Feedback da questão'})).toBeVisible();await expect(btn(page,'Confirmar resposta')).toHaveCount(0);
 await start(page,'card',first.topico_id);await expect(page.locator('.ratings button')).toHaveCount(0);await btn(page,'Mostrar resposta').click();await expect(page.locator('.ratings button')).toHaveCount(4);for(const r of ['Errei','Difícil','Bom','Fácil'])await expect(page.locator('.ratings').getByRole('button',{name:new RegExp('^'+r+' em')})).toBeVisible();await page.locator('.ratings').getByRole('button',{name:/^Bom em/}).click();await expect(page.getByRole('status',{name:''}).filter({hasText:'Próxima revisão'})).toBeVisible();
 await start(page,'vf',vfUnit.topico_id);await page.locator('label.option:has(input[value="false"])').click();await page.reload();await expect(page.locator('.option input:checked')).toHaveValue('false');await btn(page,'Confirmar resposta').click();await expect(page.getByRole('complementary',{name:'Feedback V/F'})).toBeVisible();
 await page.goto(route+'progress');await expect(page.getByText('V/F · histórico')).toBeVisible();await expect(page.getByText('Sem XP ou agendamento automático.')).toBeVisible();expect(errors).toEqual([]);
});
test('shared themes and reader controls across viewport, keyboard focus and search',async({page})=>{
 await page.goto(route+'unit/CG-RLM-01');await expect(page.locator('.reader-copy')).toBeVisible();await btn(page,'Sumário da unidade').focus();await page.keyboard.press('Enter');await expect(page.getByRole('dialog',{name:'Sumário da unidade'})).toBeVisible();await page.keyboard.press('Escape');await expect(btn(page,'Sumário da unidade')).toBeFocused();
 await btn(page,'Síntese').click();await expect(page.locator('.summary-body')).toBeVisible();await btn(page,'Teoria').click();
 const sidebar=page.locator('.site-sidebar');
 const exitFocus=btn(page,'Sair do Foco Total');
 await btn(page,'Foco Total').click();
 await expect(exitFocus).toHaveAttribute('aria-pressed','true');
 await expect(sidebar).toBeHidden();
 await page.reload();
 // Hidden also matches a missing element. Wait for the restored reader before Escape.
 await expect(page.locator('[id="CG-RLM-01--inicio"]')).toBeVisible();
 await expect(exitFocus).toBeVisible();
 await expect(exitFocus).toHaveAttribute('aria-pressed','true');
 await expect(sidebar).toHaveCount(1);
 await expect(sidebar).toBeHidden();
 await exitFocus.press('Escape');
 await expect(sidebar).toBeVisible();
 await expect(btn(page,'Foco Total')).toHaveAttribute('aria-pressed','false');
 await btn(page,'Buscar unidade ou assunto').click();await page.getByRole('searchbox').fill('CG-RLM-01');await page.locator('.search-results li button').first().click();await expect(page.locator('[id="CG-RLM-01--inicio"]')).toBeFocused();
 for(const width of [320,375,768,1024,1440]){await page.setViewportSize({width,height:900});await page.goto(route+'settings');for(const theme of ['Padrão','Escuro','Conforto']){await btn(page,theme).click();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true)}}
 await page.reload();await expect(page.locator('html')).toHaveAttribute('data-profile','comfort');
});
test('isolamento, backup inválido, duas abas e ausência de XP de V/F',async({context,page})=>{
 await page.goto(base);await page.evaluate(()=>localStorage.setItem('soaprender.progress.v1','geo-sentinel'));
 await page.goto(route+'settings');await page.locator('input[type=file]').setInputFiles({name:'geo.json',mimeType:'application/json',buffer:Buffer.from('{"version":1,"attempts":[]}')});await expect(page.getByRole('status').filter({hasText:'Arquivo inválido'})).toBeVisible();
 const other=await context.newPage();await other.goto(route+'progress');await start(page,'vf',vfUnit.topico_id);await answer(page,String(!vf.gabarito));await expect(other.getByText('0 acertos · 1 erros',{exact:true})).toBeVisible();
 await page.goto(route+'review');await expect(page.getByRole('button',{name:/Disponíveis \(0\)/})).toBeVisible();await expect(page.getByRole('heading',{name:'V/F — Caderno de erros (1)'})).toBeVisible();
 expect(await page.evaluate(()=>localStorage.getItem('soaprender.progress.v1'))).toBe('geo-sentinel');
 expect(await page.evaluate(async()=> (await indexedDB.databases()).every(d=>d.name!=='soaprender-progress'))).toBe(true);
});
test('manual recovery, scoped reset and original backup round trip',async({page})=>{
 await start(page,'vf',vfUnit.topico_id);await answer(page,String(!vf.gabarito));await page.goto(route+'review');await page.locator('.ped-vf-panel .review-list button, .ped-vf-panel li button').last().click();await answer(page,String(vf.gabarito));
 await page.goto(route+'review');await expect(page.getByRole('heading',{name:'V/F — Caderno de erros (0)'})).toBeVisible();
 const file=await download(page);await btn(page,'Reset geral').click();await btn(page,'Zerar progresso').click();await expect(page.getByRole('status').filter({hasText:'Histórico apagado'})).toBeVisible();
 await page.locator('input[type=file]').setInputFiles(file);await btn(page,'Substituir').click();await expect(page.getByRole('status').filter({hasText:'Progresso importado'})).toBeVisible();await page.goto(route+'progress');await expect(page.getByText('1 acertos · 1 erros',{exact:true})).toBeVisible();
});
test('14 figuras preservadas, leitura e prática em 375px',async({page})=>{
 await page.setViewportSize({width:375,height:812});let count=0;
 for(const u of raw.unidades.filter(u=>u.teoria_md.includes('.svg)'))){
  await page.goto(route+'unit/'+u.topico_id);
  // Hash navigation can complete while the preceding article is still on screen.
  const reader=page.locator('.reader-copy').filter({has:page.locator('[id="'+u.topico_id+'--inicio"]')});
  await expect(reader).toBeVisible();
  const images=reader.locator('img');
  const expected=u.teoria_md.split('.svg)').length-1;
  await expect(images).toHaveCount(expected);
  for(let i=0;i<expected;i++){
   // Resolve the current image on each poll, including after a React render.
   await expect.poll(()=>images.nth(i).evaluate((img:HTMLImageElement)=>{
    img.scrollIntoView({block:'center',behavior:'instant'});
    return img.isConnected && img.complete && img.naturalWidth>0 && img.naturalHeight>0;
   })).toBe(true);
   count++;
  }
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
 }
 expect(count).toBe(14);await start(page,'question',first.topico_id);await answer(page,'A');expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
});
test('falha de armazenamento, caminho inválido, foco e recuperação da sessão',async({page})=>{
 await page.addInitScript(()=>{IDBFactory.prototype.open=function(){throw Error('simulated unavailable storage')}});
 await start(page,'question',first.topico_id);await expect(page.getByRole('alert')).toContainText('Não foi possível ler o histórico');await page.locator('label.option').first().click();await expect(btn(page,'Confirmar resposta')).toBeDisabled();
 await btn(page,'Foco Total').click();await expect(page.locator('.site-sidebar')).toBeHidden();await page.keyboard.press('Escape');await expect(page.locator('.site-sidebar')).toBeVisible();await page.goto(route+'invalida');await expect(page.getByRole('heading',{name:'Endereço inválido'})).toBeVisible();
});

test('reset em outra aba invalida checkpoint de prática',async({context,page})=>{
 await start(page,'question',first.topico_id);
 await answer(page,'A');
 await btn(page,'Próximo item').click();
 await expect(page.getByRole('heading',{name:/^Questão 2 de /})).toBeVisible();
 const other=await context.newPage();
 await other.goto(route+'settings');
 await expect(btn(other,'Reset geral')).toBeEnabled();
 await btn(other,'Reset geral').click();
 await btn(other,'Zerar progresso').click();
 await expect(other.getByText('Histórico apagado.')).toBeVisible();
 await page.bringToFront();
 await expect(page.getByRole('heading',{name:/^Questão 1 de /})).toBeVisible();
 await expect(page.getByText(/Uma sessão foi reiniciada/)).toBeVisible();
 await expect(page.locator('.option input:checked')).toHaveCount(0);
 await page.reload();
 await expect(page.getByRole('heading',{name:/^Questão 1 de /})).toBeVisible();
});
test('restauração de histórico diferente reinicia sessão suspensa mesmo com o mesmo item',async({page})=>{
 await start(page,'question',first.topico_id);
 await answer(page,'A');
 await btn(page,'Próximo item').click();
 await expect(page.getByRole('heading',{name:/^Questão 2 de /})).toBeVisible();
 const file=await download(page);
 const saved=JSON.parse(readFileSync(file,'utf8'));
 expect(saved.attempts).toHaveLength(1);
 saved.attempts[0].submissionId='restored-other-submission';
 await page.locator('input[type=file]').setInputFiles({name:'restored.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(saved))});
 await btn(page,'Substituir').click();
 await expect(page.getByText('Progresso importado.')).toBeVisible();
 await start(page,'question',first.topico_id);
 await expect(page.getByRole('heading',{name:/^Questão 1 de /})).toBeVisible();
 await expect(page.locator('.option input:checked')).toHaveCount(0);
 const exported=JSON.parse(readFileSync(await download(page),'utf8'));
 expect(exported).toEqual(saved);
});
