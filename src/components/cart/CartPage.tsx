import React, { useState } from 'react';
import { Lock, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatMoney } from '../../lib/shopifyApi';
import { SafeImage } from '../common/SafeImage';

export function CartPage() {
  const {
    locale,
    isRtl,
    t,
    cart,
    updateCartLine,
    removeCartLine,
    applyDiscountCode,
    shopifyStatus,
    cartLoading,
    navigate,
    showToast,
  } = useStore();

  const [discountInput, setDiscountInput] = useState('');

  const handleCheckout = () => {
    if (shopifyStatus.configured && cart.checkoutUrl) {
      try {
        const parsed = new URL(cart.checkoutUrl);
        if (parsed.protocol === 'https:') {
          window.location.assign(cart.checkoutUrl);
          return;
        }
      } catch {
        // invalid url fallback
      }
    }
    showToast(t.cart.demoCheckoutNote);
  };

  return (
    <main className="max-w-[1200px] mx-auto px-6 sm:px-10 py-12 sm:py-16">
      <div className="pb-8 hairline-b">
        <p className="text-[11px] uppercase tracking-[0.18em] text-[#96733A] font-medium">
          {t.brand.name}
        </p>
        <h1 className="mt-2 font-display text-3xl sm:text-4xl font-medium text-[#111111]">
          {t.cart.title} ({cart.totalQuantity})
        </h1>
      </div>

      {cart.lines.nodes.length === 0 ? (
        <div className="mt-12 py-20 text-center hairline-all p-10">
          <ShoppingBag className="w-8 h-8 text-[#C6A56B] mx-auto mb-4" strokeWidth={1.3} />
          <h2 className="font-display text-2xl text-[#111111]">{t.cart.emptyTitle}</h2>
          <p className="mt-2 text-sm text-[#6B6862] max-w-md mx-auto">{t.cart.emptyBody}</p>
          <button
            type="button"
            onClick={() => navigate('/shop')}
            className="mt-6 px-6 py-3 bg-[#111111] text-[#F8F6F1] text-xs font-semibold uppercase tracking-[0.14em] cursor-pointer"
          >
            {t.cart.continueShopping}
          </button>
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-8 divide-y divide-[#111111]/10">
            {cart.lines.nodes.map((line) => {
              const productTitle =
                isRtl && line.merchandise.product.titleAr
                  ? line.merchandise.product.titleAr
                  : line.merchandise.product.title;

              return (
                <div key={line.id} className="py-6 flex gap-6">
                  <button
                    type="button"
                    onClick={() => navigate(`/products/${line.merchandise.product.handle}`)}
                    className="w-28 h-28 bg-[#E8E6E1] shrink-0 overflow-hidden cursor-pointer"
                  >
                    <SafeImage
                      src={line.merchandise.image?.url}
                      alt={productTitle}
                      className="w-full h-full object-cover"
                    />
                  </button>
                  <div className="flex-1 flex flex-col justify-between">
                    <div className="flex justify-between gap-4">
                      <div>
                        <p className="text-[11px] uppercase tracking-[0.14em] text-[#6B6862]">
                          {line.merchandise.product.vendor}
                        </p>
                        <button
                          type="button"
                          onClick={() => navigate(`/products/${line.merchandise.product.handle}`)}
                          className="font-display text-lg font-medium text-[#111111] hover:text-[#96733A] text-start cursor-pointer"
                        >
                          {productTitle}
                        </button>
                        <p className="text-xs text-[#6B6862] mt-1">{line.merchandise.title}</p>
                      </div>
                      <button
                        type="button"
                        disabled={cartLoading}
                        onClick={() => removeCartLine(line.id)}
                        aria-label={t.cart.remove}
                        className="p-2 text-[#6B6862] hover:text-[#111111] cursor-pointer self-start"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="mt-4 flex items-center justify-between">
                      <div className="inline-flex items-center border border-[#111111]/20">
                        <button
                          type="button"
                          disabled={cartLoading}
                          onClick={() => updateCartLine(line.id, line.quantity - 1)}
                          aria-label="Decrease quantity"
                          className="p-2 hover:bg-[#E8E6E1] cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-9 text-center text-xs font-medium tabular-nums">
                          {line.quantity}
                        </span>
                        <button
                          type="button"
                          disabled={cartLoading}
                          onClick={() => updateCartLine(line.id, line.quantity + 1)}
                          aria-label="Increase quantity"
                          className="p-2 hover:bg-[#E8E6E1] cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <span className="text-base font-semibold tabular-nums text-[#111111]">
                        {formatMoney(
                          line.cost.totalAmount.amount,
                          line.cost.totalAmount.currencyCode,
                          locale,
                        )}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <aside className="lg:col-span-4 p-6 hairline-all bg-[#EFECE6]/60 space-y-5">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (discountInput.trim()) {
                  applyDiscountCode(discountInput);
                  setDiscountInput('');
                }
              }}
              className="flex gap-2"
            >
              <input
                type="text"
                value={discountInput}
                onChange={(e) => setDiscountInput(e.target.value)}
                placeholder={t.cart.discountCode}
                aria-label={t.cart.discountCode}
                className="flex-1 bg-[#F8F6F1] border border-[#111111]/20 px-3 py-2 text-xs outline-none focus:border-[#111111]"
              />
              <button
                type="submit"
                disabled={cartLoading}
                className="px-4 py-2 border border-[#111111] text-xs font-medium uppercase tracking-wider cursor-pointer"
              >
                {t.cart.applyCode}
              </button>
            </form>

            <div className="space-y-2 text-sm pt-2 hairline-t">
              <div className="flex justify-between text-[#6B6862]">
                <span>{t.cart.subtotal}</span>
                <span className="font-semibold text-[#111111] tabular-nums">
                  {formatMoney(
                    cart.cost.subtotalAmount.amount,
                    cart.cost.subtotalAmount.currencyCode,
                    locale,
                  )}
                </span>
              </div>
              <div className="flex justify-between text-xs text-[#6B6862]">
                <span>{t.cart.shippingEstimate}</span>
                <span>{t.cart.shippingCalculatedAtCheckout}</span>
              </div>
            </div>

            <button
              type="button"
              disabled={cartLoading}
              onClick={handleCheckout}
              className="w-full py-3.5 bg-[#111111] text-[#F8F6F1] text-xs font-semibold uppercase tracking-[0.14em] hover:bg-[#252525] inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5 text-[#C6A56B]" />
              <span>{t.cart.proceedToCheckout}</span>
            </button>

            <p className="text-[11px] text-[#6B6862] leading-relaxed">
              {shopifyStatus.configured ? t.cart.liveCheckoutNote : t.cart.demoCheckoutNote}
            </p>
          </aside>
        </div>
      )}
    </main>
  );
}
