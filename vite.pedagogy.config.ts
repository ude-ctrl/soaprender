import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
const geo = fileURLToPath(new URL('./src/content/catalog',import.meta.url));
const isolation = fileURLToPath(new URL('./src/courses/ee-pedagogia/isolatedGeoCatalog.ts',import.meta.url));
export default defineConfig(({mode})=>({base:'./',publicDir:false,plugins:[{
 name:'pedagogia-catalog-isolation',enforce:'pre',
 resolveId(source,importer){if(importer&&source.startsWith('.')&&resolve(dirname(importer),source).replace(/\.ts$/,'')===geo)return isolation}
},react(),tailwindcss()],define:{'import.meta.env.VITE_PEDAGOGY':JSON.stringify('1')},build:mode==='pages' ? {
   // Geografia has already built the production root, with its original keys.
   outDir:'dist',emptyOutDir:false,assetsDir:'assets/cursos',
   rolldownOptions:{input:['cursos/index.html','ee-pedagogia/index.html']}
 } : {outDir:'dist-pedagogy',rolldownOptions:{input:'pedagogy.html'}}}));
