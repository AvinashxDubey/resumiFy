import { useEffect, useId, useRef } from 'react';
import { X } from 'lucide-react';

export default function AppDialog({ title, onClose, busy, children }) {
  const dialog = useRef(null);
  const titleId = useId();

  useEffect(() => {
    const element = dialog.current;
    element.showModal();
    return () => element.close();
  }, []);

  return (
    <dialog
      className="app-dialog"
      ref={dialog}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        if (!busy) onClose();
      }}
    >
      <button className="icon-button close-dialog" type="button" aria-label="Close dialog" onClick={onClose} disabled={busy}><X /></button>
      <h2 id={titleId}>{title}</h2>
      {children}
    </dialog>
  );
}