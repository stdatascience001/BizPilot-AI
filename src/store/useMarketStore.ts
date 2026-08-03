import { create } from 'zustand';
import type { Stock, MarketIndex, NewsItem, SectorData } from '../types';
import { api } from '../services/api';
import { realApi } from '../services/realApi';
import type { RealTimeChartData, SectorPerformanceData } from '../services/realApi';
import type { MarketType } from '../services/api';

import { getMarketStatus } from '../utils/marketHours';
import type { MarketStatus } from '../utils/marketHours';

interface MarketState {
  marketType: MarketType;
  setMarketType: (type: MarketType) => void;
  
  // Existing state
  indices: MarketIndex[];
  topGainers: Stock[];
  topLosers: Stock[];
  mostActive: Stock[];
  sectors: SectorData[];
  news: NewsItem[];
  fearGreedIndex: number | null;
  isLoading: boolean;
  error: string | null;
  marketStatus: MarketStatus;
  
  // New Real-Time State
  overviewChartData: RealTimeChartData[];
  sectorPerformance: SectorPerformanceData[];
  chartTimeframe: string;
  isChartLoading: boolean;

  // Actions
  fetchMarketData: () => Promise<void>;
  fetchChartData: (timeframe: string) => Promise<void>;
  updateStockPrice: (symbol: string, newPrice: number) => void;
  refreshMarketStatus: () => void;
}

export const useMarketStore = create<MarketState>((set, get) => ({
  marketType: 'stocks',
  setMarketType: (type) => {
    set({ marketType: type });
    get().fetchMarketData();
    get().fetchChartData(get().chartTimeframe);
  },
  
  indices: [],
  topGainers: [],
  topLosers: [],
  mostActive: [],
  sectors: [],
  news: [],
  fearGreedIndex: null,
  isLoading: false,
  error: null,
  marketStatus: getMarketStatus(),

  overviewChartData: [],
  sectorPerformance: [],
  chartTimeframe: '1M',
  isChartLoading: false,

  fetchMarketData: async () => {
    set({ isLoading: true, error: null });
    const currentMarketType = get().marketType;
    try {
      const [indices, topGainers, topLosers, mostActive, sectors, news, sectorPerf] = await Promise.all([
        api.market.getIndices(currentMarketType),
        api.market.getTopGainers(currentMarketType),
        api.market.getTopLosers(currentMarketType),
        api.market.getMostActive(currentMarketType),
        api.market.getSectors(currentMarketType),
        api.news.getLatestNews(currentMarketType),
        currentMarketType === 'stocks' ? realApi.stocks.getSectors() : realApi.crypto.getCategories()
      ]);

      const fgiIndex = indices.find((idx: any) => idx.symbol === 'FGI');
      const fearGreedIndex = fgiIndex ? fgiIndex.price : null;

      set({
        indices, topGainers, topLosers, mostActive, sectors, news,
        sectorPerformance: sectorPerf,
        fearGreedIndex,
        isLoading: false,
        marketStatus: getMarketStatus(),
      });
    } catch (error) {
      set({ error: 'Failed to fetch market data', isLoading: false });
    }
  },

  fetchChartData: async (timeframe: string) => {
    set({ isChartLoading: true, chartTimeframe: timeframe });
    const currentMarketType = get().marketType;
    try {
      const chartData = currentMarketType === 'stocks' 
        ? await realApi.stocks.getMarketOverview(timeframe)
        : await realApi.crypto.getMarketOverview(timeframe);
      
      set({ overviewChartData: chartData, isChartLoading: false });
    } catch (error) {
      console.error(error);
      set({ isChartLoading: false });
    }
  },

  refreshMarketStatus: () => {
    set({ marketStatus: getMarketStatus() });
  },

  updateStockPrice: (symbol, newPrice) => {
    set((state) => {
      const updateStock = (stock: Stock): Stock =>
        stock.symbol === symbol ? { ...stock, price: newPrice } : stock;

      const updateIndex = (index: MarketIndex): MarketIndex =>
        index.symbol === symbol ? { ...index, price: newPrice } : index;

      return {
        topGainers: state.topGainers.map(updateStock),
        topLosers:  state.topLosers.map(updateStock),
        mostActive: state.mostActive.map(updateStock),
        indices:    state.indices.map(updateIndex),
      };
    });
  },
}));
