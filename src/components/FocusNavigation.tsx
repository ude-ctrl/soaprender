import { useRef } from 'react';
import { Compass } from 'lucide-react';

export function FocusNavigation({ onTheory, onSelect }: {
  onTheory: () => void; onSelect: (target: 'question' | 'card' | 'review') => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const choices = [
    ['Teoria', onTheory], ['Questões', () => onSelect('question')],
    ['Flashcards', () => onSelect('card')], ['Revisão', () => onSelect('review')],
  ] as const;
  return <div className="focus-navigation">
    <button onClick={() => dialog.current?.showModal()} aria-haspopup="dialog"><Compass size={17}/>Ambientes de estudo</button>
    <dialog className="toc-dialog" aria-label="Ambientes de estudo" ref={dialog}>
      <header><h2>Ambientes de estudo</h2><button onClick={() => dialog.current?.close()}>Fechar</button></header>
      <div className="actions">{choices.map(([label, action]) => <button key={label} onClick={() => {
        dialog.current?.close(); action();
      }}>{label}</button>)}</div>
    </dialog>
  </div>;
}
