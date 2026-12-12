import { useRef } from 'react';

export default function Disclosure({ className, label, trigger, children }) {
  const disclosure = useRef(null);
  function close(restoreFocus = false) {
    const element = disclosure.current;
    if (restoreFocus) element.querySelector('summary').focus();
    element.open = false;
  }

  return (
    <details
      className={className}
      ref={disclosure}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) close();
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape' && disclosure.current.open) {
          close(true);
        }
      }}
    >
      <summary aria-label={label}>{trigger}</summary>
      <div className="disclosure-panel">{children(close)}</div>
    </details>
  );
}
