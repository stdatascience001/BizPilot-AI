// API configuration and fetching logic for TwelveData and CoinGecko

export interface RealTimeChartData {
  time: number;
  value: number;
  volume?: number;
}

export interface SectorPerformanceData {
  id: string;
  name: string;
  market_cap: number;
  market_cap_change_24h: number;
  top_3_coins?: string[];
  performance_percentage?: number; // for stocks
  trendData?: number[]; // for sparkline
}

const TWELVEDATA_KEY = import.meta.env.VITE_TWELVEDATA_API_KEY || '';

export const realApi = {
  stocks: {
    // S&P 500 Historical Data via TwelveData
    getMarketOverview: async (timeframe: string): Promise<RealTimeChartData[]> => {
      // Map frontend timeframe to TwelveData interval and outputsize
      const mapping: Record<string, { interval: string, outputsize: number }> = {
        '1D': { interval: '5min', outputsize: 78 }, // roughly 1 trading day (6.5 hours)
        '5D': { interval: '15min', outputsize: 130 },
        '1M': { interval: '1day', outputsize: 22 },
        '3M': { interval: '1day', outputsize: 65 },
        '6M': { interval: '1day', outputsize: 130 },
        'YTD': { interval: '1day', outputsize: 252 }, // we'll just pull max 252 for YTD simplicity
        '1Y': { interval: '1day', outputsize: 252 },
        'ALL': { interval: '1month', outputsize: 120 } // 10 years
      };
      
      const config = mapping[timeframe] || mapping['1M'];
      
      try {
        if (!TWELVEDATA_KEY) throw new Error("No TwelveData Key");
        
        const res = await fetch(`https://api.twelvedata.com/time_series?symbol=SPX&interval=${config.interval}&outputsize=${config.outputsize}&apikey=${TWELVEDATA_KEY}`);
        const data = await res.json();
        
        if (data.code || !data.values) {
          throw new Error(data.message || "TwelveData error");
        }

        // TwelveData returns descending order, we need ascending for charts
        const values = data.values.reverse();
        return values.map((v: any) => {
          // TwelveData time is formatted as "YYYY-MM-DD HH:MM:SS" or "YYYY-MM-DD"
          const dateObj = new Date(v.datetime);
          return {
            // Lightweight charts needs unix timestamp in seconds for time series
            time: Math.floor(dateObj.getTime() / 1000), 
            value: parseFloat(v.close),
            volume: v.volume ? parseInt(v.volume) : Math.random() * 1000000 // SPX often doesn't have direct volume in free tier, mock if missing
          };
        });
      } catch (err) {
        console.warn("Falling back to mock SPX data for", timeframe, err);
        return generateMockTimeSync(timeframe, 5000);
      }
    },

    // Market Breadth or Sector Mock (Alpha Vantage requires premium for Sector, we mock realistic data or use free breadth)
    getSectors: async (): Promise<SectorPerformanceData[]> => {
      // Mocking realistic sector data since most free APIs don't have good live sector performance
      return [
        { id: '1', name: 'Technology', market_cap: 15200000, market_cap_change_24h: 1.2, performance_percentage: 1.2, trendData: [1,2,3,2,4,5,6] },
        { id: '2', name: 'Healthcare', market_cap: 8100000, market_cap_change_24h: 0.5, performance_percentage: 0.5, trendData: [3,2,2,1,0,1,2] },
        { id: '3', name: 'Financials', market_cap: 9300000, market_cap_change_24h: -0.4, performance_percentage: -0.4, trendData: [5,4,3,3,2,1,0] },
        { id: '4', name: 'Consumer', market_cap: 6400000, market_cap_change_24h: 0.8, performance_percentage: 0.8, trendData: [1,1,2,3,4,4,5] },
        { id: '5', name: 'Energy', market_cap: 3500000, market_cap_change_24h: -1.5, performance_percentage: -1.5, trendData: [6,5,3,1,0,-1,-2] },
        { id: '6', name: 'Industrials', market_cap: 4200000, market_cap_change_24h: 0.1, performance_percentage: 0.1, trendData: [0,1,0,-1,0,1,1] },
        { id: '7', name: 'Utilities', market_cap: 2100000, market_cap_change_24h: -0.1, performance_percentage: -0.1, trendData: [1,2,1,0,0,-1,0] },
      ];
    }
  },

  crypto: {
    // Total Crypto Market Cap or BTC Chart via CoinGecko
    getMarketOverview: async (timeframe: string): Promise<RealTimeChartData[]> => {
      const mapping: Record<string, string> = {
        '1D': '1',
        '5D': '5',
        '1M': '30',
        '3M': '90',
        '6M': '180',
        'YTD': '365', // Simplification
        '1Y': '365',
        'ALL': 'max'
      };
      
      const days = mapping[timeframe] || '30';
      
      try {
        const res = await fetch(`https://api.coingecko.com/api/v3/coins/bitcoin/market_chart?vs_currency=usd&days=${days}`);
        const data = await res.json();
        
        if (!data.prices) throw new Error("CoinGecko Error");

        // data.prices is [[timestamp_ms, price], ...]
        return data.prices.map((p: [number, number], index: number) => ({
          time: Math.floor(p[0] / 1000), // convert to seconds
          value: p[1],
          volume: data.total_volumes && data.total_volumes[index] ? data.total_volumes[index][1] : 0
        }));
      } catch (err) {
        console.warn("Falling back to mock BTC data for", timeframe, err);
        return generateMockTimeSync(timeframe, 60000);
      }
    },

    // Crypto Categories via CoinGecko
    getCategories: async (): Promise<SectorPerformanceData[]> => {
      try {
        const res = await fetch(`https://api.coingecko.com/api/v3/coins/categories?order=market_cap_desc`);
        const data = await res.json();
        
        if (!Array.isArray(data)) throw new Error("Invalid format");

        return data.slice(0, 10).map((cat: any) => ({
          id: cat.id,
          name: cat.name,
          market_cap: cat.market_cap,
          market_cap_change_24h: cat.market_cap_change_24h,
          top_3_coins: cat.top_3_coins,
          trendData: [0, (cat.market_cap_change_24h/2), cat.market_cap_change_24h] // Very simplified sparkline
        }));
      } catch (err) {
        console.warn("Falling back to mock Crypto Categories", err);
        return [
          { id: '1', name: 'Layer 1', market_cap: 1200000000000, market_cap_change_24h: 2.5, top_3_coins: [], trendData: [1,2,3] },
          { id: '2', name: 'DeFi', market_cap: 85000000000, market_cap_change_24h: 5.1, top_3_coins: [], trendData: [1,4,5] },
          { id: '3', name: 'Stablecoins', market_cap: 130000000000, market_cap_change_24h: 0.1, top_3_coins: [], trendData: [0,0,0] },
          { id: '4', name: 'AI', market_cap: 45000000000, market_cap_change_24h: 12.4, top_3_coins: [], trendData: [1,5,12] },
          { id: '5', name: 'Memecoins', market_cap: 60000000000, market_cap_change_24h: -4.2, top_3_coins: [], trendData: [4,2,-4] },
        ];
      }
    }
  }
};

// Helper to generate mock data if APIs fail (e.g., rate limits)
function generateMockTimeSync(timeframe: string, basePrice: number): RealTimeChartData[] {
  let points = 30;
  let interval = 86400; // 1 day
  
  if (timeframe === '1D') { points = 78; interval = 300; }
  else if (timeframe === '5D') { points = 130; interval = 900; }
  else if (timeframe === '1M') { points = 22; interval = 86400; }
  else if (timeframe === '1Y') { points = 252; interval = 86400; }
  else if (timeframe === 'ALL') { points = 120; interval = 2592000; }

  const data: RealTimeChartData[] = [];
  let currentVal = basePrice;
  const now = Math.floor(Date.now() / 1000);
  let startTime = now - (points * interval);

  for (let i = 0; i < points; i++) {
    currentVal = currentVal * (1 + (Math.random() - 0.48) * 0.01);
    data.push({
      time: startTime + (i * interval),
      value: currentVal,
      volume: Math.random() * 1000000
    });
  }
  return data;
}
