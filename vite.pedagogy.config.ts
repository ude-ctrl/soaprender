import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
const geo = fileURLToPath(new URL('./src/content/catalog',import.meta.url));
const isolation = fileURLToPath(new URL('./src/courses/ee-pedagogia/isolatedGeoCatalog.ts',import.meta.url));
export default defineConfig({base:'./',publicDir:false,plugins:[{
 name:'pedagogia-catalog-isolation',enforce:'pre',
 resolveId(source,importer){if(importer&&source.startsWith('.')&&resolve(dirname(importer),source).replace(/\.ts$/,'')===geo)return isolation}
},react(),tailwindcss()],define:{'import.meta.env.VITE_PEDAGOGY':JSON.stringify('1')},build:{outDir:'dist-pedagogy',rolldownOptions:{input:'pedagogy.html'}}});
