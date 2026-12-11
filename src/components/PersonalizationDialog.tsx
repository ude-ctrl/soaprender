import { useRef, useState } from 'react';
import { SlidersHorizontal, X } from 'lucide-react';
import { Personalization } from './Personalization';

export function PersonalizationDialog({ reading = false }: { reading?: boolean }) {
  const label = reading ? 'Ajustes de leitura' : 'Personalizar aparência';
  const dialog = useRef<HTMLDialogElement>(null);
  const [opened, setOpened] = useState(false);
  return <>
    <span className="icon-control"><button type="button" className="icon-button" aria-label={label} aria-haspopup="dialog"
      onClick={() => { setOpened(true); dialog.current?.showModal(); }}><SlidersHorizontal size={17} strokeWidth={1.6}/></button>
      <span className="tooltip" aria-hidden="true">{label}</span></span>
    <dialog ref={dialog} className="visual-dialog" aria-label={reading ? label : 'Personalização'} onClose={() => setOpened(false)}>
      <button className="dialog-close" autoFocus aria-label="Fechar personalização" onClick={() => dialog.current?.close()}><X size={18}/></button>
      {opened && <Personalization reading={reading} />}
    </dialog>
  </>;
}
