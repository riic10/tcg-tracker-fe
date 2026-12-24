import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { type ChartPoint, isLonePoint, pickTicks } from '../lib/chartData';
import { formatAxisDate, formatDate } from '../lib/dates';
import { formatAxisPrice, formatPrice } from '../lib/prices';

const PURPLE = '#8884d8';
const LONG_RANGE_DAYS = 180;

function PriceChart({ data }: { data: ChartPoint[] }) {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <AreaChart data={data} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor={PURPLE} stopOpacity={0.7} />
            <stop offset="95%" stopColor={PURPLE} stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis
          dataKey="time"
          type="number"
          scale="time"
          domain={['dataMin', 'dataMax']}
          ticks={pickTicks(data, 6)}
          tickFormatter={(time) => formatAxisDate(time, data.length > LONG_RANGE_DAYS)}
          tickMargin={8}
          height={40}
          minTickGap={16}
        />
        <YAxis width="auto" tickFormatter={formatAxisPrice} />
        <Tooltip
          separator=": "
          itemStyle={{ color: 'black' }}
          labelFormatter={(time) => formatDate(Number(time))}
          formatter={(price) => [formatPrice(Number(price)), 'Price']}
        />
        <Area
          type="monotone"
          dataKey="price"
          stroke={PURPLE}
          strokeWidth={2}
          fill="url(#colorPrice)"
          fillOpacity={1}
          isAnimationActive={false}
          dot={({ key, cx, cy, index }) =>
            isLonePoint(data, index) ? (
              <circle key={key} cx={cx} cy={cy} r={4} fill={PURPLE} />
            ) : (
              <g key={key} />
            )
          }
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}

export default PriceChart;
