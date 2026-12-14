import React, { useEffect, useMemo, useState } from 'react';
import { SlidersHorizontal, X } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { fetchProducts, formatMoney } from '../../lib/shopifyApi';
import type { SortKey, StoreProduct } from '../../types/shopify';
import { ProductCard } from './ProductCard';

interface ShopPageProps {
  collectionHandle?: string;
}

export function ShopPage({ collectionHandle }: ShopPageProps) {
  const { locale, isRtl, t, collections, catalogProducts, shopifyStatus, country, navigate } = useStore();

  const [selectedCollection, setSelectedCollection] = useState<string>(collectionHandle || 'all');
  const [selectedSubcategory, setSelectedSubcategory] = useState<string>('all');
  const [selectedBrand, setSelectedBrand] = useState<string>('all');
  const [inStockOnly, setInStockOnly] = useState<boolean>(false);
  const [maxPrice, setMaxPrice] = useState<number>(20000);
  const [sortBy, setSortBy] = useState<SortKey>('FEATURED');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const [liveProducts, setLiveProducts] = useState<StoreProduct[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [pageInfo, setPageInfo] = useState<{ hasNextPage: boolean; endCursor: string | null }>({
    hasNextPage: false,
    endCursor: null,
  });
  const [visibleLimit, setVisibleLimit] = useState<number>(9);

  useEffect(() => {
    setSelectedCollection(collectionHandle || 'all');
    setSelectedSubcategory('all');
  }, [collectionHandle]);

  useEffect(() => {
    let active = true;
    if (!shopifyStatus.configured) {
      setLiveProducts(catalogProducts);
      setPageInfo({ hasNextPage: false, endCursor: null });
      setLoading(false);
      return;
    }

    (async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetchProducts({
          country,
          language: locale,
          collection: selectedCollection,
          sort: sortBy,
          first: 24,
        });
        if (!active) return;
        setLiveProducts(res.products);
        setPageInfo(res.pageInfo);
      } catch (err) {
        if (active) {
          setError(err instanceof Error ? err.message : 'Unable to load catalog');
        }
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [catalogProducts, country, locale, selectedCollection, shopifyStatus.configured, sortBy]);

  const handleLoadMoreLive = async () => {
    if (!shopifyStatus.configured) {
      setVisibleLimit((prev) => prev + 6);
      return;
    }
    if (!pageInfo.hasNextPage || !pageInfo.endCursor) return;
    setLoading(true);
    try {
      const res = await fetchProducts({
        country,
        language: locale,
        collection: selectedCollection,
        sort: sortBy,
        after: pageInfo.endCursor,
        first: 24,
      });
      setLiveProducts((prev) => [...prev, ...res.products]);
      setPageInfo(res.pageInfo);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load additional creations');
    } finally {
      setLoading(false);
    }
  };

  const activeCollectionObj = useMemo(
    () => collections.find((c) => c.handle === selectedCollection) || null,
    [collections, selectedCollection],
  );

  const sourceList = shopifyStatus.configured ? liveProducts : catalogProducts;

  const brands = useMemo(() => {
    const set = new Set<string>();
    sourceList.forEach((p) => {
      if (p.vendor) set.add(p.vendor);
    });
    return Array.from(set).sort();
  }, [sourceList]);

  const filteredProducts = useMemo(() => {
    let list = [...sourceList];

    if (!shopifyStatus.configured && selectedCollection !== 'all') {
      list = list.filter(
        (p) =>
          p.departmentHandle === selectedCollection ||
          p.collections.nodes.some((c) => c.handle === selectedCollection),
      );
    }

    if (selectedSubcategory !== 'all') {
      list = list.filter(
        (p) =>
          p.subcategory === selectedSubcategory ||
          p.productType.toLowerCase().includes(selectedSubcategory.replace('-', ' ')),
      );
    }

    if (selectedBrand !== 'all') {
      list = list.filter((p) => p.vendor === selectedBrand);
    }

    if (inStockOnly) {
      list = list.filter((p) => p.availableForSale && p.variants.nodes.some((v) => v.availableForSale));
    }

    list = list.filter(
      (p) => Number.parseFloat(p.priceRange.minVariantPrice.amount) <= maxPrice,
    );

    if (!shopifyStatus.configured) {
      if (sortBy === 'PRICE_ASC') {
        list.sort(
          (a, b) =>
            Number.parseFloat(a.priceRange.minVariantPrice.amount) -
            Number.parseFloat(b.priceRange.minVariantPrice.amount),
        );
      } else if (sortBy === 'PRICE_DESC') {
        list.sort(
          (a, b) =>
            Number.parseFloat(b.priceRange.minVariantPrice.amount) -
            Number.parseFloat(a.priceRange.minVariantPrice.amount),
        );
      } else if (sortBy === 'NEWEST') {
        list.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
      } else if (sortBy === 'BEST_SELLING') {
        list.sort((a, b) => Number(Boolean(b.bestseller)) - Number(Boolean(a.bestseller)));
      }
    }

    return list;
  }, [
    inStockOnly,
    maxPrice,
    selectedBrand,
    selectedCollection,
    selectedSubcategory,
    shopifyStatus.configured,
    sortBy,
    sourceList,
  ]);

  const displayedProducts = shopifyStatus.configured
    ? filteredProducts
    : filteredProducts.slice(0, visibleLimit);

  const hasMoreDemo = !shopifyStatus.configured && visibleLimit < filteredProducts.length;

  const pageTitle = activeCollectionObj
    ? isRtl && activeCollectionObj.titleAr
      ? activeCollectionObj.titleAr
      : activeCollectionObj.title
    : t.shop.title;

  const pageSubtitle = activeCollectionObj
    ? isRtl && activeCollectionObj.descriptionAr
      ? activeCollectionObj.descriptionAr
      : activeCollectionObj.description
    : t.shop.subtitle;

  const resetFilters = () => {
    setSelectedCollection('all');
    setSelectedSubcategory('all');
    setSelectedBrand('all');
    setInStockOnly(false);
    setMaxPrice(20000);
    setSortBy('FEATURED');
    if (collectionHandle) navigate('/shop');
  };

  const FilterControls = (
    <div className="space-y-8">
      {/* Department Filter */}
      <div>
        <p className="text-[11px] uppercase tracking-[0.16em] text-[#6B6862] mb-3 font-medium">
          {t.shop.department}
        </p>
        <div className="flex flex-col gap-1.5">
          <button
            type="button"
            onClick={() => {
              setSelectedCollection('all');
              setSelectedSubcategory('all');
            }}
            className={`text-start py-1.5 text-sm transition-colors cursor-pointer ${
              selectedCollection === 'all'
                ? 'font-semibold text-[#111111] underline underline-offset-4 decoration-[#C6A56B]'
                : 'text-[#6B6862] hover:text-[#111111]'
            }`}
          >
            {t.categories.all}
          </button>
          {collections.map((col) => (
            <button
              key={col.id}
              type="button"
              onClick={() => {
                setSelectedCollection(col.handle);
                setSelectedSubcategory('all');
              }}
              className={`text-start py-1.5 text-sm transition-colors cursor-pointer ${
                selectedCollection === col.handle
                  ? 'font-semibold text-[#111111] underline underline-offset-4 decoration-[#C6A56B]'
                  : 'text-[#6B6862] hover:text-[#111111]'
              }`}
            >
              {isRtl && col.titleAr ? col.titleAr : col.title}
            </button>
          ))}
        </div>
      </div>

      {/* Subcategories if active collection defines them */}
      {activeCollectionObj?.subcategories && activeCollectionObj.subcategories.length > 0 && (
        <div className="pt-6 hairline-t">
          <p className="text-[11px] uppercase tracking-[0.16em] text-[#6B6862] mb-3 font-medium">
            {t.shop.subcategory}
          </p>
          <div className="flex flex-col gap-1.5">
            <button
              type="button"
              onClick={() => setSelectedSubcategory('all')}
              className={`text-start py-1 text-sm cursor-pointer ${
                selectedSubcategory === 'all' ? 'font-semibold text-[#111111]' : 'text-[#6B6862] hover:text-[#111111]'
              }`}
            >
              {t.categories.all}
            </button>
            {activeCollectionObj.subcategories.map((sub) => (
              <button
                key={sub.handle}
                type="button"
                onClick={() => setSelectedSubcategory(sub.handle)}
                className={`text-start py-1 text-sm cursor-pointer ${
                  selectedSubcategory === sub.handle
                    ? 'font-semibold text-[#111111] underline underline-offset-4 decoration-[#C6A56B]'
                    : 'text-[#6B6862] hover:text-[#111111]'
                }`}
              >
                {isRtl ? sub.ar : sub.en}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* House / Brand Filter */}
      {brands.length > 1 && (
        <div className="pt-6 hairline-t">
          <label htmlFor="brand-filter" className="block text-[11px] uppercase tracking-[0.16em] text-[#6B6862] mb-3 font-medium">
            {t.shop.brand}
          </label>
          <select
            id="brand-filter"
            value={selectedBrand}
            onChange={(e) => setSelectedBrand(e.target.value)}
            className="w-full bg-transparent border border-[#111111]/20 px-3 py-2 text-sm text-[#111111]"
          >
            <option value="all">{t.categories.all}</option>
            {brands.map((brand) => (
              <option key={brand} value={brand}>
                {brand}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Price Filter */}
      <div className="pt-6 hairline-t">
        <div className="flex items-center justify-between mb-3">
          <label htmlFor="price-range" className="text-[11px] uppercase tracking-[0.16em] text-[#6B6862] font-medium">
            {t.shop.priceRange}
          </label>
          <span className="text-xs font-medium tabular-nums text-[#111111]">
            {formatMoney(maxPrice, 'USD', locale)}
          </span>
        </div>
        <input
          id="price-range"
          type="range"
          min={250}
          max={20000}
          step={250}
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          className="w-full accent-[#111111] cursor-pointer"
        />
      </div>

      {/* Availability Filter */}
      <div className="pt-6 hairline-t">
        <p className="text-[11px] uppercase tracking-[0.16em] text-[#6B6862] mb-3 font-medium">
          {t.shop.availability}
        </p>
        <label className="flex items-center gap-2.5 text-sm text-[#252525] cursor-pointer">
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={(e) => setInStockOnly(e.target.checked)}
            className="w-4 h-4 accent-[#111111]"
          />
          <span>{t.shop.inStockOnly}</span>
        </label>
      </div>

      <div className="pt-4">
        <button
          type="button"
          onClick={resetFilters}
          className="text-xs uppercase tracking-[0.14em] text-[#6B6862] hover:text-[#111111] underline underline-offset-4 cursor-pointer"
        >
          {t.shop.clearFilters}
        </button>
      </div>
    </div>
  );

  return (
    <main className="max-w-[1440px] mx-auto px-6 sm:px-10 py-12 sm:py-16">
      {/* Page Header */}
      <div className="pb-8 hairline-b">
        <p className="text-[11px] uppercase tracking-[0.18em] text-[#96733A] font-medium">
          {t.brand.name}
        </p>
        <h1 className="mt-2 font-display text-3xl sm:text-5xl font-medium text-[#111111]">
          {pageTitle}
        </h1>
        <p className="mt-3 text-sm sm:text-base text-[#6B6862] max-w-2xl leading-relaxed">
          {pageSubtitle}
        </p>
      </div>

      {/* Toolbar */}
      <div className="py-5 hairline-b flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen(true)}
            className="lg:hidden inline-flex items-center gap-2 px-4 py-2 border border-[#111111]/20 text-xs font-medium uppercase tracking-[0.12em] text-[#111111] cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>{t.shop.filters}</span>
          </button>
          <p className="text-xs text-[#6B6862] tabular-nums">
            {t.shop.showingResults
              .replace('{count}', String(displayedProducts.length))
              .replace('{total}', String(filteredProducts.length))}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <label htmlFor="sort-select" className="text-xs text-[#6B6862] whitespace-nowrap">
            {t.shop.sortBy}
          </label>
          <select
            id="sort-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortKey)}
            className="bg-transparent border border-[#111111]/20 px-3 py-1.5 text-xs font-medium text-[#111111]"
          >
            <option value="FEATURED">{t.shop.sortFeatured}</option>
            <option value="NEWEST">{t.shop.sortNewest}</option>
            <option value="BEST_SELLING">{t.shop.sortBestSelling}</option>
            <option value="PRICE_ASC">{t.shop.sortPriceAsc}</option>
            <option value="PRICE_DESC">{t.shop.sortPriceDesc}</option>
          </select>
        </div>
      </div>

      {/* Content Split: Sidebar Filters + 3-Col Product Grid */}
      <div className="pt-10 grid grid-cols-1 lg:grid-cols-12 gap-10">
        <aside className="hidden lg:block lg:col-span-3">{FilterControls}</aside>

        <section className="lg:col-span-9">
          {error && (
            <div className="p-6 hairline-all bg-[#EFECE6] text-sm text-[#111111] mb-8">
              {error}
            </div>
          )}

          {loading && displayedProducts.length === 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div key={n} className="animate-pulse">
                  <div className="aspect-[4/3] bg-[#E8E6E1]" />
                  <div className="mt-4 h-3 w-24 bg-[#E8E6E1]" />
                  <div className="mt-2 h-5 w-48 bg-[#E8E6E1]" />
                </div>
              ))}
            </div>
          ) : displayedProducts.length === 0 ? (
            <div className="py-20 text-center hairline-all p-10">
              <h2 className="font-display text-2xl text-[#111111]">{t.shop.emptyTitle}</h2>
              <p className="mt-2 text-sm text-[#6B6862] max-w-md mx-auto">{t.shop.emptyBody}</p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-6 px-6 py-2.5 bg-[#111111] text-[#F8F6F1] text-xs font-semibold uppercase tracking-[0.14em] cursor-pointer"
              >
                {t.shop.clearFilters}
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-x-8 gap-y-12">
                {displayedProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>

              {(hasMoreDemo || pageInfo.hasNextPage) && (
                <div className="mt-14 flex justify-center">
                  <button
                    type="button"
                    onClick={handleLoadMoreLive}
                    disabled={loading}
                    className="px-8 py-3 border border-[#111111] text-[#111111] text-xs font-semibold uppercase tracking-[0.14em] hover:bg-[#111111] hover:text-[#F8F6F1] transition-colors cursor-pointer"
                  >
                    {t.shop.loadMore}
                  </button>
                </div>
              )}
            </>
          )}
        </section>
      </div>

      {/* Mobile Filters Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/50" onClick={() => setMobileFiltersOpen(false)} />
          <div className="relative z-10 w-80 max-w-[85vw] bg-[#F8F6F1] h-full p-6 overflow-y-auto">
            <div className="flex items-center justify-between pb-4 hairline-b mb-6">
              <span className="font-display text-lg font-medium">{t.shop.filters}</span>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label={t.nav.closeMenu}
                className="p-2 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {FilterControls}
          </div>
        </div>
      )}
    </main>
  );
}
