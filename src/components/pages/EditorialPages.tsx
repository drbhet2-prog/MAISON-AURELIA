import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { HERO_EDITORIAL_IMAGE } from '../../data/demoCatalog';
import { formatDate, formatMoney } from '../../lib/shopifyApi';
import { SafeImage } from '../common/SafeImage';

export function AboutPage() {
  const { isRtl, t } = useStore();
  return (
    <main className="max-w-[1200px] mx-auto px-6 sm:px-10 py-12 sm:py-16 space-y-12">
      <div className="pb-8 hairline-b">
        <p className="text-[11px] uppercase tracking-[0.18em] text-[#96733A] font-medium">
          {t.pages.about.kicker}
        </p>
        <h1 className="mt-2 font-display text-3xl sm:text-5xl font-medium text-[#111111]">
          {t.pages.about.title}
        </h1>
      </div>

      <div className="aspect-[16/9] w-full bg-[#E8E6E1] overflow-hidden">
        <SafeImage src={HERO_EDITORIAL_IMAGE} alt={t.brand.name} className="w-full h-full object-cover" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-10 text-base text-[#252525] leading-relaxed">
        <p>
          {isRtl
            ? 'تأسست ميزون أوريليا كدار متعددة التخصصات تجمع بين الأزياء المصممة بإتقان، والعطور النادرة، والساعات السويسرية، والتحف المنزلية المعمارية والتقنية الراقية في وجهة واحدة عالمية.'
            : 'Maison Aurelia was conceived as an international house uniting architectural tailoring, rare haute parfumerie, Swiss mechanical horology, home objects, and refined technology under a single curated standard.'}
        </p>
        <p>
          {isRtl
            ? 'تتم إدارة الكتالوج والأسعار والعملات المحلية والمخزون مباشرة عبر منصة Shopify Markets لضمان تجربة تسوق عالمية شفافة وموثوقة باللغتين العربية والإنجليزية.'
            : 'Our storefront is engineered natively atop Shopify Storefront API and Shopify Markets—delivering real-time inventory accuracy, localized regional currencies, and encrypted Shopify Checkout to collectors worldwide.'}
        </p>
      </div>
    </main>
  );
}

export function ContactPage() {
  const { t } = useStore();
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Unable to send message');
      }
      setSent(true);
      setForm({ name: '', email: '', subject: '', message: '' });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit inquiry');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="max-w-[900px] mx-auto px-6 sm:px-10 py-12 sm:py-16">
      <div className="pb-8 hairline-b">
        <p className="text-[11px] uppercase tracking-[0.18em] text-[#96733A] font-medium">
          {t.pages.contact.kicker}
        </p>
        <h1 className="mt-2 font-display text-3xl sm:text-4xl font-medium text-[#111111]">
          {t.pages.contact.title}
        </h1>
      </div>

      {sent && (
        <div className="mt-8 p-6 hairline-all bg-[#EFECE6] text-sm text-[#111111]" role="status">
          {t.pages.contact.sent}
        </div>
      )}
      {error && (
        <div className="mt-8 p-4 border border-[#96733A] bg-[#EFECE6] text-sm text-[#111111]" role="alert">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-10 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label className="block text-xs text-[#6B6862] mb-1.5">{t.pages.contact.name}</label>
            <input
              type="text"
              required
              minLength={2}
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full bg-transparent border border-[#111111]/25 px-4 py-3 text-sm outline-none focus:border-[#111111]"
            />
          </div>
          <div>
            <label className="block text-xs text-[#6B6862] mb-1.5">{t.pages.contact.email}</label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full bg-transparent border border-[#111111]/25 px-4 py-3 text-sm outline-none focus:border-[#111111]"
            />
          </div>
        </div>
        <div>
          <label className="block text-xs text-[#6B6862] mb-1.5">{t.pages.contact.subject}</label>
          <input
            type="text"
            required
            minLength={2}
            value={form.subject}
            onChange={(e) => setForm({ ...form, subject: e.target.value })}
            className="w-full bg-transparent border border-[#111111]/25 px-4 py-3 text-sm outline-none focus:border-[#111111]"
          />
        </div>
        <div>
          <label className="block text-xs text-[#6B6862] mb-1.5">{t.pages.contact.message}</label>
          <textarea
            rows={5}
            required
            minLength={10}
            value={form.message}
            onChange={(e) => setForm({ ...form, message: e.target.value })}
            className="w-full bg-transparent border border-[#111111]/25 px-4 py-3 text-sm outline-none focus:border-[#111111]"
          />
        </div>
        <button
          type="submit"
          disabled={submitting}
          className="px-8 py-3.5 bg-[#111111] text-[#F8F6F1] text-xs font-semibold uppercase tracking-[0.14em] hover:bg-[#252525] cursor-pointer"
        >
          {t.pages.contact.send}
        </button>
      </form>
    </main>
  );
}

export function FaqPage() {
  const { isRtl, t } = useStore();
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  const items = isRtl
    ? [
        {
          q: 'كيف يتم احتساب الأسعار والعملات الدولية؟',
          a: 'يتم جلب الأسعار والعملات تلقائياً من إعدادات Shopify Markets حسب الدولة المختارة في محدد السوق، وتظهر التكلفة النهائية والرسوم في صفحة Shopify Checkout.',
        },
        {
          q: 'هل يتم الدفع عبر بوابة آمنة؟',
          a: 'نعم، تتم جميع عمليات الدفع وإدخال البطاقات حصرياً عبر بوابة Shopify Checkout الرسمية المشفرة ولا يتم حفظ أي بيانات بنكية في الواجهة.',
        },
        {
          q: 'كيف أتابع حالة طلبي؟',
          a: 'يمكنك تسجيل الدخول إلى صفحة الحساب لعرض سجل طلباتك، أو استخدام صفحة تتبع الطلب برقم الطلب والبريد الإلكتروني.',
        },
      ]
    : [
        {
          q: 'How are international currencies and pricing determined?',
          a: 'Pricing and supported currencies are localized dynamically via Shopify Markets according to your selected destination country. Final duties and shipping rates are confirmed at Shopify Checkout.',
        },
        {
          q: 'Where is payment processed?',
          a: 'All transactions are processed exclusively through Shopify’s encrypted official Checkout URL. No payment card information is collected or stored on the custom storefront.',
        },
        {
          q: 'How can I track an international shipment?',
          a: 'Sign in to your Client Account to view fulfillment status across your order archive, or visit Track My Order with your order number and email address.',
        },
      ];

  return (
    <main className="max-w-[900px] mx-auto px-6 sm:px-10 py-12 sm:py-16">
      <div className="pb-8 hairline-b">
        <p className="text-[11px] uppercase tracking-[0.18em] text-[#96733A] font-medium">
          {t.pages.faq.kicker}
        </p>
        <h1 className="mt-2 font-display text-3xl sm:text-4xl font-medium text-[#111111]">
          {t.pages.faq.title}
        </h1>
      </div>

      <div className="mt-8 divide-y divide-[#111111]/10">
        {items.map((item, idx) => {
          const open = openIdx === idx;
          return (
            <div key={item.q} className="py-5">
              <button
                type="button"
                onClick={() => setOpenIdx(open ? null : idx)}
                className="w-full flex items-center justify-between gap-4 text-start cursor-pointer"
              >
                <span className="font-display text-lg text-[#111111]">{item.q}</span>
                <ChevronDown
                  className={`w-4 h-4 text-[#6B6862] transition-transform ${open ? 'rotate-180' : ''}`}
                />
              </button>
              {open && <p className="mt-3 text-sm text-[#252525]/80 leading-relaxed">{item.a}</p>}
            </div>
          );
        })}
      </div>
    </main>
  );
}

export function TrackOrderPage() {
  const { locale, t, shopifyStatus } = useStore();
  const [orderNumber, setOrderNumber] = useState('');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [orderData, setOrderData] = useState<{
    name: string;
    createdAt: string;
    financialStatus: string;
    fulfillmentStatus: string;
    total: { amount: string; currencyCode: string };
    tracking: Array<{ company: string | null; number: string | null; url: string | null }>;
  } | null>(null);

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setOrderData(null);
    try {
      const res = await fetch('/api/track-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderNumber, email }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Unable to locate order');
      setOrderData(data.order);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to check order');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="max-w-[800px] mx-auto px-6 sm:px-10 py-12 sm:py-16">
      <div className="pb-8 hairline-b">
        <p className="text-[11px] uppercase tracking-[0.18em] text-[#96733A] font-medium">
          {t.brand.name}
        </p>
        <h1 className="mt-2 font-display text-3xl sm:text-4xl font-medium text-[#111111]">
          {t.trackOrder.title}
        </h1>
        <p className="mt-2 text-sm text-[#6B6862]">{t.trackOrder.subtitle}</p>
      </div>

      {!shopifyStatus.adminConfigured && (
        <div className="mt-8 p-5 hairline-all bg-[#EFECE6] text-sm text-[#252525]">
          {t.trackOrder.demoNotice}
        </div>
      )}

      <form onSubmit={handleTrack} className="mt-8 space-y-4 max-w-md">
        <div>
          <label className="block text-xs text-[#6B6862] mb-1.5">{t.trackOrder.orderNumberLabel}</label>
          <input
            type="text"
            required
            value={orderNumber}
            onChange={(e) => setOrderNumber(e.target.value)}
            placeholder="#1042"
            className="w-full bg-transparent border border-[#111111]/25 px-4 py-2.5 text-sm outline-none focus:border-[#111111]"
          />
        </div>
        <div>
          <label className="block text-xs text-[#6B6862] mb-1.5">{t.trackOrder.emailLabel}</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full bg-transparent border border-[#111111]/25 px-4 py-2.5 text-sm outline-none focus:border-[#111111]"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="px-7 py-3 bg-[#111111] text-[#F8F6F1] text-xs font-semibold uppercase tracking-[0.14em] cursor-pointer"
        >
          {t.trackOrder.submit}
        </button>
      </form>

      {error && (
        <div className="mt-6 p-4 border border-[#96733A] bg-[#EFECE6] text-sm text-[#111111]" role="alert">
          {error}
        </div>
      )}

      {orderData && (
        <div className="mt-8 p-6 hairline-all bg-[#F8F6F1] space-y-3">
          <div className="flex justify-between items-center pb-3 hairline-b">
            <span className="font-mono font-semibold text-base text-[#111111]">{orderData.name}</span>
            <span className="text-xs text-[#6B6862]">{formatDate(orderData.createdAt, locale)}</span>
          </div>
          <p className="text-sm text-[#252525]">
            Fulfillment: <strong>{orderData.fulfillmentStatus}</strong> · Financial: {orderData.financialStatus}
          </p>
          <p className="text-sm font-semibold tabular-nums">
            Total: {formatMoney(orderData.total.amount, orderData.total.currencyCode, locale)}
          </p>
          {orderData.tracking.map((tr, i) => (
            <div key={i} className="pt-2 text-xs text-[#6B6862]">
              {tr.company} · {tr.number}
            </div>
          ))}
        </div>
      )}
    </main>
  );
}

export function PolicyPage({ policyKey }: { policyKey: 'privacy' | 'terms' | 'shipping' | 'returns' }) {
  const { isRtl, t } = useStore();
  const meta = t.pages[policyKey];

  const copyMap = {
    privacy: isRtl
      ? 'تحترم ميزون أوريليا خصوصية العملاء. تُدار بيانات الجلسات والطلبات بشكل آمن عبر بوابة Shopify دون بيع البيانات أو تخزين تفاصيل الدفع في المتصفح. يجب مراجعة هذا النص واعتماده بما يتوافق مع سياسة الخصوصية الرسمية المسجلة في إعدادات متجر Shopify.'
      : 'Maison Aurelia respects client data stewardship. Customer sessions and order records are authenticated directly with Shopify; payment credentials are never collected or stored in the custom storefront. Store owners should review and synchronize this editable template with the store’s official Privacy Policy configured in Shopify Admin.',
    terms: isRtl
      ? 'تخضع كافة المشتريات والأسعار والضرائب لشروط البيع الرسمية المعتمدة في متجر Shopify الخاص بالدار ولوائح الأسواق الدولية المختارة.'
      : 'All purchases, pricing, regional taxes, and order acceptances are governed by the Terms of Service configured in Shopify Admin and applicable regional market regulations. Edit this template to match your legal entity details prior to launch.',
    shipping: isRtl
      ? 'يتم احتساب مناطق الشحن الدولي وأوقات التوصيل التقديرية والرسوم الجمركية حصرياً وفق إعدادات الشحن المفعّلة في Shopify Admin عند صفحة الدفع.'
      : 'International shipping zones, carrier options, and delivery rates are determined strictly by the shipping profiles configured in your Shopify Admin and displayed dynamically at Shopify Checkout. No delivery window or complimentary shipping threshold is guaranteed unless configured in Shopify.',
    returns: isRtl
      ? 'تُدار طلبات الاسترجاع والاستبدال والمبالغ المستردة وفق سياسة الاسترجاع المعتمدة في لوحة تحكم Shopify للمتجر.'
      : 'Return eligibility, inspection periods, and refund processing follow the store Returns & Refunds rules configured in Shopify Admin. Edit this policy text to reflect your exact return window and condition requirements.',
  };

  return (
    <main className="max-w-[850px] mx-auto px-6 sm:px-10 py-12 sm:py-16">
      <div className="pb-8 hairline-b">
        <p className="text-[11px] uppercase tracking-[0.18em] text-[#96733A] font-medium">
          {meta.kicker}
        </p>
        <h1 className="mt-2 font-display text-3xl sm:text-4xl font-medium text-[#111111]">
          {meta.title}
        </h1>
      </div>
      <div className="mt-8 space-y-5 text-base text-[#252525] leading-relaxed">
        <p>{copyMap[policyKey]}</p>
      </div>
    </main>
  );
}
