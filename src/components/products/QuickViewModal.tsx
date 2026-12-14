import React, { useMemo, useState } from 'react';
import { ShoppingBag, X } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatMoney } from '../../lib/shopifyApi';
import { SafeImage } from '../common/SafeImage';

export function QuickViewModal() {
  const { locale, isRtl, t, quickViewProduct, setQuickViewProduct, addToCart, navigate } = useStore();

  const [selectedVariantId, setSelectedVariantId] = useState<string>('');

  const activeVariant = useMemo(() => {
    if (!quickViewProduct) return null;
    return (
      quickViewProduct.variants.nodes.find((v) => v.id === selectedVariantId) ||
      quickViewProduct.variants.nodes.find((v) => v.availableForSale) ||
      quickViewProduct.variants.nodes[0] ||
      null
    );
  }, [quickViewProduct, selectedVariantId]);

  if (!quickViewProduct) return null;

  const title = isRtl && quickViewProduct.titleAr ? quickViewProduct.titleAr : quickViewProduct.title;
  const desc =
    isRtl && quickViewProduct.descriptionAr ? quickViewProduct.descriptionAr : quickViewProduct.description;
  const price = activeVariant?.price || quickViewProduct.priceRange.minVariantPrice;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/60" onClick={() => setQuickViewProduct(null)} />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="relative z-10 w-full max-w-3xl bg-[#F8F6F1] grid grid-cols-1 md:grid-cols-12 overflow-hidden shadow-2xl"
      >
        <button
          type="button"
          onClick={() => setQuickViewProduct(null)}
          aria-label={t.nav.closeMenu}
          className="absolute top-3 end-3 z-10 w-9 h-9 bg-[#F8F6F1]/90 text-[#111111] flex items-center justify-center hover:bg-[#111111] hover:text-[#F8F6F1] cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="md:col-span-6 aspect-[4/3] md:aspect-auto bg-[#E8E6E1]">
          <SafeImage
            src={quickViewProduct.featuredImage?.url}
            alt={title}
            fallbackTitle={title}
            className="w-full h-full object-cover"
          />
        </div>

        <div className="md:col-span-6 p-6 sm:p-8 flex flex-col justify-between">
          <div>
            <p className="text-[11px] uppercase tracking-[0.16em] text-[#96733A]">
              {quickViewProduct.vendor}
            </p>
            <h2 className="mt-1.5 font-display text-2xl font-medium text-[#111111]">
              {title}
            </h2>
            <p className="mt-2 text-lg font-semibold tabular-nums text-[#111111]">
              {formatMoney(price.amount, price.currencyCode, locale)}
            </p>
            <p className="mt-3 text-sm text-[#252525]/80 leading-relaxed line-clamp-3">
              {desc}
            </p>

            {quickViewProduct.variants.nodes.length > 1 && (
              <div className="mt-5">
                <p className="text-[11px] uppercase tracking-[0.14em] text-[#6B6862] mb-2">
                  Variant
                </p>
                <div className="flex flex-wrap gap-2">
                  {quickViewProduct.variants.nodes.map((variant) => (
                    <button
                      key={variant.id}
                      type="button"
                      onClick={() => setSelectedVariantId(variant.id)}
                      className={`px-3 py-1.5 text-xs border transition-colors cursor-pointer ${
                        activeVariant?.id === variant.id
                          ? 'bg-[#111111] text-[#F8F6F1] border-[#111111]'
                          : 'border-[#111111]/25 text-[#111111]'
                      } ${!variant.availableForSale ? 'opacity-50 line-through' : ''}`}
                    >
                      {variant.title}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="mt-6 pt-5 hairline-t space-y-2.5">
            <button
              type="button"
              disabled={!activeVariant?.availableForSale}
              onClick={() => {
                if (activeVariant) {
                  addToCart(quickViewProduct, activeVariant, 1);
                  setQuickViewProduct(null);
                }
              }}
              className="w-full py-3 bg-[#111111] text-[#F8F6F1] text-xs font-semibold uppercase tracking-[0.14em] hover:bg-[#252525] disabled:opacity-40 inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4 text-[#C6A56B]" />
              <span>{activeVariant?.availableForSale ? t.product.addToBag : t.product.outOfStock}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                const target = quickViewProduct.handle;
                setQuickViewProduct(null);
                navigate(`/products/${target}`);
              }}
              className="w-full py-2.5 text-xs font-medium uppercase tracking-[0.14em] text-[#111111] hover:text-[#96733A] cursor-pointer"
            >
              {t.shop.quickView} →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
