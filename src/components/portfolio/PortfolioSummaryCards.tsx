import { TrendingUp, TrendingDown, DollarSign, PieChart, Activity } from 'lucide-react';
import { Card } from '../ui/Card';
import { cn } from '../../utils/cn';

interface SummaryCardsProps {
  data: {
    totalValue: number;
    totalInvested: number;
    availableCash: number;
    todayPnL: number;
    overallPnL: number;
    totalReturnPct: number;
    todayReturnPct: number;
  };
}

export function PortfolioSummaryCards({ data }: SummaryCardsProps) {
  const isTodayPositive = data.todayPnL >= 0;
  const isOverallPositive = data.overallPnL >= 0;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {/* Total Value */}
      <Card className="p-5 flex flex-col justify-between hover:-translate-y-1 transition-transform duration-200">
        <div className="flex justify-between items-start mb-2">
          <span className="text-[var(--text-secondary)] font-medium text-sm">Total Portfolio Value</span>
          <div className="p-2 bg-primary/10 rounded-lg text-primary">
            <DollarSign size={18} />
          </div>
        </div>
        <div>
          <h2 className="text-3xl font-bold text-[var(--text-color)]">
            ${data.totalValue.toLocaleString('en-US', { minimumFractionDigits: 2 })}
          </h2>
          <div className="flex items-center mt-2 space-x-2">
            <span className={cn(
              "text-sm font-semibold flex items-center gap-1",
              isTodayPositive ? "text-[var(--color-success)]" : "text-[var(--color-danger)]"
            )}>
              {isTodayPositive ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
              {isTodayPositive ? '+' : ''}${Math.abs(data.todayPnL).toLocaleString()} ({data.todayReturnPct}%)
            </span>
            <span className="text-xs text-[var(--text-secondary)]">Today</span>
          </div>
        </div>
      </Card>

      {/* Total Invested */}
      <Card className="p-5 flex flex-col justify-between hover:-translate-y-1 transition-transform duration-200">
        <div className="flex justify-between items-start mb-2">
          <span className="text-[var(--text-secondary)] font-medium text-sm">Total Invested</span>
          <div className="p-2 bg-blue-500/10 rounded-lg text-blue-500">
            <PieChart size={18} />
          </div>
        </div>
        <div>
          <h2 className="text-3xl font-bold text-[var(--text-color)]">
            ${data.totalInvested.toLocaleString('en-US', { minimumFractionDigits: 2 })}
          </h2>
          <div className="flex items-center mt-2 space-x-2">
            <span className="text-sm text-[var(--text-secondary)]">
              Cash: <span className="font-semibold text-[var(--text-color)]">${data.availableCash.toLocaleString()}</span>
            </span>
          </div>
        </div>
      </Card>

      {/* Today P&L */}
      <Card className="p-5 flex flex-col justify-between hover:-translate-y-1 transition-transform duration-200 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-[var(--color-success)] to-emerald-400"></div>
        <div className="flex justify-between items-start mb-2">
          <span className="text-[var(--text-secondary)] font-medium text-sm">Today's P&L</span>
          <div className={cn(
            "p-2 rounded-lg",
            isTodayPositive ? "bg-[var(--color-success)]/10 text-[var(--color-success)]" : "bg-[var(--color-danger)]/10 text-[var(--color-danger)]"
          )}>
            <Activity size={18} />
          </div>
        </div>
        <div>
          <h2 className={cn(
            "text-3xl font-bold",
            isTodayPositive ? "text-[var(--color-success)]" : "text-[var(--color-danger)]"
          )}>
            {isTodayPositive ? '+' : '-'}${Math.abs(data.todayPnL).toLocaleString('en-US', { minimumFractionDigits: 2 })}
          </h2>
        </div>
      </Card>

      {/* Overall P&L */}
      <Card className="p-5 flex flex-col justify-between hover:-translate-y-1 transition-transform duration-200 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary to-primary-light"></div>
        <div className="flex justify-between items-start mb-2">
          <span className="text-[var(--text-secondary)] font-medium text-sm">Overall P&L</span>
          <div className={cn(
            "p-2 rounded-lg",
            isOverallPositive ? "bg-[var(--color-success)]/10 text-[var(--color-success)]" : "bg-[var(--color-danger)]/10 text-[var(--color-danger)]"
          )}>
            <TrendingUp size={18} />
          </div>
        </div>
        <div>
          <h2 className={cn(
            "text-3xl font-bold",
            isOverallPositive ? "text-[var(--color-success)]" : "text-[var(--color-danger)]"
          )}>
            {isOverallPositive ? '+' : '-'}${Math.abs(data.overallPnL).toLocaleString('en-US', { minimumFractionDigits: 2 })}
          </h2>
          <div className="flex items-center mt-2 space-x-2">
            <span className={cn(
              "text-sm font-semibold",
              isOverallPositive ? "text-[var(--color-success)]" : "text-[var(--color-danger)]"
            )}>
              {isOverallPositive ? '+' : ''}{data.totalReturnPct}%
            </span>
            <span className="text-xs text-[var(--text-secondary)]">All Time</span>
          </div>
        </div>
      </Card>
    </div>
  );
}
