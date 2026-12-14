import React, { useEffect, useState } from 'react';
import { Search, X } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { fetchPredictiveSearch, formatMoney } from '../../lib/shopifyApi';
import type { StoreProduct } from '../../types/shopify';
import { SafeImage } from '../common/SafeImage';

export function SearchOverlay() {
  const {
    locale,
    isRtl,
    t,
    searchOpen,
    setSearchOpen,
    catalogProducts,
    shopifyStatus,
    country,
    navigate,
    searchHistory,
    recordSearchQuery,
  } = useStore();

  const [query, setQuery] = useState('');
  const [results, setResults] = useState<StoreProduct[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!searchOpen) return;
    const trimmed = query.trim();
    if (!trimmed) {
      setResults([]);
      return;
    }

    const timer = setTimeout(async () => {
      if (shopifyStatus.configured) {
        setLoading(true);
        try {
          const res = await fetchPredictiveSearch(trimmed, country, locale);
          setResults(res.products);
        } finally {
          setLoading(false);
        }
      } else {
        const lower = trimmed.toLowerCase();
        setResults(
          catalogProducts
            .filter(
              (p) =>
                p.title.toLowerCase().includes(lower) ||
                (p.titleAr && p.titleAr.includes(trimmed)) ||
                p.productType.toLowerCase().includes(lower) ||
                p.vendor.toLowerCase().includes(lower) ||
                p.tags.some((tag) => tag.toLowerCase().includes(lower)),
            )
            .slice(0, 6),
        );
      }
    }, 180);

    return () => clearTimeout(timer);
  }, [catalogProducts, country, locale, query, searchOpen, shopifyStatus.configured]);

  if (!searchOpen) return null;

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    recordSearchQuery(trimmed);
    setSearchOpen(false);
    navigate(`/search?q=${encodeURIComponent(trimmed)}`);
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col">
      <div className="fixed inset-0 bg-black/55" onClick={() => setSearchOpen(false)} />
      <div className="relative z-10 bg-[#F8F6F1] w-full border-b border-[#111111]/15 shadow-xl">
        <div className="max-w-[1200px] mx-auto px-6 py-8">
          <form onSubmit={submitSearch} className="flex items-center gap-4 pb-4 hairline-b">
            <Search className="w-5 h-5 text-[#96733A] shrink-0" />
            <input
              type="search"
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.search.placeholder}
              aria-label={t.search.placeholder}
              className="flex-1 bg-transparent text-lg sm:text-xl font-display text-[#111111] placeholder:text-[#6B6862]/60 outline-none"
            />
            <button
              type="button"
              onClick={() => setSearchOpen(false)}
              aria-label={t.nav.closeMenu}
              className="p-2 text-[#111111] hover:text-[#96733A] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </form>

          {!query.trim() && searchHistory.length > 0 && (
            <div className="mt-6">
              <p className="text-[11px] uppercase tracking-[0.16em] text-[#6B6862] mb-3">
                {t.search.recentSearches}
              </p>
              <div className="flex flex-wrap gap-2">
                {searchHistory.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setQuery(item)}
                    className="px-3 py-1.5 text-xs border border-[#111111]/20 text-[#111111] hover:border-[#111111] cursor-pointer"
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>
          )}

          {query.trim() && (
            <div className="mt-6">
              <div className="flex items-center justify-between mb-4">
                <p className="text-[11px] uppercase tracking-[0.16em] text-[#6B6862]">
                  {t.search.suggestions}
                </p>
                {results.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      recordSearchQuery(query.trim());
                      setSearchOpen(false);
                      navigate(`/search?q=${encodeURIComponent(query.trim())}`);
                    }}
                    className="text-xs font-medium text-[#111111] underline underline-offset-4 cursor-pointer"
                  >
                    {t.search.viewAllResults}
                  </button>
                )}
              </div>

              {loading ? (
                <p className="text-sm text-[#6B6862] py-6">Searching...</p>
              ) : results.length === 0 ? (
                <p className="text-sm text-[#6B6862] py-6">
                  {t.search.noResults.replace('{query}', query.trim())}
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 max-h-[55vh] overflow-y-auto">
                  {results.map((prod) => {
                    const title = isRtl && prod.titleAr ? prod.titleAr : prod.title;
                    return (
                      <button
                        key={prod.id}
                        type="button"
                        onClick={() => {
                          recordSearchQuery(query.trim());
                          setSearchOpen(false);
                          navigate(`/products/${prod.handle}`);
                        }}
                        className="flex items-center gap-4 text-start p-2 hover:bg-[#EFECE6] transition-colors cursor-pointer"
                      >
                        <div className="w-16 h-16 bg-[#E8E6E1] shrink-0 overflow-hidden">
                          <SafeImage
                            src={prod.featuredImage?.url}
                            alt={title}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs text-[#6B6862] uppercase tracking-wider truncate">
                            {prod.vendor}
                          </p>
                          <p className="font-display text-sm font-medium text-[#111111] truncate">
                            {title}
                          </p>
                          <p className="text-xs font-semibold tabular-nums text-[#111111] mt-0.5">
                            {formatMoney(
                              prod.priceRange.minVariantPrice.amount,
                              prod.priceRange.minVariantPrice.currencyCode,
                              locale,
                            )}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
