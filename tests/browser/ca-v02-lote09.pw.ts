import { expect, test } from '@playwright/test';
test('L09: referências e backup com legendas e imagens em dois temas', async ({ page }) => {
  await page.setViewportSize({width:1440,height:900});
  await page.goto('/');
  const openUnit=async (id:string)=>{
    await page.getByRole('button',{name:'Buscar unidade ou assunto'}).click();
    const dialog=page.getByRole('dialog');
    await dialog.getByRole('searchbox').fill(id);
    await dialog.locator('li button').first().click();
  };
  for(const width of [1440,360]){
    await page.setViewportSize({width,height:900});
    for(const [id,alt,legend] of [
      ['CG-INF-02','Referências e cópia uma coluna à direita e uma linha abaixo.','não a movimentação ou o recorte de células'],
      ['CG-INF-04','Cadeias de restauração incremental e diferencial.','cópia é dispensável para restaurar o estado de quarta']
    ]){
      await openUnit(id);
      const img=page.getByRole('img',{name:alt,exact:true});
      await img.scrollIntoViewIfNeeded();
      await expect(img).toBeVisible();
      await expect.poll(()=>img.evaluate(el=>(el as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
      await expect(page.getByText(legend,{exact:false})).toBeVisible();
      if(id==='CG-INF-02'){
        await expect(page.locator('article code').filter({hasText:'=A3*$D$1'})).toHaveCount(1);
        await expect(page.locator('article code').filter({hasText:'CONT.VALORES(A1:A4)'})).toHaveCount(1);
      }
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width);
    }
    if(width===1440)await page.getByRole('button',{name:'Usar aparência escura'}).click();
  }
});
