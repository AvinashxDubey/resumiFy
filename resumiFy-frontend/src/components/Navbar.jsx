import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import Brand from './Brand';
import ProductsMenu from './ProductsMenu';
import ProfileDropdown from './ProfileDropdown';
import './Navbar.css';

export default function Navbar({ user }) {
  return (
    <header className="marketing-header">
      <nav className="marketing-nav" aria-label="Main navigation">
        <Brand />
        <div className="nav-links">
          <div className="nav-section-links">
            <Link className="nav-page-link" to="/#examples">Explore</Link>
            <Link className="nav-page-link" to="/#how">How it works</Link>
            <Link className="nav-page-link" to="/#faqs">FAQs</Link>
          </div>
          <ProductsMenu builderPath={user ? '/dashboard' : '/demo'} />
        </div>
        <div className="nav-actions">
          {user ? (
            <>
              <Link className="button small solid nav-primary" to="/dashboard">My resumes <ArrowUpRight /></Link>
              <ProfileDropdown compact />
            </>
          ) : (
            <>
              <Link className="button text-button" to="/login">Sign in</Link>
              <Link className="button small solid nav-primary" to="/signup">Get started <ArrowUpRight /></Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
