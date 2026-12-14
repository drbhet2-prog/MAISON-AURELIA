import React, { useState } from 'react';
import { Lock, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatMoney } from '../../lib/shopifyApi';
import { SafeImage } from '../common/SafeImage';

export function CartDrawer() {
  const {
    locale,
    isRtl,
    t,
    cart,
    cartOpen,
    setCartOpen,
    updateCartLine,
    removeCartLine,
    applyDiscountCode,
    shopifyStatus,
    cartLoading,
    navigate,
    showToast,
  } = useStore();

  const [discountInput, setDiscountInput] = useState('');

  if (!cartOpen) return null;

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
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="fixed inset-0 bg-black/55" onClick={() => setCartOpen(false)} />

      <aside
        role="dialog"
        aria-modal="true"
        aria-label={t.cart.title}
        className="relative z-10 w-full max-w-md bg-[#F8F6F1] h-full flex flex-col justify-between shadow-2xl"
      >
        {/* Header */}
        <div className="px-6 py-5 hairline-b flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-4 h-4 text-[#C6A56B]" />
            <h2 className="font-display text-lg font-medium text-[#111111]">
              {t.cart.title} ({cart.totalQuantity})
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setCartOpen(false)}
            aria-label={t.nav.closeMenu}
            className="p-2 text-[#111111] hover:text-[#96733A] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Lines */}
        <div className="flex-1 overflow-y-auto px-6 py-6">
          {cart.lines.nodes.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <ShoppingBag className="w-8 h-8 text-[#C6A56B] mb-4" strokeWidth={1.3} />
              <h3 className="font-display text-xl text-[#111111]">{t.cart.emptyTitle}</h3>
              <p className="mt-2 text-sm text-[#6B6862] max-w-xs">{t.cart.emptyBody}</p>
              <button
                type="button"
                onClick={() => {
                  setCartOpen(false);
                  navigate('/shop');
                }}
                className="mt-6 px-6 py-3 bg-[#111111] text-[#F8F6F1] text-xs font-semibold uppercase tracking-[0.14em] cursor-pointer"
              >
                {t.cart.continueShopping}
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-[#111111]/10">
              {cart.lines.nodes.map((line) => {
                const productTitle =
                  isRtl && line.merchandise.product.titleAr
                    ? line.merchandise.product.titleAr
                    : line.merchandise.product.title;

                return (
                  <li key={line.id} className="py-5 flex gap-4">
                    <button
                      type="button"
                      onClick={() => {
                        setCartOpen(false);
                        navigate(`/products/${line.merchandise.product.handle}`);
                      }}
                      className="w-20 h-24 bg-[#E8E6E1] shrink-0 overflow-hidden cursor-pointer"
                    >
                      <SafeImage
                        src={line.merchandise.image?.url}
                        alt={productTitle}
                        className="w-full h-full object-cover"
                      />
                    </button>

                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setCartOpen(false);
                              navigate(`/products/${line.merchandise.product.handle}`);
                            }}
                            className="text-start font-display text-sm font-medium text-[#111111] hover:text-[#96733A] line-clamp-2 cursor-pointer"
                          >
                            {productTitle}
                          </button>
                          <button
                            type="button"
                            disabled={cartLoading}
                            onClick={() => removeCartLine(line.id)}
                            aria-label={t.cart.remove}
                            className="p-1 text-[#6B6862] hover:text-[#111111] cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <p className="text-xs text-[#6B6862] mt-0.5">{line.merchandise.title}</p>
                      </div>

                      <div className="mt-3 flex items-center justify-between gap-3">
                        <div className="inline-flex items-center border border-[#111111]/20">
                          <button
                            type="button"
                            disabled={cartLoading}
                            onClick={() => updateCartLine(line.id, line.quantity - 1)}
                            aria-label="Decrease quantity"
                            className="p-1.5 text-[#111111] hover:bg-[#E8E6E1] cursor-pointer"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="w-7 text-center text-xs font-medium tabular-nums">
                            {line.quantity}
                          </span>
                          <button
                            type="button"
                            disabled={cartLoading}
                            onClick={() => updateCartLine(line.id, line.quantity + 1)}
                            aria-label="Increase quantity"
                            className="p-1.5 text-[#111111] hover:bg-[#E8E6E1] cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>

                        <span className="text-sm font-semibold tabular-nums text-[#111111]">
                          {formatMoney(
                            line.cost.totalAmount.amount,
                            line.cost.totalAmount.currencyCode,
                            locale,
                          )}
                        </span>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Footer Totals & Shopify Checkout */}
        {cart.lines.nodes.length > 0 && (
          <div className="px-6 py-5 bg-[#EFECE6]/70 hairline-t space-y-4">
            {/* Discount Code */}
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
                className="flex-1 bg-[#F8F6F1] border border-[#111111]/20 px-3 py-2 text-xs text-[#111111] outline-none focus:border-[#111111]"
              />
              <button
                type="submit"
                disabled={cartLoading}
                className="px-4 py-2 border border-[#111111] text-xs font-medium uppercase tracking-wider text-[#111111] hover:bg-[#111111] hover:text-[#F8F6F1] transition-colors cursor-pointer"
              >
                {t.cart.applyCode}
              </button>
            </form>

            <div className="space-y-1.5 text-sm">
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

            <div className="space-y-2 pt-2">
              <button
                type="button"
                disabled={cartLoading}
                onClick={handleCheckout}
                className="w-full py-3.5 bg-[#111111] text-[#F8F6F1] text-xs font-semibold uppercase tracking-[0.14em] hover:bg-[#252525] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Lock className="w-3.5 h-3.5 text-[#C6A56B]" />
                <span>{t.cart.proceedToCheckout}</span>
              </button>

              <p className="text-[11px] text-[#6B6862] leading-relaxed text-center">
                {shopifyStatus.configured ? t.cart.liveCheckoutNote : t.cart.demoCheckoutNote}
              </p>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
