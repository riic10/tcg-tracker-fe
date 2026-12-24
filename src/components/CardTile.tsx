import { Link } from 'react-router';
import type { Card } from '../api/types';
import { formatPrice, mainChange, mainPrice } from '../lib/prices';
import CardImage from './CardImage';
import './CardTile.css';
import PriceChange from './PriceChange';

function CardTile({ card }: { card: Card }) {
  return (
    <Link to={`/cards/${card.productId}`} className="card-tile">
      <CardImage url={card.imageUrl} />
      <span className="card-name">{card.name}</span>
      {card.number && <span className="card-number">{card.number}</span>}
      <span className="card-price">{formatPrice(mainPrice(card))}</span>
      <PriceChange percent={mainChange(card)} />
    </Link>
  );
}

export default CardTile;
