import { Link } from 'react-router';
import type { CardSet } from '../api/types';
import { formatDate } from '../lib/dates';
import './SetTile.css';

function SetTile({ set }: { set: CardSet }) {
  return (
    <Link to={`/games/${set.categoryId}/sets/${set.groupId}`} className="set-tile">
      <span className="set-name">{set.name}</span>
      <span className="set-date">{formatDate(set.releaseDate)}</span>
    </Link>
  );
}

export default SetTile;
