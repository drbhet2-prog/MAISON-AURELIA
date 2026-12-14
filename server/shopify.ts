export interface ShopifyConfigStatus {
  configured: boolean;
  adminConfigured: boolean;
  apiVersion: string;
  storeDomainConfigured: boolean;
  storeDomain: string;
}

const DEFAULT_STORE_DOMAIN = 'gtmvyk-fa.myshopify.com';
const DOMAIN_REGEX = /^[a-zA-Z0-9][a-zA-Z0-9-]*(\.[a-zA-Z0-9-]+)+$/;

function getSanitizedConfig() {
  const rawDomain = (process.env.SHOPIFY_STORE_DOMAIN || DEFAULT_STORE_DOMAIN)
    .trim()
    .replace(/^https?:\/\//, '')
    .replace(/\/+$/, '');
  const storefrontToken = (process.env.SHOPIFY_STOREFRONT_ACCESS_TOKEN || '').trim();
  const apiVersion = (process.env.SHOPIFY_STOREFRONT_API_VERSION || '2025-01').trim();
  const adminToken = (process.env.SHOPIFY_ADMIN_ACCESS_TOKEN || '').trim();

  const validDomain =
    rawDomain.length > 0 &&
    DOMAIN_REGEX.test(rawDomain) &&
    !rawDomain.includes('localhost') &&
    !rawDomain.startsWith('127.') &&
    !rawDomain.startsWith('10.') &&
    !rawDomain.startsWith('192.168.');

  const configured = Boolean(validDomain && storefrontToken.length > 0);
  const adminConfigured = Boolean(validDomain && adminToken.length > 0);

  return {
    domain: validDomain ? rawDomain : '',
    storefrontToken,
    apiVersion: /^\d{4}-\d{2}$/.test(apiVersion) ? apiVersion : '2025-01',
    adminToken,
    configured,
    adminConfigured,
  };
}

export function getShopifyStatus(): ShopifyConfigStatus {
  const cfg = getSanitizedConfig();
  return {
    configured: cfg.configured,
    adminConfigured: cfg.adminConfigured,
    apiVersion: cfg.apiVersion,
    storeDomainConfigured: Boolean(cfg.domain),
    storeDomain: cfg.domain,
  };
}

export async function storefrontFetch<TData>(
  query: string,
  variables: Record<string, unknown> = {},
): Promise<{ data: TData | null; errors: string[] | null; configured: boolean }> {
  const cfg = getSanitizedConfig();
  if (!cfg.configured) {
    return { data: null, errors: ['Shopify Storefront credentials are not configured.'], configured: false };
  }

  const endpoint = `https://${cfg.domain}/api/${cfg.apiVersion}/graphql.json`;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Shopify-Storefront-Access-Token': cfg.storefrontToken,
      },
      body: JSON.stringify({ query, variables }),
      signal: controller.signal,
    });

    if (!response.ok) {
      return {
        data: null,
        errors: [`Shopify Storefront API responded with status ${response.status}`],
        configured: true,
      };
    }

    const json = (await response.json()) as {
      data?: TData;
      errors?: Array<{ message: string }>;
    };

    if (json.errors && json.errors.length > 0) {
      return {
        data: json.data ?? null,
        errors: json.errors.map((e) => e.message),
        configured: true,
      };
    }

    return { data: json.data ?? null, errors: null, configured: true };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Network error connecting to Shopify Storefront API';
    return { data: null, errors: [message], configured: true };
  } finally {
    clearTimeout(timeout);
  }
}

export async function adminFetch<TData>(
  query: string,
  variables: Record<string, unknown> = {},
): Promise<{ data: TData | null; errors: string[] | null; configured: boolean }> {
  const cfg = getSanitizedConfig();
  if (!cfg.adminConfigured) {
    return { data: null, errors: ['Shopify Admin API token is not configured.'], configured: false };
  }

  const endpoint = `https://${cfg.domain}/admin/api/${cfg.apiVersion}/graphql.json`;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Shopify-Access-Token': cfg.adminToken,
      },
      body: JSON.stringify({ query, variables }),
      signal: controller.signal,
    });

    if (!response.ok) {
      return {
        data: null,
        errors: [`Shopify Admin API responded with status ${response.status}`],
        configured: true,
      };
    }

    const json = (await response.json()) as {
      data?: TData;
      errors?: Array<{ message: string }>;
    };

    if (json.errors && json.errors.length > 0) {
      return {
        data: json.data ?? null,
        errors: json.errors.map((e) => e.message),
        configured: true,
      };
    }

    return { data: json.data ?? null, errors: null, configured: true };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Network error connecting to Shopify Admin API';
    return { data: null, errors: [message], configured: true };
  } finally {
    clearTimeout(timeout);
  }
}

export const STOREFRONT_QUERIES = {
  LOCALIZATION: `
    query Localization($country: CountryCode, $language: LanguageCode)
    @inContext(country: $country, language: $language) {
      localization {
        country {
          isoCode
          name
          currency {
            isoCode
            name
            symbol
          }
        }
        availableCountries {
          isoCode
          name
          currency {
            isoCode
            name
            symbol
          }
        }
        availableLanguages {
          isoCode
          name
          endonymName
        }
      }
    }
  `,
  COLLECTIONS: `
    query Collections($country: CountryCode, $language: LanguageCode)
    @inContext(country: $country, language: $language) {
      collections(first: 24) {
        nodes {
          id
          handle
          title
          description
          image {
            url
            altText
            width
            height
          }
        }
      }
    }
  `,
  PRODUCT_CARD_FRAGMENT: `
    fragment ProductCardFields on Product {
      id
      handle
      title
      description
      vendor
      productType
      tags
      availableForSale
      createdAt
      priceRange {
        minVariantPrice {
          amount
          currencyCode
        }
        maxVariantPrice {
          amount
          currencyCode
        }
      }
      compareAtPriceRange {
        minVariantPrice {
          amount
          currencyCode
        }
      }
      featuredImage {
        url
        altText
        width
        height
      }
      images(first: 4) {
        nodes {
          url
          altText
          width
          height
        }
      }
      options {
        id
        name
        values
      }
      variants(first: 20) {
        nodes {
          id
          title
          sku
          availableForSale
          price {
            amount
            currencyCode
          }
          compareAtPrice {
            amount
            currencyCode
          }
          selectedOptions {
            name
            value
          }
        }
      }
      collections(first: 5) {
        nodes {
          handle
          title
        }
      }
    }
  `,
  PRODUCTS: `
    query Products(
      $country: CountryCode,
      $language: LanguageCode,
      $first: Int!,
      $after: String,
      $query: String,
      $sortKey: ProductSortKeys,
      $reverse: Boolean
    ) @inContext(country: $country, language: $language) {
      products(first: $first, after: $after, query: $query, sortKey: $sortKey, reverse: $reverse) {
        pageInfo {
          hasNextPage
          endCursor
        }
        nodes {
          ...ProductCardFields
        }
      }
    }
  `,
  COLLECTION_PRODUCTS: `
    query CollectionProducts(
      $country: CountryCode,
      $language: LanguageCode,
      $handle: String!,
      $first: Int!,
      $after: String,
      $sortKey: ProductCollectionSortKeys,
      $reverse: Boolean
    ) @inContext(country: $country, language: $language) {
      collection(handle: $handle) {
        id
        handle
        title
        description
        products(first: $first, after: $after, sortKey: $sortKey, reverse: $reverse) {
          pageInfo {
            hasNextPage
            endCursor
          }
          nodes {
            ...ProductCardFields
          }
        }
      }
    }
  `,
  PRODUCT_BY_HANDLE: `
    query ProductByHandle($country: CountryCode, $language: LanguageCode, $handle: String!)
    @inContext(country: $country, language: $language) {
      product(handle: $handle) {
        ...ProductCardFields
        descriptionHtml
        seo {
          title
          description
        }
      }
    }
  `,
  PRODUCT_RECOMMENDATIONS: `
    query ProductRecommendations($country: CountryCode, $language: LanguageCode, $productId: ID!)
    @inContext(country: $country, language: $language) {
      productRecommendations(productId: $productId) {
        ...ProductCardFields
      }
    }
  `,
  PREDICTIVE_SEARCH: `
    query PredictiveSearch($country: CountryCode, $language: LanguageCode, $query: String!)
    @inContext(country: $country, language: $language) {
      predictiveSearch(query: $query, limit: 8, types: [PRODUCT, COLLECTION]) {
        products {
          ...ProductCardFields
        }
        collections {
          id
          handle
          title
        }
      }
    }
  `,
  CART_FRAGMENT: `
    fragment CartFields on Cart {
      id
      checkoutUrl
      totalQuantity
      discountCodes {
        code
        applicable
      }
      cost {
        subtotalAmount {
          amount
          currencyCode
        }
        totalAmount {
          amount
          currencyCode
        }
        totalTaxAmount {
          amount
          currencyCode
        }
      }
      lines(first: 50) {
        nodes {
          id
          quantity
          cost {
            totalAmount {
              amount
              currencyCode
            }
          }
          merchandise {
            ... on ProductVariant {
              id
              title
              availableForSale
              price {
                amount
                currencyCode
              }
              image {
                url
                altText
              }
              selectedOptions {
                name
                value
              }
              product {
                id
                handle
                title
                vendor
              }
            }
          }
        }
      }
    }
  `,
  CART_CREATE: `
    mutation CartCreate($input: CartInput!, $country: CountryCode, $language: LanguageCode)
    @inContext(country: $country, language: $language) {
      cartCreate(input: $input) {
        cart {
          ...CartFields
        }
        userErrors {
          field
          message
        }
      }
    }
  `,
  CART_GET: `
    query CartGet($cartId: ID!, $country: CountryCode, $language: LanguageCode)
    @inContext(country: $country, language: $language) {
      cart(id: $cartId) {
        ...CartFields
      }
    }
  `,
  CART_LINES_ADD: `
    mutation CartLinesAdd($cartId: ID!, $lines: [CartLineInput!]!, $country: CountryCode, $language: LanguageCode)
    @inContext(country: $country, language: $language) {
      cartLinesAdd(cartId: $cartId, lines: $lines) {
        cart {
          ...CartFields
        }
        userErrors {
          field
          message
        }
      }
    }
  `,
  CART_LINES_UPDATE: `
    mutation CartLinesUpdate($cartId: ID!, $lines: [CartLineUpdateInput!]!, $country: CountryCode, $language: LanguageCode)
    @inContext(country: $country, language: $language) {
      cartLinesUpdate(cartId: $cartId, lines: $lines) {
        cart {
          ...CartFields
        }
        userErrors {
          field
          message
        }
      }
    }
  `,
  CART_LINES_REMOVE: `
    mutation CartLinesRemove($cartId: ID!, $lineIds: [ID!]!, $country: CountryCode, $language: LanguageCode)
    @inContext(country: $country, language: $language) {
      cartLinesRemove(cartId: $cartId, lineIds: $lineIds) {
        cart {
          ...CartFields
        }
        userErrors {
          field
          message
        }
      }
    }
  `,
  CART_DISCOUNT_UPDATE: `
    mutation CartDiscountCodesUpdate($cartId: ID!, $discountCodes: [String!], $country: CountryCode, $language: LanguageCode)
    @inContext(country: $country, language: $language) {
      cartDiscountCodesUpdate(cartId: $cartId, discountCodes: $discountCodes) {
        cart {
          ...CartFields
        }
        userErrors {
          field
          message
        }
      }
    }
  `,
  CUSTOMER_TOKEN_CREATE: `
    mutation CustomerAccessTokenCreate($input: CustomerAccessTokenCreateInput!) {
      customerAccessTokenCreate(input: $input) {
        customerAccessToken {
          accessToken
          expiresAt
        }
        customerUserErrors {
          code
          field
          message
        }
      }
    }
  `,
  CUSTOMER_CREATE: `
    mutation CustomerCreate($input: CustomerCreateInput!) {
      customerCreate(input: $input) {
        customer {
          id
          email
          firstName
          lastName
        }
        customerUserErrors {
          code
          field
          message
        }
      }
    }
  `,
  CUSTOMER_GET: `
    query CustomerGet($customerAccessToken: String!) {
      customer(customerAccessToken: $customerAccessToken) {
        id
        email
        firstName
        lastName
        defaultAddress {
          address1
          city
          country
          zip
        }
        orders(first: 10, reverse: true) {
          nodes {
            id
            orderNumber
            processedAt
            financialStatus
            fulfillmentStatus
            totalPrice {
              amount
              currencyCode
            }
            lineItems(first: 10) {
              nodes {
                title
                quantity
              }
            }
          }
        }
      }
    }
  `,
};

export const ADMIN_QUERIES = {
  TRACK_ORDER: `
    query TrackOrder($query: String!) {
      orders(first: 1, query: $query) {
        nodes {
          name
          email
          createdAt
          displayFinancialStatus
          displayFulfillmentStatus
          totalPriceSet {
            shopMoney {
              amount
              currencyCode
            }
          }
          fulfillments(first: 3) {
            trackingInfo(first: 3) {
              company
              number
              url
            }
          }
        }
      }
    }
  `,
};
