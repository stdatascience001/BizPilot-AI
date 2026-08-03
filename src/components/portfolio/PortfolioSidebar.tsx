import { Card } from '../ui/Card';
import { Download, PlusCircle, ArrowUpRight, ArrowDownRight, Newspaper, ArrowRightLeft } from 'lucide-react';
import { cn } from '../../utils/cn';

interface Transaction {
  id: string;
  type: string;
  symbol: string;
  date: string;
  qty: number;
  price: number;
  status: string;
}


export function QuickActions() {
  return (
    <Card className="p-5 bg-gradient-to-br from-[var(--bg-secondary)] to-[var(--bg-color)] border-primary/20">
      <h3 className="text-lg font-bold text-[var(--text-color)] mb-4">Quick Actions</h3>
      <div className="grid grid-cols-2 gap-3">
        <button className="flex flex-col items-center justify-center p-3 rounded-lg bg-primary/10 text-primary hover:bg-primary hover:text-white transition-colors">
          <PlusCircle size={20} className="mb-2" />
          <span className="text-xs font-semibold">Add Funds</span>
        </button>
        <button className="flex flex-col items-center justify-center p-3 rounded-lg bg-[var(--bg-color)] border border-[var(--border-color)] text-[var(--text-color)] hover:border-primary transition-colors">
          <ArrowUpRight size={20} className="mb-2" />
          <span className="text-xs font-semibold">Withdraw</span>
        </button>
        <button className="flex flex-col items-center justify-center p-3 rounded-lg bg-[var(--bg-color)] border border-[var(--border-color)] text-[var(--text-color)] hover:border-primary transition-colors col-span-2">
          <Download size={18} className="mb-2 text-[var(--text-secondary)]" />
          <span className="text-xs font-semibold">Export Tax Report</span>
        </button>
      </div>
    </Card>
  );
}

export function RecentTransactions({ transactions }: { transactions: Transaction[] }) {
  return (
    <Card className="p-5">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-bold text-[var(--text-color)]">Recent Activity</h3>
        <button className="text-xs text-primary hover:underline">View All</button>
      </div>
      <div className="space-y-4">
        {transactions.map((tx) => (
          <div key={tx.id} className="flex justify-between items-center p-2 hover:bg-[var(--bg-secondary)] rounded-lg transition-colors -mx-2">
            <div className="flex items-center gap-3">
              <div className={cn(
                "w-8 h-8 rounded-full flex items-center justify-center text-xs shrink-0",
                tx.type === 'Buy' ? "bg-[var(--color-success)]/10 text-[var(--color-success)]" : "bg-[var(--color-danger)]/10 text-[var(--color-danger)]"
              )}>
                {tx.type === 'Buy' ? <ArrowDownRight size={14} /> : <ArrowUpRight size={14} />}
              </div>
              <div>
                <div className="text-sm font-bold text-[var(--text-color)]">{tx.type} {tx.symbol}</div>
                <div className="text-xs text-[var(--text-secondary)]">{tx.date}</div>
              </div>
            </div>
            <div className="text-right">
              <div className="text-sm font-bold text-[var(--text-color)]">${(tx.qty * tx.price).toLocaleString()}</div>
              <div className="text-xs text-[var(--text-secondary)]">{tx.qty} @ ${tx.price}</div>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}

export function PortfolioInsights() {
  return (
    <Card className="p-5 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -mr-16 -mt-16 blur-2xl pointer-events-none"></div>
      <h3 className="text-lg font-bold text-[var(--text-color)] mb-4 flex items-center gap-2">
        <ArrowRightLeft size={18} className="text-primary" /> 
        Smart Insights
      </h3>
      <div className="space-y-3">
        <div className="p-3 bg-[var(--bg-secondary)] rounded-lg border border-[var(--border-color)]">
          <div className="text-xs text-[var(--color-success)] font-semibold mb-1">Top Performer</div>
          <div className="text-sm text-[var(--text-color)]">Apple Inc (AAPL) is up <span className="font-bold">12.5%</span> this week.</div>
        </div>
        <div className="p-3 bg-[var(--bg-secondary)] rounded-lg border border-[var(--border-color)]">
          <div className="text-xs text-primary font-semibold mb-1">Diversification</div>
          <div className="text-sm text-[var(--text-color)]">Your tech exposure is <span className="font-bold">48%</span>. Consider diversifying into Healthcare.</div>
        </div>
      </div>
    </Card>
  );
}

export function MiniNewsWidget() {
  return (
    <Card className="p-5">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-bold text-[var(--text-color)] flex items-center gap-2">
          <Newspaper size={18} className="text-blue-500" />
          Market News
        </h3>
      </div>
      <div className="space-y-4">
        <div className="flex gap-3">
          <div className="w-16 h-12 bg-slate-700 rounded overflow-hidden shrink-0">
            <img src="https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=100&q=80" alt="News" className="w-full h-full object-cover opacity-80" />
          </div>
          <div>
            <h4 className="text-xs font-semibold text-[var(--text-color)] line-clamp-2 hover:text-primary cursor-pointer">
              Tech stocks rally as inflation data cools more than expected
            </h4>
            <span className="text-[10px] text-[var(--text-secondary)]">2 hours ago • Reuters</span>
          </div>
        </div>
        <div className="flex gap-3">
          <div className="w-16 h-12 bg-slate-700 rounded overflow-hidden shrink-0">
            <img src="https://images.unsplash.com/photo-1518186285589-2f7649de83e0?w=100&q=80" alt="News" className="w-full h-full object-cover opacity-80" />
          </div>
          <div>
            <h4 className="text-xs font-semibold text-[var(--text-color)] line-clamp-2 hover:text-primary cursor-pointer">
              Crypto markets see surge following new ETF approvals
            </h4>
            <span className="text-[10px] text-[var(--text-secondary)]">4 hours ago • Bloomberg</span>
          </div>
        </div>
      </div>
    </Card>
  );
}
