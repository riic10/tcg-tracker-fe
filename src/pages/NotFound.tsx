import { Link } from 'react-router';
import './NotFound.css';

function NotFound() {
  return (
    <div className="not-found">
      <h1>Page not found</h1>
      <p>This page doesn't exist, or the card or set isn't tracked.</p>
      <Link to="/games" className="button">
        Browse games
      </Link>
    </div>
  );
}

export default NotFound;
