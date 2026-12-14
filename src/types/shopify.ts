export type Locale = 'en' | 'ar';

export interface Money {
  amount: string;
  currencyCode: string;
}

export interface StoreImage {
  url: string;
  altText?: string | null;
  width?: number;
  height?: number;
}

export interface ProductOption {
  id: string;
  name: string;
  values: string[];
}

export interface ProductVariant {
  id: string;
  title: string;
  sku?: string | null;
  availableForSale: boolean;
  price: Money;
  compareAtPrice?: Money | null;
  selectedOptions: Array<{ name: string; value: string }>;
}

export interface StoreCollectionRef {
  handle: string;
  title: string;
}

export interface StoreProduct {
  id: string;
  handle: string;
  title: string;
  titleAr?: string;
  description: string;
  descriptionAr?: string;
  descriptionHtml?: string;
  vendor: string;
  productType: string;
  productTypeAr?: string;
  subcategory?: string;
  subcategoryAr?: string;
  departmentHandle?: string;
  tags: string[];
  availableForSale: boolean;
  createdAt?: string;
  bestseller?: boolean;
  isNew?: boolean;
  specs?: Array<{ label: string; labelAr: string; value: string; valueAr: string }>;
  priceRange: {
    minVariantPrice: Money;
    maxVariantPrice: Money;
  };
  compareAtPriceRange?: {
    minVariantPrice: Money;
  };
  featuredImage: StoreImage | null;
  images: {
    nodes: StoreImage[];
  };
  options: ProductOption[];
  variants: {
    nodes: ProductVariant[];
  };
  collections: {
    nodes: StoreCollectionRef[];
  };
  seo?: {
    title?: string | null;
    description?: string | null;
  };
}

export interface StoreCollection {
  id: string;
  handle: string;
  title: string;
  titleAr?: string;
  description: string;
  descriptionAr?: string;
  image: StoreImage | null;
  subcategories?: Array<{ handle: string; en: string; ar: string }>;
}

export interface CartLine {
  id: string;
  quantity: number;
  cost: {
    totalAmount: Money;
  };
  merchandise: {
    id: string;
    title: string;
    availableForSale: boolean;
    price: Money;
    image?: StoreImage | null;
    selectedOptions: Array<{ name: string; value: string }>;
    product: {
      id: string;
      handle: string;
      title: string;
      titleAr?: string;
      vendor: string;
    };
  };
}

export interface StoreCart {
  id: string;
  checkoutUrl: string | null;
  totalQuantity: number;
  discountCodes: Array<{ code: string; applicable: boolean }>;
  cost: {
    subtotalAmount: Money;
    totalAmount: Money;
    totalTaxAmount?: Money | null;
  };
  lines: {
    nodes: CartLine[];
  };
}

export interface MarketCountry {
  isoCode: string;
  name: string;
  nameAr?: string;
  currency: {
    isoCode: string;
    name: string;
    symbol: string;
  };
}

export interface ShopifyStatus {
  configured: boolean;
  adminConfigured: boolean;
  apiVersion: string;
  storeDomainConfigured: boolean;
  storeDomain?: string;
}

export interface CustomerOrder {
  id: string;
  orderNumber: number;
  processedAt: string;
  financialStatus: string;
  fulfillmentStatus: string;
  totalPrice: Money;
  lineItems: {
    nodes: Array<{ title: string; quantity: number }>;
  };
}

export interface StoreCustomer {
  id: string;
  email: string;
  firstName: string | null;
  lastName: string | null;
  defaultAddress?: {
    address1?: string | null;
    city?: string | null;
    country?: string | null;
    zip?: string | null;
  } | null;
  orders: {
    nodes: CustomerOrder[];
  };
}

export type SortKey = 'FEATURED' | 'NEWEST' | 'BEST_SELLING' | 'PRICE_ASC' | 'PRICE_DESC';
