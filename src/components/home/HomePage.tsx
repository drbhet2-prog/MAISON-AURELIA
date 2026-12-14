import React, { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';
import { useStore } from '../../context/StoreContext';
import { HERO_EDITORIAL_IMAGE } from '../../data/demoCatalog';
import { fetchProducts } from '../../lib/shopifyApi';
import type { StoreProduct } from '../../types/shopify';
import { SafeImage } from '../common/SafeImage';
import { ProductCard } from '../products/ProductCard';

export function HomePage() {
  const { locale, isRtl, t, navigate, collections, catalogProducts, shopifyStatus, country } = useStore();
  const [featuredProducts, setFeaturedProducts] = useState<StoreProduct[]>(() =>
    catalogProducts.filter((p) => p.bestseller || p.isNew).slice(0, 6),
  );

  useEffect(() => {
    let active = true;
    if (!shopifyStatus.configured) {
      setFeaturedProducts(catalogProducts.filter((p) => p.bestseller || p.isNew).slice(0, 6));
      return;
    }
    (async () => {
      try {
        const res = await fetchProducts({
          country,
          language: locale,
          sort: 'BEST_SELLING',
          first: 6,
        });
        if (active && res.configured && res.products.length > 0) {
          setFeaturedProducts(res.products);
        }
      } catch {
        // keep current fallback
      }
    })();
    return () => {
      active = false;
    };
  }, [catalogProducts, country, locale, shopifyStatus.configured]);

  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;

  const testimonials = isRtl
    ? [
        {
          quote:
            'معطف الكشمير وصل من ميلانو بتغليف استثنائي وجودة تفوق التوقعات. تجربة التسوق باللغة العربية والدفع الدولي كانت سلسة تماماً.',
          author: 'الشيخة نورة القاسمي',
          city: 'دبي · مقتنية منذ ٢٠٢٤',
        },
        {
          quote:
            'ساعة جنيف الأوتوماتيكية تتمتع بتشطيب لا مثيل له. وضوح الرسوم والعملات المحلية جعل الطلب الدولي محل ثقة تامة.',
          author: 'طارق المنصور',
          city: 'الرياض · مقتنٍ منذ ٢٠٢٥',
        },
        {
          quote:
            'مصباح المرمر والنحاس أضاف حضوراً معمارياً هادئاً لغرفة المعيشة. كل قطعة مختارة بعناية حقيقية.',
          author: 'كلير بومونت',
          city: 'باريس · مهندسة ديكور داخلي',
        },
      ]
    : [
        {
          quote:
            'The double-faced cashmere trench arrived in Dubai with impeccable presentation. Switching seamlessly between Arabic and English made selection effortless.',
          author: 'Noura Al Qasimi',
          city: 'Dubai · Private Client',
        },
        {
          quote:
            'The Geneva Calibre 04 timepiece rivals legacy maisons in finishing. Transparent market pricing and Shopify checkout inspired complete confidence.',
          author: 'Henrik Lindholm',
          city: 'Zurich · Horology Collector',
        },
        {
          quote:
            'The carved Spanish alabaster lamp transformed our reception salon. Maison Aurelia curates objects with architectural restraint.',
          author: 'Claire Beaumont',
          city: 'Paris · Interior Architect',
        },
      ];

  return (
    <main>
      {/* 1. Full-width Luxury Editorial Hero */}
      <section className="relative w-full min-h-[76vh] lg:min-h-[82vh] flex items-end overflow-hidden bg-[#111111]">
        <div className="absolute inset-0">
          <SafeImage
            src={HERO_EDITORIAL_IMAGE}
            alt="Maison Aurelia flagship travertine architectural salon"
            loading="eager"
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-black/15" />
        </div>

        <div className="relative z-10 w-full max-w-[1440px] mx-auto px-6 sm:px-10 py-14 sm:py-20">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-2xl"
          >
            <p className="text-[11px] sm:text-xs uppercase tracking-[0.2em] text-[#C6A56B] font-medium">
              {t.hero.kicker}
            </p>
            <h1 className="mt-3 font-display text-3xl sm:text-5xl lg:text-6xl font-medium text-[#F8F6F1] leading-[1.12] tracking-tight">
              {t.hero.headline}
            </h1>
            <p className="mt-4 text-sm sm:text-base text-[#F8F6F1]/85 leading-relaxed max-w-xl">
              {t.hero.subheadline}
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => navigate('/shop')}
                className="inline-flex items-center gap-2.5 px-7 py-3.5 bg-[#C6A56B] text-[#111111] text-xs font-semibold uppercase tracking-[0.14em] hover:bg-[#B29157] transition-colors duration-200 whitespace-nowrap cursor-pointer"
              >
                <span>{t.hero.ctaPrimary}</span>
                <ArrowIcon className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => navigate('/collections')}
                className="inline-flex items-center gap-2 px-7 py-3.5 border border-[#F8F6F1]/45 text-[#F8F6F1] text-xs font-semibold uppercase tracking-[0.14em] hover:border-[#F8F6F1] hover:bg-white/10 transition-colors duration-200 whitespace-nowrap cursor-pointer"
              >
                <span>{t.hero.ctaSecondary}</span>
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 2. Six Houses of Craft (Dynamic Collections Grid) */}
      <section className="max-w-[1440px] mx-auto px-6 sm:px-10 py-16 sm:py-24">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 hairline-b">
          <div className="max-w-2xl">
            <p className="text-[11px] uppercase tracking-[0.18em] text-[#96733A] font-medium">
              {t.home.featuredCategoriesKicker}
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-medium text-[#111111]">
              {t.home.featuredCategoriesTitle}
            </h2>
          </div>
          <p className="text-sm text-[#6B6862] max-w-md leading-relaxed">
            {t.home.featuredCategoriesSubtitle}
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {collections.slice(0, 6).map((col) => {
            const title = isRtl && col.titleAr ? col.titleAr : col.title;
            const description = isRtl && col.descriptionAr ? col.descriptionAr : col.description;
            const subList = col.subcategories
              ?.map((s) => (isRtl ? s.ar : s.en))
              .join(' · ');

            return (
              <article
                key={col.id}
                className="group flex flex-col cursor-pointer"
                onClick={() => navigate(`/collections/${col.handle}`)}
              >
                <div className="aspect-[4/3] w-full overflow-hidden bg-[#E8E6E1]">
                  <SafeImage
                    src={col.image?.url}
                    alt={col.image?.altText || title}
                    fallbackTitle={title}
                    className="w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
                  />
                </div>
                <div className="pt-4">
                  <h3 className="font-display text-xl font-medium text-[#111111] group-hover:text-[#96733A] transition-colors">
                    {title}
                  </h3>
                  {subList && (
                    <p className="mt-1.5 text-xs text-[#6B6862] leading-relaxed">
                      {subList}
                    </p>
                  )}
                  <p className="mt-2 text-sm text-[#252525]/80 line-clamp-2 leading-relaxed">
                    {description}
                  </p>
                  <span className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.14em] text-[#111111] group-hover:text-[#96733A] transition-colors">
                    <span>{t.home.viewCollection}</span>
                    <ArrowIcon className="w-3.5 h-3.5" />
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* 3. Signature Editions (3-Column Uniform Product Grid) */}
      <section className="bg-[#EFECE6]/55 py-16 sm:py-24 hairline-t hairline-b">
        <div className="max-w-[1440px] mx-auto px-6 sm:px-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 hairline-b">
            <div>
              <p className="text-[11px] uppercase tracking-[0.18em] text-[#96733A] font-medium">
                {t.home.bestsellersKicker}
              </p>
              <h2 className="mt-2 font-display text-3xl sm:text-4xl font-medium text-[#111111]">
                {t.home.bestsellersTitle}
              </h2>
            </div>

            <button
              type="button"
              onClick={() => navigate('/shop')}
              className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#111111] hover:text-[#96733A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>{t.home.viewAllShop}</span>
              <ArrowIcon className="w-4 h-4" />
            </button>
          </div>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* 4. Material Provenance & Collector Testimonials */}
      <section className="max-w-[1440px] mx-auto px-6 sm:px-10 py-16 sm:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          <div className="lg:col-span-6 min-h-[360px] bg-[#E8E6E1] overflow-hidden">
            <SafeImage
              src={collections[3]?.image?.url || HERO_EDITORIAL_IMAGE}
              alt="Maison Aurelia architectural objects and craftsmanship"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="lg:col-span-6 flex flex-col justify-center lg:ps-8">
            <p className="text-[11px] uppercase tracking-[0.18em] text-[#96733A] font-medium">
              {t.home.atelierKicker}
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-medium text-[#111111] leading-tight">
              {t.home.atelierTitle}
            </h2>
            <p className="mt-5 text-base text-[#252525]/85 leading-relaxed">
              {t.home.atelierBody}
            </p>
            <div className="mt-8">
              <button
                type="button"
                onClick={() => navigate('/about')}
                className="inline-flex items-center gap-2 px-6 py-3 bg-[#111111] text-[#F8F6F1] text-xs font-semibold uppercase tracking-[0.14em] hover:bg-[#252525] transition-colors cursor-pointer"
              >
                <span>{t.home.atelierCta}</span>
                <ArrowIcon className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Collector Perspectives adjacent to Provenance */}
        <div className="mt-20 pt-14 hairline-t">
          <div className="mb-10">
            <p className="text-[11px] uppercase tracking-[0.18em] text-[#96733A] font-medium">
              {t.home.testimonialsKicker}
            </p>
            <h2 className="mt-2 font-display text-2xl sm:text-3xl font-medium text-[#111111]">
              {t.home.testimonialsTitle}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((item) => (
              <blockquote
                key={item.author}
                className="p-6 hairline-all bg-[#F8F6F1] flex flex-col justify-between"
              >
                <p className="text-sm text-[#252525] leading-relaxed">
                  “{item.quote}”
                </p>
                <footer className="mt-5 pt-4 hairline-t">
                  <p className="text-sm font-semibold text-[#111111]">{item.author}</p>
                  <p className="text-xs text-[#6B6862] mt-0.5">{item.city}</p>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
