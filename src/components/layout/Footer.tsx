import React, { useState } from 'react';
import { useStore } from '../../context/StoreContext';

export function Footer() {
  const { locale, isRtl, t, navigate, collections, shopifyStatus, setLocale, setMarketModalOpen, activeMarket } =
    useStore();
  const [email, setEmail] = useState('');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleNewsletter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitting(true);
    setStatusMessage(null);
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), locale }),
      });
      if (!res.ok) {
        setStatusMessage(t.home.newsletterError);
      } else {
        setEmail('');
        setStatusMessage(t.home.newsletterSuccess);
      }
    } catch {
      setStatusMessage(t.home.newsletterError);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <footer className="bg-[#111111] text-[#F8F6F1] pt-16 pb-10">
      <div className="max-w-[1440px] mx-auto px-6 sm:px-10">
        {/* Newsletter & Brand Statement Row */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 pb-14 border-b border-white/10">
          <div className="lg:col-span-5">
            <h2 className="font-display text-2xl tracking-[0.14em] text-[#F8F6F1]">
              {t.brand.name}
            </h2>
            <p className="mt-3 text-sm text-[#F8F6F1]/75 max-w-md leading-relaxed">
              {t.brand.tagline}
            </p>
          </div>

          <div className="lg:col-span-7 lg:ps-10">
            <p className="text-[11px] uppercase tracking-[0.16em] text-[#C6A56B]">
              {t.home.newsletterKicker}
            </p>
            <h3 className="font-display text-xl text-[#F8F6F1] mt-1.5">
              {t.home.newsletterTitle}
            </h3>
            <form onSubmit={handleNewsletter} className="mt-4 flex flex-col sm:flex-row gap-3 max-w-lg">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t.home.newsletterPlaceholder}
                aria-label={t.home.newsletterPlaceholder}
                className="flex-1 bg-white/5 border border-white/20 px-4 py-2.5 text-sm text-[#F8F6F1] placeholder:text-white/40 focus:border-[#C6A56B] outline-none"
              />
              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-2.5 bg-[#C6A56B] text-[#111111] text-xs font-semibold uppercase tracking-[0.12em] hover:bg-[#B29157] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {t.home.newsletterSubmit}
              </button>
            </form>
            {statusMessage && (
              <p className="mt-2.5 text-xs text-[#C6A56B]" role="status">
                {statusMessage}
              </p>
            )}
          </div>
        </div>

        {/* Navigation Links Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 py-12 border-b border-white/10 text-sm">
          <div>
            <p className="text-[11px] uppercase tracking-[0.16em] text-[#C6A56B] mb-4">
              {t.footer.departments}
            </p>
            <ul className="space-y-2.5 text-[#F8F6F1]/80">
              {collections.slice(0, 6).map((col) => (
                <li key={col.id}>
                  <button
                    type="button"
                    onClick={() => navigate(`/collections/${col.handle}`)}
                    className="hover:text-[#C6A56B] transition-colors text-start cursor-pointer"
                  >
                    {isRtl && col.titleAr ? col.titleAr : col.title}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-[11px] uppercase tracking-[0.16em] text-[#C6A56B] mb-4">
              {t.footer.clientServices}
            </p>
            <ul className="space-y-2.5 text-[#F8F6F1]/80">
              <li>
                <button type="button" onClick={() => navigate('/about')} className="hover:text-[#C6A56B] cursor-pointer">
                  {t.footer.about}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('/contact')} className="hover:text-[#C6A56B] cursor-pointer">
                  {t.footer.contact}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('/faq')} className="hover:text-[#C6A56B] cursor-pointer">
                  {t.footer.faq}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('/track-order')} className="hover:text-[#C6A56B] cursor-pointer">
                  {t.footer.trackOrder}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('/account')} className="hover:text-[#C6A56B] cursor-pointer">
                  {t.nav.account}
                </button>
              </li>
            </ul>
          </div>

          <div>
            <p className="text-[11px] uppercase tracking-[0.16em] text-[#C6A56B] mb-4">
              {t.footer.legal}
            </p>
            <ul className="space-y-2.5 text-[#F8F6F1]/80">
              <li>
                <button type="button" onClick={() => navigate('/policies/privacy')} className="hover:text-[#C6A56B] cursor-pointer">
                  {t.footer.privacy}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('/policies/terms')} className="hover:text-[#C6A56B] cursor-pointer">
                  {t.footer.terms}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('/policies/shipping')} className="hover:text-[#C6A56B] cursor-pointer">
                  {t.footer.shipping}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('/policies/returns')} className="hover:text-[#C6A56B] cursor-pointer">
                  {t.footer.returns}
                </button>
              </li>
            </ul>
          </div>

          <div>
            <p className="text-[11px] uppercase tracking-[0.16em] text-[#C6A56B] mb-4">
              {t.market.title}
            </p>
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setLocale('en')}
                  className={`px-3 py-1.5 text-xs border transition-colors cursor-pointer ${
                    locale === 'en'
                      ? 'border-[#C6A56B] text-[#C6A56B]'
                      : 'border-white/20 text-[#F8F6F1]/70 hover:text-[#F8F6F1]'
                  }`}
                >
                  English
                </button>
                <button
                  type="button"
                  onClick={() => setLocale('ar')}
                  className={`px-3 py-1.5 text-xs border transition-colors cursor-pointer ${
                    locale === 'ar'
                      ? 'border-[#C6A56B] text-[#C6A56B]'
                      : 'border-white/20 text-[#F8F6F1]/70 hover:text-[#F8F6F1]'
                  }`}
                >
                  العربية
                </button>
              </div>
              <button
                type="button"
                onClick={() => setMarketModalOpen(true)}
                className="text-xs text-[#F8F6F1]/80 hover:text-[#C6A56B] underline underline-offset-4 cursor-pointer"
              >
                {activeMarket.isoCode} · {activeMarket.currency.isoCode}
              </button>
            </div>
          </div>
        </div>

        {/* Quiet bottom line */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#F8F6F1]/55">
          <p>© {new Date().getFullYear()} {t.brand.copyright}</p>
          <p>
            {shopifyStatus.configured ? t.footer.shopifyStatusLive : t.footer.shopifyStatusDemo}
          </p>
        </div>
      </div>
    </footer>
  );
}
