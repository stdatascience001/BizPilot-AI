import { useState } from 'react';
import { Card } from '../ui/Card';
import { cn } from '../../utils/cn';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface ChartDataPoint {
  date: string;
  value: number;
  invested: number;
}

interface PerformanceChartProps {
  data: ChartDataPoint[];
}

const timeframes = ['1D', '1W', '1M', '3M', '6M', '1Y', 'ALL'];

export function PortfolioPerformanceChart({ data }: PerformanceChartProps) {
  const [activeTimeframe, setActiveTimeframe] = useState('1Y');

  // Simple mock filter logic
  const filteredData = data.slice(Math.max(0, data.length - (activeTimeframe === '1M' ? 30 : activeTimeframe === '3M' ? 90 : activeTimeframe === '6M' ? 180 : activeTimeframe === '1Y' ? 365 : data.length)));

  return (
    <Card className="p-6 h-[400px] flex flex-col">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h3 className="text-xl font-bold text-[var(--text-color)]">Performance</h3>
          <p className="text-sm text-[var(--text-secondary)]">Portfolio value over time</p>
        </div>
        <div className="flex space-x-1 bg-[var(--bg-secondary)] p-1 rounded-lg border border-[var(--border-color)]">
          {timeframes.map((tf) => (
            <button
              key={tf}
              onClick={() => setActiveTimeframe(tf)}
              className={cn(
                "px-3 py-1 text-sm font-medium rounded-md transition-colors",
                activeTimeframe === tf
                  ? "bg-primary text-white shadow-sm"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-color)] hover:bg-[var(--bg-color)]"
              )}
            >
              {tf}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 w-full min-h-0">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={filteredData} margin={{ top: 10, right: 0, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--color-primary)" stopOpacity={0.3} />
                <stop offset="95%" stopColor="var(--color-primary)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-color)" opacity={0.5} />
            <XAxis 
              dataKey="date" 
              axisLine={false} 
              tickLine={false} 
              tick={{ fill: 'var(--text-secondary)', fontSize: 12 }} 
              dy={10} 
              minTickGap={30}
              tickFormatter={(val) => {
                const d = new Date(val);
                return `${d.toLocaleString('default', { month: 'short' })} ${d.getDate()}`;
              }}
            />
            <YAxis 
              domain={['auto', 'auto']} 
              axisLine={false} 
              tickLine={false} 
              tick={{ fill: 'var(--text-secondary)', fontSize: 12 }}
              tickFormatter={(val) => `$${(val / 1000).toFixed(0)}k`}
              dx={-10}
            />
            <Tooltip 
              contentStyle={{ 
                backgroundColor: 'var(--bg-color)', 
                borderColor: 'var(--border-color)',
                borderRadius: '8px',
                boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
              }}
              itemStyle={{ color: 'var(--text-color)' }}
              labelStyle={{ color: 'var(--text-secondary)', marginBottom: '4px' }}
              formatter={(value: any) => [`$${Number(value).toLocaleString()}`, 'Portfolio Value']}
              labelFormatter={(label) => new Date(label).toLocaleDateString()}
            />
            <Area 
              type="monotone" 
              dataKey="value" 
              stroke="var(--color-primary)" 
              strokeWidth={3}
              fillOpacity={1} 
              fill="url(#colorValue)" 
            />
            <Area 
              type="monotone" 
              dataKey="invested" 
              stroke="#64748b" 
              strokeWidth={2}
              strokeDasharray="5 5"
              fillOpacity={0} 
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
