export const mockPortfolioSummary = {
  totalValue: 71235.50,
  totalInvested: 58451.25,
  availableCash: 12500.00,
  todayPnL: 2254.25,
  overallPnL: 13542.15,
  totalReturnPct: 21.8,
  todayReturnPct: 3.2,
};

// Generate some mock chart data for the last year
const generateChartData = () => {
  let baseValue = 50000;
  const data = [];
  const now = new Date();
  for (let i = 365; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    // Add some random walk
    baseValue = baseValue + (Math.random() - 0.45) * 1000;
    data.push({
      date: d.toISOString().split('T')[0],
      value: Number(baseValue.toFixed(2)),
      invested: 58000
    });
  }
  return data;
};

export const mockPortfolioChartData = generateChartData();

export const mockAssetAllocation = [
  { name: 'Stocks', value: 45000, color: '#3b82f6' },
  { name: 'Crypto', value: 15235, color: '#8b5cf6' },
  { name: 'ETFs', value: 8000, color: '#10b981' },
  { name: 'Cash', value: 3000, color: '#f59e0b' },
];

export const mockSectorAllocation = [
  { name: 'Technology', value: 35000, color: '#0ea5e9' },
  { name: 'Financials', value: 12000, color: '#6366f1' },
  { name: 'Healthcare', value: 9000, color: '#ec4899' },
  { name: 'Consumer', value: 8000, color: '#f43f5e' },
  { name: 'Energy', value: 7235, color: '#eab308' },
];

export const mockHoldings = [
  { id: 1, symbol: 'AAPL', name: 'Apple Inc.', qty: 50, avgPrice: 150.20, livePrice: 175.50, weight: 12.3, sparkline: [165,168,170,169,173,172,175.5] },
  { id: 2, symbol: 'MSFT', name: 'Microsoft Corp.', qty: 30, avgPrice: 280.00, livePrice: 330.10, weight: 13.9, sparkline: [310,315,312,320,325,328,330.1] },
  { id: 3, symbol: 'TSLA', name: 'Tesla Inc.', qty: 25, avgPrice: 210.50, livePrice: 195.20, weight: 6.8, sparkline: [215,210,205,200,198,196,195.2] },
  { id: 4, symbol: 'BTC', name: 'Bitcoin', qty: 0.15, avgPrice: 35000, livePrice: 42000, weight: 8.8, sparkline: [40000,40500,41000,40800,41500,41800,42000] },
  { id: 5, symbol: 'ETH', name: 'Ethereum', qty: 2.5, avgPrice: 1800, livePrice: 2200, weight: 7.7, sparkline: [2000,2050,2100,2150,2120,2180,2200] },
  { id: 6, symbol: 'NVDA', name: 'NVIDIA Corp.', qty: 15, avgPrice: 400.00, livePrice: 480.25, weight: 10.1, sparkline: [450,460,455,465,470,475,480.25] },
  { id: 7, symbol: 'AMZN', name: 'Amazon.com', qty: 40, avgPrice: 130.00, livePrice: 145.60, weight: 8.1, sparkline: [135,138,140,142,141,144,145.6] },
  { id: 8, symbol: 'GOOGL', name: 'Alphabet Inc.', qty: 20, avgPrice: 120.50, livePrice: 135.80, weight: 3.8, sparkline: [125,128,130,132,131,134,135.8] },
];

export const mockTransactions = [
  { id: 'tx1', type: 'Buy', symbol: 'AAPL', date: '2026-08-01', qty: 10, price: 170.50, status: 'Completed' },
  { id: 'tx2', type: 'Sell', symbol: 'TSLA', date: '2026-07-28', qty: 5, price: 200.10, status: 'Completed' },
  { id: 'tx3', type: 'Buy', symbol: 'BTC', date: '2026-07-25', qty: 0.05, price: 41000, status: 'Completed' },
];
