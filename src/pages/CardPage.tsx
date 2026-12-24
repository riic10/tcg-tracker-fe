import { useCard } from '../api/queries';
import { HISTORY_RANGES, type HistoryRange } from '../api/types';
import BackLink from '../components/BackLink';
import ButtonGroup from '../components/ButtonGroup';
import CardImage from '../components/CardImage';
import ErrorMessage from '../components/ErrorMessage';
import Loading from '../components/Loading';
import PriceChange from '../components/PriceChange';
import PriceHistory from '../components/PriceHistory';
import StarButton from '../components/StarButton';
import { daysSince, formatDate } from '../lib/dates';
import { defaultVersion, formatPrice, versionsOf } from '../lib/prices';
import { useUrlParams } from '../lib/useUrlParams';
import './CardPage.css';

const RANGE_NAMES: Record<HistoryRange, string> = {
  '2w': 'Two Weeks',
  '3m': 'Three Months',
  '1y': 'One Year',
  all: 'All Time',
};
const RANGE_OPTIONS = HISTORY_RANGES.map((value) => ({ value, text: RANGE_NAMES[value] }));
const OLD_PRICE_DAYS = 2;

function CardPage({ productId }: { productId: number }) {
  const { data: card, isPending, error, refetch } = useCard(productId);
  const { params, setParam } = useUrlParams();

  if (isPending) return <Loading />;
  if (!card) return <ErrorMessage error={error} onRetry={refetch} />;

  const range = HISTORY_RANGES.find((option) => option === params.get('range')) ?? '2w';
  const versions = versionsOf(card.prices);
  const version =
    versions.find((option) => option === params.get('version')) ??
    defaultVersion(card.prices) ??
    'Normal';

  return (
    <>
      <BackLink to={`/games/${card.categoryId}/sets/${card.groupId}`} label="All cards in this set" />
      <div className="card-page">
        <div className="card-info">
          <h1>{card.name}</h1>
          <CardImage url={card.imageUrl?.replace('_200w.', '_400w.')} />
          <p>{[card.number, card.rarity].filter(Boolean).join(' · ')}</p>
          <StarButton productId={productId} />
          {card.productUrl && (
            <a href={card.productUrl} target="_blank" rel="noreferrer">
              View on TCGplayer
            </a>
          )}
        </div>
        <div className="card-data">
          <p className="card-current">
            <span>{version}</span>
            <strong>{formatPrice(card.prices[version]?.market)}</strong>
            <PriceChange percent={card.change7d?.[version]} />
          </p>
          {daysSince(card.priceDate) > OLD_PRICE_DAYS && (
            <p className="card-old-price">Last priced on {formatDate(card.priceDate)}</p>
          )}
          {versions.length > 1 && (
            <ButtonGroup
              label="Version"
              options={versions.map((value) => ({ value, text: value }))}
              selected={version}
              onSelect={(value) => setParam('version', value)}
            />
          )}
          <PriceHistory productId={productId} range={range} version={version} />
          <ButtonGroup
            label="Time range"
            options={RANGE_OPTIONS}
            selected={range}
            onSelect={(value) => setParam('range', value)}
          />
        </div>
      </div>
    </>
  );
}

export default CardPage;
