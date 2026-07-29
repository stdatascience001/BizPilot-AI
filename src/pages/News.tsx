import { useEffect } from "react";
import { useMarketStore } from "../store/useMarketStore";
import { NewsWidget } from "../components/dashboard/NewsWidget";
import { GlobalLoader } from "../components/ui/GlobalLoader";

export const News = () => {
  const {
    news,
    topGainers,
    topLosers,
    mostActive,
    fetchMarketData,
    isLoading,
  } = useMarketStore();

  useEffect(() => {
    // If news is empty, fetch it
    if (news.length === 0) {
      fetchMarketData();
    }
  }, [news.length, fetchMarketData]);

  if (isLoading && news.length === 0) {
    return (
      <div className="p-8 flex items-center justify-center min-h-[50vh]">
        <GlobalLoader message="Loading latest news..." />
      </div>
    );
  }

  return (
    <div className="max-w-[1600px] mx-auto space-y-6">
      <h2 className="text-2xl font-bold text-[var(--text-color)]">
        Latest Market News
      </h2>

      {/* We can reuse the NewsWidget or create a full page grid for news items.
          Since NewsWidget scrolls horizontally, we'll wrap it or just use it.
          For a dedicated news page, a grid might be nicer, but keeping it simple for now. */}
      {news && news.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {news.map((item) => {
            const mainSymbol = item.relatedStocks?.[0] || "CRYPTO";
            const allStocks = [...topGainers, ...topLosers, ...mostActive];
            const stock = allStocks.find(
              (s) => s.symbol.toUpperCase() === mainSymbol.toUpperCase(),
            );
            const imageUrl = stock?.image;

            const getAvatarColor = (str: string) => {
              let hash = 0;
              for (let i = 0; i < str.length; i++) {
                hash = str.charCodeAt(i) + ((hash << 5) - hash);
              }
              const hue = Math.abs(hash % 360);
              return `hsl(${hue}, 65%, 45%)`;
            };

            return (
              <a
                key={item.id}
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex flex-col gap-4 bg-[var(--bg-secondary)] p-4 rounded-xl border border-[var(--border-color)] hover:border-[var(--color-primary)]/50 hover:shadow-lg transition-all group/item"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 shrink-0 rounded-lg overflow-hidden flex items-center justify-center shadow-sm relative bg-[var(--bg-color)]">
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
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-bold text-[var(--color-primary)]">
                      {mainSymbol}
                    </div>
                    <div className="text-[10px] text-[var(--text-secondary)] font-medium">
                      {item.time} • {item.source}
                    </div>
                  </div>
                </div>

                <h4 className="text-sm font-bold text-[var(--text-color)] group-hover/item:text-[var(--color-primary)] transition-colors line-clamp-3">
                  {item.headline}
                </h4>

                {item.summary && (
                  <p className="text-xs text-[var(--text-secondary)] line-clamp-3 mt-1">
                    {item.summary}
                  </p>
                )}
              </a>
            );
          })}
        </div>
      ) : (
        <div className="text-[var(--text-secondary)] italic">
          No news available at the moment.
        </div>
      )}
    </div>
  );
};
