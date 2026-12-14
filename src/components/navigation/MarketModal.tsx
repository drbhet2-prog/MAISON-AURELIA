import React from 'react';
import { Globe, X } from 'lucide-react';
import { useStore } from '../../context/StoreContext';

export function MarketModal() {
  const {
    locale,
    isRtl,
    t,
    setLocale,
    country,
    setCountry,
    availableMarkets,
    marketModalOpen,
    setMarketModalOpen,
  } = useStore();

  if (!marketModalOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/55" onClick={() => setMarketModalOpen(false)} />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={t.market.title}
        className="relative z-10 w-full max-w-md bg-[#F8F6F1] p-6 sm:p-8 shadow-2xl"
      >
        <div className="flex items-center justify-between pb-4 hairline-b">
          <div className="flex items-center gap-2">
            <Globe className="w-4 h-4 text-[#C6A56B]" />
            <h2 className="font-display text-xl font-medium text-[#111111]">{t.market.title}</h2>
          </div>
          <button
            type="button"
            onClick={() => setMarketModalOpen(false)}
            aria-label={t.nav.closeMenu}
            className="p-2 text-[#111111] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="mt-6 space-y-6">
          <div>
            <p className="text-[11px] uppercase tracking-[0.16em] text-[#6B6862] mb-2.5">
              {t.market.languageLabel}
            </p>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setLocale('en')}
                className={`py-2.5 text-xs font-medium border transition-colors cursor-pointer ${
                  locale === 'en'
                    ? 'bg-[#111111] text-[#F8F6F1] border-[#111111]'
                    : 'border-[#111111]/20 text-[#111111] hover:border-[#111111]'
                }`}
              >
                English (LTR)
              </button>
              <button
                type="button"
                onClick={() => setLocale('ar')}
                className={`py-2.5 text-xs font-medium border transition-colors cursor-pointer ${
                  locale === 'ar'
                    ? 'bg-[#111111] text-[#F8F6F1] border-[#111111]'
                    : 'border-[#111111]/20 text-[#111111] hover:border-[#111111]'
                }`}
              >
                العربية (RTL)
              </button>
            </div>
          </div>

          <div>
            <label
              htmlFor="market-country-select"
              className="block text-[11px] uppercase tracking-[0.16em] text-[#6B6862] mb-2.5"
            >
              {t.market.countryLabel}
            </label>
            <select
              id="market-country-select"
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              className="w-full bg-transparent border border-[#111111]/25 px-3 py-2.5 text-sm text-[#111111]"
            >
              {availableMarkets.map((market) => (
                <option key={market.isoCode} value={market.isoCode}>
                  {isRtl && market.nameAr ? market.nameAr : market.name} ({market.currency.isoCode})
                </option>
              ))}
            </select>
          </div>

          <p className="text-xs text-[#6B6862] leading-relaxed">{t.market.note}</p>

          <button
            type="button"
            onClick={() => setMarketModalOpen(false)}
            className="w-full py-3 bg-[#111111] text-[#F8F6F1] text-xs font-semibold uppercase tracking-[0.14em] cursor-pointer"
          >
            {t.market.apply}
          </button>
        </div>
      </div>
    </div>
  );
}
