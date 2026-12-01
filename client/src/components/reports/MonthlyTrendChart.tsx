import { useState } from 'react';
import {
  Area,
  AreaChart,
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

interface MonthlyTrendChartProps {
  data: MonthlyStat[];
  year: number;
  loading: boolean;
}

const formatCompactVnd = (value: number) => {
  if (Math.abs(value) >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}tr`;
  if (Math.abs(value) >= 1_000) return `${Math.round(value / 1_000)}k`;
  return String(value);
};

export default function MonthlyTrendChart({
  data,
  year,
  loading,
}: MonthlyTrendChartProps) {
  const [chartMode, setChartMode] = useState<'bar' | 'balance'>('bar');

  const chartData = data.map((item) => ({
    ...item,
    label: `T${item.month}`,
  }));

  const yearlyIncome = data.reduce((sum, item) => sum + item.income, 0);
  const yearlyExpense = data.reduce((sum, item) => sum + item.expense, 0);
  const yearlyBalance = yearlyIncome - yearlyExpense;

  return (
    <div className="bg-surface rounded-2xl border border-border p-5 sm:p-6 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-text-primary">
            Biểu đồ thu chi theo tháng — Năm {year}
          </h3>
          <p className="text-xs text-text-secondary mt-0.5">
            Theo dõi xu hướng thu nhập, chi tiêu và chênh lệch qua 12 tháng
          </p>
        </div>

        <div className="inline-flex items-center p-1 rounded-xl bg-background border border-border self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setChartMode('bar')}
            className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
              chartMode === 'bar'
                ? 'bg-primary text-white'
                : 'text-text-secondary hover:text-text-primary'
            }`}
          >
            Thu & Chi
          </button>
          <button
            type="button"
            onClick={() => setChartMode('balance')}
            className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
              chartMode === 'balance'
                ? 'bg-primary text-white'
                : 'text-text-secondary hover:text-text-primary'
            }`}
          >
            Chênh lệch ròng
          </button>
        </div>
      </div>

      {/* Tổng hợp nhanh cả năm */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3.5 rounded-xl bg-background border border-border/70 text-xs">
        <div className="flex items-center justify-between sm:block">
          <span className="text-text-secondary">Tổng thu năm {year}:</span>
          <p className="text-sm font-bold text-income sm:mt-0.5">
            +{formatCurrency(yearlyIncome)}
          </p>
        </div>
        <div className="flex items-center justify-between sm:block">
          <span className="text-text-secondary">Tổng chi năm {year}:</span>
          <p className="text-sm font-bold text-expense sm:mt-0.5">
            -{formatCurrency(yearlyExpense)}
          </p>
        </div>
        <div className="flex items-center justify-between sm:block">
          <span className="text-text-secondary">Tích lũy cả năm:</span>
          <p
            className={`text-sm font-bold sm:mt-0.5 ${
              yearlyBalance >= 0 ? 'text-primary' : 'text-expense'
            }`}
          >
            {yearlyBalance >= 0 ? '+' : ''}
            {formatCurrency(yearlyBalance)}
          </p>
        </div>
      </div>

      {loading ? (
        <div className="h-72 flex items-center justify-center">
          <div className="w-8 h-8 border-3 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      ) : chartData.length === 0 ? (
        <div className="h-72 flex items-center justify-center text-sm text-text-secondary">
          Chưa có dữ liệu thống kê cho năm {year}
        </div>
      ) : (
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            {chartMode === 'bar' ? (
              <BarChart
                data={chartData}
                margin={{ top: 8, right: 8, left: -12, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#E2E8F0"
                  vertical={false}
                />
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
                <Legend wrapperStyle={{ fontSize: '13px', paddingTop: '8px' }} />
                <Bar
                  dataKey="income"
                  name="Thu nhập"
                  fill="#16A34A"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={26}
                />
                <Bar
                  dataKey="expense"
                  name="Chi tiêu"
                  fill="#EF4444"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={26}
                />
              </BarChart>
            ) : (
              <AreaChart
                data={chartData}
                margin={{ top: 8, right: 8, left: -12, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#E2E8F0"
                  vertical={false}
                />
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
                <Area
                  type="monotone"
                  dataKey="balance"
                  name="Chênh lệch ròng"
                  stroke="#16A34A"
                  strokeWidth={2.5}
                  fill="#DCFCE7"
                />
              </AreaChart>
            )}
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}