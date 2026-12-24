import { useState } from 'react';
import type { CardSort } from '../lib/prices';
import './CardControls.css';

interface CardControlsProps {
  search: string;
  sort: CardSort;
  onSearch: (text: string) => void;
  onSort: (sort: CardSort) => void;
}

function CardControls({ search, sort, onSearch, onSort }: CardControlsProps) {
  const [text, setText] = useState(search);

  return (
    <search className="card-controls">
      <input
        type="search"
        aria-label="Search cards"
        placeholder="Search by name or number"
        value={text}
        onChange={(event) => {
          setText(event.target.value);
          onSearch(event.target.value);
        }}
      />
      <select
        aria-label="Sort cards"
        value={sort}
        onChange={(event) => onSort(event.target.value as CardSort)}
      >
        <option value="price">Highest price</option>
        <option value="change">Biggest 7-day rise</option>
        <option value="number">Card number</option>
      </select>
    </search>
  );
}

export default CardControls;
