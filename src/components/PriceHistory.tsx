import { Suspense, lazy } from 'react';
import { useHistory } from '../api/queries';
import type { HistoryRange } from '../api/types';
import { toChartData } from '../lib/chartData';
import ErrorMessage from './ErrorMessage';
import Loading from './Loading';
import './PriceHistory.css';

const PriceChart = lazy(() => import('./PriceChart'));

interface PriceHistoryProps {
  productId: number;
  range: HistoryRange;
  version: string;
}

function PriceHistory({ productId, range, version }: PriceHistoryProps) {
  const { data: history, error, isPending, isPlaceholderData, refetch } = useHistory(productId, range);

  function content() {
    if (isPending) return <Loading />;
    if (!history) return <ErrorMessage error={error} onRetry={refetch} />;

    const data = toChartData(history, version);
    if (data.length === 0) return <p className="history-empty">No prices for this period.</p>;
    return (
      <Suspense fallback={<Loading />}>
        <PriceChart data={data} />
      </Suspense>
    );
  }

  return (
    <div className="price-history" aria-busy={isPlaceholderData}>
      {content()}
    </div>
  );
}

export default PriceHistory;
