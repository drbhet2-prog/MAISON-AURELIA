import React from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { SafeImage } from '../common/SafeImage';

export function CollectionsDirectoryPage() {
  const { isRtl, t, collections, navigate } = useStore();
  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;

  return (
    <main className="max-w-[1440px] mx-auto px-6 sm:px-10 py-12 sm:py-16">
      <div className="pb-8 hairline-b">
        <p className="text-[11px] uppercase tracking-[0.18em] text-[#96733A] font-medium">
          {t.home.featuredCategoriesKicker}
        </p>
        <h1 className="mt-2 font-display text-3xl sm:text-5xl font-medium text-[#111111]">
          {t.home.featuredCategoriesTitle}
        </h1>
        <p className="mt-3 text-sm sm:text-base text-[#6B6862] max-w-2xl leading-relaxed">
          {t.home.featuredCategoriesSubtitle}
        </p>
      </div>

      <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-12">
        {collections.map((col, idx) => {
          const title = isRtl && col.titleAr ? col.titleAr : col.title;
          const desc = isRtl && col.descriptionAr ? col.descriptionAr : col.description;
          return (
            <article
              key={col.id}
              onClick={() => navigate(`/collections/${col.handle}`)}
              className="group grid grid-cols-1 sm:grid-cols-12 gap-6 items-stretch cursor-pointer pb-8 hairline-b"
            >
              <div className="sm:col-span-6 aspect-[4/3] bg-[#E8E6E1] overflow-hidden">
                <SafeImage
                  src={col.image?.url}
                  alt={col.image?.altText || title}
                  fallbackTitle={title}
                  className="w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
                />
              </div>
              <div className="sm:col-span-6 flex flex-col justify-between py-1">
                <div>
                  <span className="text-xs font-mono tabular-nums text-[#96733A]">
                    0{idx + 1}.
                  </span>
                  <h2 className="mt-1 font-display text-2xl font-medium text-[#111111] group-hover:text-[#96733A] transition-colors">
                    {title}
                  </h2>
                  <p className="mt-2.5 text-sm text-[#252525]/80 leading-relaxed">
                    {desc}
                  </p>
                  {col.subcategories && (
                    <p className="mt-3 text-xs text-[#6B6862] leading-relaxed">
                      {col.subcategories.map((s) => (isRtl ? s.ar : s.en)).join(' · ')}
                    </p>
                  )}
                </div>

                <span className="mt-5 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#111111] group-hover:text-[#96733A]">
                  <span>{t.home.viewCollection}</span>
                  <ArrowIcon className="w-3.5 h-3.5" />
                </span>
              </div>
            </article>
          );
        })}
      </div>
    </main>
  );
}
