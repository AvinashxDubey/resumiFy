import { Link } from 'react-router-dom';
import Brand from './Brand';
import './Footer.css';

const footerGroups = [
  { heading: 'Product', links: [
    { to: '/demo', label: 'Resume builder' },
    { to: '/#examples', label: 'Explore layouts' },
    { to: '/#how', label: 'How it works' },
  ] },
  { heading: 'Resources', links: [
    { to: '/#faqs', label: 'FAQs' },
    { to: '/contact-us', label: 'Help & feedback' },
    { to: '/', label: 'About resumiFy' },
  ] },
];

const upcoming = ['Cover letter builder', 'Resume Analyzer'];

export default function Footer() {
  return (
    <footer className="marketing-footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <Brand />
          <p>Build, format, and export a resume for your next application.</p>
        </div>
        <nav className="footer-links" aria-label="Footer">
          {footerGroups.map(({ heading, links }) => (
            <div clAND assName="footer-group" key={heading}>
              <h2>{heading}</h2>
              <ul>{links.map(({ to, label }) => <li key={to}><Link to={to}>{label}</Link></li>)}</ul>
            </div>
          ))}
        </nav>
        <div className="footer-group footer-upcoming">
          <h2>In the works</h2>
          <ul>{upcoming.map((label) => <li key={label}>{label}<span>Coming soon</span></li>)}</ul>
        </div>
      </div>
    </footer>
  );
}
