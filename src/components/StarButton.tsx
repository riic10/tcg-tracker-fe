import { useWatchlist } from '../lib/watchlist';
import './StarButton.css';

function StarButton({ productId }: { productId: number }) {
  const { ids, toggle } = useWatchlist();
  const isSaved = ids.includes(productId);

  return (
    <button type="button" className="star-button" onClick={() => toggle(productId)}>
      <span aria-hidden="true">{isSaved ? '★' : '☆'}</span>
      {isSaved ? 'Remove from watchlist' : 'Add to watchlist'}
    </button>
  );
}

export default StarButton;
