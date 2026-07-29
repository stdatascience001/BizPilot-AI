import { mockStocks, mockIndices, mockNews, mockPortfolio, mockSectors } from './mockData';
import type { Stock, MarketIndex, NewsItem, PortfolioItem, SectorData } from '../types';

export type MarketType = 'stocks' | 'crypto';

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

// ── Helpers ───────────────────────────────────────────────────────────────────
const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function cryptoFetch<T>(path: string, fallback: T): Promise<T> {
  try {
    const res = await fetch(`${BASE_URL}/api/crypto${path}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json() as Promise<T>;
  } catch (e) {
    console.warn(`[cryptoFetch] ${path} failed:`, e);
    return fallback;
  }
}

async function fetchLivePrices(stocks: Stock[]): Promise<Stock[]> {
  const updated = stocks.map(s => ({ ...s }));
  await Promise.all(
    updated.map(async (stock) => {
      try {
        const res = await fetch(`${BASE_URL}/api/stocks/${stock.symbol}/history`);
        if (res.ok) {
          const raw = await res.json();
          const barsData = raw.bars ? raw.bars[stock.symbol] : raw[stock.symbol];
          if (barsData && barsData.length > 0) {
            stock.price = barsData[barsData.length - 1].c;
          }
        }
      } catch (e) {
        console.warn('Live price fetch failed for', stock.symbol);
      }
    })
  );
  return updated;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
}

export const api = {
  market: {
    getIndices: async (marketType: MarketType = 'stocks'): Promise<MarketIndex[]> => {
      if (marketType === 'crypto') {
        return cryptoFetch<MarketIndex[]>('/indices', []);
      }
      await delay(500);
      return mockIndices;
    },

    getTopGainers: async (marketType: MarketType = 'stocks', limit: number = 5): Promise<Stock[]> => {
      if (marketType === 'crypto') {
        const res = await cryptoFetch<PaginatedResponse<Stock>>(`/gainers?page=1&limit=${limit}`, { data: [], total: 0, page: 1, limit });
        return res.data;
      }
      await delay(600);
      const sorted = [...mockStocks].sort((a, b) => b.changePercent - a.changePercent).slice(0, limit);
      return fetchLivePrices(sorted);
    },

    getTopLosers: async (marketType: MarketType = 'stocks', limit: number = 5): Promise<Stock[]> => {
      if (marketType === 'crypto') {
        const res = await cryptoFetch<PaginatedResponse<Stock>>(`/losers?page=1&limit=${limit}`, { data: [], total: 0, page: 1, limit });
        return res.data;
      }
      await delay(600);
      const sorted = [...mockStocks].sort((a, b) => a.changePercent - b.changePercent).slice(0, limit);
      return fetchLivePrices(sorted);
    },

    getMostActive: async (marketType: MarketType = 'stocks', limit: number = 5): Promise<Stock[]> => {
      if (marketType === 'crypto') {
        const res = await cryptoFetch<PaginatedResponse<Stock>>(`/trending?page=1&limit=${limit}`, { data: [], total: 0, page: 1, limit });
        return res.data;
      }
      await delay(400);
      const sorted = [...mockStocks].sort((a, b) => b.volume - a.volume).slice(0, limit);
      return fetchLivePrices(sorted);
    },

    getGainersPaginated: async (marketType: MarketType = 'stocks', page: number = 1, limit: number = 10): Promise<PaginatedResponse<Stock>> => {
      if (marketType === 'crypto') {
        return cryptoFetch<PaginatedResponse<Stock>>(`/gainers?page=${page}&limit=${limit}`, { data: [], total: 0, page, limit });
      }
      await delay(600);
      const sorted = [...mockStocks].sort((a, b) => b.changePercent - a.changePercent);
      const data = sorted.slice((page - 1) * limit, page * limit);
      return { data: await fetchLivePrices(data), total: sorted.length, page, limit };
    },

    getLosersPaginated: async (marketType: MarketType = 'stocks', page: number = 1, limit: number = 10): Promise<PaginatedResponse<Stock>> => {
      if (marketType === 'crypto') {
        return cryptoFetch<PaginatedResponse<Stock>>(`/losers?page=${page}&limit=${limit}`, { data: [], total: 0, page, limit });
      }
      await delay(600);
      const sorted = [...mockStocks].sort((a, b) => a.changePercent - b.changePercent);
      const data = sorted.slice((page - 1) * limit, page * limit);
      return { data: await fetchLivePrices(data), total: sorted.length, page, limit };
    },

    getMostActivePaginated: async (marketType: MarketType = 'stocks', page: number = 1, limit: number = 10): Promise<PaginatedResponse<Stock>> => {
      if (marketType === 'crypto') {
        return cryptoFetch<PaginatedResponse<Stock>>(`/trending?page=${page}&limit=${limit}`, { data: [], total: 0, page, limit });
      }
      await delay(400);
      const sorted = [...mockStocks].sort((a, b) => b.volume - a.volume);
      const data = sorted.slice((page - 1) * limit, page * limit);
      return { data: await fetchLivePrices(data), total: sorted.length, page, limit };
    },

    getSectors: async (marketType: MarketType = 'stocks'): Promise<SectorData[]> => {
      if (marketType === 'crypto') {
        return cryptoFetch<SectorData[]>('/sectors', []);
      }
      await delay(400);
      return mockSectors;
    },

    getStockBySymbol: async (symbol: string, marketType: MarketType = 'stocks'): Promise<Stock | undefined> => {
      await delay(400);
      if (marketType === 'crypto') {
        // For individual coin lookup — use gainers list as a quick source
        const coins = await cryptoFetch<Stock[]>('/gainers', []);
        return coins.find((s) => s.symbol.toUpperCase() === symbol.toUpperCase());
      }
      const stock = mockStocks.find((s) => s.symbol.toUpperCase() === symbol.toUpperCase());
      if (stock) {
        const [updated] = await fetchLivePrices([stock]);
        return updated;
      }
      return undefined;
    },

    searchStocks: async (query: string, marketType: MarketType = 'stocks'): Promise<Stock[]> => {
      await delay(300);
      if (!query) return [];
      const lowerQuery = query.toLowerCase();
      if (marketType === 'crypto') {
        // Search from the top coins list
        const coins = await cryptoFetch<Stock[]>('/trending', []);
        return coins.filter(
          (s) => s.symbol.toLowerCase().includes(lowerQuery) || s.name.toLowerCase().includes(lowerQuery)
        );
      }
      return mockStocks.filter(
        (s) => s.symbol.toLowerCase().includes(lowerQuery) || s.name.toLowerCase().includes(lowerQuery)
      );
    },
  },

  portfolio: {
    getPortfolio: async (): Promise<PortfolioItem[]> => {
      const res = await fetch(`${BASE_URL}/api/portfolio/`);
      if (!res.ok) throw new Error('Failed to fetch portfolio');
      return res.json();
    },
    addPosition: async (symbol: string, quantity: number, avg_price: number): Promise<any> => {
      const res = await fetch(`${BASE_URL}/api/portfolio/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ symbol, quantity, avg_price })
      });
      if (!res.ok) throw new Error('Failed to add position');
      return res.json();
    },
    removePosition: async (symbol: string): Promise<any> => {
      const res = await fetch(`${BASE_URL}/api/portfolio/${symbol}`, {
        method: 'DELETE'
      });
      if (!res.ok) throw new Error('Failed to remove position');
      return res.json();
    }
  },

  watchlist: {
    getWatchlist: async (): Promise<any[]> => {
      const res = await fetch(`${BASE_URL}/api/watchlist/`);
      if (!res.ok) throw new Error('Failed to fetch watchlist');
      return res.json();
    },
    addWatchlistItem: async (symbol: string): Promise<any> => {
      const res = await fetch(`${BASE_URL}/api/watchlist/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ symbol })
      });
      if (!res.ok) throw new Error('Failed to add watchlist item');
      return res.json();
    },
    removeWatchlistItem: async (symbol: string): Promise<any> => {
      const res = await fetch(`${BASE_URL}/api/watchlist/${symbol}`, {
        method: 'DELETE'
      });
      if (!res.ok) throw new Error('Failed to remove watchlist item');
      return res.json();
    }
  },

  news: {
    getLatestNews: async (marketType: MarketType = 'stocks'): Promise<NewsItem[]> => {
      if (marketType === 'crypto') {
        return cryptoFetch<NewsItem[]>('/news', []);
      }
      await delay(500);
      return mockNews;
    }
  }
};

