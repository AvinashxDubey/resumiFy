import { useEffect, useId, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import Brand from './Brand';
import ProductsMenu from './ProductsMenu';
import ProfileDropdown from './ProfileDropdown';
import './Navbar.css';

export default function Navbar({ user }) {
  const [compact, setCompact] = useState(() => window.matchMedia('(max-width: 960px)').matches);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuId = useId();
  const header = useRef(null);
  const toggle = useRef(null);
  const { key } = useLocation();

  useEffect(() => {
    const media = window.matchMedia('(max-width: 960px)');
    function handleResize(event) {
      setCompact(event.matches);
      setMenuOpen(false);
    }
    media.addEventListener('change', handleResize);
    return () => media.removeEventListener('change', handleResize);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [key, user]);

  useEffect(() => {
    if (!menuOpen) return;
    function dismissOutside(event) {
      if (!header.current.contains(event.target)) setMenuOpen(false);
    }
    document.addEventListener('pointerdown', dismissOutside);
    document.addEventListener('focusin', dismissOutside);
    return () => {
      document.removeEventListener('pointerdown', dismissOutside);
      document.removeEventListener('focusin', dismissOutside);
    };
  }, [menuOpen]);

  return (
    <header className="marketing-header" ref={header}>
      <nav
        className="marketing-nav"
        aria-label="Main navigation"
        onKeyDown={(event) => {
          if (event.key !== 'Escape' || !menuOpen) return;
          event.preventDefault();
          event.stopPropagation();
          setMenuOpen(false);
          toggle.current.focus();
        }}
      >
        <Brand />
        <button
          className="nav-toggle"
          type="button"
          ref={toggle}
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={menuOpen}
          aria-controls={menuId}
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span className="nav-toggle-icon" aria-hidden="true"><span /><span /><span /></span>
        </button>
        <div
          className={'nav-menu' + (menuOpen ? ' is-open' : '')}
          id={menuId}
          aria-hidden={compact && !menuOpen ? true : undefined}
          inert={compact && !menuOpen}
          onClick={(event) => {
            if (event.target.closest('a[href]')) setMenuOpen(false);
          }}
        >
          <div className="nav-menu-clip">
            <div className="nav-menu-content">
              <div className="nav-links">
                <div className="nav-section-links">
                  <Link className="nav-page-link" to="/#examples">Explore</Link>
                  <Link className="nav-page-link" to="/#how">How it works</Link>
                  <Link className="nav-page-link" to="/#faqs">FAQs</Link>
                </div>
                <ProductsMenu compact={compact} key={compact + '-' + menuOpen} builderPath={user ? '/dashboard' : '/demo'} />
              </div>
              <div className="nav-actions">
                {user ? (
                  <>
                    <Link className="button small solid nav-primary" to="/dashboard">My resumes <ArrowUpRight /></Link>
                    <ProfileDropdown key={compact + '-' + menuOpen} compact={!compact} />
                  </>
                ) : (
                  <>
                    <Link className="button text-button" to="/login">Sign in</Link>
                    <Link className="button small solid nav-primary" to="/signup">Get started <ArrowUpRight /></Link>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </nav>
    </header>
  );
}
