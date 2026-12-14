import type {
  Locale,
  MarketCountry,
  ShopifyStatus,
  SortKey,
  StoreCart,
  StoreCollection,
  StoreCustomer,
  StoreProduct,
} from '../types/shopify';

export function formatMoney(amount: string | number, currencyCode = 'USD', locale: Locale = 'en'): string {
  const num = typeof amount === 'string' ? Number.parseFloat(amount) : amount;
  if (Number.isNaN(num)) return `${currencyCode} 0.00`;
  try {
    return new Intl.NumberFormat(locale === 'ar' ? 'ar-AE' : 'en-US', {
      style: 'currency',
      currency: currencyCode,
      minimumFractionDigits: num % 1 === 0 ? 0 : 2,
      maximumFractionDigits: 2,
    }).format(num);
  } catch {
    return `${currencyCode} ${num.toFixed(2)}`;
  }
}

export function formatDate(isoDate: string, locale: Locale = 'en'): string {
  try {
    return new Intl.DateTimeFormat(locale === 'ar' ? 'ar-AE' : 'en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }).format(new Date(isoDate));
  } catch {
    return isoDate;
  }
}

export async function fetchShopifyStatus(): Promise<ShopifyStatus> {
  const res = await fetch('/api/shopify/status');
  if (!res.ok) throw new Error('Unable to verify Shopify status');
  return res.json();
}

export async function fetchLocalization(country: string, language: Locale): Promise<{
  configured: boolean;
  localization: {
    country: MarketCountry;
    availableCountries: MarketCountry[];
  } | null;
}> {
  const res = await fetch(
    `/api/shopify/localization?country=${encodeURIComponent(country)}&language=${language.toUpperCase()}`,
  );
  if (!res.ok) throw new Error('Failed to fetch Shopify localization');
  return res.json();
}

export async function fetchCollections(country: string, language: Locale): Promise<{
  configured: boolean;
  collections: StoreCollection[];
}> {
  const res = await fetch(
    `/api/shopify/collections?country=${encodeURIComponent(country)}&language=${language.toUpperCase()}`,
  );
  if (!res.ok) throw new Error('Failed to fetch collections');
  return res.json();
}

export async function fetchProducts(params: {
  country: string;
  language: Locale;
  collection?: string;
  query?: string;
  sort?: SortKey;
  after?: string | null;
  first?: number;
}): Promise<{
  configured: boolean;
  products: StoreProduct[];
  pageInfo: { hasNextPage: boolean; endCursor: string | null };
}> {
  const qs = new URLSearchParams();
  qs.set('country', params.country);
  qs.set('language', params.language.toUpperCase());
  if (params.collection) qs.set('collection', params.collection);
  if (params.query) qs.set('query', params.query);
  if (params.sort) qs.set('sort', params.sort);
  if (params.after) qs.set('after', params.after);
  if (params.first) qs.set('first', String(params.first));

  const res = await fetch(`/api/shopify/products?${qs.toString()}`);
  if (!res.ok) throw new Error('Failed to fetch products');
  return res.json();
}

export async function fetchProductByHandle(
  handle: string,
  country: string,
  language: Locale,
): Promise<{
  configured: boolean;
  product: StoreProduct | null;
  recommendations: StoreProduct[];
}> {
  const res = await fetch(
    `/api/shopify/products/${encodeURIComponent(handle)}?country=${encodeURIComponent(country)}&language=${language.toUpperCase()}`,
  );
  if (!res.ok) throw new Error('Failed to fetch product details');
  return res.json();
}

export async function fetchPredictiveSearch(
  q: string,
  country: string,
  language: Locale,
): Promise<{
  configured: boolean;
  products: StoreProduct[];
  collections: StoreCollection[];
}> {
  const res = await fetch(
    `/api/shopify/search?q=${encodeURIComponent(q)}&country=${encodeURIComponent(country)}&language=${language.toUpperCase()}`,
  );
  if (!res.ok) throw new Error('Search request failed');
  return res.json();
}

export async function apiCartCreate(
  country: string,
  language: Locale,
  lines: Array<{ merchandiseId: string; quantity: number }>,
): Promise<StoreCart> {
  const res = await fetch('/api/shopify/cart/create', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ country, language: language.toUpperCase(), lines }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Unable to create cart');
  return data.cart;
}

export async function apiCartGet(cartId: string, country: string, language: Locale): Promise<StoreCart | null> {
  const res = await fetch(
    `/api/shopify/cart?cartId=${encodeURIComponent(cartId)}&country=${encodeURIComponent(country)}&language=${language.toUpperCase()}`,
  );
  if (!res.ok) return null;
  const data = await res.json();
  return data.cart ?? null;
}

export async function apiCartLinesAdd(
  cartId: string,
  country: string,
  language: Locale,
  lines: Array<{ merchandiseId: string; quantity: number }>,
): Promise<StoreCart> {
  const res = await fetch('/api/shopify/cart/lines-add', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ cartId, country, language: language.toUpperCase(), lines }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Unable to add item to bag');
  return data.cart;
}

export async function apiCartLinesUpdate(
  cartId: string,
  country: string,
  language: Locale,
  lines: Array<{ id: string; quantity: number }>,
): Promise<StoreCart> {
  const res = await fetch('/api/shopify/cart/lines-update', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ cartId, country, language: language.toUpperCase(), lines }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Unable to update bag quantity');
  return data.cart;
}

export async function apiCartLinesRemove(
  cartId: string,
  country: string,
  language: Locale,
  lineIds: string[],
): Promise<StoreCart> {
  const res = await fetch('/api/shopify/cart/lines-remove', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ cartId, country, language: language.toUpperCase(), lineIds }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Unable to remove bag item');
  return data.cart;
}

export async function apiCartDiscount(
  cartId: string,
  country: string,
  language: Locale,
  discountCodes: string[],
): Promise<StoreCart> {
  const res = await fetch('/api/shopify/cart/discount', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ cartId, country, language: language.toUpperCase(), discountCodes }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Unable to apply discount code');
  return data.cart;
}

export async function apiCustomerMe(): Promise<{ configured: boolean; customer: StoreCustomer | null }> {
  const res = await fetch('/api/shopify/customer/me');
  if (!res.ok) return { configured: false, customer: null };
  return res.json();
}

export async function apiCustomerLogin(email: string, password: string): Promise<StoreCustomer | null> {
  const res = await fetch('/api/shopify/customer/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Invalid credentials');
  return data.customer ?? null;
}

export async function apiCustomerRegister(payload: {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
}): Promise<StoreCustomer | null> {
  const res = await fetch('/api/shopify/customer/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Registration failed');
  return data.customer ?? null;
}

export async function apiCustomerLogout(): Promise<void> {
  await fetch('/api/shopify/customer/logout', { method: 'POST' });
}
