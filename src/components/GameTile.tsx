import { Link } from 'react-router';
import type { Game } from '../api/types';
import './GameTile.css';

const LOGOS: Partial<Record<number, string>> = {
  3: '/pokemon_logo.png',
};

function GameTile({ game }: { game: Game }) {
  const logo = LOGOS[game.categoryId];

  return (
    <Link to={`/games/${game.categoryId}`} className="game-tile">
      {logo ? <img src={logo} alt={game.name} className="game-logo" /> : game.name}
    </Link>
  );
}

export default GameTile;
