import { useGames, useSets } from '../api/queries';
import BackLink from '../components/BackLink';
import ErrorMessage from '../components/ErrorMessage';
import Loading from '../components/Loading';
import SetTile from '../components/SetTile';
import './SetsPage.css';

function SetsPage({ categoryId }: { categoryId: number }) {
  const { data: games, isPending: gamesPending } = useGames();
  const { data: sets, isPending: setsPending, error, refetch } = useSets(categoryId);

  if (gamesPending || setsPending) return <Loading />;
  if (!sets) return <ErrorMessage error={error} onRetry={refetch} />;

  const gameName = games?.find((game) => game.categoryId === categoryId)?.name;
  const newestFirst = sets.toSorted((a, b) => b.releaseDate.localeCompare(a.releaseDate));

  return (
    <>
      <BackLink to="/games" label="All games" />
      <h1>{gameName ?? 'Sets'}</h1>
      <div className="sets-container">
        {newestFirst.map((set) => (
          <SetTile key={set.groupId} set={set} />
        ))}
      </div>
    </>
  );
}

export default SetsPage;
