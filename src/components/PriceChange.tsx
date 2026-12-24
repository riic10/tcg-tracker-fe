import { formatChange } from '../lib/prices';
import './PriceChange.css';

function PriceChange({ percent }: { percent?: number }) {
  return <span className={`price-change ${direction(percent)}`}>7 days: {formatChange(percent)}</span>;
}

function direction(percent = 0) {
  if (percent === 0) return '';
  return percent > 0 ? 'up' : 'down';
}

export default PriceChange;
