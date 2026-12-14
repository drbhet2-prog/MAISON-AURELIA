import React from 'react';
import { Eye, Heart, ShoppingBag } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatMoney } from '../../lib/shopifyApi';
import type { StoreProduct } from '../../types/shopify';
import { SafeImage } from '../common/SafeImage';

interface ProductCardProps {
  product: StoreProduct;
}

export function ProductCard({ product }: ProductCardProps) {
  const { locale, isRtl, t, navigate, addToCart, toggleWishlist, isWishlisted, setQuickViewProduct } = useStore();

  const title = isRtl && product.titleAr ? product.titleAr : product.title;
  const productType = isRtl && product.productTypeAr ? product.productTypeAr : product.productType;
  const primaryVariant = product.variants.nodes.find((v) => v.availableForSale) || product.variants.nodes[0];
  const price = primaryVariant?.price || product.priceRange.minVariantPrice;
  const compareAt =
    primaryVariant?.compareAtPrice ||
    (product.compareAtPriceRange?.minVariantPrice &&
    Number.parseFloat(product.compareAtPriceRange.minVariantPrice.amount) > Number.parseFloat(price.amount)
      ? product.compareAtPriceRange.minVariantPrice
      : null);

  const hasSale =
    compareAt && Number.parseFloat(compareAt.amount) > Number.parseFloat(price.amount);

  const tagLabel = hasSale
    ? t.shop.sale
    : product.isNew
      ? t.shop.newBadge
      : product.bestseller
        ? t.shop.bestsellerBadge
        : null;

  const wishlisted = isWishlisted(product.handle);

  return (
    <article className="group flex flex-col bg-[#F8F6F1] transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-0.5">
      {/* Uniform 4:3 visual frame */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#E8E6E1]">
        <button
          type="button"
          onClick={() => navigate(`/products/${product.handle}`)}
          className="block w-full h-full text-start cursor-pointer"
          aria-label={title}
        >
          <SafeImage
            src={product.featuredImage?.url}
            alt={product.featuredImage?.altText || title}
            fallbackTitle={title}
            className="w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
          />
        </button>

        {/* Quiet top-right utility triggers (Wishlist + Quick View) */}
        <div className="absolute top-3 end-3 flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setQuickViewProduct(product)}
            aria-label={t.shop.quickView}
            title={t.shop.quickView}
            className="w-9 h-9 flex items-center justify-center bg-[#F8F6F1]/90 text-[#111111] hover:bg-[#111111] hover:text-[#F8F6F1] transition-colors duration-200 cursor-pointer"
          >
            <Eye className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => toggleWishlist(product.handle)}
            aria-label={wishlisted ? t.shop.removeFromWishlist : t.shop.saveToWishlist}
            title={wishlisted ? t.shop.removeFromWishlist : t.shop.saveToWishlist}
            className={`w-9 h-9 flex items-center justify-center transition-colors duration-200 cursor-pointer ${
              wishlisted
                ? 'bg-[#111111] text-[#C6A56B]'
                : 'bg-[#F8F6F1]/90 text-[#111111] hover:bg-[#111111] hover:text-[#F8F6F1]'
            }`}
          >
            <Heart className={`w-4 h-4 ${wishlisted ? 'fill-[#C6A56B]' : ''}`} />
          </button>
        </div>
      </div>

      {/* Clean unboxed metadata + action */}
      <div className="pt-4 pb-2 flex flex-col flex-1 justify-between">
        <div>
          <div className="flex items-center justify-between gap-2 text-[11px] uppercase tracking-[0.14em] text-[#6B6862]">
            <span className="truncate">{product.vendor} · {productType}</span>
            {tagLabel && (
              <span className="shrink-0 text-[#96733A] font-medium">
                {tagLabel}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={() => navigate(`/products/${product.handle}`)}
            className="mt-1.5 text-start block w-full cursor-pointer"
          >
            <h3 className="font-display text-base font-medium text-[#111111] group-hover:text-[#96733A] transition-colors line-clamp-1">
              {title}
            </h3>
          </button>
        </div>

        <div className="mt-3 pt-3 hairline-t flex items-center justify-between gap-3">
          <div className="flex items-baseline gap-2 tabular-nums text-[15px]">
            <span className="font-semibold text-[#111111]">
              {formatMoney(price.amount, price.currencyCode, locale)}
            </span>
            {hasSale && compareAt && (
              <span className="text-xs text-[#6B6862] line-through">
                {formatMoney(compareAt.amount, compareAt.currencyCode, locale)}
              </span>
            )}
          </div>

          <button
            type="button"
            disabled={!product.availableForSale || !primaryVariant?.availableForSale}
            onClick={() => primaryVariant && addToCart(product, primaryVariant, 1)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-transparent border border-[#111111]/20 text-[#111111] hover:bg-[#111111] hover:text-[#F8F6F1] disabled:opacity-40 disabled:cursor-not-allowed transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>{product.availableForSale ? t.shop.addToBag : t.shop.unavailable}</span>
          </button>
        </div>
      </div>
    </article>
  );
}
