import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { api } from '../services/api';
import { useMarketStore } from '../store/useMarketStore';
import type { Stock } from '../types';
import { ChevronLeft } from 'lucide-react';
import { GlobalLoader } from '../components/ui/GlobalLoader';

const getAvatarColor = (str: string) => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  const hue = Math.abs(hash % 360);
  return `hsl(${hue}, 65%, 45%)`;
};

export const MarketExplore = () => {
  const { category } = useParams<{ category: string }>();
  const navigate = useNavigate();
  const { marketType } = useMarketStore();
  const [stocks, setStocks] = useState<Stock[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const limit = 10;

  useEffect(() => {
    let mounted = true;
    const fetchData = async () => {
      setIsLoading(true);
      try {
        let res = { data: [] as Stock[], total: 0 };
        if (category === 'gainers') {
          res = await api.market.getGainersPaginated(marketType, page, limit);
        } else if (category === 'losers') {
          res = await api.market.getLosersPaginated(marketType, page, limit);
        } else if (category === 'trending' || category === 'active') {
          res = await api.market.getMostActivePaginated(marketType, page, limit);
        }
        if (mounted) {
          setStocks(res.data);
          setTotalItems(res.total);
        }
      } catch (err) {
        console.error(err);
      } finally {
        if (mounted) setIsLoading(false);
      }
    };
    fetchData();
    return () => { mounted = false; };
  }, [category, marketType, page]);

  const titles: Record<string, string> = {
    gainers: 'Top Gainers',
    losers: 'Top Losers',
    trending: marketType === 'crypto' ? 'Trending Coins' : 'Most Active',
    active: marketType === 'crypto' ? 'Trending Coins' : 'Most Active',
  };

  const title = category ? titles[category] || 'Explore' : 'Explore';

  return (
    <div className="max-w-[1200px] mx-auto space-y-6">
      <div className="flex items-center space-x-4 mb-6">
        <button 
          onClick={() => navigate(-1)} 
          className="p-2 bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded-lg hover:bg-[var(--bg-color)] transition-colors text-[var(--text-secondary)] hover:text-[var(--text-color)]"
        >
          <ChevronLeft size={20} />
        </button>
        <h1 className="text-2xl font-bold text-[var(--text-color)]">{title}</h1>
      </div>

      <div className="bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded-xl overflow-hidden shadow-sm">
        {/* Header Row */}
        <div className="grid grid-cols-[3rem_2fr_1fr_1fr_1fr_1fr] gap-4 px-6 py-4 border-b border-[var(--border-color)] bg-[var(--bg-color)]/30 text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">
          <div className="text-center">#</div>
          <div>Asset</div>
          <div className="text-right">Price</div>
          <div className="text-right">24h %</div>
          <div className="text-right hidden sm:block">Volume</div>
          <div className="text-right hidden md:block">Market Cap</div>
        </div>

        <div className="flex-1">
          {isLoading ? (
             <div className="py-24 relative"><GlobalLoader message={`Loading ${title}...`} /></div>
          ) : stocks.length === 0 ? (
             <div className="p-12 text-center font-medium text-[var(--text-secondary)]">No data available</div>
          ) : (
            <div className="flex flex-col">
              {stocks.map((stock, index) => {
                const isPositive = stock.change >= 0;
                const colorClass = isPositive ? 'text-[var(--color-success)]' : 'text-[var(--color-danger)]';
                
                const formattedPrice = stock.price < 0.01 
                  ? stock.price.toPrecision(4) 
                  : stock.price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 3 });

                const formatLarge = (num: number) => {
                  if (num >= 1e9) return `$${(num / 1e9).toFixed(2)}B`;
                  if (num >= 1e6) return `$${(num / 1e6).toFixed(2)}M`;
                  return `$${num.toLocaleString()}`;
                };

                return (
                  <Link
                    to={`/stocks/${stock.symbol}`}
                    key={stock.symbol} 
                    className="grid grid-cols-[3rem_2fr_1fr_1fr_1fr_1fr] gap-4 px-6 py-4 items-center hover:bg-[var(--bg-color)] transition-all cursor-pointer border-b border-[var(--border-color)] last:border-0"
                  >
                    <div className="text-sm font-semibold text-[var(--text-secondary)] text-center">
                      {index + 1}
                    </div>
                    
                    <div className="flex items-center space-x-4 overflow-hidden">
                      <div 
                        className="w-10 h-10 shrink-0 rounded-full flex items-center justify-center font-bold text-sm text-white shadow-sm"
                        style={{ backgroundColor: getAvatarColor(stock.symbol) }}
                      >
                        {stock.symbol.substring(0, 1)}
                      </div>
                      <div className="flex flex-col truncate">
                        <span className="text-base font-bold text-[var(--text-color)]">{stock.symbol}</span>
                        <span className="text-xs text-[var(--text-secondary)] truncate" title={stock.name}>
                          {stock.name}
                        </span>
                      </div>
                    </div>

                    <div className="text-base font-semibold text-[var(--text-color)] text-right font-mono">
                      ${formattedPrice}
                    </div>

                    <div className={`text-base font-semibold flex items-center justify-end space-x-1 ${colorClass}`}>
                      <span className="text-[12px]">{isPositive ? '▲' : '▼'}</span>
                      <span>{Math.abs(stock.changePercent).toFixed(2)}%</span>
                    </div>

                    <div className="text-sm font-medium text-[var(--text-secondary)] text-right hidden sm:block">
                      {stock.volume ? formatLarge(stock.volume) : '—'}
                    </div>
                    
                    <div className="text-sm font-medium text-[var(--text-secondary)] text-right hidden md:block">
                      {stock.marketCap ? formatLarge(stock.marketCap) : '—'}
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Pagination Controls */}
      {totalItems > 0 && (
        <div className="flex items-center justify-between bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded-xl px-6 py-4 shadow-sm">
          <div className="text-sm text-[var(--text-secondary)]">
            Showing <span className="font-semibold text-[var(--text-color)]">{(page - 1) * limit + 1}</span> to <span className="font-semibold text-[var(--text-color)]">{Math.min(page * limit, totalItems)}</span> of <span className="font-semibold text-[var(--text-color)]">{totalItems}</span> results
          </div>
          <div className="flex space-x-2">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="px-4 py-2 border border-[var(--border-color)] rounded-lg text-sm font-medium hover:bg-[var(--bg-color)] disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-[var(--text-color)]"
            >
              Previous
            </button>
            <button
              onClick={() => setPage((p) => Math.min(Math.ceil(totalItems / limit), p + 1))}
              disabled={page >= Math.ceil(totalItems / limit)}
              className="px-4 py-2 border border-[var(--border-color)] rounded-lg text-sm font-medium hover:bg-[var(--bg-color)] disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-[var(--text-color)]"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
