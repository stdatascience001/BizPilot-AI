import { useEffect, useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMarketStore } from '../store/useMarketStore';
import { IndexCard } from '../components/dashboard/IndexCard';
import { StockList } from '../components/dashboard/StockList';
import { MarketOverviewChart } from '../components/dashboard/MarketOverviewChart';
import { SectorsChart } from '../components/dashboard/SectorsChart';
import { NewsWidget } from '../components/dashboard/NewsWidget';
import { GlobalLoader } from '../components/ui/GlobalLoader';
import { Circle, Lock } from 'lucide-react';
import { sendWebSocketMessage, globalSocket } from '../hooks/useWebSocket';

export const Dashboard = () => {
  const navigate = useNavigate();
  const {
    marketType, indices, topGainers, topLosers, mostActive, news,
    fetchMarketData, isLoading, marketStatus, refreshMarketStatus,
    overviewChartData, sectorPerformance, chartTimeframe, isChartLoading, fetchChartData
  } = useMarketStore();

  // Countdown timer that ticks every second
  const [tick, setTick] = useState(0);

  useEffect(() => {
    fetchMarketData();
    fetchChartData('1M');
  }, [fetchMarketData, fetchChartData]);

  // Tick every second so the countdown updates; refresh store status every minute
  useEffect(() => {
    const interval = setInterval(() => {
      setTick((t) => t + 1);
      // Every 60 ticks (~1 minute) re-evaluate market open/close state
      if (tick > 0 && tick % 60 === 0) refreshMarketStatus();
    }, 1000);
    return () => clearInterval(interval);
  }, [tick, refreshMarketStatus]);

  const symbolListStr = useMemo(() => {
    const symbols = Array.from(new Set([
      ...topGainers.map(s => s.symbol),
      ...topLosers.map(s => s.symbol),
      ...mostActive.map(s => s.symbol)
    ]));
    return JSON.stringify(symbols);
  }, [topGainers, topLosers, mostActive]);

  useEffect(() => {
    if (isLoading) return;
    const isCrypto = marketType === 'crypto';
    const symbols = JSON.parse(symbolListStr);

    if (symbols.length === 0) return;

    if (!isCrypto) {
      const subscribeMsg = {
        action: 'subscribe',
        quotes: symbols,
        trades: symbols,
        bars: symbols,
      };

      // If socket is already open, send immediately
      if (globalSocket?.readyState === WebSocket.OPEN) {
        sendWebSocketMessage(subscribeMsg);
      } else {
        // Retry for a bit in case it's still connecting
        const interval = setInterval(() => {
          if (globalSocket?.readyState === WebSocket.OPEN) {
            sendWebSocketMessage(subscribeMsg);
            clearInterval(interval);
          }
        }, 500);
        return () => clearInterval(interval);
      }
    }

    return () => {
      if (!isCrypto) {
        sendWebSocketMessage({
          action: 'unsubscribe',
          quotes: symbols,
          trades: symbols,
          bars: symbols,
        });
      }
    };
  }, [isLoading, marketType, symbolListStr]);

  if (isLoading) {
    return (
      <div className="h-[60vh] relative">
        <GlobalLoader message="Loading dashboard..." />
      </div>
    );
  }

  const isCrypto = marketType === 'crypto';
  const isOpen = isCrypto ? true : marketStatus.isOpen;
  const statusLabel = isCrypto ? 'Open 24/7' : marketStatus.statusLabel;

  return (
    <div className="max-w-[1600px] mx-auto space-y-6">

      {/* ── Market Status Badge ─────────────────────────────────────────────── */}
      {isOpen ? (
        /* Market OPEN */
        <div className="flex items-center space-x-2 text-sm bg-[var(--bg-secondary)] w-max px-3 py-1.5 rounded-full border border-[var(--border-color)]">
          <Circle size={10} className="fill-[var(--color-success)] text-[var(--color-success)]" />
          <span className="font-semibold text-[var(--text-color)]">
            {isCrypto ? 'Crypto Market ' : 'Market '}
            <span className="text-[var(--color-success)]">is Open</span>
          </span>
          <span className="text-[var(--border-color)] px-1">•</span>
          <span className="text-[var(--text-secondary)]">{statusLabel}</span>
        </div>
      ) : (
        /* Market CLOSED */
        <div className="flex items-center gap-3">
          <div className="flex items-center space-x-2 text-sm bg-[var(--bg-secondary)] w-max px-3 py-1.5 rounded-full border border-[var(--border-color)]">
            <Lock size={10} className="text-[var(--color-danger)]" />
            <span className="font-semibold text-[var(--text-color)]">
              Market <span className="text-[var(--color-danger)]">is Closed</span>
            </span>
            <span className="text-[var(--border-color)] px-1">•</span>
            <span className="text-[var(--text-secondary)]">{statusLabel}</span>
          </div>
          <span className="text-xs text-[var(--text-secondary)] italic">
            Showing last closing prices — live updates paused
          </span>
        </div>
      )}

      {/* ── Market Closed Banner ─────────────────────────────────────────────── */}
      {!isOpen && (
        <div className="flex items-center gap-3 px-4 py-3 rounded-xl border border-[var(--color-danger)]/30 bg-[var(--color-danger)]/5 text-sm">
          <Lock size={16} className="text-[var(--color-danger)] flex-shrink-0" />
          <div>
            <span className="font-semibold text-[var(--color-danger)]">Market Closed</span>
            <span className="text-[var(--text-secondary)] ml-2">
              US stock markets are currently closed. Prices below reflect the last official closing values.
              Real-time updates will resume when the market opens (Mon–Fri, 9:30 AM – 4:00 PM ET).
            </span>
          </div>
        </div>
      )}

      {/* ── Top Row: Index Cards ─────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {indices.map(index => (
          <IndexCard key={index.symbol} index={index} isMarketOpen={isOpen} />
        ))}
      </div>

      {/* ── Middle Row: Stock Lists ──────────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="h-80">
          <StockList title="Top Gainers" stocks={topGainers} isMarketOpen={isOpen} onViewAll={() => navigate('/explore/gainers')} />
        </div>
        <div className="h-80">
          <StockList title="Top Losers" stocks={topLosers} isMarketOpen={isOpen} onViewAll={() => navigate('/explore/losers')} />
        </div>
        <div className="h-80">
          <StockList title={isCrypto ? "Trending Coins" : "Most Active"} stocks={mostActive} isMarketOpen={isOpen} onViewAll={() => navigate('/explore/trending')} />
        </div>
      </div>


      {/* ── News Widget ──────────────────────────────────────────────────────── */}
      {news && news.length > 0 && (
        <NewsWidget news={news} stocks={[...topGainers, ...topLosers, ...mostActive]} />
      )}

      {/* ── Bottom Row: Charts ───────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 h-[450px]">
        <div className="lg:col-span-2 h-full min-h-0 relative">
          <MarketOverviewChart 
            data={overviewChartData} 
            isLoading={isChartLoading} 
            timeframe={chartTimeframe}
            onTimeframeChange={fetchChartData}
            marketType={marketType}
          />
        </div>
        <div className="h-full min-h-0 relative">
          <SectorsChart data={sectorPerformance} marketType={marketType} />
        </div>
      </div>
    </div>
  );
};
