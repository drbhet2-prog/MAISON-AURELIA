import React, { useEffect } from 'react';
import { CartDrawer } from './components/cart/CartDrawer';
import { CartPage } from './components/cart/CartPage';
import { AccountPage } from './components/customer/AccountPage';
import { WishlistPage } from './components/customer/WishlistPage';
import { HomePage } from './components/home/HomePage';
import { Footer } from './components/layout/Footer';
import { Header } from './components/layout/Header';
import { MarketModal } from './components/navigation/MarketModal';
import { SearchOverlay } from './components/navigation/SearchOverlay';
import {
  AboutPage,
  ContactPage,
  FaqPage,
  PolicyPage,
  TrackOrderPage,
} from './components/pages/EditorialPages';
import { CollectionsDirectoryPage } from './components/products/CollectionsDirectoryPage';
import { ProductDetailsPage } from './components/products/ProductDetailsPage';
import { QuickViewModal } from './components/products/QuickViewModal';
import { SearchResultsPage } from './components/products/SearchResultsPage';
import { ShopPage } from './components/products/ShopPage';
import { StoreProvider, useStore } from './context/StoreContext';

function StorefrontShell() {
  const { route, t, toast, locale } = useStore();

  // Dynamic route-aware document title for SEO
  useEffect(() => {
    const clean = route.split('?')[0];
    if (clean === '/') {
      document.title = `${t.brand.name} — ${t.brand.tagline}`;
    } else if (clean === '/shop') {
      document.title = `${t.shop.title} — ${t.brand.name}`;
    } else if (clean === '/collections') {
      document.title = `${t.nav.collections} — ${t.brand.name}`;
    } else if (clean === '/cart') {
      document.title = `${t.cart.title} — ${t.brand.name}`;
    } else if (clean === '/wishlist') {
      document.title = `${t.wishlist.title} — ${t.brand.name}`;
    } else if (clean === '/account') {
      document.title = `${t.account.title} — ${t.brand.name}`;
    } else if (clean === '/about') {
      document.title = `${t.pages.about.title} — ${t.brand.name}`;
    } else if (clean === '/contact') {
      document.title = `${t.pages.contact.title} — ${t.brand.name}`;
    } else if (clean === '/faq') {
      document.title = `${t.pages.faq.title} — ${t.brand.name}`;
    } else if (clean === '/track-order') {
      document.title = `${t.trackOrder.title} — ${t.brand.name}`;
    }
  }, [locale, route, t]);

  const renderPage = () => {
    const [pathOnly, searchPart] = route.split('?');
    if (pathOnly === '/' || pathOnly === '') {
      return <HomePage />;
    }
    if (pathOnly === '/shop') {
      return <ShopPage />;
    }
    if (pathOnly === '/collections') {
      return <CollectionsDirectoryPage />;
    }
    if (pathOnly === '/cart') {
      return <CartPage />;
    }
    if (pathOnly.startsWith('/collections/')) {
      const handle = pathOnly.replace('/collections/', '').split('/')[0];
      return <ShopPage collectionHandle={handle} />;
    }
    if (pathOnly.startsWith('/products/')) {
      const handle = pathOnly.replace('/products/', '').split('/')[0];
      return <ProductDetailsPage handle={handle} />;
    }
    if (pathOnly === '/search') {
      const params = new URLSearchParams(searchPart || window.location.search);
      return <SearchResultsPage queryString={params.get('q') || ''} />;
    }
    if (pathOnly === '/wishlist') {
      return <WishlistPage />;
    }
    if (pathOnly === '/account') {
      return <AccountPage />;
    }
    if (pathOnly === '/about') {
      return <AboutPage />;
    }
    if (pathOnly === '/contact') {
      return <ContactPage />;
    }
    if (pathOnly === '/faq') {
      return <FaqPage />;
    }
    if (pathOnly === '/track-order') {
      return <TrackOrderPage />;
    }
    if (pathOnly === '/policies/privacy') {
      return <PolicyPage policyKey="privacy" />;
    }
    if (pathOnly === '/policies/terms') {
      return <PolicyPage policyKey="terms" />;
    }
    if (pathOnly === '/policies/shipping') {
      return <PolicyPage policyKey="shipping" />;
    }
    if (pathOnly === '/policies/returns') {
      return <PolicyPage policyKey="returns" />;
    }
    return <HomePage />;
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F6F1] text-[#252525]">
      <Header />
      <div className="flex-1">{renderPage()}</div>
      <Footer />

      <CartDrawer />
      <SearchOverlay />
      <MarketModal />
      <QuickViewModal />

      {toast && (
        <div
          role="status"
          className={`fixed bottom-6 end-6 z-50 px-5 py-3 text-xs font-medium shadow-xl border ${
            toast.tone === 'error'
              ? 'bg-[#111111] text-[#C6A56B] border-[#C6A56B]'
              : 'bg-[#111111] text-[#F8F6F1] border-[#C6A56B]/40'
          }`}
        >
          {toast.message}
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <StorefrontShell />
    </StoreProvider>
  );
}
