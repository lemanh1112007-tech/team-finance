import { PieChart as PieChartIcon } from 'lucide-react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import type { CategoryStat, TransactionType } from '../../types';
import { formatCurrency } from '../../utils/format';
import CategoryIcon from '../common/CategoryIcon';

interface CategoryBreakdownReportProps {
  data: CategoryStat[];
  categoryType: TransactionType;
  month: number;
  year: number;
  loading: boolean;
}

const CHART_COLORS = [
  '#16A34A',
  '#EF4444',
  '#F59E0B',
  '#0EA5E9',
  '#8B5CF6',
  '#EC4899',
  '#14B8A6',
  '#64748B',
];

export default function CategoryBreakdownReport({
  data,
  categoryType,
  month,
  year,
  loading,
}: CategoryBreakdownReportProps) {
  const isIncome = categoryType === 'income';
  const totalAmount = data.reduce((sum, item) => sum + item.total, 0);

  return (
    <div className="bg-surface rounded-2xl border border-border p-5 sm:p-6 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h3 className="text-base font-bold text-text-primary">
            Phân bổ {isIncome ? 'thu nhập' : 'chi tiêu'} theo danh mục — Tháng{' '}
            {month}/{year}
          </h3>
          <p className="text-xs text-text-secondary mt-0.5">
            Tỷ trọng đóng góp của từng danh mục trên tổng{' '}
            {isIncome ? 'nguồn thu' : 'khoản chi'}
          </p>
        </div>

        <div className="text-sm font-semibold text-text-primary">
          Tổng cộng:{' '}
          <span className={isIncome ? 'text-income' : 'text-expense'}>
            {formatCurrency(totalAmount)}
          </span>
        </div>
      </div>

      {loading ? (
        <div className="h-64 flex items-center justify-center">
          <div className="w-8 h-8 border-3 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      ) : data.length === 0 ? (
        <div className="py-12 text-center">
          <div className="w-12 h-12 rounded-2xl bg-slate-100 text-text-secondary flex items-center justify-center mx-auto mb-3">
            <PieChartIcon className="w-6 h-6" />
          </div>
          <p className="text-sm font-semibold text-text-primary">
            Chưa có dữ liệu {isIncome ? 'thu nhập' : 'chi tiêu'} trong tháng{' '}
            {month}/{year}
          </p>
          <p className="text-xs text-text-secondary mt-1">
            Thử chọn tháng khác hoặc thêm giao dịch mới để xem phân tích danh
            mục.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Cột trái: Biểu đồ tròn */}
          <div className="lg:col-span-5 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  dataKey="total"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={58}
                  outerRadius={92}
                  paddingAngle={3}
                >
                  {data.map((entry, index) => (
                    <Cell
                      key={entry.category || entry.name}
                      fill={CHART_COLORS[index % CHART_COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value) => formatCurrency(Number(value ?? 0))}
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    borderColor: '#E2E8F0',
                    borderRadius: '12px',
                    fontSize: '13px',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Cột phải: Danh sách chi tiết từng danh mục */}
          <div className="lg:col-span-7 space-y-3">
            {data.map((item, index) => {
              const color = CHART_COLORS[index % CHART_COLORS.length];
              const barWidth = Math.min(Math.max(item.percentage, 0), 100);

              return (
                <div
                  key={item.category || item.name}
                  className="p-3.5 rounded-xl border border-border/80 bg-background/50 space-y-2"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <CategoryIcon icon={item.icon} isIncome={isIncome} />
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span
                            className="w-2.5 h-2.5 rounded-full shrink-0"
                            style={{ backgroundColor: color }}
                          />
                          <p className="text-sm font-semibold text-text-primary truncate">
                            {item.name}
                          </p>
                        </div>
                        {typeof item.count === 'number' && (
                          <p className="text-xs text-text-secondary mt-0.5">
                            {item.count} giao dịch
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <p className="text-sm font-bold text-text-primary">
                        {formatCurrency(item.total)}
                      </p>
                      <p className="text-xs font-medium text-text-secondary">
                        {item.percentage.toFixed(1)}%
                      </p>
                    </div>
                  </div>

                  <div className="w-full h-2 rounded-full bg-slate-200 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${barWidth}%`,
                        backgroundColor: color,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}