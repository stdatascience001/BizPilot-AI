import { useState, useEffect } from 'react';
import { 
  mockPortfolioSummary, 
  mockPortfolioChartData, 
  mockAssetAllocation, 
  mockSectorAllocation, 
  mockHoldings, 
  mockTransactions 
} from '../services/portfolioMockData';
import { PortfolioSummaryCards } from '../components/portfolio/PortfolioSummaryCards';
import { PortfolioPerformanceChart } from '../components/portfolio/PortfolioPerformanceChart';
import { PortfolioAllocation } from '../components/portfolio/PortfolioAllocation';
import { PortfolioHoldingsTable } from '../components/portfolio/PortfolioHoldingsTable';
import { 
  QuickActions, 
  RecentTransactions, 
  PortfolioInsights, 
  MiniNewsWidget 
} from '../components/portfolio/PortfolioSidebar';
import { GlobalLoader } from '../components/ui/GlobalLoader';

export function Portfolio() {
  const [isLoading, setIsLoading] = useState(true);

  // Simulate network fetch
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 800);
    return () => clearTimeout(timer);
  }, []);

  if (isLoading) {
    return (
      <div className="h-[60vh] relative">
        <GlobalLoader message="Loading portfolio data..." />
      </div>
    );
  }

  return (
    <div className="max-w-[1600px] mx-auto space-y-6 pb-12">
      <header className="flex justify-between items-end mb-8">
        <div>
          <h1 className="text-4xl font-bold text-[var(--text-color)] mb-2">Portfolio Overview</h1>
          <p className="text-[var(--text-secondary)] text-sm">Welcome back. Here is your portfolio performance.</p>
        </div>
        <div className="hidden sm:block">
          <div className="text-xs text-[var(--text-secondary)] text-right mb-1">Last Updated</div>
          <div className="text-sm font-semibold text-[var(--text-color)] bg-[var(--bg-secondary)] px-3 py-1 rounded border border-[var(--border-color)]">
            {new Date().toLocaleString()} (Live)
          </div>
        </div>
      </header>
      
      {/* ── Top Section: Summary Cards ─────────────────────────────────────── */}
      <PortfolioSummaryCards data={mockPortfolioSummary} />

      {/* ── Main Content Grid ──────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
        
        {/* Left Column (Main Content - 3/4 width on extra large screens) */}
        <div className="xl:col-span-3 space-y-6">
          
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
            {/* Performance Chart (60% width) */}
            <div className="lg:col-span-3">
              <PortfolioPerformanceChart data={mockPortfolioChartData} />
            </div>
            
            {/* Allocation Widgets (40% width) */}
            <div className="lg:col-span-2">
              <PortfolioAllocation 
                assetAllocation={mockAssetAllocation} 
                sectorAllocation={mockSectorAllocation} 
              />
            </div>
          </div>

          {/* Holdings Table */}
          <PortfolioHoldingsTable holdings={mockHoldings} />
        </div>

        {/* Right Column (Sidebar Widgets - 1/4 width) */}
        <div className="space-y-6">
          <QuickActions />
          <PortfolioInsights />
          <RecentTransactions transactions={mockTransactions} />
          <MiniNewsWidget />
        </div>

      </div>
    </div>
  );
}
