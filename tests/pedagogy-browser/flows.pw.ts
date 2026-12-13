import {test,expect} from '@playwright/test';
const base='/pedagogy.html';
test('portal, real catalog and question, card, V/F with independent history',async({page})=>{
 const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(base);await expect(page.getByRole('heading',{name:'Escolha seu curso'})).toBeVisible();
 await expect(page.getByRole('link',{name:/Acessar Geografia/})).toHaveAttribute('href','https://ude-ctrl.github.io/soaprender/');
 await page.getByRole('link',{name:/Acessar EE-Pedagogia/}).click();
 await expect(page.getByRole('heading',{name:'Seu plano de estudos'})).toBeVisible();
 await page.goto(base+'#/ee-pedagogia/select/question');await expect(page.locator('.rows .rowitem')).toHaveCount(40);
 await page.getByRole('button',{name:'Praticar esta unidade'}).click();
 await page.locator('.option').first().click();await page.reload();await expect(page.locator('.option').first()).toHaveAttribute('aria-pressed','true');
 await page.getByRole('button',{name:'Confirmar resposta'}).click();await expect(page.getByRole('status')).toContainText('Gabarito');
 await page.reload();await expect(page.getByRole('button',{name:'Confirmar resposta'})).toBeDisabled();
 await page.goto(base+'#/ee-pedagogia/select/card');await page.getByRole('button',{name:'Praticar esta unidade'}).click();
 await expect(page.getByRole('button',{name:/Errei/})).toHaveCount(0);
 await page.getByRole('button',{name:'Revelar resposta'}).click();await expect(page.getByRole('button',{name:/Errei/})).toBeVisible();
 await expect(page.getByRole('button',{name:/Difícil/})).toBeVisible();await expect(page.getByRole('button',{name:/Bom/})).toBeVisible();await expect(page.getByRole('button',{name:/Fácil/})).toBeVisible();
 await page.getByRole('button',{name:/Bom/}).click();await expect(page.getByRole('status')).toContainText('Autoavaliação registrada');
 await page.goto(base+'#/ee-pedagogia/select/vf');await expect(page.locator('.rows .rowitem')).toHaveCount(10);await page.getByRole('button',{name:'Praticar esta unidade'}).click();
 await page.getByRole('button',{name:/F Falso/}).click();await page.reload();await expect(page.getByRole('button',{name:/F Falso/})).toHaveAttribute('aria-pressed','true');
 await page.getByRole('button',{name:'Confirmar resposta'}).click();await expect(page.getByRole('status')).toContainText('Gabarito');
 await page.goto(base+'#/ee-pedagogia/progress');await expect(page.getByText('1 tentativas',{exact:false}).first()).toBeVisible();await expect(page.getByRole('heading',{name:'V/F',exact:true})).toBeVisible();await expect(page.getByText('Sem XP ou agendamento automático.')).toBeVisible();
 expect(errors).toEqual([]);
});
test('themes, dimensions, reading and accessible dialog',async({page})=>{
 await page.goto(base+'#/ee-pedagogia/unit/CG-RLM-01');
 await expect(page.locator('article.reading')).toBeVisible();await page.getByRole('button',{name:'Sumário',exact:true}).click();await expect(page.getByRole('dialog')).toBeVisible();await page.keyboard.press('Escape');await expect(page.getByRole('dialog')).not.toBeVisible();
 for(const width of [320,375,768,1024,1440]){
  await page.setViewportSize({width,height:900});await page.goto(base+'#/ee-pedagogia/settings');
  for(const theme of ['Padrão','Escuro','Conforto']){
   await page.getByRole('button',{name:theme,exact:true}).click();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1)).toBe(true);
  }
 }
 await page.setViewportSize({width:1440,height:900});await page.goto(base+'#/ee-pedagogia/');await page.screenshot({path:'../entrega/pedagogia-home.png',fullPage:true});
 await page.goto(base+'#/');await page.screenshot({path:'../entrega/portal.png',fullPage:true});
});
test('isolated storage and invalid backup, two tabs, manual V/F recovery',async({context,page})=>{
 await page.goto(base);await page.evaluate(()=>localStorage.setItem('soaprender.progress.v1','geo-sentinel'));
 await page.goto(base+'#/ee-pedagogia/settings');
 await page.locator('input[type=file]').setInputFiles({name:'geo.json',mimeType:'application/json',buffer:Buffer.from('{"version":1,"attempts":[]}')});await expect(page.getByRole('status')).toContainText('Backup incompatível');
 const other=await context.newPage();await other.goto(base+'#/ee-pedagogia/progress');
 await page.goto(base+'#/ee-pedagogia/select/vf');await page.getByRole('button',{name:'Praticar esta unidade'}).click();await page.getByRole('button',{name:/F Falso/}).click();await page.getByRole('button',{name:'Confirmar resposta'}).click();
 await expect(page.getByRole('status')).toContainText('Gabarito');await expect(other.getByText(/1 tentativas · 0 acertos · 1 erros/)).toBeVisible();
 await page.goto(base+'#/ee-pedagogia/review');await expect(page.getByRole('heading',{name:'Agenda devida (0)'})).toBeVisible();await expect(page.getByRole('heading',{name:'Caderno de erros (1)'})).toBeVisible();
 expect(await page.evaluate(()=>localStorage.getItem('soaprender.progress.v1'))).toBe('geo-sentinel');
});
test('manual recovery, scope reset, export and restore history', async({page})=>{
 await page.goto(base+'#/ee-pedagogia/select/vf');
 await page.getByRole('button',{name:'Praticar esta unidade'}).click();await page.getByRole('button',{name:/F Falso/}).click();await page.getByRole('button',{name:'Confirmar resposta'}).click();
 await expect(page.getByRole('status')).toContainText('Resposta incorreta');
 await page.goto(base+'#/ee-pedagogia/review');await page.getByRole('button',{name:'Rever',exact:true}).click();await page.getByRole('button',{name:/V Verdadeiro/}).click();await page.getByRole('button',{name:'Confirmar resposta'}).click();await expect(page.getByRole('status')).toContainText('Resposta correta');
 await page.goto(base+'#/ee-pedagogia/review');await expect(page.getByRole('heading',{name:'Caderno de erros (0)'})).toBeVisible();
 await page.goto(base+'#/ee-pedagogia/settings');
 const downloadPromise=page.waitForEvent('download');await page.getByRole('button',{name:'Exportar backup do histórico'}).click();const download=await downloadPromise;const file=await download.path();
 page.once('dialog',d=>d.accept());await page.getByRole('button',{name:'Apagar histórico selecionado'}).click();await expect(page.getByRole('status')).toContainText('Histórico apagado');
 page.once('dialog',d=>d.accept());await page.locator('input[type=file]').setInputFiles(file!);await expect(page.getByRole('status')).toContainText('Backup restaurado');
 await page.goto(base+'#/ee-pedagogia/progress');await expect(page.getByText('2 tentativas · 1 acertos · 1 erros')).toBeVisible();
});
test('figures, reading and practice reflow at mobile and narrow desktop',async({page})=>{
 const ids=['CG-RLM-01','CG-RLM-02','CG-RLM-03','CG-RLM-04','CG-RLM-05','CG-GHM-01','CG-GHM-02','CG-GHM-03','CG-GHM-04','CG-GHM-05','CG-GHM-06','CG-GHM-07','CG-GHM-08','CG-INF-01','CG-INF-02','CG-INF-03','CG-INF-04','CG-INF-05'];
 let count=0;
 await page.setViewportSize({width:375,height:812});
 for(const id of ids){await page.goto(base+'#/ee-pedagogia/unit/'+id);await expect(page.locator('article.reading')).toBeVisible();for(const img of await page.locator('.reading img').all()){await img.scrollIntoViewIfNeeded();await expect.poll(()=>img.evaluate(el=>(el as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);count++}expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1)).toBe(true)}
 expect(count).toBe(14);
 await page.goto(base+'#/ee-pedagogia/select/question');await page.getByRole('button',{name:'Praticar esta unidade'}).click();await page.locator('.option').first().click();await page.getByRole('button',{name:'Confirmar resposta'}).click();await expect(page.getByRole('status')).toContainText('Gabarito');expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1)).toBe(true);
 await page.screenshot({path:'../entrega/pedagogia-mobile-pratica.png',fullPage:true});
 await page.goto(base+'#/ee-pedagogia/unit/CG-RLM-01');await page.screenshot({path:'../entrega/pedagogia-mobile-leitura.png',fullPage:true});
});
test('storage failure prevents confirmation, route recovery and focus escape',async({page})=>{
 await page.addInitScript(()=>{IDBFactory.prototype.open=function(){throw new Error('simulated unavailable storage')}});
 await page.goto(base+'#/ee-pedagogia/select/question');await expect(page.getByRole('alert')).toContainText('Não foi possível ler o histórico');
 await page.getByRole('button',{name:'Praticar esta unidade'}).click();await page.locator('.option').first().click();await expect(page.getByRole('button',{name:'Confirmar resposta'})).toBeDisabled();
 await page.getByRole('button',{name:'Foco Total',exact:true}).click();await expect(page.locator('.sidebar')).not.toBeVisible();await page.keyboard.press('Escape');await expect(page.locator('.sidebar')).toBeVisible();await page.goto(base+'#/ee-pedagogia/invalida');await expect(page.getByRole('heading',{name:'Endereço inválido'})).toBeVisible();
});
