import { useCardList } from '../api/queries';
import CardGrid from '../components/CardGrid';
import ErrorMessage from '../components/ErrorMessage';
import Loading from '../components/Loading';
import { useWatchlist } from '../lib/watchlist';
import './WatchlistPage.css';

function WatchlistPage() {
  const { ids, remove } = useWatchlist();
  const { cards, untrackedIds, isPending, error, retry } = useCardList(ids);

  function content() {
    if (ids.length === 0) return <p>No saved cards yet. Open a card and add it to your watchlist.</p>;
    if (isPending) return <Loading />;
    return (
      <>
        {error && <ErrorMessage error={error} onRetry={retry} />}
        {untrackedIds.length > 0 && (
          <div className="watchlist-untracked">
            <p>Saved cards that are no longer tracked: {untrackedIds.length}</p>
            <button type="button" className="button" onClick={() => remove(untrackedIds)}>
              Remove them
            </button>
          </div>
        )}
        <CardGrid cards={cards} />
      </>
    );
  }

  return (
    <>
      <h1>Watchlist</h1>
      {content()}
    </>
  );
}

export default WatchlistPage;
