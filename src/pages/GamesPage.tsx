import { useGames } from '../api/queries';
import ErrorMessage from '../components/ErrorMessage';
import GameTile from '../components/GameTile';
import Loading from '../components/Loading';
import './GamesPage.css';

function GamesPage() {
  const { data: games, isPending, error, refetch } = useGames();

  if (isPending) return <Loading />;
  if (!games) return <ErrorMessage error={error} onRetry={refetch} />;

  return (
    <>
      <h1>Games</h1>
      <div className="games-container">
        {games.map((game) => (
          <GameTile key={game.categoryId} game={game} />
        ))}
      </div>
    </>
  );
}

export default GamesPage;
