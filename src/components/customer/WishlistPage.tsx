import React, { useMemo } from 'react';
import { Heart } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { ProductCard } from '../products/ProductCard';

export function WishlistPage() {
  const { t, wishlistHandles, catalogProducts, clearWishlist, navigate } = useStore();

  const savedProducts = useMemo(() => {
    return wishlistHandles
      .map((handle) => catalogProducts.find((p) => p.handle === handle))
      .filter((p): p is NonNullable<typeof p> => Boolean(p));
  }, [catalogProducts, wishlistHandles]);

  return (
    <main className="max-w-[1440px] mx-auto px-6 sm:px-10 py-12 sm:py-16">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 hairline-b">
        <div>
          <p className="text-[11px] uppercase tracking-[0.18em] text-[#96733A] font-medium">
            {t.brand.name}
          </p>
          <h1 className="mt-2 font-display text-3xl sm:text-4xl font-medium text-[#111111]">
            {t.wishlist.title}
          </h1>
          <p className="mt-2 text-sm text-[#6B6862]">{t.wishlist.subtitle}</p>
        </div>

        {savedProducts.length > 0 && (
          <button
            type="button"
            onClick={clearWishlist}
            className="text-xs uppercase tracking-[0.14em] text-[#6B6862] hover:text-[#111111] underline underline-offset-4 cursor-pointer"
          >
            {t.wishlist.clearAll}
          </button>
        )}
      </div>

      {savedProducts.length === 0 ? (
        <div className="mt-12 py-20 text-center hairline-all p-10">
          <Heart className="w-8 h-8 text-[#C6A56B] mx-auto mb-4" strokeWidth={1.3} />
          <h2 className="font-display text-2xl text-[#111111]">{t.wishlist.emptyTitle}</h2>
          <p className="mt-2 text-sm text-[#6B6862] max-w-md mx-auto">{t.wishlist.emptyBody}</p>
          <button
            type="button"
            onClick={() => navigate('/shop')}
            className="mt-6 px-6 py-3 bg-[#111111] text-[#F8F6F1] text-xs font-semibold uppercase tracking-[0.14em] cursor-pointer"
          >
            {t.home.viewAllShop}
          </button>
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
          {savedProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </main>
  );
}
