import { useState } from 'react';
import { Card } from '../ui/Card';
import { cn } from '../../utils/cn';
import { Search, Filter, MoreVertical, Plus, Minus } from 'lucide-react';

interface Holding {
  id: number;
  symbol: string;
  name: string;
  qty: number;
  avgPrice: number;
  livePrice: number;
  weight: number;
  sparkline: number[];
}

interface PortfolioHoldingsTableProps {
  holdings: Holding[];
}

export function PortfolioHoldingsTable({ holdings }: PortfolioHoldingsTableProps) {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredHoldings = holdings.filter(h => 
    h.symbol.toLowerCase().includes(searchTerm.toLowerCase()) || 
    h.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const renderSparkline = (data: number[], isPositive: boolean) => {
    const min = Math.min(...data);
    const max = Math.max(...data);
    const range = max - min || 1;
    
    const points = data.map((val, i) => {
      const x = (i / (data.length - 1)) * 60;
      const y = 20 - ((val - min) / range) * 20;
      return `${x},${y}`;
    }).join(' ');

    const color = isPositive ? 'var(--color-success)' : 'var(--color-danger)';

    return (
      <svg width="60" height="24" viewBox="0 -2 60 28" className="overflow-visible">
        <polyline
          fill="none"
          stroke={color}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          points={points}
        />
      </svg>
    );
  };

  return (
    <Card className="p-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
        <div>
          <h3 className="text-xl font-bold text-[var(--text-color)]">Holdings</h3>
          <p className="text-sm text-[var(--text-secondary)]">Manage your individual assets</p>
        </div>
        
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-secondary)]" size={16} />
            <input 
              type="text" 
              placeholder="Search assets..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded-lg text-sm focus:outline-none focus:border-primary text-[var(--text-color)]"
            />
          </div>
          <button className="p-2 border border-[var(--border-color)] bg-[var(--bg-secondary)] rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-color)] transition-colors">
            <Filter size={18} />
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[800px]">
          <thead>
            <tr className="border-b border-[var(--border-color)]">
              <th className="py-3 px-4 font-semibold text-xs text-[var(--text-secondary)] uppercase tracking-wider">Asset</th>
              <th className="py-3 px-4 font-semibold text-xs text-[var(--text-secondary)] uppercase tracking-wider text-right">Price</th>
              <th className="py-3 px-4 font-semibold text-xs text-[var(--text-secondary)] uppercase tracking-wider text-right">Holdings</th>
              <th className="py-3 px-4 font-semibold text-xs text-[var(--text-secondary)] uppercase tracking-wider text-right">Total Value</th>
              <th className="py-3 px-4 font-semibold text-xs text-[var(--text-secondary)] uppercase tracking-wider text-right">P&L</th>
              <th className="py-3 px-4 font-semibold text-xs text-[var(--text-secondary)] uppercase tracking-wider text-center">7D Trend</th>
              <th className="py-3 px-4 font-semibold text-xs text-[var(--text-secondary)] uppercase tracking-wider text-center">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredHoldings.map((asset) => {
              const invested = asset.qty * asset.avgPrice;
              const currentValue = asset.qty * asset.livePrice;
              const pnl = currentValue - invested;
              const pnlPct = (pnl / invested) * 100;
              const isPositive = pnl >= 0;

              return (
                <tr key={asset.id} className="border-b border-[var(--border-color)] hover:bg-[var(--bg-secondary)]/50 transition-colors group">
                  <td className="py-4 px-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-[var(--bg-secondary)] flex items-center justify-center font-bold text-primary shrink-0 border border-[var(--border-color)]">
                        {asset.symbol.substring(0, 1)}
                      </div>
                      <div>
                        <div className="font-bold text-[var(--text-color)]">{asset.symbol}</div>
                        <div className="text-xs text-[var(--text-secondary)]">{asset.name}</div>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-4 text-right">
                    <div className="font-medium text-[var(--text-color)]">${asset.livePrice.toFixed(2)}</div>
                    <div className="text-xs text-[var(--text-secondary)]">Avg: ${asset.avgPrice.toFixed(2)}</div>
                  </td>
                  <td className="py-4 px-4 text-right">
                    <div className="font-medium text-[var(--text-color)]">{asset.qty}</div>
                    <div className="text-xs text-[var(--text-secondary)]">{asset.weight}% of port</div>
                  </td>
                  <td className="py-4 px-4 text-right">
                    <div className="font-bold text-[var(--text-color)]">${currentValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
                  </td>
                  <td className="py-4 px-4 text-right">
                    <div className={cn(
                      "font-semibold",
                      isPositive ? "text-[var(--color-success)]" : "text-[var(--color-danger)]"
                    )}>
                      {isPositive ? '+' : '-'}${Math.abs(pnl).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </div>
                    <div className={cn(
                      "text-xs",
                      isPositive ? "text-[var(--color-success)]" : "text-[var(--color-danger)]"
                    )}>
                      {isPositive ? '+' : ''}{pnlPct.toFixed(2)}%
                    </div>
                  </td>
                  <td className="py-4 px-4 text-center">
                    <div className="flex justify-center">
                      {renderSparkline(asset.sparkline, isPositive)}
                    </div>
                  </td>
                  <td className="py-4 px-4">
                    <div className="flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button className="p-1.5 bg-primary/10 text-primary rounded hover:bg-primary hover:text-white transition-colors" title="Buy More">
                        <Plus size={16} />
                      </button>
                      <button className="p-1.5 bg-[var(--color-danger)]/10 text-[var(--color-danger)] rounded hover:bg-[var(--color-danger)] hover:text-white transition-colors" title="Sell">
                        <Minus size={16} />
                      </button>
                      <button className="p-1.5 text-[var(--text-secondary)] hover:text-[var(--text-color)] transition-colors">
                        <MoreVertical size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
            
            {filteredHoldings.length === 0 && (
              <tr>
                <td colSpan={7} className="py-8 text-center text-[var(--text-secondary)]">
                  No assets found matching your search.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
