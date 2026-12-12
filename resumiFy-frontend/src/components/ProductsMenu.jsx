import { useEffect, useId, useRef, useState } from 'react';
import { ArrowUpRight, ChevronDown, FileText, LayoutGrid } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function ProductsMenu({ builderPath }) {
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
        if (event.pointerType === 'mouse') setMode((previous) => previous === 'closed' ? 'hover' : previous);
      }}
      onPointerLeave={(event) => {
        if (event.pointerType === 'mouse' && !menu.current.contains(document.activeElement)) {
          setMode((previous) => previous === 'hover' ? 'closed' : previous);
        }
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
          setMode((previous) => previous === 'closed' || (previous === 'hover' && event.detail > 0) ? 'locked' : 'closed');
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
      <div className="products-popover" id={menuId} hidden={!open}>
        <div className="products-panel">
          <Link className="product-option" ref={firstLink} to={builderPath} onClick={() => setMode('closed')}>
            <span className="product-icon"><FileText aria-hidden="true" /></span>
            <span><strong>Resume Builder</strong><small>Build, preview, and export a resume</small></span>
            <ArrowUpRight className="product-arrow" aria-hidden="true" />
          </Link>
          <div className="product-option product-upcoming">
            <span className="product-icon"><LayoutGrid aria-hidden="true" /></span>
            <span><strong>More products</strong><small>Coming soon</small></span>
          </div>
        </div>
      </div>
    </div>
  );
}
