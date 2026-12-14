import 'dotenv/config';
import express from 'express';
import rateLimit from 'express-rate-limit';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  ADMIN_QUERIES,
  STOREFRONT_QUERIES,
  adminFetch,
  getShopifyStatus,
  storefrontFetch,
} from './server/shopify.ts';
import {
  cartCreateSchema,
  cartDiscountSchema,
  cartLinesAddSchema,
  cartLinesRemoveSchema,
  cartLinesUpdateSchema,
  contactSchema,
  customerLoginSchema,
  customerRegisterSchema,
  newsletterSchema,
  productsQuerySchema,
  searchQuerySchema,
  trackOrderSchema,
} from './server/validation.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const CUSTOMER_COOKIE_NAME = 'ma_customer_token';

function parseCookies(cookieHeader: string | undefined): Record<string, string> {
  if (!cookieHeader) return {};
  const result: Record<string, string> = {};
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx > -1) {
      const key = part.slice(0, idx).trim();
      const val = decodeURIComponent(part.slice(idx + 1).trim());
      result[key] = val;
    }
  }
  return result;
}

function setCustomerSessionCookie(res: express.Response, token: string, expiresAt?: string) {
  const maxAgeSeconds = expiresAt
    ? Math.max(60, Math.floor((new Date(expiresAt).getTime() - Date.now()) / 1000))
    : 60 * 60 * 24 * 14;
  res.setHeader(
    'Set-Cookie',
    `${CUSTOMER_COOKIE_NAME}=${encodeURIComponent(token)}; Path=/; Max-Age=${maxAgeSeconds}; HttpOnly; Secure; SameSite=None; Partitioned`,
  );
}

function clearCustomerSessionCookie(res: express.Response) {
  res.setHeader(
    'Set-Cookie',
    `${CUSTOMER_COOKIE_NAME}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=None; Partitioned`,
  );
}

async function createServer() {
  const app = express();
  const isProd = process.env.NODE_ENV === 'production';

  app.set('trust proxy', 1);
  app.use(express.json({ limit: '100kb' }));

  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  const apiLimiter = rateLimit({
    windowMs: 60 * 1000,
    max: 120,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Too many requests. Please try again shortly.' },
  });

  app.use('/api', apiLimiter);

  // SEO: dynamic robots.txt & sitemap.xml
  app.get('/robots.txt', (req, res) => {
    const baseUrl =
      process.env.NEXT_PUBLIC_SITE_URL ||
      process.env.APP_URL ||
      `${req.protocol}://${req.get('host')}`;
    res.type('text/plain').send(
      `User-agent: *\nAllow: /\nDisallow: /api/\nSitemap: ${baseUrl.replace(/\/$/, '')}/sitemap.xml\n`,
    );
  });

  app.get('/sitemap.xml', (req, res) => {
    const baseUrl = (
      process.env.NEXT_PUBLIC_SITE_URL ||
      process.env.APP_URL ||
      `${req.protocol}://${req.get('host')}`
    ).replace(/\/$/, '');
    const routes = [
      '',
      '/shop',
      '/collections',
      '/wishlist',
      '/account',
      '/about',
      '/contact',
      '/faq',
      '/track-order',
      '/policies/privacy',
      '/policies/terms',
      '/policies/shipping',
      '/policies/returns',
    ];
    const urls = ['en', 'ar'].flatMap((lang) =>
      routes.map(
        (route) => `
  <url>
    <loc>${baseUrl}/${lang}${route}</loc>
    <xhtml:link rel="alternate" hreflang="en" href="${baseUrl}/en${route}" />
    <xhtml:link rel="alternate" hreflang="ar" href="${baseUrl}/ar${route}" />
    <changefreq>weekly</changefreq>
  </url>`,
      ),
    );

    res
      .type('application/xml')
      .send(
        `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">${urls.join('')}\n</urlset>`,
      );
  });

  // Shopify integration status
  app.get('/api/shopify/status', (_req, res) => {
    res.json(getShopifyStatus());
  });

  // Live connection verification (no secret values exposed)
  app.get('/api/shopify/health', async (_req, res) => {
    const status = getShopifyStatus();
    if (!status.configured) {
      return res.json({
        connected: false,
        storeDomain: status.storeDomain,
        reason: 'Missing SHOPIFY_STOREFRONT_ACCESS_TOKEN in server environment secrets.',
      });
    }
    const probe = await storefrontFetch<{
      shop: { name: string; primaryDomain: { url: string } };
      collections: { nodes: Array<{ id: string }> };
      products: { nodes: Array<{ id: string }> };
    }>(`
      query StoreHealth {
        shop {
          name
          primaryDomain {
            url
          }
        }
        collections(first: 10) {
          nodes { id }
        }
        products(first: 10) {
          nodes { id }
        }
      }
    `);
    if (probe.errors || !probe.data?.shop) {
      return res.status(502).json({
        connected: false,
        storeDomain: status.storeDomain,
        reason: probe.errors?.[0] || 'Unable to verify Shopify Storefront API response.',
      });
    }
    return res.json({
      connected: true,
      storeDomain: status.storeDomain,
      shopName: probe.data.shop.name,
      primaryDomain: probe.data.shop.primaryDomain.url,
      collectionsSampleCount: probe.data.collections.nodes.length,
      productsSampleCount: probe.data.products.nodes.length,
    });
  });

  // Shopify localization (Markets)
  app.get('/api/shopify/localization', async (req, res) => {
    const country = typeof req.query.country === 'string' ? req.query.country.toUpperCase() : 'US';
    const language = typeof req.query.language === 'string' && req.query.language.toUpperCase() === 'AR' ? 'AR' : 'EN';
    const result = await storefrontFetch<{ localization: unknown }>(STOREFRONT_QUERIES.LOCALIZATION, {
      country,
      language,
    });
    if (!result.configured) {
      return res.json({ configured: false, localization: null });
    }
    if (result.errors) {
      return res.status(502).json({ configured: true, error: result.errors[0] });
    }
    return res.json({ configured: true, localization: result.data?.localization ?? null });
  });

  // Shopify collections
  app.get('/api/shopify/collections', async (req, res) => {
    const country = typeof req.query.country === 'string' ? req.query.country.toUpperCase() : 'US';
    const language = typeof req.query.language === 'string' && req.query.language.toUpperCase() === 'AR' ? 'AR' : 'EN';
    const result = await storefrontFetch<{ collections: { nodes: unknown[] } }>(STOREFRONT_QUERIES.COLLECTIONS, {
      country,
      language,
    });
    if (!result.configured) {
      return res.json({ configured: false, collections: [] });
    }
    if (result.errors) {
      return res.status(502).json({ configured: true, error: result.errors[0] });
    }
    return res.json({ configured: true, collections: result.data?.collections?.nodes ?? [] });
  });

  // Shopify products listing / collection filter
  app.get('/api/shopify/products', async (req, res) => {
    const parsed = productsQuerySchema.safeParse(req.query);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid query parameters', details: parsed.error.flatten() });
    }

    const { country, language, collection, query, sort, after, first } = parsed.data;
    const status = getShopifyStatus();
    if (!status.configured) {
      return res.json({ configured: false, products: [], pageInfo: { hasNextPage: false, endCursor: null } });
    }

    if (collection && collection !== 'all') {
      const collectionSortMap: Record<string, { sortKey: string; reverse: boolean }> = {
        FEATURED: { sortKey: 'COLLECTION_DEFAULT', reverse: false },
        NEWEST: { sortKey: 'CREATED', reverse: true },
        BEST_SELLING: { sortKey: 'BEST_SELLING', reverse: false },
        PRICE_ASC: { sortKey: 'PRICE', reverse: false },
        PRICE_DESC: { sortKey: 'PRICE', reverse: true },
      };
      const sortCfg = collectionSortMap[sort] || collectionSortMap.FEATURED;
      const fullQuery = `${STOREFRONT_QUERIES.PRODUCT_CARD_FRAGMENT}\n${STOREFRONT_QUERIES.COLLECTION_PRODUCTS}`;
      const result = await storefrontFetch<{
        collection: { products: { nodes: unknown[]; pageInfo: unknown } } | null;
      }>(fullQuery, {
        country,
        language,
        handle: collection,
        first,
        after: after || null,
        sortKey: sortCfg.sortKey,
        reverse: sortCfg.reverse,
      });

      if (result.errors) {
        return res.status(502).json({ configured: true, error: result.errors[0] });
      }

      return res.json({
        configured: true,
        products: result.data?.collection?.products?.nodes ?? [],
        pageInfo: result.data?.collection?.products?.pageInfo ?? { hasNextPage: false, endCursor: null },
      });
    }

    const productSortMap: Record<string, { sortKey: string; reverse: boolean }> = {
      FEATURED: { sortKey: 'RELEVANCE', reverse: false },
      NEWEST: { sortKey: 'CREATED_AT', reverse: true },
      BEST_SELLING: { sortKey: 'BEST_SELLING', reverse: false },
      PRICE_ASC: { sortKey: 'PRICE', reverse: false },
      PRICE_DESC: { sortKey: 'PRICE', reverse: true },
    };
    const sortCfg = productSortMap[sort] || productSortMap.FEATURED;
    const fullQuery = `${STOREFRONT_QUERIES.PRODUCT_CARD_FRAGMENT}\n${STOREFRONT_QUERIES.PRODUCTS}`;
    const result = await storefrontFetch<{
      products: { nodes: unknown[]; pageInfo: unknown };
    }>(fullQuery, {
      country,
      language,
      first,
      after: after || null,
      query: query || null,
      sortKey: sortCfg.sortKey,
      reverse: sortCfg.reverse,
    });

    if (result.errors) {
      return res.status(502).json({ configured: true, error: result.errors[0] });
    }

    return res.json({
      configured: true,
      products: result.data?.products?.nodes ?? [],
      pageInfo: result.data?.products?.pageInfo ?? { hasNextPage: false, endCursor: null },
    });
  });

  // Single product by handle + recommendations
  app.get('/api/shopify/products/:handle', async (req, res) => {
    const handle = req.params.handle;
    if (!handle || handle.length > 160) {
      return res.status(400).json({ error: 'Invalid product handle' });
    }
    const country = typeof req.query.country === 'string' ? req.query.country.toUpperCase() : 'US';
    const language = typeof req.query.language === 'string' && req.query.language.toUpperCase() === 'AR' ? 'AR' : 'EN';

    const status = getShopifyStatus();
    if (!status.configured) {
      return res.json({ configured: false, product: null, recommendations: [] });
    }

    const fullQuery = `${STOREFRONT_QUERIES.PRODUCT_CARD_FRAGMENT}\n${STOREFRONT_QUERIES.PRODUCT_BY_HANDLE}`;
    const result = await storefrontFetch<{ product: { id: string } | null }>(fullQuery, {
      country,
      language,
      handle,
    });

    if (result.errors) {
      return res.status(502).json({ configured: true, error: result.errors[0] });
    }

    const product = result.data?.product ?? null;
    let recommendations: unknown[] = [];

    if (product?.id) {
      const recQuery = `${STOREFRONT_QUERIES.PRODUCT_CARD_FRAGMENT}\n${STOREFRONT_QUERIES.PRODUCT_RECOMMENDATIONS}`;
      const recResult = await storefrontFetch<{ productRecommendations: unknown[] }>(recQuery, {
        country,
        language,
        productId: product.id,
      });
      recommendations = recResult.data?.productRecommendations ?? [];
    }

    return res.json({ configured: true, product, recommendations });
  });

  // Predictive search
  app.get('/api/shopify/search', async (req, res) => {
    const parsed = searchQuerySchema.safeParse(req.query);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid search query' });
    }
    const status = getShopifyStatus();
    if (!status.configured) {
      return res.json({ configured: false, products: [], collections: [] });
    }

    const fullQuery = `${STOREFRONT_QUERIES.PRODUCT_CARD_FRAGMENT}\n${STOREFRONT_QUERIES.PREDICTIVE_SEARCH}`;
    const result = await storefrontFetch<{
      predictiveSearch: { products: unknown[]; collections: unknown[] };
    }>(fullQuery, {
      query: parsed.data.q,
      country: parsed.data.country || 'US',
      language: parsed.data.language || 'EN',
    });

    if (result.errors) {
      return res.status(502).json({ configured: true, error: result.errors[0] });
    }

    return res.json({
      configured: true,
      products: result.data?.predictiveSearch?.products ?? [],
      collections: result.data?.predictiveSearch?.collections ?? [],
    });
  });

  // Shopify Cart API endpoints
  app.post('/api/shopify/cart/create', async (req, res) => {
    const parsed = cartCreateSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid cart input' });
    }
    const status = getShopifyStatus();
    if (!status.configured) {
      return res.status(503).json({ configured: false, error: 'Shopify credentials are not configured' });
    }

    const mutation = `${STOREFRONT_QUERIES.CART_FRAGMENT}\n${STOREFRONT_QUERIES.CART_CREATE}`;
    const result = await storefrontFetch<{
      cartCreate: { cart: unknown; userErrors: Array<{ message: string }> };
    }>(mutation, {
      country: parsed.data.country || 'US',
      language: parsed.data.language || 'EN',
      input: {
        lines: parsed.data.lines,
        buyerIdentity: {
          countryCode: parsed.data.country || 'US',
        },
      },
    });

    if (result.errors) {
      return res.status(502).json({ error: result.errors[0] });
    }
    if (result.data?.cartCreate?.userErrors?.length) {
      return res.status(400).json({ error: result.data.cartCreate.userErrors[0].message });
    }
    return res.json({ configured: true, cart: result.data?.cartCreate?.cart ?? null });
  });

  app.get('/api/shopify/cart', async (req, res) => {
    const cartId = typeof req.query.cartId === 'string' ? req.query.cartId : '';
    if (!cartId) {
      return res.status(400).json({ error: 'cartId is required' });
    }
    const country = typeof req.query.country === 'string' ? req.query.country.toUpperCase() : 'US';
    const language = typeof req.query.language === 'string' && req.query.language.toUpperCase() === 'AR' ? 'AR' : 'EN';
    const status = getShopifyStatus();
    if (!status.configured) {
      return res.json({ configured: false, cart: null });
    }

    const query = `${STOREFRONT_QUERIES.CART_FRAGMENT}\n${STOREFRONT_QUERIES.CART_GET}`;
    const result = await storefrontFetch<{ cart: unknown }>(query, { cartId, country, language });
    if (result.errors) {
      return res.status(502).json({ error: result.errors[0] });
    }
    return res.json({ configured: true, cart: result.data?.cart ?? null });
  });

  app.post('/api/shopify/cart/lines-add', async (req, res) => {
    const parsed = cartLinesAddSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid cart lines input' });
    }
    const mutation = `${STOREFRONT_QUERIES.CART_FRAGMENT}\n${STOREFRONT_QUERIES.CART_LINES_ADD}`;
    const result = await storefrontFetch<{
      cartLinesAdd: { cart: unknown; userErrors: Array<{ message: string }> };
    }>(mutation, {
      cartId: parsed.data.cartId,
      lines: parsed.data.lines,
      country: parsed.data.country || 'US',
      language: parsed.data.language || 'EN',
    });
    if (result.errors) return res.status(502).json({ error: result.errors[0] });
    if (result.data?.cartLinesAdd?.userErrors?.length) {
      return res.status(400).json({ error: result.data.cartLinesAdd.userErrors[0].message });
    }
    return res.json({ configured: true, cart: result.data?.cartLinesAdd?.cart ?? null });
  });

  app.post('/api/shopify/cart/lines-update', async (req, res) => {
    const parsed = cartLinesUpdateSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid cart update input' });
    }
    const mutation = `${STOREFRONT_QUERIES.CART_FRAGMENT}\n${STOREFRONT_QUERIES.CART_LINES_UPDATE}`;
    const result = await storefrontFetch<{
      cartLinesUpdate: { cart: unknown; userErrors: Array<{ message: string }> };
    }>(mutation, {
      cartId: parsed.data.cartId,
      lines: parsed.data.lines,
      country: parsed.data.country || 'US',
      language: parsed.data.language || 'EN',
    });
    if (result.errors) return res.status(502).json({ error: result.errors[0] });
    if (result.data?.cartLinesUpdate?.userErrors?.length) {
      return res.status(400).json({ error: result.data.cartLinesUpdate.userErrors[0].message });
    }
    return res.json({ configured: true, cart: result.data?.cartLinesUpdate?.cart ?? null });
  });

  app.post('/api/shopify/cart/lines-remove', async (req, res) => {
    const parsed = cartLinesRemoveSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid cart removal input' });
    }
    const mutation = `${STOREFRONT_QUERIES.CART_FRAGMENT}\n${STOREFRONT_QUERIES.CART_LINES_REMOVE}`;
    const result = await storefrontFetch<{
      cartLinesRemove: { cart: unknown; userErrors: Array<{ message: string }> };
    }>(mutation, {
      cartId: parsed.data.cartId,
      lineIds: parsed.data.lineIds,
      country: parsed.data.country || 'US',
      language: parsed.data.language || 'EN',
    });
    if (result.errors) return res.status(502).json({ error: result.errors[0] });
    if (result.data?.cartLinesRemove?.userErrors?.length) {
      return res.status(400).json({ error: result.data.cartLinesRemove.userErrors[0].message });
    }
    return res.json({ configured: true, cart: result.data?.cartLinesRemove?.cart ?? null });
  });

  app.post('/api/shopify/cart/discount', async (req, res) => {
    const parsed = cartDiscountSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid discount code input' });
    }
    const mutation = `${STOREFRONT_QUERIES.CART_FRAGMENT}\n${STOREFRONT_QUERIES.CART_DISCOUNT_UPDATE}`;
    const result = await storefrontFetch<{
      cartDiscountCodesUpdate: { cart: unknown; userErrors: Array<{ message: string }> };
    }>(mutation, {
      cartId: parsed.data.cartId,
      discountCodes: parsed.data.discountCodes,
      country: parsed.data.country || 'US',
      language: parsed.data.language || 'EN',
    });
    if (result.errors) return res.status(502).json({ error: result.errors[0] });
    if (result.data?.cartDiscountCodesUpdate?.userErrors?.length) {
      return res.status(400).json({ error: result.data.cartDiscountCodesUpdate.userErrors[0].message });
    }
    return res.json({ configured: true, cart: result.data?.cartDiscountCodesUpdate?.cart ?? null });
  });

  // Shopify Customer Authentication (HttpOnly cookie-backed session)
  app.get('/api/shopify/customer/me', async (req, res) => {
    const status = getShopifyStatus();
    if (!status.configured) {
      return res.json({ configured: false, customer: null });
    }
    const cookies = parseCookies(req.headers.cookie);
    const token = cookies[CUSTOMER_COOKIE_NAME];
    if (!token) {
      return res.json({ configured: true, customer: null });
    }
    const result = await storefrontFetch<{ customer: unknown }>(STOREFRONT_QUERIES.CUSTOMER_GET, {
      customerAccessToken: token,
    });
    if (result.errors || !result.data?.customer) {
      clearCustomerSessionCookie(res);
      return res.json({ configured: true, customer: null });
    }
    return res.json({ configured: true, customer: result.data.customer });
  });

  app.post('/api/shopify/customer/login', async (req, res) => {
    const parsed = customerLoginSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Please provide a valid email and password.' });
    }
    const status = getShopifyStatus();
    if (!status.configured) {
      return res.status(503).json({
        configured: false,
        error: 'Shopify Storefront API credentials are required for customer authentication.',
      });
    }

    const tokenRes = await storefrontFetch<{
      customerAccessTokenCreate: {
        customerAccessToken: { accessToken: string; expiresAt: string } | null;
        customerUserErrors: Array<{ message: string }>;
      };
    }>(STOREFRONT_QUERIES.CUSTOMER_TOKEN_CREATE, {
      input: parsed.data,
    });

    if (tokenRes.errors) {
      return res.status(502).json({ error: tokenRes.errors[0] });
    }
    const payload = tokenRes.data?.customerAccessTokenCreate;
    if (payload?.customerUserErrors?.length) {
      return res.status(401).json({ error: payload.customerUserErrors[0].message });
    }
    if (!payload?.customerAccessToken?.accessToken) {
      return res.status(401).json({ error: 'Unable to authenticate customer credentials.' });
    }

    setCustomerSessionCookie(
      res,
      payload.customerAccessToken.accessToken,
      payload.customerAccessToken.expiresAt,
    );

    const customerRes = await storefrontFetch<{ customer: unknown }>(STOREFRONT_QUERIES.CUSTOMER_GET, {
      customerAccessToken: payload.customerAccessToken.accessToken,
    });

    return res.json({ configured: true, customer: customerRes.data?.customer ?? null });
  });

  app.post('/api/shopify/customer/register', async (req, res) => {
    const parsed = customerRegisterSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Please complete all registration fields validly.' });
    }
    const status = getShopifyStatus();
    if (!status.configured) {
      return res.status(503).json({
        configured: false,
        error: 'Shopify Storefront API credentials are required for customer registration.',
      });
    }

    const createRes = await storefrontFetch<{
      customerCreate: {
        customer: { id: string } | null;
        customerUserErrors: Array<{ message: string }>;
      };
    }>(STOREFRONT_QUERIES.CUSTOMER_CREATE, {
      input: parsed.data,
    });

    if (createRes.errors) {
      return res.status(502).json({ error: createRes.errors[0] });
    }
    if (createRes.data?.customerCreate?.customerUserErrors?.length) {
      return res.status(400).json({ error: createRes.data.customerCreate.customerUserErrors[0].message });
    }

    // Automatically authenticate newly created customer
    const tokenRes = await storefrontFetch<{
      customerAccessTokenCreate: {
        customerAccessToken: { accessToken: string; expiresAt: string } | null;
      };
    }>(STOREFRONT_QUERIES.CUSTOMER_TOKEN_CREATE, {
      input: { email: parsed.data.email, password: parsed.data.password },
    });

    const accessToken = tokenRes.data?.customerAccessTokenCreate?.customerAccessToken?.accessToken;
    const expiresAt = tokenRes.data?.customerAccessTokenCreate?.customerAccessToken?.expiresAt;
    if (accessToken) {
      setCustomerSessionCookie(res, accessToken, expiresAt);
      const customerRes = await storefrontFetch<{ customer: unknown }>(STOREFRONT_QUERIES.CUSTOMER_GET, {
        customerAccessToken: accessToken,
      });
      return res.json({ configured: true, customer: customerRes.data?.customer ?? null });
    }

    return res.json({ configured: true, customer: null });
  });

  app.post('/api/shopify/customer/logout', (_req, res) => {
    clearCustomerSessionCookie(res);
    res.json({ ok: true });
  });

  // Track order (Server-side Admin API lookup when configured; never fabricates orders)
  app.post('/api/track-order', async (req, res) => {
    const parsed = trackOrderSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Please provide a valid order number and email.' });
    }
    const status = getShopifyStatus();
    if (!status.adminConfigured) {
      return res.status(503).json({
        configured: false,
        error:
          'Live order lookup requires SHOPIFY_ADMIN_ACCESS_TOKEN on the server. No synthetic orders are generated in preview mode.',
      });
    }

    const normalizedOrder = parsed.data.orderNumber.replace(/^#/, '').replace(/[^a-zA-Z0-9-]/g, '');
    const result = await adminFetch<{
      orders: {
        nodes: Array<{
          name: string;
          email: string | null;
          createdAt: string;
          displayFinancialStatus: string;
          displayFulfillmentStatus: string;
          totalPriceSet: { shopMoney: { amount: string; currencyCode: string } };
          fulfillments: Array<{
            trackingInfo: Array<{ company: string | null; number: string | null; url: string | null }>;
          }>;
        }>;
      };
    }>(ADMIN_QUERIES.TRACK_ORDER, {
      query: `name:#${normalizedOrder}`,
    });

    if (result.errors) {
      return res.status(502).json({ error: result.errors[0] });
    }

    const order = result.data?.orders?.nodes?.[0];
    if (!order || (order.email || '').toLowerCase() !== parsed.data.email.toLowerCase()) {
      return res.status(404).json({ error: 'No matching order was found for that number and email.' });
    }

    return res.json({
      configured: true,
      order: {
        name: order.name,
        createdAt: order.createdAt,
        financialStatus: order.displayFinancialStatus,
        fulfillmentStatus: order.displayFulfillmentStatus,
        total: order.totalPriceSet.shopMoney,
        tracking: order.fulfillments.flatMap((f) => f.trackingInfo),
      },
    });
  });

  // Concierge Contact & Newsletter endpoints (validated, never fakes external transactions)
  app.post('/api/contact', (req, res) => {
    const parsed = contactSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Please check all contact fields and try again.' });
    }
    return res.json({ ok: true, receivedAt: new Date().toISOString() });
  });

  app.post('/api/newsletter', (req, res) => {
    const parsed = newsletterSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }
    return res.json({ ok: true, email: parsed.data.email });
  });

  // Mount Vite in dev or static dist in production
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const port = Number(process.env.PORT || 3000);
  app.listen(port, '0.0.0.0', () => {
    console.log(`Maison Aurelia server listening on http://0.0.0.0:${port}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
