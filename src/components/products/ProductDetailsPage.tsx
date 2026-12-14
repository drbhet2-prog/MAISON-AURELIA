import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Heart, Minus, Plus, ShoppingBag } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { fetchProductByHandle, formatMoney } from '../../lib/shopifyApi';
import type { ProductVariant, StoreProduct } from '../../types/shopify';
import { SafeImage } from '../common/SafeImage';
import { ProductCard } from './ProductCard';

interface ProductDetailsPageProps {
  handle: string;
}

export function ProductDetailsPage({ handle }: ProductDetailsPageProps) {
  const {
    locale,
    isRtl,
    t,
    navigate,
    catalogProducts,
    shopifyStatus,
    country,
    addToCart,
    toggleWishlist,
    isWishlisted,
    recordRecentlyViewed,
    recentlyViewedHandles,
    cartLoading,
  } = useStore();

  const [product, setProduct] = useState<StoreProduct | null>(() =>
    catalogProducts.find((p) => p.handle === handle) || null,
  );
  const [recommendations, setRecommendations] = useState<StoreProduct[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [selectedImageIdx, setSelectedImageIdx] = useState<number>(0);
  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>({});
  const [quantity, setQuantity] = useState<number>(1);

  useEffect(() => {
    recordRecentlyViewed(handle);
    setSelectedImageIdx(0);
    setQuantity(1);
  }, [handle, recordRecentlyViewed]);

  useEffect(() => {
    let active = true;
    if (!shopifyStatus.configured) {
      const found = catalogProducts.find((p) => p.handle === handle) || null;
      setProduct(found);
      if (found) {
        setRecommendations(
          catalogProducts
            .filter((p) => p.handle !== found.handle && p.departmentHandle === found.departmentHandle)
            .slice(0, 3),
        );
      }
      return;
    }

    (async () => {
      setLoading(true);
      try {
        const res = await fetchProductByHandle(handle, country, locale);
        if (!active) return;
        setProduct(res.product);
        setRecommendations(res.recommendations.slice(0, 3));
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [catalogProducts, country, handle, locale, shopifyStatus.configured]);

  // Initialize default options when product loads
  useEffect(() => {
    if (!product) return;
    const firstAvailable =
      product.variants.nodes.find((v) => v.availableForSale) || product.variants.nodes[0];
    if (firstAvailable) {
      const next: Record<string, string> = {};
      firstAvailable.selectedOptions.forEach((opt) => {
        next[opt.name] = opt.value;
      });
      setSelectedOptions(next);
    }
  }, [product]);

  const selectedVariant: ProductVariant | null = useMemo(() => {
    if (!product) return null;
    const match = product.variants.nodes.find((v) =>
      v.selectedOptions.every((opt) => selectedOptions[opt.name] === opt.value),
    );
    return match || product.variants.nodes[0] || null;
  }, [product, selectedOptions]);

  // Dynamic SEO Metadata + Product & Breadcrumb Schema.org JSON-LD
  useEffect(() => {
    if (!product) return;
    const title = isRtl && product.titleAr ? product.titleAr : product.title;
    const desc = isRtl && product.descriptionAr ? product.descriptionAr : product.description;
    document.title = `${title} — ${t.brand.name}`;

    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute('content', desc.slice(0, 160));

    const existingJsonLd = document.getElementById('product-json-ld');
    if (existingJsonLd) existingJsonLd.remove();

    const price = selectedVariant?.price || product.priceRange.minVariantPrice;
    const script = document.createElement('script');
    script.id = 'product-json-ld';
    script.type = 'application/ld+json';
    script.text = JSON.stringify({
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Product',
          name: title,
          description: desc,
          brand: { '@type': 'Brand', name: product.vendor },
          sku: selectedVariant?.sku || product.handle,
          offers: {
            '@type': 'Offer',
            price: price.amount,
            priceCurrency: price.currencyCode,
            availability: selectedVariant?.availableForSale
              ? 'https://schema.org/InStock'
              : 'https://schema.org/OutOfStock',
          },
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: t.brand.name, item: `${window.location.origin}/${locale}` },
            { '@type': 'ListItem', position: 2, name: t.nav.shop, item: `${window.location.origin}/${locale}/shop` },
            { '@type': 'ListItem', position: 3, name: title },
          ],
        },
      ],
    });
    document.head.appendChild(script);
    return () => {
      document.getElementById('product-json-ld')?.remove();
    };
  }, [isRtl, locale, product, selectedVariant, t.brand.name, t.nav.shop]);

  const recentlyViewedProducts = useMemo(() => {
    return recentlyViewedHandles
      .filter((h) => h !== handle)
      .map((h) => catalogProducts.find((p) => p.handle === h))
      .filter((p): p is StoreProduct => Boolean(p))
      .slice(0, 3);
  }, [catalogProducts, handle, recentlyViewedHandles]);

  if (loading && !product) {
    return (
      <main className="max-w-[1440px] mx-auto px-6 sm:px-10 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 animate-pulse">
          <div className="lg:col-span-7 aspect-[4/3] bg-[#E8E6E1]" />
          <div className="lg:col-span-5 space-y-4">
            <div className="h-4 w-32 bg-[#E8E6E1]" />
            <div className="h-10 w-3/4 bg-[#E8E6E1]" />
            <div className="h-6 w-28 bg-[#E8E6E1]" />
          </div>
        </div>
      </main>
    );
  }

  if (!product) {
    return (
      <main className="max-w-[1440px] mx-auto px-6 sm:px-10 py-24 text-center">
        <h1 className="font-display text-3xl text-[#111111]">{t.shop.emptyTitle}</h1>
        <button
          type="button"
          onClick={() => navigate('/shop')}
          className="mt-6 px-6 py-3 bg-[#111111] text-[#F8F6F1] text-xs font-semibold uppercase tracking-[0.14em] cursor-pointer"
        >
          {t.product.backToShop}
        </button>
      </main>
    );
  }

  const title = isRtl && product.titleAr ? product.titleAr : product.title;
  const description = isRtl && product.descriptionAr ? product.descriptionAr : product.description;
  const productType = isRtl && product.productTypeAr ? product.productTypeAr : product.productType;
  const images = product.images.nodes.length > 0 ? product.images.nodes : product.featuredImage ? [product.featuredImage] : [];
  const activeImage = images[selectedImageIdx] || product.featuredImage;
  const price = selectedVariant?.price || product.priceRange.minVariantPrice;
  const compareAt = selectedVariant?.compareAtPrice;
  const hasSale = compareAt && Number.parseFloat(compareAt.amount) > Number.parseFloat(price.amount);
  const canPurchase = Boolean(selectedVariant && selectedVariant.availableForSale && product.availableForSale);
  const wishlisted = isWishlisted(product.handle);
  const BackIcon = isRtl ? ArrowRight : ArrowLeft;

  return (
    <main className="max-w-[1440px] mx-auto px-6 sm:px-10 py-10 sm:py-16">
      <button
        type="button"
        onClick={() => navigate('/shop')}
        className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.14em] text-[#6B6862] hover:text-[#111111] mb-8 cursor-pointer"
      >
        <BackIcon className="w-3.5 h-3.5" />
        <span>{t.product.backToShop}</span>
      </button>

      {/* Contiguous PDP Split: Sticky Gallery Left + Contiguous Purchase Module Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        <div className="lg:col-span-7 space-y-4">
          <div className="aspect-[4/3] w-full bg-[#E8E6E1] overflow-hidden">
            <SafeImage
              src={activeImage?.url}
              alt={activeImage?.altText || title}
              fallbackTitle={title}
              loading="eager"
              className="w-full h-full object-cover"
            />
          </div>

          {images.length > 1 && (
            <div className="grid grid-cols-4 gap-3">
              {images.map((img, idx) => (
                <button
                  key={`${img.url}-${idx}`}
                  type="button"
                  onClick={() => setSelectedImageIdx(idx)}
                  className={`aspect-[4/3] overflow-hidden bg-[#E8E6E1] border-2 transition-colors cursor-pointer ${
                    idx === selectedImageIdx ? 'border-[#111111]' : 'border-transparent opacity-70 hover:opacity-100'
                  }`}
                >
                  <SafeImage src={img.url} alt={img.altText || title} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Sticky Purchase Module */}
        <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-6">
          <div className="pb-6 hairline-b">
            <p className="text-[11px] uppercase tracking-[0.16em] text-[#96733A] font-medium">
              {product.vendor} · {productType}
            </p>
            <h1 className="mt-2 font-display text-3xl sm:text-4xl font-medium text-[#111111] leading-tight">
              {title}
            </h1>

            <div className="mt-4 flex items-baseline gap-3 tabular-nums">
              <span className="text-2xl font-semibold text-[#111111]">
                {formatMoney(price.amount, price.currencyCode, locale)}
              </span>
              {hasSale && compareAt && (
                <span className="text-base text-[#6B6862] line-through">
                  {formatMoney(compareAt.amount, compareAt.currencyCode, locale)}
                </span>
              )}
            </div>

            <div className="mt-3 flex items-center gap-3 text-xs">
              <span className={canPurchase ? 'text-[#111111] font-medium' : 'text-[#96733A] font-medium'}>
                {canPurchase ? t.product.inStock : t.product.outOfStock}
              </span>
              {selectedVariant?.sku && (
                <>
                  <span aria-hidden="true" className="text-[#6B6862]">·</span>
                  <span className="text-[#6B6862] font-mono tabular-nums">
                    {t.product.sku}: {selectedVariant.sku}
                  </span>
                </>
              )}
            </div>
          </div>

          <p className="text-sm sm:text-base text-[#252525]/85 leading-relaxed">
            {description}
          </p>

          {/* Variant Options */}
          {product.options.map((option) => (
            <div key={option.id}>
              <p className="text-xs uppercase tracking-[0.14em] text-[#6B6862] mb-2.5">
                {t.product.selectOption.replace('{option}', option.name)}: <strong className="text-[#111111]">{selectedOptions[option.name]}</strong>
              </p>
              <div className="flex flex-wrap gap-2">
                {option.values.map((val) => {
                  const isSelected = selectedOptions[option.name] === val;
                  const matchingVariant = product.variants.nodes.find((v) =>
                    v.selectedOptions.some((so) => so.name === option.name && so.value === val),
                  );
                  const isAvailable = matchingVariant ? matchingVariant.availableForSale : true;

                  return (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setSelectedOptions((prev) => ({ ...prev, [option.name]: val }))}
                      className={`px-4 py-2 text-xs font-medium border transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-[#111111] text-[#F8F6F1] border-[#111111]'
                          : isAvailable
                            ? 'bg-transparent text-[#111111] border-[#111111]/25 hover:border-[#111111]'
                            : 'bg-transparent text-[#6B6862]/60 border-[#111111]/10 line-through'
                      }`}
                    >
                      {val}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}

          {/* Quantity & Primary Purchase Buttons */}
          <div className="space-y-3 pt-2">
            <div className="flex items-center gap-4">
              <div className="inline-flex items-center border border-[#111111]/25">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="p-3 text-[#111111] hover:bg-[#E8E6E1] cursor-pointer"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="w-10 text-center text-sm font-medium tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                  aria-label="Increase quantity"
                  className="p-3 text-[#111111] hover:bg-[#E8E6E1] cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              <button
                type="button"
                disabled={!canPurchase || cartLoading}
                onClick={() => selectedVariant && addToCart(product, selectedVariant, quantity)}
                className="flex-1 py-3.5 px-6 bg-[#111111] text-[#F8F6F1] text-xs font-semibold uppercase tracking-[0.14em] hover:bg-[#252525] disabled:opacity-40 disabled:cursor-not-allowed transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4 text-[#C6A56B]" />
                <span>{canPurchase ? t.product.addToBag : t.product.outOfStock}</span>
              </button>

              <button
                type="button"
                onClick={() => toggleWishlist(product.handle)}
                aria-label={wishlisted ? t.shop.removeFromWishlist : t.shop.saveToWishlist}
                className={`p-3.5 border transition-colors cursor-pointer ${
                  wishlisted
                    ? 'border-[#111111] bg-[#111111] text-[#C6A56B]'
                    : 'border-[#111111]/25 text-[#111111] hover:border-[#111111]'
                }`}
              >
                <Heart className={`w-4 h-4 ${wishlisted ? 'fill-[#C6A56B]' : ''}`} />
              </button>
            </div>

            {!canPurchase && (
              <p className="text-xs text-[#96733A]" role="alert">
                {t.product.variantUnavailable}
              </p>
            )}
          </div>

          {/* Specifications Table */}
          {product.specs && product.specs.length > 0 && (
            <div className="pt-6 hairline-t">
              <h2 className="text-xs uppercase tracking-[0.16em] text-[#111111] font-semibold mb-3">
                {t.product.specifications}
              </h2>
              <dl className="divide-y divide-[#111111]/10 text-sm">
                {product.specs.map((spec) => (
                  <div key={spec.label} className="py-2.5 flex justify-between gap-4">
                    <dt className="text-[#6B6862]">{isRtl ? spec.labelAr : spec.label}</dt>
                    <dd className="text-[#111111] font-medium text-end">
                      {isRtl ? spec.valueAr : spec.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          )}

          {/* Shipping & Returns Disclosure */}
          <div className="pt-6 hairline-t space-y-4 text-xs text-[#6B6862] leading-relaxed">
            <div>
              <p className="font-semibold text-[#111111] uppercase tracking-[0.12em] flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-[#C6A56B]" />
                <span>{t.product.shippingTitle}</span>
              </p>
              <p className="mt-1">{t.product.shippingBody}</p>
            </div>
            <div>
              <p className="font-semibold text-[#111111] uppercase tracking-[0.12em] flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-[#C6A56B]" />
                <span>{t.product.returnsTitle}</span>
              </p>
              <p className="mt-1">{t.product.returnsBody}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Related Products */}
      {recommendations.length > 0 && (
        <section className="mt-24 pt-14 hairline-t">
          <h2 className="font-display text-2xl sm:text-3xl font-medium text-[#111111] mb-8">
            {t.product.relatedTitle}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {recommendations.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}

      {/* Recently Viewed */}
      {recentlyViewedProducts.length > 0 && (
        <section className="mt-20 pt-14 hairline-t">
          <h2 className="font-display text-2xl sm:text-3xl font-medium text-[#111111] mb-8">
            {t.product.recentlyViewedTitle}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {recentlyViewedProducts.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
