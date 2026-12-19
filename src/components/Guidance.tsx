import { guidance, type Course } from '../content/ca003';
import type { StudyAttempt } from '../engine/progress';

type History = Pick<StudyAttempt,'itemId'|'rating'|'at'|'choice'>;
const ratings = {again:'Errei',hard:'Difícil',good:'Bom',easy:'Fácil'};
export function Guidance({course,attempts}:{course:Course;attempts:readonly History[]}) {
  return <section className="panel prose" aria-labelledby="guidance-heading">
    <h2 id="guidance-heading">Orientação ao candidato</h2>
    <p>Material de consulta, fora da prática curricular. As tentativas anteriores foram preservadas.</p>
    {guidance(course).map(note=><details key={note.id}>
      <summary style={{minHeight:44,paddingBlock:10,cursor:'pointer'}}>{note.titulo}</summary>
      {note.aviso && <p><strong>{note.aviso}</strong></p>}
      <p>{note.texto}</p><p className="muted">Fonte: {note.fonte}</p>
      <h3>Registros de origem</h3><ul>{note.origins.map(({id})=>{
        const matches=attempts.filter(a=>a.itemId===id);
        return <li key={id}>{id}{matches.length>0 && <ul>{matches.map((a,index)=>
          <li key={index}>{new Date(a.at).toLocaleString('pt-BR')} · {a.choice ?
            'Alternativa original '+a.choice+' · '+(a.rating==='again'?'Erro':'Acerto') : ratings[a.rating]}</li>)}</ul>}</li>;
      })}</ul>
    </details>)}
  </section>;
}
