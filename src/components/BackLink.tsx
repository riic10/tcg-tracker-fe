import { Link } from 'react-router';
import './BackLink.css';

function BackLink({ to, label }: { to: string; label: string }) {
  return (
    <Link to={to} className="back-link">
      ← {label}
    </Link>
  );
}

export default BackLink;
