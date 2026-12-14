import React, { useState } from 'react';
import { Globe, Heart, Menu, Search, ShoppingBag, User, X } from 'lucide-react';
import { useStore } from '../../context/StoreContext';

export function Header() {
  const {
    locale,
    setLocale,
    t,
    route,
    navigate,
    cart,
    setCartOpen,
    setSearchOpen,
    setMarketModalOpen,
    wishlistHandles,
    shopifyStatus,
    activeMarket,
    collections,
    isRtl,
  } = useStore();

  const [bannerDismissed, setBannerDismissed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    { label: t.nav.shop, path: '/shop' },
    { label: t.nav.collections, path: '/collections' },
    { label: t.nav.editorial, path: '/about' },
    { label: t.nav.trackOrder, path: '/track-order' },
    { label: t.nav.contact, path: '/contact' },
  ];

  const handleNav = (path: string) => {
    setMobileMenuOpen(false);
    navigate(path);
  };

  return (
    <>
      {!bannerDismissed && (
        <div className="bg-[#111111] text-[#F8F6F1] text-[11px] sm:text-xs py-1.5 px-4 flex items-center justify-center relative">
          <p className="text-center tracking-wide truncate max-w-4xl px-6">
            {shopifyStatus.configured ? t.announcement.liveNotice : t.announcement.previewNotice}
          </p>
          <button
            type="button"
            onClick={() => setBannerDismissed(true)}
            aria-label={t.announcement.dismiss}
            className="absolute end-3 top-1/2 -translate-y-1/2 p-1 text-[#F8F6F1]/70 hover:text-[#F8F6F1] cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <header className="sticky top-0 z-40 bg-[#F8F6F1]/95 backdrop-blur-md hairline-b">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand Wordmark (Single text element) */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label={t.nav.menu}
              className="lg:hidden p-2 -ms-2 text-[#111111] hover:text-[#C6A56B] cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>

            <a
              href={`/${locale}`}
              onClick={(e) => {
                e.preventDefault();
                handleNav('/');
              }}
              className="font-display text-lg sm:text-xl font-semibold tracking-[0.14em] text-[#111111] whitespace-nowrap shrink-0"
            >
              {t.brand.name}
            </a>
          </div>

          {/* Zone 2: 5 concise single-line navigation links */}
          <nav className="hidden lg:flex items-center gap-7 text-[13px] font-medium text-[#252525]" aria-label="Primary">
            {navItems.map((item) => {
              const isActive = route === item.path || (item.path !== '/' && route.startsWith(item.path));
              return (
                <a
                  key={item.path}
                  href={`/${locale}${item.path}`}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNav(item.path);
                  }}
                  className={`whitespace-nowrap shrink-0 py-1 transition-colors duration-200 border-b ${
                    isActive
                      ? 'text-[#111111] border-[#C6A56B]'
                      : 'text-[#252525]/80 border-transparent hover:text-[#111111] hover:border-[#111111]/40'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          {/* Zone 3: Compact Utilities + Primary Bag CTA */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setLocale(locale === 'en' ? 'ar' : 'en')}
              aria-label={locale === 'en' ? 'Switch to Arabic' : 'التبديل إلى الإنجليزية'}
              className="hidden sm:inline-flex items-center px-2 py-1.5 text-xs font-medium text-[#252525] hover:text-[#111111] whitespace-nowrap shrink-0 cursor-pointer"
            >
              {locale === 'en' ? 'العربية' : 'EN'}
            </button>

            <button
              type="button"
              onClick={() => setMarketModalOpen(true)}
              aria-label={t.nav.market}
              title={t.nav.market}
              className="hidden md:inline-flex items-center gap-1 px-2 py-1.5 text-xs font-medium text-[#252525] hover:text-[#111111] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Globe className="w-3.5 h-3.5 text-[#96733A]" />
              <span className="tabular-nums">{activeMarket.isoCode} · {activeMarket.currency.isoCode}</span>
            </button>

            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label={t.nav.search}
              className="p-2 text-[#111111] hover:text-[#96733A] transition-colors cursor-pointer"
            >
              <Search className="w-[18px] h-[18px]" />
            </button>

            <button
              type="button"
              onClick={() => handleNav('/wishlist')}
              aria-label={t.nav.wishlist}
              className="relative hidden sm:inline-flex p-2 text-[#111111] hover:text-[#96733A] transition-colors cursor-pointer"
            >
              <Heart className="w-[18px] h-[18px]" />
              {wishlistHandles.length > 0 && (
                <span className="absolute top-1 end-0.5 text-[10px] font-semibold tabular-nums text-[#96733A]">
                  {wishlistHandles.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => handleNav('/account')}
              aria-label={t.nav.account}
              className="hidden sm:inline-flex p-2 text-[#111111] hover:text-[#96733A] transition-colors cursor-pointer"
            >
              <User className="w-[18px] h-[18px]" />
            </button>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label={t.nav.bag}
              className="inline-flex items-center gap-2 px-3.5 py-2 bg-[#111111] text-[#F8F6F1] text-xs font-medium hover:bg-[#252525] transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ShoppingBag className="w-3.5 h-3.5 text-[#C6A56B]" />
              <span>{t.nav.bag}</span>
              <span className="tabular-nums text-[#C6A56B]">({cart.totalQuantity})</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 w-80 max-w-[85vw] bg-[#F8F6F1] h-full flex flex-col justify-between p-6 overflow-y-auto shadow-2xl">
            <div>
              <div className="flex items-center justify-between pb-5 hairline-b">
                <span className="font-display text-base font-semibold tracking-[0.14em] text-[#111111]">
                  {t.brand.name}
                </span>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label={t.nav.closeMenu}
                  className="p-2 text-[#111111] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <nav className="mt-6 flex flex-col gap-1" aria-label="Mobile Navigation">
                {navItems.map((item) => (
                  <button
                    key={item.path}
                    type="button"
                    onClick={() => handleNav(item.path)}
                    className="text-start py-3 text-base font-medium text-[#111111] hairline-b hover:text-[#96733A] cursor-pointer"
                  >
                    {item.label}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => handleNav('/wishlist')}
                  className="text-start py-3 text-base font-medium text-[#111111] hairline-b hover:text-[#96733A] cursor-pointer flex items-center justify-between"
                >
                  <span>{t.nav.wishlist}</span>
                  <span className="text-xs tabular-nums text-[#6B6862]">{wishlistHandles.length}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleNav('/account')}
                  className="text-start py-3 text-base font-medium text-[#111111] hairline-b hover:text-[#96733A] cursor-pointer"
                >
                  {t.nav.account}
                </button>
              </nav>

              <div className="mt-6">
                <p className="text-[11px] uppercase tracking-[0.14em] text-[#6B6862] mb-3">
                  {t.footer.departments}
                </p>
                <div className="flex flex-col gap-2">
                  {collections.map((col) => (
                    <button
                      key={col.id}
                      type="button"
                      onClick={() => handleNav(`/collections/${col.handle}`)}
                      className="text-start text-sm text-[#252525] hover:text-[#111111] py-1 cursor-pointer"
                    >
                      {isRtl && col.titleAr ? col.titleAr : col.title}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="pt-6 hairline-t flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => {
                  setLocale(locale === 'en' ? 'ar' : 'en');
                  setMobileMenuOpen(false);
                }}
                className="px-3 py-2 text-xs font-medium border border-[#111111]/20 text-[#111111] cursor-pointer"
              >
                {locale === 'en' ? 'العربية (RTL)' : 'English (LTR)'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setMarketModalOpen(true);
                }}
                className="px-3 py-2 text-xs font-medium border border-[#111111]/20 text-[#111111] tabular-nums cursor-pointer"
              >
                {activeMarket.isoCode} · {activeMarket.currency.isoCode}
              </button>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
