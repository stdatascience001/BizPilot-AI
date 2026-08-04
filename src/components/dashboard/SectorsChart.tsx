import React from 'react';
import { Card } from '../ui/Card';
import type { SectorPerformanceData } from '../../services/realApi';

interface SectorsChartProps {
  data: SectorPerformanceData[];
  marketType: 'stocks' | 'crypto';
}

export const SectorsChart: React.FC<SectorsChartProps> = React.memo(({ data, marketType }) => {
  const isCrypto = marketType === 'crypto';
  
  const renderSparkline = (dataPoints: number[] = [], isPositive: boolean) => {
    if (dataPoints.length === 0) return null;
    const min = Math.min(...dataPoints);
    const max = Math.max(...dataPoints);
    const range = max - min || 1;
    
    const points = dataPoints.map((val, i) => {
      const x = (i / (dataPoints.length - 1)) * 40;
      const y = 16 - ((val - min) / range) * 16;
      return `${x},${y}`;
    }).join(' ');

    const color = isPositive ? 'var(--color-success)' : 'var(--color-danger)';

    return (
      <svg width="40" height="20" viewBox="0 -2 40 24" className="overflow-visible opacity-80">
        <polyline
          fill="none"
          stroke={color}
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          points={points}
        />
      </svg>
    );
  };

  return (
    <Card className="flex flex-col bg-[var(--bg-secondary)] border-[var(--border-color)] p-0 h-full overflow-hidden">
      <div className="p-4 border-b border-[var(--border-color)] flex justify-between items-center">
        <h3 className="text-sm font-semibold text-[var(--text-color)]">
          {isCrypto ? 'Crypto Categories' : 'Sector Performance'}
        </h3>
        <button className="text-xs text-primary hover:underline font-medium">View All</button>
      </div>
      
      <div className="flex-1 overflow-y-auto min-h-0 custom-scrollbar p-2">
        {data.length > 0 ? (
          <div className="space-y-1">
            {data.map((item) => {
              const change = item.market_cap_change_24h || item.performance_percentage || 0;
              const isPositive = change >= 0;

              return (
                <div key={item.id} className="flex items-center justify-between p-2.5 rounded-lg hover:bg-[var(--bg-color)] transition-colors group cursor-pointer border border-transparent hover:border-[var(--border-color)]">
                  <div className="flex items-center gap-3 w-1/2">
                    {/* Icon or Avatars */}
                    {isCrypto && item.top_3_coins && item.top_3_coins.length > 0 ? (
                      <div className="flex -space-x-2 shrink-0">
                        {item.top_3_coins.slice(0, 3).map((url, i) => (
                          <img key={i} src={url} alt="coin" className="w-6 h-6 rounded-full border-2 border-[var(--bg-secondary)] bg-[var(--bg-color)]" />
                        ))}
                      </div>
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-[var(--bg-color)] flex items-center justify-center shrink-0 border border-[var(--border-color)] text-primary font-bold text-xs">
                        {item.name.substring(0, 1)}
                      </div>
                    )}
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-[var(--text-color)] truncate">{item.name}</div>
                      <div className="text-xs text-[var(--text-secondary)] truncate">
                        ${(item.market_cap / 1e9).toFixed(1)}B
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-4 w-1/2">
                    <div className="hidden sm:block">
                      {renderSparkline(item.trendData, isPositive)}
                    </div>
                    <div className={`text-sm font-bold w-16 text-right ${isPositive ? 'text-[var(--color-success)]' : 'text-[var(--color-danger)]'}`}>
                      {isPositive ? '+' : ''}{change.toFixed(2)}%
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="flex items-center justify-center h-full flex-col gap-3 text-[var(--text-secondary)]">
            {/* Skeleton Loading State */}
            {[1,2,3,4,5].map(i => (
              <div key={i} className="flex items-center justify-between p-2 w-full animate-pulse">
                <div className="flex gap-3 items-center">
                  <div className="w-8 h-8 rounded-full bg-[var(--border-color)]"></div>
                  <div className="space-y-2">
                    <div className="w-20 h-3 bg-[var(--border-color)] rounded"></div>
                    <div className="w-12 h-2 bg-[var(--border-color)] rounded"></div>
                  </div>
                </div>
                <div className="w-12 h-4 bg-[var(--border-color)] rounded"></div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Card>
  );
});
