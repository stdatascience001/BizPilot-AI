import React, { useEffect, useRef } from 'react';
import { Card } from '../ui/Card';
import { createChart, ColorType, AreaSeries, HistogramSeries } from 'lightweight-charts';
import type { IChartApi, ISeriesApi } from 'lightweight-charts';
import type { RealTimeChartData } from '../../services/realApi';
import { GlobalLoader } from '../ui/GlobalLoader';

interface MarketOverviewChartProps {
  data: RealTimeChartData[];
  isLoading: boolean;
  timeframe: string;
  onTimeframeChange: (tf: string) => void;
  marketType: 'stocks' | 'crypto';
}

const timeframes = ['1D', '5D', '1M', '3M', '6M', 'YTD', '1Y', 'ALL'];

export const MarketOverviewChart: React.FC<MarketOverviewChartProps> = ({ 
  data, 
  isLoading, 
  timeframe, 
  onTimeframeChange,
  marketType 
}) => {
  const chartContainerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const seriesRef = useRef<ISeriesApi<"Area"> | null>(null);
  const volumeSeriesRef = useRef<ISeriesApi<"Histogram"> | null>(null);

  const isPositive = data.length > 1 ? data[data.length - 1].value >= data[0].value : true;
  const lineColor = isPositive ? '#2ECA6A' : '#E04040'; // success vs danger
  const topColor = isPositive ? 'rgba(46, 202, 106, 0.4)' : 'rgba(224, 64, 64, 0.4)';

  useEffect(() => {
    if (!chartContainerRef.current) return;

    // Initialize chart
    const chart = createChart(chartContainerRef.current, {
      layout: {
        background: { type: ColorType.Solid, color: 'transparent' },
        textColor: '#94a3b8',
      },
      grid: {
        vertLines: { color: 'rgba(51, 65, 85, 0.5)', style: 1 },
        horzLines: { color: 'rgba(51, 65, 85, 0.5)', style: 1 },
      },
      rightPriceScale: {
        borderVisible: false,
      },
      timeScale: {
        borderVisible: false,
        timeVisible: timeframe === '1D' || timeframe === '5D',
        secondsVisible: false,
      },
      crosshair: {
        mode: 1, // Magnet
      },
    });

    chartRef.current = chart;

    // Add Area Series
    const newSeries = chart.addSeries(AreaSeries, {
      lineColor: lineColor,
      topColor: topColor,
      bottomColor: 'rgba(0, 0, 0, 0)',
      lineWidth: 2,
    });
    seriesRef.current = newSeries;

    // Add Volume Series
    const newVolumeSeries = chart.addSeries(HistogramSeries, {
      color: 'rgba(148, 163, 184, 0.3)',
      priceFormat: { type: 'volume' },
      priceScaleId: '', // Set as an overlay
    });
    
    chart.priceScale('').applyOptions({
      scaleMargins: {
        top: 0.8,
        bottom: 0,
      },
    });
    
    volumeSeriesRef.current = newVolumeSeries;

    const handleResize = () => {
      if (chartContainerRef.current) {
        chart.applyOptions({ width: chartContainerRef.current.clientWidth });
      }
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      chart.remove();
    };
  }, [lineColor, topColor, timeframe]); // Re-init when timeframe or color changes heavily

  // Update Data
  useEffect(() => {
    if (seriesRef.current && volumeSeriesRef.current && data.length > 0) {
      const formattedData = data.map(d => ({ time: d.time as any, value: d.value }));
      seriesRef.current.setData(formattedData);

      if (data[0].volume !== undefined) {
        const volumeData = data.map((d, index) => ({
          time: d.time as any,
          value: d.volume || 0,
          color: index > 0 && data[index].value > data[index-1].value 
            ? 'rgba(46, 202, 106, 0.3)' 
            : 'rgba(224, 64, 64, 0.3)'
        }));
        volumeSeriesRef.current.setData(volumeData);
      }
      
      chartRef.current?.timeScale().fitContent();
    }
  }, [data]);

  const currentPrice = data.length > 0 ? data[data.length - 1].value : 0;
  const oldPrice = data.length > 0 ? data[0].value : 0;
  const pctChange = oldPrice ? ((currentPrice - oldPrice) / oldPrice) * 100 : 0;

  return (
    <Card className="flex flex-col bg-[var(--bg-secondary)] border-[var(--border-color)] p-4 h-full relative">
      {isLoading && (
        <div className="absolute inset-0 bg-[var(--bg-color)]/50 backdrop-blur-sm z-10 flex items-center justify-center rounded-xl">
          <GlobalLoader message="Loading chart..." />
        </div>
      )}

      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 gap-4">
        <div>
          <h3 className="text-xl font-bold text-[var(--text-color)]">
            {marketType === 'stocks' ? 'S&P 500' : 'Bitcoin'}
          </h3>
          <div className="flex items-center gap-3 mt-1">
            <span className="text-2xl font-bold text-[var(--text-color)]">
              ${currentPrice.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
            <span className={`px-2 py-0.5 rounded text-sm font-semibold ${isPositive ? 'bg-[var(--color-success)]/10 text-[var(--color-success)]' : 'bg-[var(--color-danger)]/10 text-[var(--color-danger)]'}`}>
              {isPositive ? '+' : ''}{pctChange.toFixed(2)}%
            </span>
          </div>
        </div>

        <div className="flex space-x-1 bg-[var(--bg-color)] p-1 rounded-lg border border-[var(--border-color)] overflow-x-auto max-w-full">
          {timeframes.map((tf) => (
            <button
              key={tf}
              onClick={() => onTimeframeChange(tf)}
              className={`text-xs px-3 py-1.5 rounded transition-colors whitespace-nowrap ${
                timeframe === tf 
                  ? 'bg-primary text-white font-medium shadow-sm' 
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-color)] hover:bg-[var(--bg-secondary)]'
              }`}
            >
              {tf}
            </button>
          ))}
        </div>
      </div>
      
      <div className="flex-1 w-full relative min-h-0" ref={chartContainerRef} />
    </Card>
  );
};
