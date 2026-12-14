import React, { useEffect, useState } from 'react';
import { LogOut, Package, User } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import {
  apiCustomerLogin,
  apiCustomerLogout,
  apiCustomerMe,
  apiCustomerRegister,
  formatDate,
  formatMoney,
} from '../../lib/shopifyApi';
import type { StoreCustomer } from '../../types/shopify';

export function AccountPage() {
  const { locale, t, shopifyStatus, showToast } = useStore();
  const [customer, setCustomer] = useState<StoreCustomer | null>(null);
  const [loading, setLoading] = useState(true);
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [submitting, setSubmitting] = useState(false);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await apiCustomerMe();
        if (active) setCustomer(res.customer);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const result =
        mode === 'login'
          ? await apiCustomerLogin(email, password)
          : await apiCustomerRegister({ email, password, firstName, lastName });
      setCustomer(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = async () => {
    await apiCustomerLogout();
    setCustomer(null);
    showToast(t.account.signOut);
  };

  return (
    <main className="max-w-[1100px] mx-auto px-6 sm:px-10 py-12 sm:py-16">
      <div className="pb-8 hairline-b">
        <p className="text-[11px] uppercase tracking-[0.18em] text-[#96733A] font-medium">
          {t.brand.name}
        </p>
        <h1 className="mt-2 font-display text-3xl sm:text-4xl font-medium text-[#111111]">
          {t.account.title}
        </h1>
        <p className="mt-2 text-sm text-[#6B6862]">{t.account.subtitle}</p>
      </div>

      {!shopifyStatus.configured && (
        <div className="mt-8 p-5 hairline-all bg-[#EFECE6] text-sm text-[#252525]">
          {t.account.demoAuthNotice}
        </div>
      )}

      {loading ? (
        <div className="mt-10 py-12 text-sm text-[#6B6862]">Loading...</div>
      ) : customer ? (
        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <section className="lg:col-span-4 p-6 hairline-all bg-[#F8F6F1] space-y-4">
            <div className="flex items-center gap-3">
              <User className="w-5 h-5 text-[#C6A56B]" />
              <div>
                <h2 className="font-display text-xl text-[#111111]">
                  {[customer.firstName, customer.lastName].filter(Boolean).join(' ') || customer.email}
                </h2>
                <p className="text-xs text-[#6B6862]">{customer.email}</p>
              </div>
            </div>

            {customer.defaultAddress && (
              <div className="pt-4 hairline-t text-xs text-[#6B6862] space-y-1">
                <p>{customer.defaultAddress.address1}</p>
                <p>
                  {[customer.defaultAddress.city, customer.defaultAddress.country]
                    .filter(Boolean)
                    .join(', ')}
                </p>
              </div>
            )}

            <button
              type="button"
              onClick={handleLogout}
              className="mt-4 w-full py-2.5 border border-[#111111]/25 text-xs font-medium uppercase tracking-[0.14em] text-[#111111] hover:bg-[#111111] hover:text-[#F8F6F1] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>{t.account.signOut}</span>
            </button>
          </section>

          <section className="lg:col-span-8">
            <h2 className="font-display text-2xl text-[#111111] mb-6 flex items-center gap-2">
              <Package className="w-5 h-5 text-[#C6A56B]" />
              <span>{t.account.ordersTitle}</span>
            </h2>

            {customer.orders.nodes.length === 0 ? (
              <div className="p-8 hairline-all text-sm text-[#6B6862]">{t.account.noOrders}</div>
            ) : (
              <div className="divide-y divide-[#111111]/10 hairline-all">
                {customer.orders.nodes.map((order) => (
                  <div key={order.id} className="p-5 flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <p className="font-mono text-sm font-medium text-[#111111] tabular-nums">
                        #{order.orderNumber}
                      </p>
                      <p className="text-xs text-[#6B6862] mt-1">
                        {formatDate(order.processedAt, locale)} · {order.fulfillmentStatus}
                      </p>
                    </div>
                    <div className="text-end">
                      <p className="text-sm font-semibold tabular-nums text-[#111111]">
                        {formatMoney(order.totalPrice.amount, order.totalPrice.currencyCode, locale)}
                      </p>
                      <p className="text-xs text-[#6B6862] mt-0.5">{order.financialStatus}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      ) : (
        <div className="mt-10 max-w-md p-8 hairline-all bg-[#F8F6F1]">
          <h2 className="font-display text-2xl text-[#111111]">
            {mode === 'login' ? t.account.signInTitle : t.account.registerTitle}
          </h2>

          {error && (
            <div className="mt-4 p-3 bg-[#EFECE6] border border-[#96733A] text-xs text-[#111111]" role="alert">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {mode === 'register' && (
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-[#6B6862] mb-1.5">{t.account.firstName}</label>
                  <input
                    type="text"
                    required
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    className="w-full bg-transparent border border-[#111111]/25 px-3 py-2.5 text-sm outline-none focus:border-[#111111]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#6B6862] mb-1.5">{t.account.lastName}</label>
                  <input
                    type="text"
                    required
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    className="w-full bg-transparent border border-[#111111]/25 px-3 py-2.5 text-sm outline-none focus:border-[#111111]"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs text-[#6B6862] mb-1.5">{t.account.email}</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-transparent border border-[#111111]/25 px-3 py-2.5 text-sm outline-none focus:border-[#111111]"
              />
            </div>

            <div>
              <label className="block text-xs text-[#6B6862] mb-1.5">{t.account.password}</label>
              <input
                type="password"
                required
                minLength={5}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-transparent border border-[#111111]/25 px-3 py-2.5 text-sm outline-none focus:border-[#111111]"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 bg-[#111111] text-[#F8F6F1] text-xs font-semibold uppercase tracking-[0.14em] hover:bg-[#252525] transition-colors cursor-pointer"
            >
              {mode === 'login' ? t.account.signIn : t.account.register}
            </button>
          </form>

          <button
            type="button"
            onClick={() => {
              setMode(mode === 'login' ? 'register' : 'login');
              setError(null);
            }}
            className="mt-5 text-xs text-[#6B6862] hover:text-[#111111] underline underline-offset-4 cursor-pointer"
          >
            {mode === 'login' ? t.account.switchToRegister : t.account.switchToLogin}
          </button>
        </div>
      )}
    </main>
  );
}
