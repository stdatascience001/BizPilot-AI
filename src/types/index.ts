export interface Stock {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
  volume: number;
  marketCap: number;
  peRatio: number;
  dayHigh: number;
  dayLow: number;
  yearHigh: number;
  yearLow: number;
  chartData?: ChartDataPoint[];
  image?: string;
}

export interface ChartDataPoint {
  time: string;
  price: number;
}

export interface PortfolioItem {
  id: string;
  symbol: string;
  shares: number;
  avgPrice: number;
  currentPrice: number;
  totalValue: number;
  totalReturn: number;
  totalReturnPercent: number;
}

export interface NewsItem {
  id: string;
  headline: string;
  source: string;
  url: string;
  time: string;
  summary: string;
  relatedStocks: string[];
  sentiment?: 'positive' | 'negative' | 'important' | null;
}

export interface MarketIndex {
  symbol: string;
  name: string;
  price: number;
  valueText?: string;
  change: number;
  changePercent: number;
  chartData?: ChartDataPoint[];
  fearGreedClass?: string;
}

export interface SectorData {
  name: string;
  value: number;
  color: string;
}

export interface CryptoProfile {
  symbol: string;
  name: string;
  sector: string;
  exchange: string;
  description: string;
  image: string;
  website: string;
  coinId: string | null;
  marketCap?: number;
  volume24h?: number;
  circulatingSupply?: number;
  allTimeHigh?: number;
  allTimeLow?: number;
}

