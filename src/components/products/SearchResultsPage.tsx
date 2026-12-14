import React, { useEffect, useState } from 'react';
import { useStore } from '../../context/StoreContext';
import { fetchProducts } from '../../lib/shopifyApi';
import type { StoreProduct } from '../../types/shopify';
import { ProductCard } from './ProductCard';

interface SearchResultsPageProps {
  queryString: string;
}

export function SearchResultsPage({ queryString }: SearchResultsPageProps) {
  const { locale, t, catalogProducts, shopifyStatus, country, navigate } = useStore();
  const [query, setQuery] = useState(queryString);
  const [results, setResults] = useState<StoreProduct[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setQuery(queryString);
  }, [queryString]);

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      setResults([]);
      return;
    }

    let active = true;
    if (!shopifyStatus.configured) {
      const lower = trimmed.toLowerCase();
      setResults(
        catalogProducts.filter(
          (p) =>
            p.title.toLowerCase().includes(lower) ||
            (p.titleAr && p.titleAr.includes(trimmed)) ||
            p.productType.toLowerCase().includes(lower) ||
            p.vendor.toLowerCase().includes(lower) ||
            p.description.toLowerCase().includes(lower) ||
            p.tags.some((tag) => tag.toLowerCase().includes(lower)),
        ),
      );
      return;
    }

    (async () => {
      setLoading(true);
      try {
        const res = await fetchProducts({ country, language: locale, query: trimmed, first: 24 });
        if (active) setResults(res.products);
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [catalogProducts, country, locale, query, shopifyStatus.configured]);

  return (
    <main className="max-w-[1440px] mx-auto px-6 sm:px-10 py-12 sm:py-16">
      <div className="pb-8 hairline-b">
        <p className="text-[11px] uppercase tracking-[0.18em] text-[#96733A] font-medium">
          {t.nav.search}
        </p>
        <h1 className="mt-2 font-display text-3xl sm:text-4xl font-medium text-[#111111]">
          {query.trim() ? t.search.resultsTitle.replace('{query}', query.trim()) : t.nav.search}
        </h1>
      </div>

      <div className="mt-10">
        {!query.trim() ? (
          <p className="text-sm text-[#6B6862]">{t.search.emptyPrompt}</p>
        ) : loading ? (
          <p className="text-sm text-[#6B6862]">Searching...</p>
        ) : results.length === 0 ? (
          <div className="p-10 hairline-all text-center">
            <p className="text-base text-[#252525]">{t.search.noResults.replace('{query}', query.trim())}</p>
            <button
              type="button"
              onClick={() => navigate('/shop')}
              className="mt-6 px-6 py-2.5 bg-[#111111] text-[#F8F6F1] text-xs font-semibold uppercase tracking-[0.14em] cursor-pointer"
            >
              {t.home.viewAllShop}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
            {results.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
