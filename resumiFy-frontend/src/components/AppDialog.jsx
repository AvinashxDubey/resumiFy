import { useEffect, useId, useRef } from 'react';
import { motion as Motion, useIsPresent } from 'motion/react';
import { surfaceMotion } from './animation/transitions';
import { X } from 'lucide-react';

export default function AppDialog({ title, onClose, busy, children }) {
  const dialog = useRef(null);
  const titleId = useId();
  const present = useIsPresent();

  useEffect(() => {
    const element = dialog.current;
    element.showModal();
    return () => element.close();
  }, []);

  return (
    <Motion.dialog
      {...surfaceMotion}
      layout
      className="app-dialog motion-surface"
      inert={!present}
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
    </Motion.dialog>
  );
}
