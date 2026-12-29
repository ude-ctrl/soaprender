// Test the artifact under a project subpath, not a SPA fallback or the domain root.
import { chromium } from '@playwright/test';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
import assert from 'node:assert/strict';
const previous=process.env.PAGES_PREVIOUS_DIST;
let root=resolve(previous||'dist');
const prefix='/soaprender/';
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.woff2':'font/woff2'};
const errors=[];
const server=createServer(async(req,res)=>{
 try{
  const path=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
  assert(path.startsWith(prefix));
  const file=resolve(root,path.slice(prefix.length)+(path.endsWith('/')?'index.html':''));
  assert(file.startsWith(root+sep));
  const body=await readFile(file);
  res.writeHead(200,{'content-type':mime[extname(file)]||'application/octet-stream','cache-control':'no-store'});res.end(body);
 }catch{res.writeHead(404);res.end()}
});
const browser=await chromium.launch({executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE});
await new Promise(done=>server.listen(0,'127.0.0.1',done));
const url='http://127.0.0.1:'+server.address().port+prefix;
const ctx=await browser.newContext({viewport:{width:1440,height:900}});
ctx.setDefaultTimeout(8000);
ctx.on('page',page=>page.on('pageerror',err=>errors.push(err.message)));
ctx.on('response',r=>{if(r.status()>=400)errors.push([r.status(),r.url()])});
const button=(p,name)=>p.getByRole('button',{name,exact:true});
const settings=async p=>{await button(p,'Ajustes').click();await button(p,'Exportar progresso').waitFor()};
async function backup(p) {
 const wait=p.waitForEvent('download');await button(p,'Exportar progresso').click();
 return JSON.parse(await readFile(await (await wait).path(),'utf8'));
}
async function restore(p,data,valid=true) {
 await p.getByLabel('Importar progresso').setInputFiles({name:'history.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))});
 if(!valid){await p.getByText(/Arquivo inválido/).waitFor();assert.equal(await p.getByRole('dialog').count(),0);return}
 await button(p,'Substituir').click();await p.getByRole('dialog').waitFor({state:'hidden'});
}
async function reset(p){
 await button(p,'Reset geral').click();await button(p,'Zerar progresso').click();await p.getByRole('dialog').waitFor({state:'hidden'});
 assert.deepEqual((await backup(p)).attempts,[]);
}
const home=async p=>p.getByRole('heading',{name:'Seu plano de estudos'}).waitFor();
const g={version:1,appearance:'dark',intensity:'focus',streakFreezes:2,attempts:[
 {itemId:'CG-POR-04-Q004',rating:'good',choice:'E',submissionId:'original:0',at:1789000000000,wasRecovery:false,editorialRevision:'ca-v02-lote07'},
 {itemId:'CG-POR-01-FC006',rating:'again',at:1789000000500,wasRecovery:false}]};
const ped={courseId:'ee-pedagogia',schemaVersion:1,release:'CA-EE-PED-001-L08-candidata',attempts:[
 {kind:'card',itemId:'CG-POR-01-FC006',rating:'easy',submissionId:'ped:0',at:1789000010000,wasRecovery:false}]};
try {
 const a=await ctx.newPage();
 await a.goto(url);await home(a);await settings(a);await restore(a,g);assert.deepEqual(await backup(a),g);
 const oldGeoPref=await a.evaluate(()=>localStorage.getItem('soaprender.visual.v1'));
 root=resolve('dist');await a.reload();await settings(a);assert.deepEqual(await backup(a),g);
 assert.equal(await a.evaluate(()=>localStorage.getItem('soaprender.visual.v1')),oldGeoPref);
 console.log('PASS Geografia: mesma raiz, IndexedDB e v1',previous?'após atualização da versão anterior':'após recarga');
 await button(a,'Cursos').click();await a.waitForURL(url+'cursos/');await a.getByRole('heading',{name:'Escolha seu curso'}).waitFor();
 const portalScripts=await a.evaluate(()=>performance.getEntriesByType('resource').filter(r=>r.name.endsWith('.js')).map(r=>({name:r.name,bytes:r.transferSize})));
 assert.ok(!portalScripts.some(r=>/InstitutionalApp-.*\.js$/.test(r.name)),'Portal must defer the Pedagogia module');
 console.log('Portal JS transfer (local, uncompressed):',portalScripts.reduce((n,r)=>n+r.bytes,0),'bytes');
 const [geo]=await Promise.all([ctx.waitForEvent('page'),a.getByRole('link',{name:'Acessar Geografia'}).click()]);
 await home(geo);assert.equal(geo.url(),url);await settings(geo);assert.deepEqual(await backup(geo),g);
 await a.getByRole('link',{name:'Acessar EE-Pedagogia'}).click();await home(a);assert.equal(a.url(),url+'ee-pedagogia/');
 const pedScripts=await a.evaluate(()=>performance.getEntriesByType('resource').filter(r=>r.name.endsWith('.js')).map(r=>({name:r.name,bytes:r.transferSize})));
 assert.ok(pedScripts.some(r=>/InstitutionalApp-.*\.js$/.test(r.name)),'Pedagogia module loads on demand');
 console.log('Pedagogia JS transfer (local, uncompressed):',pedScripts.reduce((n,r)=>n+r.bytes,0),'bytes');
 await settings(a);assert.deepEqual((await backup(a)).attempts,[]);
 await restore(a,g,false);await restore(a,ped);await button(a,'Conforto').click();
 await a.reload();await settings(a);assert.deepEqual(await backup(a),ped);
 assert.equal(await a.locator('html').getAttribute('data-profile'),'comfort');
 await restore(geo,ped,false);assert.deepEqual(await backup(geo),g);
 assert.equal(await geo.locator('html').getAttribute('data-profile'),'dark');
 const names=await a.evaluate(async()=> (await indexedDB.databases()).map(d=>d.name).sort());
 assert.deepEqual(names,['soaprender-progress','soaprender:ee-pedagogia:v1:history'].sort());
 console.log('PASS portal e duas abas: origens iguais, bases e temas independentes, backups cruzados recusados');
 await reset(a);assert.deepEqual(await backup(geo),g);await restore(a,ped);
 await reset(geo);assert.deepEqual(await backup(a),ped);await restore(geo,g);
 assert.deepEqual(await backup(geo),g);console.log('PASS resets independentes, restauração e exportação idênticas');
 await a.goto(url+'ee-pedagogia/#/ee-pedagogia/unit/CG-POR-04');await a.reload();await a.locator('.reader-copy').waitFor();
 assert.match(await a.locator('.reader-copy').innerText(),/pés de moleque/);
 await a.setViewportSize({width:375,height:812});await button(a,'Abrir ajustes').click();await button(a,'Voltar aos cursos').click();
 await a.waitForURL(url+'cursos/');await a.getByRole('heading',{name:'Escolha seu curso'}).waitFor();
 assert.equal(await a.evaluate(()=>document.documentElement.scrollWidth-innerWidth),0);
 await geo.setViewportSize({width:375,height:812});await button(geo,'Abrir ajustes').click();await button(geo,'Voltar aos cursos').click();await geo.waitForURL(url+'cursos/');
 console.log('PASS links móveis e recarga de leitura em subdiretório');
 if(previous){
  for(const tab of [geo,a])await tab.setViewportSize({width:1440,height:900});
  root=resolve(previous);await geo.goto(url);await settings(geo);assert.deepEqual(await backup(geo),g);
  root=resolve('dist');await a.goto(url+'ee-pedagogia/');await settings(a);assert.deepEqual(await backup(a),ped);
  console.log('PASS restauração do build anterior: Geografia lê v1 e dados de Pedagogia permanecem disponíveis na retomada');
 }
 assert.deepEqual(errors,[]);console.log('PASS zero falhas HTTP/JS observadas');
}finally{await browser.close();server.close()}
