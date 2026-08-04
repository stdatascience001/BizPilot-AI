import React from 'react';
import type { MarketIndex } from '../../types';
import { Card } from '../ui/Card';
import { Area, AreaChart, Bar, BarChart, Line, LineChart, ResponsiveContainer, YAxis } from 'recharts';
import { PieChart, BarChart2, Bitcoin, Smile, Frown, TrendingUp, TrendingDown, DollarSign, Activity } from 'lucide-react';
import { FearGreedGauge } from './FearGreedGauge';

interface IndexCardProps {
  index: MarketIndex & { chartData?: { time: string; price: number }[] };
  isMarketOpen?: boolean;
}

const getCardMeta = (symbol: string, value: number) => {
  switch(symbol) {
    case 'TOTAL':
      return { icon: PieChart, iconBg: '#8b5cf6', iconColor: '#fff', chartType: 'area' };
    case 'VOL':
      return { icon: BarChart2, iconBg: '#3b82f6', iconColor: '#fff', chartType: 'bar' };
    case 'BTCD':
      return { icon: Bitcoin, iconBg: '#f59e0b', iconColor: '#fff', chartType: 'line' };
    case 'FGI':
      let fgiColor = '#eab308';
      let fgiIcon = Activity;
      if (value <= 25) { fgiColor = '#ef4444'; fgiIcon = Frown; }
      else if (value <= 45) { fgiColor = '#f97316'; fgiIcon = Frown; }
      else if (value <= 55) { fgiColor = '#eab308'; fgiIcon = Activity; }
      else if (value <= 75) { fgiColor = '#84cc16'; fgiIcon = Smile; }
      else { fgiColor = '#22c55e'; fgiIcon = Smile; }
      return { icon: fgiIcon, iconBg: fgiColor, iconColor: '#fff', chartType: 'gauge' };
    case '^GSPC':
    case '^IXIC':
    case '^DJI':
    case '^VIX':
      return { icon: Activity, iconBg: 'var(--color-primary)', iconColor: '#fff', chartType: 'area' };
    default:
      return { icon: DollarSign, iconBg: '#6366f1', iconColor: '#fff', chartType: 'area' };
  }
};

export const IndexCard: React.FC<IndexCardProps> = React.memo(({ index, isMarketOpen = true }) => {
  const isPositive = index.change >= 0;
  const color = isPositive ? 'var(--color-success)' : 'var(--color-danger)';
  const gradientId = `gradient-${index.symbol}`;
  
  const meta = getCardMeta(index.symbol, index.price);
  const Icon = meta.icon;

  const renderChart = () => {
    if (!index.chartData && meta.chartType !== 'gauge') return null;
    
    if (meta.chartType === 'gauge') {
      return (
        <FearGreedGauge
          value={index.price}
          classification={index.fearGreedClass}
          size={104}
          showLabel={false}
          showValue={false}
        />
      );
    }
    
    if (meta.chartType === 'bar') {
      return (
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={index.chartData}>
            <YAxis domain={['dataMin', 'dataMax']} hide />
            <Bar dataKey="price" fill={meta.iconBg} radius={[3, 3, 0, 0]} isAnimationActive={false} />
          </BarChart>
        </ResponsiveContainer>
      );
    }
    
    if (meta.chartType === 'line') {
      return (
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={index.chartData}>
            <YAxis domain={['dataMin', 'dataMax']} hide />
            <Line type="monotone" dataKey="price" stroke={meta.iconBg} strokeWidth={2.5} dot={false} isAnimationActive={false} />
          </LineChart>
        </ResponsiveContainer>
      );
    }
    
    return (
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={index.chartData}>
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%"  stopColor={color} stopOpacity={0.35} />
              <stop offset="95%" stopColor={color} stopOpacity={0} />
            </linearGradient>
          </defs>
          <YAxis domain={['dataMin', 'dataMax']} hide />
          <Area
            type="monotone"
            dataKey="price"
            stroke={color}
            strokeWidth={2.5}
            fillOpacity={1}
            fill={`url(#${gradientId})`}
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    );
  };

  const fgiLabel = index.fearGreedClass || (index.valueText ? index.valueText.split(' ').slice(1).join(' ').replace(/^[–-]\s*/, '') : 'Neutral');

  return (
    <Card className="flex flex-col justify-between p-5 h-40 bg-[var(--bg-secondary)]/95 backdrop-blur-md border border-[var(--border-color)] relative overflow-hidden group hover:shadow-xl transition-all duration-300 hover:-translate-y-0.5 hover:border-[var(--color-primary)]/50 cursor-default">
      {/* Closed market dim overlay stripe */}
      {!isMarketOpen && (
        <div className="absolute inset-0 pointer-events-none border-t-2 border-[var(--color-danger)]/30 z-20" />
      )}

      {/* Ambient background glow */}
      <div 
        className="absolute -right-10 -top-10 w-32 h-32 rounded-full opacity-10 pointer-events-none blur-2xl transition-opacity duration-500 group-hover:opacity-25 dark:opacity-15 dark:group-hover:opacity-30" 
        style={{ backgroundColor: meta.iconBg }} 
      />

      {/* Top Section */}
      <div className="flex justify-between items-center z-10 w-full">
        <div className="flex flex-col">
           <span className="text-xs font-bold text-[var(--text-secondary)] uppercase tracking-wider">{index.name}</span>
           {!isMarketOpen && (
             <span className="text-[9px] font-extrabold uppercase tracking-widest text-[var(--color-danger)] bg-[var(--color-danger)]/10 px-1.5 py-0.5 rounded-full leading-none w-max mt-1">
               Closed
             </span>
           )}
        </div>
        <div 
          className="w-10 h-10 rounded-xl flex items-center justify-center shadow-sm border border-white/10 transition-transform duration-300 group-hover:scale-110 shrink-0" 
          style={{ backgroundColor: `${meta.iconBg}20`, color: meta.iconBg }}
        >
          <Icon size={20} />
        </div>
      </div>

      {/* Bottom Section */}
      <div className="flex justify-between items-end z-10 w-full mt-2 gap-2">
        <div className="flex flex-col min-w-0 shrink">
          <div className="text-xl sm:text-2xl lg:text-xl xl:text-2xl 2xl:text-3xl font-extrabold text-[var(--text-color)] tracking-tighter font-mono truncate">
            {index.valueText ? index.valueText.split(' ')[0] : index.price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
          
          {meta.chartType === 'gauge' ? (
             <div 
               className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider mt-2.5 shadow-xs border w-max"
               style={{ backgroundColor: `${meta.iconBg}15`, color: meta.iconBg, borderColor: `${meta.iconBg}35` }}
             >
               <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ backgroundColor: meta.iconBg }} />
               <span>{fgiLabel}</span>
             </div>
          ) : (
            <div className="flex items-center gap-1.5 mt-2.5 flex-wrap">
              <div 
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-bold border ${
                  isPositive 
                    ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20 dark:bg-emerald-500/15' 
                    : 'bg-rose-500/10 text-rose-500 border-rose-500/20 dark:bg-rose-500/15'
                }`}
              >
                {isPositive ? <TrendingUp size={13} /> : <TrendingDown size={13} />}
                <span>{isPositive ? '+' : ''}{index.changePercent.toFixed(2)}%</span>
              </div>
              <span className="text-[11px] font-medium text-[var(--text-secondary)] opacity-80">
                {['TOTAL', 'VOL', 'BTCD'].includes(index.symbol) ? '24h' : ''}
              </span>
              {!isMarketOpen && (
                <span className="text-[10px] font-semibold text-[var(--text-secondary)] opacity-75">at close</span>
              )}
            </div>
          )}
        </div>
        
        {/* Chart Section */}
        <div className={`transition-all duration-300 opacity-90 group-hover:opacity-100 shrink-0 ${!isMarketOpen ? 'opacity-40' : ''} ${
          meta.chartType === 'gauge' ? 'w-24 h-16 flex items-center justify-center' : 'h-12 w-20 sm:w-24'
        }`}>
          {renderChart()}
        </div>
      </div>
    </Card>
  );
});
