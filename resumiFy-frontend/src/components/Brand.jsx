import { Link } from 'react-router-dom';

export default function Brand({ className = '' }) {
  return (
    <Link className={'brand ' + className} to="/" aria-label="resumiFy home">
      <span className="brand-mark" aria-hidden="true" />
      resumiFy
    </Link>
  );
}