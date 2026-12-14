import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { DEFAULT_MARKETS, DEMO_COLLECTIONS, DEMO_PRODUCTS } from '../data/demoCatalog';
import {
  apiCartCreate,
  apiCartDiscount,
  apiCartGet,
  apiCartLinesAdd,
  apiCartLinesRemove,
  apiCartLinesUpdate,
  fetchCollections,
  fetchLocalization,
  fetchShopifyStatus,
} from '../lib/shopifyApi';
import { arMessages } from '../messages/ar';
import { enMessages } from '../messages/en';
import type {
  CartLine,
  Locale,
  MarketCountry,
  ProductVariant,
  ShopifyStatus,
  StoreCart,
  StoreCollection,
  StoreProduct,
} from '../types/shopify';

const CART_ID_KEY = 'ma_shopify_cart_id';
const DEMO_CART_KEY = 'ma_demo_cart_v1';
const WISHLIST_KEY = 'ma_wishlist_handles_v1';
const RECENTLY_VIEWED_KEY = 'ma_recently_viewed_v1';
const SEARCH_HISTORY_KEY = 'ma_search_history_v1';
const LOCALE_KEY = 'ma_locale_v1';
const COUNTRY_KEY = 'ma_country_v1';

interface ToastState {
  id: number;
  message: string;
  tone: 'neutral' | 'error';
}

interface StoreContextValue {
  locale: Locale;
  isRtl: boolean;
  t: typeof enMessages;
  setLocale: (next: Locale) => void;
  route: string;
  navigate: (subpath: string) => void;
  country: string;
  setCountry: (iso: string) => void;
  availableMarkets: MarketCountry[];
  activeMarket: MarketCountry;
  shopifyStatus: ShopifyStatus;
  collections: StoreCollection[];
  catalogProducts: StoreProduct[];
  cart: StoreCart;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
  marketModalOpen: boolean;
  setMarketModalOpen: (open: boolean) => void;
  quickViewProduct: StoreProduct | null;
  setQuickViewProduct: (product: StoreProduct | null) => void;
  addToCart: (product: StoreProduct, variant: ProductVariant, quantity?: number) => Promise<void>;
  updateCartLine: (lineId: string, quantity: number) => Promise<void>;
  removeCartLine: (lineId: string) => Promise<void>;
  applyDiscountCode: (code: string) => Promise<void>;
  wishlistHandles: string[];
  toggleWishlist: (handle: string) => void;
  clearWishlist: () => void;
  isWishlisted: (handle: string) => boolean;
  recentlyViewedHandles: string[];
  recordRecentlyViewed: (handle: string) => void;
  searchHistory: string[];
  recordSearchQuery: (q: string) => void;
  toast: ToastState | null;
  showToast: (message: string, tone?: 'neutral' | 'error') => void;
  cartLoading: boolean;
}

const EMPTY_CART: StoreCart = {
  id: 'demo-cart',
  checkoutUrl: null,
  totalQuantity: 0,
  discountCodes: [],
  cost: {
    subtotalAmount: { amount: '0.00', currencyCode: 'USD' },
    totalAmount: { amount: '0.00', currencyCode: 'USD' },
  },
  lines: { nodes: [] },
};

const StoreContext = createContext<StoreContextValue | null>(null);

function parseInitialPath(): { locale: Locale; route: string } {
  const pathname = window.location.pathname || '/';
  const match = pathname.match(/^\/(en|ar)(\/.*)?$/i);
  if (match) {
    return {
      locale: match[1].toLowerCase() === 'ar' ? 'ar' : 'en',
      route: match[2] && match[2].length > 0 ? match[2] : '/',
    };
  }
  const savedLocale = localStorage.getItem(LOCALE_KEY);
  return {
    locale: savedLocale === 'ar' ? 'ar' : 'en',
    route: pathname === '/' ? '/' : pathname,
  };
}

function recalculateDemoCart(lines: CartLine[], discountCodes: Array<{ code: string; applicable: boolean }>): StoreCart {
  const totalQuantity = lines.reduce((sum, line) => sum + line.quantity, 0);
  const subtotal = lines.reduce((sum, line) => sum + Number.parseFloat(line.cost.totalAmount.amount), 0);
  const currencyCode = lines[0]?.merchandise.price.currencyCode || 'USD';
  return {
    id: 'demo-cart',
    checkoutUrl: null,
    totalQuantity,
    discountCodes,
    cost: {
      subtotalAmount: { amount: subtotal.toFixed(2), currencyCode },
      totalAmount: { amount: subtotal.toFixed(2), currencyCode },
    },
    lines: { nodes: lines },
  };
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const initial = useMemo(() => parseInitialPath(), []);
  const [locale, setLocaleState] = useState<Locale>(initial.locale);
  const [route, setRoute] = useState<string>(initial.route);
  const [country, setCountryState] = useState<string>(() => localStorage.getItem(COUNTRY_KEY) || 'US');
  const [availableMarkets, setAvailableMarkets] = useState<MarketCountry[]>(DEFAULT_MARKETS);
  const [shopifyStatus, setShopifyStatus] = useState<ShopifyStatus>({
    configured: false,
    adminConfigured: false,
    apiVersion: '2025-01',
    storeDomainConfigured: false,
  });

  const [collections, setCollections] = useState<StoreCollection[]>(DEMO_COLLECTIONS);
  const [cart, setCart] = useState<StoreCart>(() => {
    try {
      const saved = localStorage.getItem(DEMO_CART_KEY);
      if (saved) return JSON.parse(saved) as StoreCart;
    } catch {
      // ignore invalid storage
    }
    return EMPTY_CART;
  });

  const [wishlistHandles, setWishlistHandles] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(WISHLIST_KEY);
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });

  const [recentlyViewedHandles, setRecentlyViewedHandles] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(RECENTLY_VIEWED_KEY);
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });

  const [searchHistory, setSearchHistory] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(SEARCH_HISTORY_KEY);
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });

  const [cartOpen, setCartOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [marketModalOpen, setMarketModalOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<StoreProduct | null>(null);
  const [cartLoading, setCartLoading] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);

  const isRtl = locale === 'ar';
  const t = isRtl ? arMessages : enMessages;

  const showToast = useCallback((message: string, tone: 'neutral' | 'error' = 'neutral') => {
    const id = Date.now();
    setToast({ id, message, tone });
    setTimeout(() => {
      setToast((prev) => (prev?.id === id ? null : prev));
    }, 3400);
  }, []);

  // Sync HTML lang/dir attributes
  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = isRtl ? 'rtl' : 'ltr';
    localStorage.setItem(LOCALE_KEY, locale);
  }, [locale, isRtl]);

  // Listen to browser popstate
  useEffect(() => {
    const onPopState = () => {
      const parsed = parseInitialPath();
      setLocaleState(parsed.locale);
      setRoute(parsed.route);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback(
    (subpath: string) => {
      const cleanPath = subpath.startsWith('/') ? subpath : `/${subpath}`;
      const targetUrl = `/${locale}${cleanPath === '/' ? '' : cleanPath}`;
      window.history.pushState({}, '', targetUrl);
      setRoute(cleanPath);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [locale],
  );

  const setLocale = useCallback(
    (next: Locale) => {
      setLocaleState(next);
      const cleanRoute = route === '/' ? '' : route;
      window.history.pushState({}, '', `/${next}${cleanRoute}`);
    },
    [route],
  );

  const setCountry = useCallback((iso: string) => {
    const normalized = iso.toUpperCase();
    setCountryState(normalized);
    localStorage.setItem(COUNTRY_KEY, normalized);
  }, []);

  // Load Shopify status, localization, collections, and live cart when configured
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const status = await fetchShopifyStatus();
        if (!active) return;
        setShopifyStatus(status);

        if (status.configured) {
          const [locRes, colRes] = await Promise.all([
            fetchLocalization(country, locale),
            fetchCollections(country, locale),
          ]);
          if (!active) return;
          if (locRes.localization?.availableCountries?.length) {
            setAvailableMarkets(locRes.localization.availableCountries);
          }
          if (colRes.collections.length > 0) {
            setCollections(colRes.collections);
          }

          const storedCartId = localStorage.getItem(CART_ID_KEY);
          if (storedCartId) {
            const liveCart = await apiCartGet(storedCartId, country, locale);
            if (active && liveCart) {
              setCart(liveCart);
            }
          } else if (active) {
            setCart(EMPTY_CART);
          }
        } else {
          setCollections(DEMO_COLLECTIONS);
        }
      } catch {
        // graceful fallback to demo preview mode on network error
      }
    })();

    return () => {
      active = false;
    };
  }, [country, locale]);

  const activeMarket = useMemo(() => {
    return availableMarkets.find((m) => m.isoCode === country) || availableMarkets[0] || DEFAULT_MARKETS[0];
  }, [availableMarkets, country]);

  const addToCart = useCallback(
    async (product: StoreProduct, variant: ProductVariant, quantity = 1) => {
      if (!variant.availableForSale) {
        showToast(t.product.variantUnavailable, 'error');
        return;
      }

      setCartLoading(true);
      try {
        if (shopifyStatus.configured) {
          const existingCartId = localStorage.getItem(CART_ID_KEY);
          let updatedCart: StoreCart;
          if (existingCartId) {
            updatedCart = await apiCartLinesAdd(existingCartId, country, locale, [
              { merchandiseId: variant.id, quantity },
            ]);
          } else {
            updatedCart = await apiCartCreate(country, locale, [
              { merchandiseId: variant.id, quantity },
            ]);
            localStorage.setItem(CART_ID_KEY, updatedCart.id);
          }
          setCart(updatedCart);
          setCartOpen(true);
          showToast(t.shop.addedToBag);
        } else {
          // Demo Preview Mode cart state
          setCart((prev) => {
            const existingIdx = prev.lines.nodes.findIndex((l) => l.merchandise.id === variant.id);
            const nextLines = [...prev.lines.nodes];
            const unitPrice = Number.parseFloat(variant.price.amount);

            if (existingIdx > -1) {
              const current = nextLines[existingIdx];
              const nextQty = Math.min(50, current.quantity + quantity);
              nextLines[existingIdx] = {
                ...current,
                quantity: nextQty,
                cost: {
                  totalAmount: {
                    amount: (unitPrice * nextQty).toFixed(2),
                    currencyCode: variant.price.currencyCode,
                  },
                },
              };
            } else {
              nextLines.push({
                id: `demo-line-${variant.id}`,
                quantity,
                cost: {
                  totalAmount: {
                    amount: (unitPrice * quantity).toFixed(2),
                    currencyCode: variant.price.currencyCode,
                  },
                },
                merchandise: {
                  id: variant.id,
                  title: variant.title,
                  availableForSale: variant.availableForSale,
                  price: variant.price,
                  image: product.featuredImage,
                  selectedOptions: variant.selectedOptions,
                  product: {
                    id: product.id,
                    handle: product.handle,
                    title: product.title,
                    titleAr: product.titleAr,
                    vendor: product.vendor,
                  },
                },
              });
            }
            const nextCart = recalculateDemoCart(nextLines, prev.discountCodes);
            localStorage.setItem(DEMO_CART_KEY, JSON.stringify(nextCart));
            return nextCart;
          });
          setCartOpen(true);
          showToast(t.shop.addedToBag);
        }
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Unable to add item to bag', 'error');
      } finally {
        setCartLoading(false);
      }
    },
    [country, locale, shopifyStatus.configured, showToast, t.product.variantUnavailable, t.shop.addedToBag],
  );

  const updateCartLine = useCallback(
    async (lineId: string, quantity: number) => {
      setCartLoading(true);
      try {
        if (shopifyStatus.configured) {
          const cartId = localStorage.getItem(CART_ID_KEY);
          if (!cartId) return;
          const updated =
            quantity <= 0
              ? await apiCartLinesRemove(cartId, country, locale, [lineId])
              : await apiCartLinesUpdate(cartId, country, locale, [{ id: lineId, quantity }]);
          setCart(updated);
        } else {
          setCart((prev) => {
            const nextLines =
              quantity <= 0
                ? prev.lines.nodes.filter((l) => l.id !== lineId)
                : prev.lines.nodes.map((l) => {
                    if (l.id !== lineId) return l;
                    const unit = Number.parseFloat(l.merchandise.price.amount);
                    return {
                      ...l,
                      quantity,
                      cost: {
                        totalAmount: {
                          amount: (unit * quantity).toFixed(2),
                          currencyCode: l.merchandise.price.currencyCode,
                        },
                      },
                    };
                  });
            const nextCart = recalculateDemoCart(nextLines, prev.discountCodes);
            localStorage.setItem(DEMO_CART_KEY, JSON.stringify(nextCart));
            return nextCart;
          });
        }
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Unable to update cart', 'error');
      } finally {
        setCartLoading(false);
      }
    },
    [country, locale, shopifyStatus.configured, showToast],
  );

  const removeCartLine = useCallback(
    async (lineId: string) => {
      await updateCartLine(lineId, 0);
    },
    [updateCartLine],
  );

  const applyDiscountCode = useCallback(
    async (code: string) => {
      const trimmed = code.trim();
      if (!trimmed) return;
      if (shopifyStatus.configured) {
        const cartId = localStorage.getItem(CART_ID_KEY);
        if (!cartId) return;
        setCartLoading(true);
        try {
          const updated = await apiCartDiscount(cartId, country, locale, [trimmed]);
          setCart(updated);
          showToast(t.cart.discountApplied);
        } catch (err) {
          showToast(err instanceof Error ? err.message : 'Invalid discount code', 'error');
        } finally {
          setCartLoading(false);
        }
      } else {
        showToast(t.cart.demoCheckoutNote, 'neutral');
      }
    },
    [country, locale, shopifyStatus.configured, showToast, t.cart.demoCheckoutNote, t.cart.discountApplied],
  );

  const toggleWishlist = useCallback((handle: string) => {
    setWishlistHandles((prev) => {
      const next = prev.includes(handle) ? prev.filter((h) => h !== handle) : [handle, ...prev];
      localStorage.setItem(WISHLIST_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const clearWishlist = useCallback(() => {
    setWishlistHandles([]);
    localStorage.setItem(WISHLIST_KEY, JSON.stringify([]));
  }, []);

  const isWishlisted = useCallback((handle: string) => wishlistHandles.includes(handle), [wishlistHandles]);

  const recordRecentlyViewed = useCallback((handle: string) => {
    setRecentlyViewedHandles((prev) => {
      const next = [handle, ...prev.filter((h) => h !== handle)].slice(0, 8);
      localStorage.setItem(RECENTLY_VIEWED_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const recordSearchQuery = useCallback((q: string) => {
    const trimmed = q.trim();
    if (!trimmed) return;
    setSearchHistory((prev) => {
      const next = [trimmed, ...prev.filter((item) => item.toLowerCase() !== trimmed.toLowerCase())].slice(0, 6);
      localStorage.setItem(SEARCH_HISTORY_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const value: StoreContextValue = {
    locale,
    isRtl,
    t,
    setLocale,
    route,
    navigate,
    country,
    setCountry,
    availableMarkets,
    activeMarket,
    shopifyStatus,
    collections,
    catalogProducts: DEMO_PRODUCTS,
    cart,
    cartOpen,
    setCartOpen,
    searchOpen,
    setSearchOpen,
    marketModalOpen,
    setMarketModalOpen,
    quickViewProduct,
    setQuickViewProduct,
    addToCart,
    updateCartLine,
    removeCartLine,
    applyDiscountCode,
    wishlistHandles,
    toggleWishlist,
    clearWishlist,
    isWishlisted,
    recentlyViewedHandles,
    recordRecentlyViewed,
    searchHistory,
    recordSearchQuery,
    toast,
    showToast,
    cartLoading,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
