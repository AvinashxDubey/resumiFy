import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion as Motion } from 'motion/react';
import PresencePanel from './animation/PresencePanel';

export default function Disclosure({ className, label, trigger, children, inline = false }) {
  const disclosure = useRef(null);
  const [open, setOpen] = useState(false);
  const [visible, setVisible] = useState(false);
  function close(restoreFocus = false) {
    const element = disclosure.current;
    if (restoreFocus) element.querySelector('summary').focus();
    setOpen(false);
  }

  useEffect(() => {
    if (!open || inline) return;
    function dismiss(event) { if (!disclosure.current.contains(event.target)) setOpen(false); }
    document.addEventListener('pointerdown', dismiss);
    return () => document.removeEventListener('pointerdown', dismiss);
  }, [open, inline]);

  return (
    <Motion.details
      layout={inline ? 'position' : false}
      className={className}
      ref={disclosure}
      open={visible}
      onBlur={(event) => {
        if (!inline && event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) close();
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape' && open) {
          close(true);
        }
      }}
    >
      <summary aria-label={label} aria-expanded={open} onClick={(event) => {
        event.preventDefault();
        if (open) close();
        else { setVisible(true); setOpen(true); }
      }}>{trigger}</summary>
      <AnimatePresence initial={false} onExitComplete={() => { if (!open) setVisible(false); }}>
        {open && <PresencePanel key="panel" collapse={inline} className={inline ? 'faq-answer' : 'disclosure-panel'}>{typeof children === 'function' ? children(close) : children}</PresencePanel>}
      </AnimatePresence>
    </Motion.details>
  );
}
