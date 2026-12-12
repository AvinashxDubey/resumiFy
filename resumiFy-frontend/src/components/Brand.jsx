import { Link } from 'react-router-dom';

export default function Brand({ className = '' }) {
  return (
    <Link className={'brand ' + className} to="/" aria-label="resumiFy home">
      <img className="brand-mark" src="/assets/resumify.svg" width="33" height="33" alt="" aria-hidden="true" />
      resumiFy
    </Link>
  );
}
