import React, { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Card } from '../components/ui/Card';
import { CandlestickChart } from '../components/stock/CandlestickChart';
import type { Time } from 'lightweight-charts';
import { getCryptoHistory, getCryptoProfile, isCryptoSymbol } from '../services/cryptoApi';
import type { CryptoProfile } from '../types';
import { ExternalLink } from 'lucide-react';
import { sendWebSocketMessage, globalSocket } from '../hooks/useWebSocket';
import { useMarketStore } from '../store/useMarketStore';
import { GlobalLoader } from '../components/ui/GlobalLoader';

// ─── Stock (Alpaca) types ─────────────────────────────────────────────────────
interface StockProfileData {
  symbol: string;
  name: string;
  sector: string;
  exchange: string;
}

interface AlpacaBar {
  t: string;
  o: number;
  h: number;
  l: number;
  c: number;
  v: number;
}

// ─── Timeframe configs ────────────────────────────────────────────────────────
type TfKey = '1D' | '1W' | '1M' | '3M' | '6M' | '1Y' | '3Y';

const STOCK_TIMEFRAMES: { label: TfKey; interval: string; daysBack: number; limit: number }[] = [
  { label: '1D',  interval: '1Min',  daysBack: 1,    limit: 1000 },
  { label: '1W',  interval: '15Min', daysBack: 7,    limit: 1000 },
  { label: '1M',  interval: '1Hour', daysBack: 30,   limit: 720  },
  { label: '3M',  interval: '1Day',  daysBack: 90,   limit: 90   },
  { label: '6M',  interval: '1Day',  daysBack: 180,  limit: 180  },
  { label: '1Y',  interval: '1Day',  daysBack: 365,  limit: 365  },
  { label: '3Y',  interval: '1Week', daysBack: 1095, limit: 156  },
];

// CoinGecko OHLC 'days' param per label
type CryptoTfKey = '24H' | '7D' | '30D' | '90D' | '12M' | 'YTD' | 'ALL';
const CRYPTO_TIMEFRAMES: { label: CryptoTfKey; days: number | 'max' }[] = [
  { label: '24H', days: 1   },
  { label: '7D',  days: 7   },
  { label: '30D', days: 30  },
  { label: '90D', days: 90  },
  { label: '12M', days: 365 },
  { label: 'YTD', days: 180 },
  { label: 'ALL', days: 'max' },
];

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

function subtractDays(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d.toISOString();
}

function fmtLarge(n: number): string {
  if (n >= 1e12) return `$${(n / 1e12).toFixed(2)}T`;
  if (n >= 1e9)  return `$${(n / 1e9).toFixed(2)}B`;
  if (n >= 1e6)  return `$${(n / 1e6).toFixed(2)}M`;
  return `$${n.toLocaleString()}`;
}

export const StockDetails: React.FC = () => {
  const { symbol } = useParams<{ symbol: string }>();
  const { marketType } = useMarketStore();
  const isCrypto = marketType === 'crypto' || isCryptoSymbol(symbol ?? '');

  // ── Shared state ────────────────────────────────────────────────────────────
  const [history,      setHistory]      = useState<any[]>([]);
  const [latestBar,    setLatestBar]    = useState<any>(null);
  const [loading,      setLoading]      = useState(true);
  const [currentPrice, setCurrentPrice] = useState<number | null>(null);
  const [activeTf,     setActiveTf]     = useState<string>(isCrypto ? '24H' : '1D');
  const [scale,        setScale]        = useState<'linear' | 'log'>('linear');

  // ── Stock-specific state ────────────────────────────────────────────────────
  const [stockProfile, setStockProfile] = useState<StockProfileData | null>(null);

  // ── Crypto-specific state ───────────────────────────────────────────────────
  const [cryptoProfile, setCryptoProfile] = useState<CryptoProfile | null>(null);

  // ─── Fetch OHLC history ─────────────────────────────────────────────────────
  useEffect(() => {
    if (!symbol) return;

    const fetchHistory = async () => {
      setLoading(true);
      setHistory([]);
      try {
        if (isCrypto) {
          // ── CoinGecko path ──────────────────────────────────────────────────
          const tf  = CRYPTO_TIMEFRAMES.find(t => t.label === activeTf) ?? CRYPTO_TIMEFRAMES[0];
          const raw = await getCryptoHistory(symbol, tf.days);
          // raw: [{ time: ms, open, high, low, close }]
          const formatted = raw.map(bar => ({
            time:  (bar.time / 1000) as Time,
            open:  bar.open,
            high:  bar.high,
            low:   bar.low,
            close: bar.close,
          }));
          setHistory(formatted);
          if (formatted.length > 0) setCurrentPrice(formatted[formatted.length - 1].close);
        } else {
          // ── Alpaca path ─────────────────────────────────────────────────────
          const tf    = STOCK_TIMEFRAMES.find(t => t.label === activeTf) ?? STOCK_TIMEFRAMES[0];
          const start = subtractDays(tf.daysBack);
          const url   =
            `${BASE_URL}/api/stocks/${symbol}/history` +
            `?interval=${tf.interval}&start=${encodeURIComponent(start)}&limit=${tf.limit}`;

          const res = await fetch(url);
          if (!res.ok) return;

          const raw = await res.json();
          const barsData: AlpacaBar[] | undefined =
            raw.bars ? raw.bars[symbol] : raw[symbol];

          if (barsData && Array.isArray(barsData)) {
            const formatted = barsData.map(bar => ({
              time:  (new Date(bar.t).getTime() / 1000) as Time,
              open:  bar.o,
              high:  bar.h,
              low:   bar.l,
              close: bar.c,
            }));
            setHistory(formatted);
            if (formatted.length > 0) setCurrentPrice(formatted[formatted.length - 1].close);
          }
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, [symbol, activeTf, isCrypto]);

  // ─── Profile + WebSocket ────────────────────────────────────────────────────
  useEffect(() => {
    if (!symbol) return;

    if (isCrypto) {
      // Fetch crypto profile from CoinGecko
      getCryptoProfile(symbol).then(p => p && setCryptoProfile(p));
    } else {
      // Fetch stock profile from Alpaca endpoint
      fetch(`${BASE_URL}/api/stocks/${symbol}/profile`)
        .then(r => r.ok ? r.json() : null)
        .then(d => d && setStockProfile(d))
        .catch(console.error);
    }

    // WebSocket live stream — works for both stocks & crypto via global WS
    const subscribe = () => {
      if (!isCrypto) {
        sendWebSocketMessage({
          action: 'subscribe',
          quotes: [symbol],
          trades: [symbol],
          bars:   [symbol],
        });
      }
    };

    if (globalSocket?.readyState === WebSocket.OPEN) {
      subscribe();
    }
    window.addEventListener('websocket_connected', subscribe);

    const handleMarketData = (event: any) => {
      const data = event.detail;
      // Alpaca bar
      if (data.T === 'b' && data.S === symbol) {
        const newBar = {
          time:  (new Date(data.t).getTime() / 1000) as Time,
          open:  data.o,
          high:  data.h,
          low:   data.l,
          close: data.c,
        };
        setLatestBar(newBar);
        setCurrentPrice(data.c);
      // Alpaca trade
      } else if (data.T === 't' && data.S === symbol) {
        setCurrentPrice(data.p);
      // Binance / generic { symbol, price }
      } else if (data.symbol === symbol?.toUpperCase() && data.price) {
        setCurrentPrice(data.price);
      }
    };

    window.addEventListener('market_data', handleMarketData);

    return () => {
      window.removeEventListener('websocket_connected', subscribe);
      window.removeEventListener('market_data', handleMarketData);
      
      if (!isCrypto) {
        sendWebSocketMessage({
          action: 'unsubscribe',
          quotes: [symbol],
          trades: [symbol],
          bars:   [symbol],
        });
      }
    };
  }, [symbol, isCrypto]);

  const displayName    = isCrypto ? (cryptoProfile?.name ?? symbol) : (stockProfile?.name ?? symbol);
  const displaySector  = isCrypto ? 'Cryptocurrency' : (stockProfile?.sector ?? '—');
  const displayExchange = isCrypto ? 'Decentralised' : (stockProfile?.exchange ?? '—');

  return (
    <div className="space-y-6 max-w-7xl mx-auto">

      {/* ── Header ─────────────────────────────────────────────────────── */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div className="flex items-center gap-4">
          {isCrypto && cryptoProfile?.image && (
            <img
              src={cryptoProfile.image}
              alt={cryptoProfile.name}
              className="w-14 h-14 rounded-full shadow-lg ring-2 ring-[var(--border-color)]"
            />
          )}
          <div>
            <h1 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-primary-light mb-1">
              {displayName}
            </h1>
            <p className="text-[var(--text-secondary)] text-base">
              {symbol} &nbsp;•&nbsp; {displayExchange} &nbsp;•&nbsp; {displaySector}
            </p>
          </div>
        </div>

        <div className="mt-4 md:mt-0 text-right">
          <div className="text-3xl font-bold text-[var(--text-color)]">
            {currentPrice
              ? currentPrice >= 1
                ? `$${currentPrice.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
                : `$${currentPrice.toFixed(6)}`
              : '---'}
          </div>
          <div className="text-sm font-medium text-[var(--color-success)] flex items-center justify-end mt-1">
            <span className="relative flex h-2.5 w-2.5 mr-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[var(--color-success)] opacity-75" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[var(--color-success)]" />
            </span>
            {isCrypto ? 'Binance Live' : 'Live Data'}
          </div>
        </div>
      </div>

      {/* ── Chart card ────────────────────────────────────────────────────── */}
      <Card className="overflow-hidden">
        {/* Chart header for Crypto (like Reference Images) */}
        {isCrypto && (
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center px-6 py-4 border-b border-[var(--border-color)] gap-4">
            <div>
              <h2 className="text-xl font-bold">{symbol?.toUpperCase()} Price Chart</h2>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1 bg-[var(--bg-secondary)] rounded-md p-1 border border-[var(--border-color)]">
                {CRYPTO_TIMEFRAMES.map(tf => (
                  <button
                    key={tf.label}
                    onClick={() => setActiveTf(tf.label)}
                    className={`px-2.5 py-1 rounded text-xs font-semibold transition-colors ${
                      activeTf === tf.label
                        ? 'bg-[var(--color-primary)] text-white shadow-sm'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-color)]'
                    }`}
                  >
                    {tf.label}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-2 text-xs font-semibold">
                <span className="text-[var(--text-secondary)] ml-2">Scale</span>
                <div className="flex items-center gap-1 bg-[var(--bg-secondary)] rounded-md p-1 border border-[var(--border-color)]">
                  <button
                    onClick={() => setScale('linear')}
                    className={`px-2 py-1 rounded transition-colors ${scale === 'linear' ? 'bg-[var(--color-primary)] text-white' : 'text-[var(--text-secondary)] hover:text-[var(--text-color)]'}`}
                  >
                    Linear
                  </button>
                  <button
                    onClick={() => setScale('log')}
                    className={`px-2 py-1 rounded transition-colors ${scale === 'log' ? 'bg-[var(--color-primary)] text-white' : 'text-[var(--text-secondary)] hover:text-[var(--text-color)]'}`}
                  >
                    Log
                  </button>
                </div>
                <span className="text-[var(--text-secondary)] ml-2">Currency</span>
                <div className="flex items-center bg-[var(--bg-secondary)] rounded-md p-1 border border-[var(--border-color)]">
                  <button className="px-2 py-1 rounded text-xs transition-colors bg-[var(--color-primary)] text-white">USD</button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Chart area */}
        <div className="h-[420px] relative">
          {loading ? (
            <div className="absolute inset-0 z-10 flex items-center justify-center bg-[var(--bg-primary)]/50 backdrop-blur-sm">
              <GlobalLoader message="Loading chart data..." />
            </div>
          ) : null}
          
          {history.length > 0 ? (
            <CandlestickChart data={history} latestData={latestBar} scale={scale} />
          ) : !loading ? (
            <div className="flex items-center justify-center h-full text-[var(--text-secondary)]">
              No historical data available for {symbol}.
            </div>
          ) : null}
        </div>

        {/* ── Timeframe selector (for stocks only) ─────────────────────────────────────────── */}
        {!isCrypto && (
          <div className="flex items-center justify-center gap-1 px-4 py-3 border-t border-[var(--border-color)]">
            {STOCK_TIMEFRAMES.map(tf => (
              <button
                key={tf.label}
                onClick={() => setActiveTf(tf.label)}
                className={`
                  px-3 py-1.5 rounded-full text-xs font-semibold transition-all duration-150
                  ${activeTf === tf.label
                    ? 'bg-primary text-white shadow-md shadow-primary/30'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--border-color)] hover:text-[var(--text-color)]'
                  }
                `}
              >
                {tf.label}
              </button>
            ))}
          </div>
        )}
      </Card>

      {/* ── Info cards ────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Profile card */}
        <Card className="p-6">
          <h3 className="text-lg font-bold mb-4">{isCrypto ? 'Coin Info' : 'Company Info'}</h3>
          <div className="space-y-3 text-sm">
            {[
              ['Name',     displayName                       ?? '—'],
              ['Symbol',   symbol                            ?? '—'],
              ['Sector',   displaySector                     ?? '—'],
              ['Exchange', displayExchange                   ?? '—'],
              ...(isCrypto && cryptoProfile?.website
                ? [['Website', cryptoProfile.website]] as [string, string][]
                : []),
            ].map(([label, value]) => (
              <div key={label} className="flex justify-between border-b border-[var(--border-color)] pb-2 last:border-0">
                <span className="text-[var(--text-secondary)]">{label}</span>
                {label === 'Website' ? (
                  <a
                    href={value}
                    target="_blank"
                    rel="noreferrer"
                    className="font-semibold text-primary hover:underline flex items-center gap-1"
                  >
                    {new URL(value).hostname}
                    <ExternalLink size={12} />
                  </a>
                ) : (
                  <span className="font-semibold truncate max-w-[60%] text-right">{value}</span>
                )}
              </div>
            ))}
          </div>
        </Card>

        {/* Crypto stats card */}
        {isCrypto && cryptoProfile && (
          <Card className="p-6">
            <h3 className="text-lg font-bold mb-4">Market Statistics</h3>
            <div className="space-y-3 text-sm">
              {[
                ['Market Cap',          cryptoProfile.marketCap    ? fmtLarge(cryptoProfile.marketCap)    : '—'],
                ['24h Volume',          cryptoProfile.volume24h    ? fmtLarge(cryptoProfile.volume24h)    : '—'],
                ['Circulating Supply',  cryptoProfile.circulatingSupply
                  ? `${(cryptoProfile.circulatingSupply / 1e6).toFixed(2)}M ${symbol?.toUpperCase()}`
                  : '—'],
                ['All-Time High',       cryptoProfile.allTimeHigh  ? `$${cryptoProfile.allTimeHigh.toLocaleString(undefined, { maximumFractionDigits: 2 })}` : '—'],
                ['All-Time Low',        cryptoProfile.allTimeLow   ? `$${cryptoProfile.allTimeLow.toLocaleString(undefined, { maximumFractionDigits: 6 })}` : '—'],
              ].map(([label, value]) => (
                <div key={label} className="flex justify-between border-b border-[var(--border-color)] pb-2 last:border-0">
                  <span className="text-[var(--text-secondary)]">{label}</span>
                  <span className="font-semibold">{value}</span>
                </div>
              ))}
            </div>
          </Card>
        )}

        {/* Description card for crypto */}
        {isCrypto && cryptoProfile?.description && (
          <Card className="p-6 md:col-span-2">
            <h3 className="text-lg font-bold mb-3">About {cryptoProfile.name}</h3>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed line-clamp-6">
              {cryptoProfile.description}
            </p>
          </Card>
        )}
      </div>
    </div>
  );
};

