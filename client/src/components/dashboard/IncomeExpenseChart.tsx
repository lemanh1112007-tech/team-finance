import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { MonthlyStat } from '../../types';
import { formatCurrency } from '../../utils/format';

interface IncomeExpenseChartProps {
  data: MonthlyStat[];
  year: number;
  loading: boolean;
}

const formatCompactVnd = (value: number) => {
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}tr`;
  if (value >= 1_000) return `${Math.round(value / 1_000)}k`;
  return String(value);
};

export default function IncomeExpenseChart({
  data,
  year,
  loading,
}: IncomeExpenseChartProps) {
  const chartData = data.map((item) => ({
    ...item,
    label: `T${item.month}`,
  }));

  return (
    <div className="bg-surface rounded-2xl border border-border p-5 sm:p-6">
      <div className="mb-4">
        <h3 className="text-base font-bold text-text-primary">
          Biểu đồ Thu nhập & Chi tiêu
        </h3>
        <p className="text-xs text-text-secondary mt-0.5">
          So sánh dòng tiền theo từng tháng trong năm {year}
        </p>
      </div>

      {loading ? (
        <div className="h-72 flex items-center justify-center">
          <div className="w-8 h-8 border-3 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      ) : chartData.length === 0 ? (
        <div className="h-72 flex items-center justify-center text-sm text-text-secondary">
          Chưa có dữ liệu thống kê theo tháng
        </div>
      ) : (
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              margin={{ top: 8, right: 8, left: -12, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ fill: '#64748B', fontSize: 12 }}
                axisLine={{ stroke: '#E2E8F0' }}
                tickLine={false}
              />
              <YAxis
                tickFormatter={formatCompactVnd}
                tick={{ fill: '#64748B', fontSize: 12 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                formatter={(value) => formatCurrency(Number(value ?? 0))}
                contentStyle={{
                  backgroundColor: '#FFFFFF',
                  borderColor: '#E2E8F0',
                  borderRadius: '12px',
                  fontSize: '13px',
                }}
              />
              <Legend
                wrapperStyle={{ fontSize: '13px', paddingTop: '8px' }}
              />
              <Bar
                dataKey="income"
                name="Thu nhập"
                fill="#16A34A"
                radius={[6, 6, 0, 0]}
                maxBarSize={28}
              />
              <Bar
                dataKey="expense"
                name="Chi tiêu"
                fill="#EF4444"
                radius={[6, 6, 0, 0]}
                maxBarSize={28}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}