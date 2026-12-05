import { useRef, useState } from 'react';
import { SlidersHorizontal, X } from 'lucide-react';
import { Personalization } from './Personalization';

export function PersonalizationDialog() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [opened, setOpened] = useState(false);
  return <>
    <button className="icon-button" aria-label="Personalizar aparência" title="Personalizar aparência"
      onClick={() => { setOpened(true); dialog.current?.showModal(); }}><SlidersHorizontal size={18}/></button>
    <dialog ref={dialog} className="visual-dialog" aria-label="Personalização" onClose={() => setOpened(false)}>
      <button className="dialog-close" autoFocus aria-label="Fechar personalização" onClick={() => dialog.current?.close()}><X size={18}/></button>
      {opened && <Personalization />}
    </dialog>
  </>;
}
