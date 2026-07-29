import React from "react";
import type { NewsItem, Stock } from "../../types";
import { Card } from "../ui/Card";
import { ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";

interface NewsWidgetProps {
  news: NewsItem[];
  stocks: Stock[]; // Pass all available stocks to find images for related coins
}

export const NewsWidget: React.FC<NewsWidgetProps> = ({ news, stocks }) => {
  // Utility to generate a consistent color based on string
  const getAvatarColor = (str: string) => {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = str.charCodeAt(i) + ((hash << 5) - hash);
    }
    const hue = Math.abs(hash % 360);
    return `hsl(${hue}, 65%, 45%)`;
  };

  const getStockImage = (symbol: string) => {
    const found = stocks.find(
      (s) => s.symbol.toUpperCase() === symbol.toUpperCase(),
    );
    return found?.image;
  };

  return (
    <Card className="flex flex-col bg-[var(--bg-secondary)] border-[var(--border-color)] overflow-hidden w-full group">
      <div className="flex justify-between items-center p-4 border-b border-[var(--border-color)]/50">
        <h3 className="text-base font-bold text-[var(--text-color)] tracking-tight">
          Latest Crypto News
        </h3>
        <Link to="/news" className="text-xs font-semibold text-[var(--color-primary)] hover:underline flex items-center transition-colors">
          View All <ChevronRight size={14} className="ml-0.5" />
        </Link>
      </div>

      <div className="flex overflow-x-auto gap-4 p-4 custom-scrollbar snap-x pb-5">
        {news.map((item) => {
          const mainSymbol = item.relatedStocks?.[0] || "CRYPTO";
          const imageUrl = getStockImage(mainSymbol);

          return (
            <a
              key={item.id}
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-4 min-w-[280px] max-w-[320px] bg-[var(--bg-color)]/40 p-3 rounded-xl border border-[var(--border-color)]/60 hover:bg-[var(--bg-color)] hover:border-[var(--color-primary)]/40 transition-all snap-start group/item"
            >
              {/* Image / Avatar */}
              <div className="w-12 h-12 shrink-0 rounded-lg overflow-hidden flex items-center justify-center shadow-sm relative bg-[var(--bg-color)]">
                {imageUrl ? (
                  <img
                    src={imageUrl}
                    alt={mainSymbol}
                    className="w-full h-full object-cover group-hover/item:scale-110 transition-transform duration-300"
                  />
                ) : (
                  <div
                    className="w-full h-full flex items-center justify-center font-bold text-sm text-white transition-transform duration-300 group-hover/item:scale-110"
                    style={{ backgroundColor: getAvatarColor(mainSymbol) }}
                  >
                    {mainSymbol.substring(0, 3)}
                  </div>
                )}
              </div>

              {/* Content */}
              <div className="flex flex-col flex-1 min-w-0 justify-center">
                <h4
                  className="text-xs font-bold text-[var(--text-color)] line-clamp-2 leading-snug mb-1 group-hover/item:text-[var(--color-primary)] transition-colors"
                  title={item.headline}
                >
                  {item.headline}
                </h4>
                <div className="flex items-center text-[10px] text-[var(--text-secondary)] font-medium">
                  <span>{item.time}</span>
                  <span className="mx-1.5 opacity-50">•</span>
                  <span className="truncate">{item.source}</span>
                </div>
              </div>
            </a>
          );
        })}
        {news.length === 0 && (
          <div className="text-sm text-[var(--text-secondary)] italic p-2">
            No news available at the moment.
          </div>
        )}
      </div>
    </Card>
  );
};
