import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import type { CategoryStat } from '../../types';
import { formatCurrency } from '../../utils/format';

interface ExpenseCategoryChartProps {
  data: CategoryStat[];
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

export default function ExpenseCategoryChart({
  data,
  loading,
}: ExpenseCategoryChartProps) {
  return (
    <div className="bg-surface rounded-2xl border border-border p-5 sm:p-6 flex flex-col">
      <div className="mb-4">
        <h3 className="text-base font-bold text-text-primary">
          Phân bổ chi tiêu
        </h3>
        <p className="text-xs text-text-secondary mt-0.5">
          Tỷ trọng các danh mục chi trong tháng
        </p>
      </div>

      {loading ? (
        <div className="h-72 flex items-center justify-center">
          <div className="w-8 h-8 border-3 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      ) : data.length === 0 ? (
        <div className="h-72 flex flex-col items-center justify-center text-center px-4">
          <p className="text-sm font-medium text-text-primary">
            Chưa có dữ liệu chi tiêu
          </p>
          <p className="text-xs text-text-secondary mt-1">
            Thêm giao dịch chi tiêu trong tháng để xem biểu đồ phân bổ.
          </p>
        </div>
      ) : (
        <div className="flex-1 flex flex-col justify-between gap-4">
          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  dataKey="total"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={52}
                  outerRadius={80}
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

          <div className="space-y-2.5 max-h-40 overflow-y-auto pr-1">
            {data.map((item, index) => {
              const color = CHART_COLORS[index % CHART_COLORS.length];
              return (
                <div
                  key={item.category || item.name}
                  className="flex items-center justify-between text-xs gap-2"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: color }}
                    />
                    <span className="font-medium text-text-primary truncate">
                      {item.name}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-text-secondary">
                      {item.percentage.toFixed(1)}%
                    </span>
                    <span className="font-semibold text-text-primary">
                      {formatCurrency(item.total)}
                    </span>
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