import {createRoot} from 'react-dom/client';
import {lazy,Suspense,useEffect,useState} from 'react';
import '@fontsource-variable/manrope/wght.css';
import '@fontsource-variable/source-sans-3/wght.css';
import '@fontsource-variable/source-serif-4/wght.css';
import '@fontsource-variable/source-serif-4/wght-italic.css';
import '../styles.css';
import '../editorial.css';
import '../editorial-study.css';
import '../experiment.css';
import '../navigation.css';
import './portal.css';
import '../courses/ee-pedagogia/palette.css';
import {Portal} from './Portal';
const prefix='#/ee-pedagogia/';
const InstitutionalApp=lazy(()=>import('../courses/ee-pedagogia/InstitutionalApp').then(m=>({default:m.InstitutionalApp})));
const pages=import.meta.env.MODE==='pages';
const isPed=pages&&document.body.dataset.entry==='ee-pedagogia';
function routeHash(){
 if(isPed&&!location.hash.startsWith(prefix))return prefix;
 return location.hash||'#/';
}
function App(){
 const [hash,setHash]=useState(routeHash);
 useEffect(()=>{const change=()=>setHash(routeHash());window.addEventListener('hashchange',change);return()=>window.removeEventListener('hashchange',change)},[]);
 useEffect(()=>{if(!hash.startsWith(prefix)){document.documentElement.dataset.appearance='light';document.documentElement.dataset.profile='standard';delete document.documentElement.dataset.course}},[hash]);
 if(pages&&!isPed)return <Portal/>;
 return hash.startsWith(prefix)?<Suspense fallback={<main className="standard-page"><p role="status">Carregando curso…</p></main>}><InstitutionalApp hash={hash}/></Suspense>:hash==='#/'||hash==='#'?<Portal/>:<main className="standard-page"><h1>Endereço inválido</h1><a href="#/">Voltar aos cursos</a></main>
}
createRoot(document.getElementById('root')!).render(<App/>);
