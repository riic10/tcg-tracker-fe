import type { Card } from '../api/types';
import './CardGrid.css';
import CardTile from './CardTile';

function CardGrid({ cards }: { cards: Card[] }) {
  return (
    <div className="card-grid">
      {cards.map((card) => (
        <CardTile key={card.productId} card={card} />
      ))}
    </div>
  );
}

export default CardGrid;
