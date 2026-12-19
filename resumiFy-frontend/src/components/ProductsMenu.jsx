import { useEffect, useId, useRef, useState } from 'react';
import { ArrowUpRight, ChevronDown, FileText, LayoutGrid } from 'lucide-react';
import { Link } from 'react-router-dom';
import { AnimatePresence } from 'motion/react';
import PresencePanel from './animation/PresencePanel';

export default function ProductsMenu({ builderPath, compact = false }) {
  const [mode, setMode] = useState('closed');
  const menuId = useId();
  const menu = useRef(null);
  const trigger = useRef(null);
  const firstLink = useRef(null);
  const focusOnOpen = useRef(false);
  const open = mode !== 'closed';

  useEffect(() => {
    if (!open) return;
    if (focusOnOpen.current) {
      firstLink.current.focus();
      focusOnOpen.current = false;
    }
    function dismissOutside(event) {
      if (!menu.current.contains(event.target)) setMode('closed');
    }
    function dismissOnEscape(event) {
      if (event.key !== 'Escape') return;
      setMode('closed');
      if (menu.current.contains(document.activeElement)) {
        event.preventDefault();
        trigger.current.focus();
      }
    }
    document.addEventListener('pointerdown', dismissOutside);
    document.addEventListener('keydown', dismissOnEscape);
    return () => {
      document.removeEventListener('pointerdown', dismissOutside);
      document.removeEventListener('keydown', dismissOnEscape);
    };
  }, [open]);

  return (
    <div
      className="products-menu"
      ref={menu}
      onPointerEnter={(event) => {
        if (event.pointerType === 'mouse') setMode('hover');
      }}
      onPointerLeave={(event) => {
        if (event.pointerType === 'mouse') setMode('closed');
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setMode('closed');
      }}
    >
      <button
        className="nav-product-trigger"
        type="button"
        ref={trigger}
        aria-expanded={open}
        aria-controls={menuId}
        onClick={(event) => {
          setMode((previous) => {
            if (previous === 'hover' && event.detail > 0) return 'hover';
            return previous === 'closed' ? 'locked' : 'closed';
          });
        }}
        onKeyDown={(event) => {
          if (event.key !== 'ArrowDown') return;
          event.preventDefault();
          if (open) firstLink.current.focus();
          else focusOnOpen.current = true;
          setMode('locked');
        }}
      >
        Products <ChevronDown aria-hidden="true" />
      </button>
      <div className="products-popover" id={menuId} inert={!open} style={{ pointerEvents: open ? 'auto' : 'none' }}>
        <AnimatePresence initial={false}>{open && <PresencePanel key="products" collapse={compact} className="products-panel">
          <Link className="product-option" ref={firstLink} to={builderPath} onClick={() => setMode('closed')}>
            <span className="product-icon"><FileText aria-hidden="true" /></span>
            <span><strong>Resume Builder</strong><small>Build, preview, and export a resume</small></span>
            <ArrowUpRight className="product-arrow" aria-hidden="true" />
          </Link>
          <div className="product-option product-upcoming">
            <span className="product-icon"><LayoutGrid aria-hidden="true" /></span>
            <span><strong>More products</strong><small>Coming soon</small></span>
          </div>
        </PresencePanel>}</AnimatePresence>
      </div>
    </div>
  );
}
