import type { MarketCountry, StoreCollection, StoreProduct } from '../types/shopify';

/**
 * EXPLICIT DEMO PREVIEW DATA
 * Used ONLY when SHOPIFY_STORE_DOMAIN and SHOPIFY_STOREFRONT_ACCESS_TOKEN are not configured.
 * Once Shopify credentials are added, live Collections, Products, Pricing, and Markets replace this preview catalog.
 */

export const HERO_EDITORIAL_IMAGE = '/src/assets/images/hero_luxury_atelier_1797265020755.jpg';

const IMG_FASHION = '/src/assets/images/cat_fashion_tailoring_1797265022749.jpg';
const IMG_FRAGRANCE = '/src/assets/images/cat_fragrance_beauty_1797265024197.jpg';
const IMG_WATCHES = '/src/assets/images/cat_watches_jewelry_1797265024516.jpg';
const IMG_HOME = '/src/assets/images/cat_home_living_1797265025238.jpg';
const IMG_TECH = '/src/assets/images/cat_tech_lifestyle_1797265025054.jpg';

export const DEFAULT_MARKETS: MarketCountry[] = [
  { isoCode: 'US', name: 'United States', nameAr: 'الولايات المتحدة', currency: { isoCode: 'USD', name: 'US Dollar', symbol: '$' } },
  { isoCode: 'AE', name: 'United Arab Emirates', nameAr: 'الإمارات العربية المتحدة', currency: { isoCode: 'USD', name: 'US Dollar', symbol: '$' } },
  { isoCode: 'SA', name: 'Saudi Arabia', nameAr: 'المملكة العربية السعودية', currency: { isoCode: 'USD', name: 'US Dollar', symbol: '$' } },
  { isoCode: 'GB', name: 'United Kingdom', nameAr: 'المملكة المتحدة', currency: { isoCode: 'USD', name: 'US Dollar', symbol: '$' } },
  { isoCode: 'FR', name: 'France', nameAr: 'فرنسا', currency: { isoCode: 'USD', name: 'US Dollar', symbol: '$' } },
  { isoCode: 'CH', name: 'Switzerland', nameAr: 'سويسرا', currency: { isoCode: 'USD', name: 'US Dollar', symbol: '$' } },
];

export const DEMO_COLLECTIONS: StoreCollection[] = [
  {
    id: 'col-fashion',
    handle: 'fashion-clothing',
    title: 'Fashion & Clothing',
    titleAr: 'الأزياء والملابس',
    description: 'Architectural tailoring, double-faced cashmere outerwear, calfskin leather goods, and artisanal footwear.',
    descriptionAr: 'تصاميم معمارية راقية، معاطف كشمير مزدوجة الوجه، حقائب جلد طبيعي وأحذية حرفية.',
    image: { url: IMG_FASHION, altText: 'Obsidian cashmere coat and calfskin bag on travertine pedestal' },
    subcategories: [
      { handle: 'mens-fashion', en: "Men's Fashion", ar: 'أزياء رجالية' },
      { handle: 'womens-fashion', en: "Women's Fashion", ar: 'أزياء نسائية' },
      { handle: 'shoes', en: 'Shoes', ar: 'الأحذية' },
      { handle: 'bags', en: 'Bags', ar: 'الحقائب' },
      { handle: 'accessories', en: 'Accessories', ar: 'الإكسسوارات' },
    ],
  },
  {
    id: 'col-beauty',
    handle: 'beauty-fragrances',
    title: 'Beauty & Fragrances',
    titleAr: 'الجمال والعطور',
    description: 'High-concentration extrait de parfum, botanical cellular serums, and refined complexion rituals.',
    descriptionAr: 'عطور مركزة فاخرة، سيروم نباتي للعناية بالبشرة ومستحضرات عناية شخصية منتقاة.',
    image: { url: IMG_FRAGRANCE, altText: 'Faceted amber glass perfume flacon and frosted serum bottle' },
    subcategories: [
      { handle: 'perfumes', en: 'Perfumes', ar: 'العطور' },
      { handle: 'skincare', en: 'Skincare', ar: 'العناية بالبشرة' },
      { handle: 'makeup', en: 'Makeup', ar: 'المكياج' },
      { handle: 'personal-care', en: 'Personal Care', ar: 'العناية الشخصية' },
    ],
  },
  {
    id: 'col-electronics',
    handle: 'electronics-technology',
    title: 'Electronics & Technology',
    titleAr: 'الإلكترونيات والتقنية',
    description: 'Anodized acoustic instruments, precision mobile objects, smart home architecture, and studio computing.',
    descriptionAr: 'سماعات صوتية من الألمنيوم المؤكسد، هواتف ذكية وإكسسوارات تقنية وحواسيب مكتبية.',
    image: { url: IMG_TECH, altText: 'Matte black aluminum headphones and titanium smartphone on travertine' },
    subcategories: [
      { handle: 'smartphones', en: 'Smartphones', ar: 'الهواتف الذكية' },
      { handle: 'tech-accessories', en: 'Accessories', ar: 'ملحقات التقنية' },
      { handle: 'smart-devices', en: 'Smart Devices', ar: 'الأجهزة الذكية' },
      { handle: 'computers', en: 'Computers', ar: 'الحواسيب' },
    ],
  },
  {
    id: 'col-home',
    handle: 'home-living',
    title: 'Home & Living',
    titleAr: 'المنزل والمعيشة',
    description: 'Sculptural alabaster lighting, Italian travertine vessels, solid timber furniture, and culinary objects.',
    descriptionAr: 'إضاءة من المرمر والنحاس المصقول، أثاث خشبي فاخر، تحف منزلية وأدوات مطبخ منتقاة.',
    image: { url: IMG_HOME, altText: 'Sculptural brass and alabaster lamp with travertine tray' },
    subcategories: [
      { handle: 'furniture', en: 'Furniture', ar: 'الأثاث' },
      { handle: 'home-decoration', en: 'Home Decoration', ar: 'ديكور المنزل' },
      { handle: 'kitchen-products', en: 'Kitchen Products', ar: 'منتجات المطبخ' },
      { handle: 'lighting', en: 'Lighting', ar: 'الإضاءة' },
    ],
  },
  {
    id: 'col-watches',
    handle: 'watches-jewelry',
    title: 'Watches & Jewelry',
    titleAr: 'الساعات والمجوهرات',
    description: 'Swiss mechanical dress watches, 18k solid gold sculptural cuffs, and titanium optical frames.',
    descriptionAr: 'ساعات سويسرية ميكانيكية، مجوهرات ذهب عيار 18 ونظارات شمسية فاخرة.',
    image: { url: IMG_WATCHES, altText: 'Swiss gold dress watch and sculptural 18k gold cuff on slate' },
    subcategories: [
      { handle: 'luxury-watches', en: 'Luxury Watches', ar: 'الساعات الفاخرة' },
      { handle: 'jewelry', en: 'Jewelry', ar: 'المجوهرات' },
      { handle: 'sunglasses', en: 'Sunglasses', ar: 'النظارات الشمسية' },
    ],
  },
  {
    id: 'col-lifestyle',
    handle: 'lifestyle-gifts',
    title: 'Lifestyle & Gifts',
    titleAr: 'أسلوب الحياة والهدايا',
    description: 'Full-grain weekender luggage, heirloom leather passport folios, and presentation gift editions.',
    descriptionAr: 'حقائب سفر جلدية، حافظات جواز سفر وهدايا فاخرة بتغليف خاص.',
    image: { url: IMG_TECH, altText: 'Grained obsidian leather weekender bag and passport folio' },
    subcategories: [
      { handle: 'premium-gifts', en: 'Premium Gifts', ar: 'الهدايا الفاخرة' },
      { handle: 'travel-accessories', en: 'Travel Accessories', ar: 'إكسسوارات السفر' },
      { handle: 'lifestyle-products', en: 'Lifestyle Products', ar: 'منتجات أسلوب الحياة' },
    ],
  },
];

export const DEMO_PRODUCTS: StoreProduct[] = [
  {
    id: 'demo-prod-1',
    handle: 'belgrave-double-cashmere-trench',
    title: 'Belgrave Double-Faced Cashmere Trench',
    titleAr: 'معطف بلغريف من الكشمير المزدوج',
    description:
      'Hand-finished in Milan from 680gsm brushed Mongolian cashmere with horn buttons and a structured storm lapel.',
    descriptionAr:
      'معطف مفصّل يدوياً في ميلانو من الكشمير المنغولي الخالص بوزن 680 جم مع أزرار طبيعية وقصة كلاسيكية مهيبة.',
    vendor: 'Aurelia Sartoria',
    productType: "Women's & Men's Outerwear",
    productTypeAr: 'المعاطف الفاخرة',
    subcategory: 'womens-fashion',
    subcategoryAr: 'أزياء نسائية',
    departmentHandle: 'fashion-clothing',
    tags: ['Bestseller', 'Cashmere', 'Italy'],
    availableForSale: true,
    bestseller: true,
    createdAt: '2026-11-12T10:00:00Z',
    specs: [
      { label: 'Composition', labelAr: 'الخامة', value: '100% Grade-A Cashmere', valueAr: '100% كشمير درجة أولى' },
      { label: 'Origin', labelAr: 'بلد المنشأ', value: 'Milan, Italy', valueAr: 'ميلانو، إيطاليا' },
      { label: 'Care', labelAr: 'العناية', value: 'Specialist dry clean only', valueAr: 'تنظيف جاف متخصص فقط' },
    ],
    priceRange: {
      minVariantPrice: { amount: '2450.00', currencyCode: 'USD' },
      maxVariantPrice: { amount: '2450.00', currencyCode: 'USD' },
    },
    compareAtPriceRange: {
      minVariantPrice: { amount: '2800.00', currencyCode: 'USD' },
    },
    featuredImage: { url: IMG_FASHION, altText: 'Belgrave Double-Faced Cashmere Trench' },
    images: {
      nodes: [
        { url: IMG_FASHION, altText: 'Belgrave Double-Faced Cashmere Trench' },
        { url: HERO_EDITORIAL_IMAGE, altText: 'Belgrave Trench displayed in salon' },
      ],
    },
    options: [
      { id: 'opt-color-1', name: 'Color', values: ['Obsidian', 'Warm Camel'] },
      { id: 'opt-size-1', name: 'Size', values: ['S', 'M', 'L', 'XL'] },
    ],
    variants: {
      nodes: [
        {
          id: 'demo-var-1-obs-s',
          title: 'Obsidian / S',
          sku: 'MA-FA-101-S',
          availableForSale: true,
          price: { amount: '2450.00', currencyCode: 'USD' },
          compareAtPrice: { amount: '2800.00', currencyCode: 'USD' },
          selectedOptions: [{ name: 'Color', value: 'Obsidian' }, { name: 'Size', value: 'S' }],
        },
        {
          id: 'demo-var-1-obs-m',
          title: 'Obsidian / M',
          sku: 'MA-FA-101-M',
          availableForSale: true,
          price: { amount: '2450.00', currencyCode: 'USD' },
          compareAtPrice: { amount: '2800.00', currencyCode: 'USD' },
          selectedOptions: [{ name: 'Color', value: 'Obsidian' }, { name: 'Size', value: 'M' }],
        },
        {
          id: 'demo-var-1-obs-l',
          title: 'Obsidian / L',
          sku: 'MA-FA-101-L',
          availableForSale: true,
          price: { amount: '2450.00', currencyCode: 'USD' },
          compareAtPrice: { amount: '2800.00', currencyCode: 'USD' },
          selectedOptions: [{ name: 'Color', value: 'Obsidian' }, { name: 'Size', value: 'L' }],
        },
        {
          id: 'demo-var-1-cam-m',
          title: 'Warm Camel / M',
          sku: 'MA-FA-101-CM',
          availableForSale: false,
          price: { amount: '2450.00', currencyCode: 'USD' },
          compareAtPrice: { amount: '2800.00', currencyCode: 'USD' },
          selectedOptions: [{ name: 'Color', value: 'Warm Camel' }, { name: 'Size', value: 'M' }],
        },
      ],
    },
    collections: { nodes: [{ handle: 'fashion-clothing', title: 'Fashion & Clothing' }] },
  },
  {
    id: 'demo-prod-2',
    handle: 'valois-box-calfskin-top-handle',
    title: 'Valois Box Calfskin Top-Handle Bag',
    titleAr: 'حقيبة فالوا من جلد العجل الفاخر',
    description:
      'Architectural trapezoid silhouette in French box calfskin, lined in suede lambskin with brushed champagne brass hardware.',
    descriptionAr:
      'حقيبة بهيكل هندسي متقن من جلد العجل الفرنسي، مبطنة بجلد الغزال مع قفل من النحاس المصقول بلون الشامبانيا.',
    vendor: 'Maison Aurelia Maroquinerie',
    productType: 'Bags',
    productTypeAr: 'الحقائب',
    subcategory: 'bags',
    subcategoryAr: 'الحقائب',
    departmentHandle: 'fashion-clothing',
    tags: ['New', 'Leather', 'Paris'],
    availableForSale: true,
    isNew: true,
    createdAt: '2026-12-01T10:00:00Z',
    specs: [
      { label: 'Dimensions', labelAr: 'الأبعاد', value: '28 × 21 × 11 cm', valueAr: '28 × 21 × 11 سم' },
      { label: 'Hardware', labelAr: 'المعدن', value: 'Palladium-plated champagne brass', valueAr: 'نحاس مطلي بلون الشامبانيا' },
    ],
    priceRange: {
      minVariantPrice: { amount: '3180.00', currencyCode: 'USD' },
      maxVariantPrice: { amount: '3180.00', currencyCode: 'USD' },
    },
    featuredImage: { url: IMG_FASHION, altText: 'Valois Box Calfskin Top-Handle Bag' },
    images: { nodes: [{ url: IMG_FASHION, altText: 'Valois Box Calfskin Top-Handle Bag' }] },
    options: [
      { id: 'opt-color-2', name: 'Color', values: ['Noir', 'Ivory'] },
    ],
    variants: {
      nodes: [
        {
          id: 'demo-var-2-noir',
          title: 'Noir',
          sku: 'MA-BG-204-N',
          availableForSale: true,
          price: { amount: '3180.00', currencyCode: 'USD' },
          selectedOptions: [{ name: 'Color', value: 'Noir' }],
        },
        {
          id: 'demo-var-2-ivory',
          title: 'Ivory',
          sku: 'MA-BG-204-I',
          availableForSale: true,
          price: { amount: '3180.00', currencyCode: 'USD' },
          selectedOptions: [{ name: 'Color', value: 'Ivory' }],
        },
      ],
    },
    collections: { nodes: [{ handle: 'fashion-clothing', title: 'Fashion & Clothing' }] },
  },
  {
    id: 'demo-prod-3',
    handle: 'ambre-facette-extrait-de-parfum',
    title: 'Ambre Facetté Extrait de Parfum',
    titleAr: 'عطر عنبر فاسيتيه إكستريه دو بارفان',
    description:
      'Macerated in Grasse at 32% oil concentration. Notes of smoked Oman frankincense, labdanum resin, saffron, and aged Madagascar vanilla.',
    descriptionAr:
      'معتق في غراس بتركيز 32% من الزيوت العطرية. نفحات من اللبان العماني المدخن، الراتنج، الزعفران والفانيليا المعتقة.',
    vendor: 'Aurelia Parfums',
    productType: 'Perfumes',
    productTypeAr: 'العطور',
    subcategory: 'perfumes',
    subcategoryAr: 'العطور',
    departmentHandle: 'beauty-fragrances',
    tags: ['Bestseller', 'Grasse', 'Extrait'],
    availableForSale: true,
    bestseller: true,
    createdAt: '2026-10-20T10:00:00Z',
    specs: [
      { label: 'Concentration', labelAr: 'التركيز', value: '32% Extrait de Parfum', valueAr: '32% إكستريه دو بارفان' },
      { label: 'Flacon', labelAr: 'الزجاجة', value: 'Faceted crystal & brushed brass', valueAr: 'كريستال مصقول وغطاء نحاسي' },
    ],
    priceRange: {
      minVariantPrice: { amount: '390.00', currencyCode: 'USD' },
      maxVariantPrice: { amount: '540.00', currencyCode: 'USD' },
    },
    featuredImage: { url: IMG_FRAGRANCE, altText: 'Ambre Facetté Extrait de Parfum' },
    images: {
      nodes: [
        { url: IMG_FRAGRANCE, altText: 'Ambre Facetté Extrait de Parfum' },
        { url: HERO_EDITORIAL_IMAGE, altText: 'Ambre Facetté displayed in boutique' },
      ],
    },
    options: [{ id: 'opt-vol-3', name: 'Volume', values: ['50 ml', '100 ml'] }],
    variants: {
      nodes: [
        {
          id: 'demo-var-3-50',
          title: '50 ml',
          sku: 'MA-PF-301-50',
          availableForSale: true,
          price: { amount: '390.00', currencyCode: 'USD' },
          selectedOptions: [{ name: 'Volume', value: '50 ml' }],
        },
        {
          id: 'demo-var-3-100',
          title: '100 ml',
          sku: 'MA-PF-301-100',
          availableForSale: true,
          price: { amount: '540.00', currencyCode: 'USD' },
          selectedOptions: [{ name: 'Volume', value: '100 ml' }],
        },
      ],
    },
    collections: { nodes: [{ handle: 'beauty-fragrances', title: 'Beauty & Fragrances' }] },
  },
  {
    id: 'demo-prod-4',
    handle: 'ivory-cellular-radiance-serum',
    title: 'Ivory Cellular Radiance Serum',
    titleAr: 'سيروم الإشراقة الخلوي العاجي',
    description:
      'Cold-pressed alpine botanicals paired with bio-fermented peptides in a frosted apothecary dropper.',
    descriptionAr:
      'خلاصات نباتية جبلية معصورة على البارد ممزوجة بالببتيدات الحيوية في قارورة زجاجية مصنفرة.',
    vendor: 'Aurelia Botanica',
    productType: 'Skincare',
    productTypeAr: 'العناية بالبشرة',
    subcategory: 'skincare',
    subcategoryAr: 'العناية بالبشرة',
    departmentHandle: 'beauty-fragrances',
    tags: ['New', 'Botanical'],
    availableForSale: true,
    isNew: true,
    createdAt: '2026-12-03T10:00:00Z',
    specs: [
      { label: 'Volume', labelAr: 'الحجم', value: '30 ml / 1.0 fl oz', valueAr: '30 مل' },
      { label: 'Formulation', labelAr: 'التركيبة', value: 'Swiss Alpine Bio-Complex', valueAr: 'مركب حيوي سويسري' },
    ],
    priceRange: {
      minVariantPrice: { amount: '245.00', currencyCode: 'USD' },
      maxVariantPrice: { amount: '245.00', currencyCode: 'USD' },
    },
    featuredImage: { url: IMG_FRAGRANCE, altText: 'Ivory Cellular Radiance Serum' },
    images: { nodes: [{ url: IMG_FRAGRANCE, altText: 'Ivory Cellular Radiance Serum' }] },
    options: [{ id: 'opt-size-4', name: 'Size', values: ['30 ml'] }],
    variants: {
      nodes: [
        {
          id: 'demo-var-4-30',
          title: '30 ml',
          sku: 'MA-SK-312',
          availableForSale: true,
          price: { amount: '245.00', currencyCode: 'USD' },
          selectedOptions: [{ name: 'Size', value: '30 ml' }],
        },
      ],
    },
    collections: { nodes: [{ handle: 'beauty-fragrances', title: 'Beauty & Fragrances' }] },
  },
  {
    id: 'demo-prod-5',
    handle: 'geneve-calibre-04-dress-watch',
    title: 'Genève Calibre 04 Automatic Dress Watch',
    titleAr: 'ساعة جنيف كاليبر 04 الأوتوماتيكية',
    description:
      '18k brushed champagne gold 39mm case housing an in-house guilloché dial, power reserve indicator, and hand-stitched alligator strap.',
    descriptionAr:
      'علبة من الذهب المصقول عيار 18 بقطر 39 مم، بميناء منقوش يدوياً ومؤشر لاحتياطي الطاقة مع سوار من جلد التمساح.',
    vendor: 'Horlogerie Aurelia',
    productType: 'Luxury Watches',
    productTypeAr: 'الساعات الفاخرة',
    subcategory: 'luxury-watches',
    subcategoryAr: 'الساعات الفاخرة',
    departmentHandle: 'watches-jewelry',
    tags: ['Bestseller', 'Swiss Made', '18k Gold'],
    availableForSale: true,
    bestseller: true,
    createdAt: '2026-09-18T10:00:00Z',
    specs: [
      { label: 'Movement', labelAr: 'الحركة', value: 'Automatic Calibre MA-04, 72h reserve', valueAr: 'أوتوماتيكية باحتياطي 72 ساعة' },
      { label: 'Case', labelAr: 'العلبة', value: '39mm 18k Rose-Champagne Gold', valueAr: 'ذهب شامبانيا عيار 18 بقطر 39 مم' },
      { label: 'Crystal', labelAr: 'الزجاج', value: 'Domed anti-reflective sapphire', valueAr: 'ياقوت مقاوم للانعكاس' },
    ],
    priceRange: {
      minVariantPrice: { amount: '14800.00', currencyCode: 'USD' },
      maxVariantPrice: { amount: '14800.00', currencyCode: 'USD' },
    },
    featuredImage: { url: IMG_WATCHES, altText: 'Genève Calibre 04 Automatic Dress Watch' },
    images: {
      nodes: [
        { url: IMG_WATCHES, altText: 'Genève Calibre 04 Automatic Dress Watch' },
        { url: HERO_EDITORIAL_IMAGE, altText: 'Genève Dress Watch on travertine plinth' },
      ],
    },
    options: [{ id: 'opt-strap-5', name: 'Strap', values: ['Matte Black Alligator', 'Espresso Alligator'] }],
    variants: {
      nodes: [
        {
          id: 'demo-var-5-blk',
          title: 'Matte Black Alligator',
          sku: 'MA-WT-501-B',
          availableForSale: true,
          price: { amount: '14800.00', currencyCode: 'USD' },
          selectedOptions: [{ name: 'Strap', value: 'Matte Black Alligator' }],
        },
        {
          id: 'demo-var-5-esp',
          title: 'Espresso Alligator',
          sku: 'MA-WT-501-E',
          availableForSale: true,
          price: { amount: '14800.00', currencyCode: 'USD' },
          selectedOptions: [{ name: 'Strap', value: 'Espresso Alligator' }],
        },
      ],
    },
    collections: { nodes: [{ handle: 'watches-jewelry', title: 'Watches & Jewelry' }] },
  },
  {
    id: 'demo-prod-6',
    handle: 'solstice-sculpted-18k-cuff',
    title: 'Solstice Hand-Cast 18k Gold Cuff',
    titleAr: 'سوار سولستيس المنحوت من الذهب عيار 18',
    description:
      'Lost-wax cast organic cuff bracelet in solid 18k yellow gold with hand-burnished interior.',
    descriptionAr:
      'سوار منحوت بتقنية الصب الشمعي التقليدي من الذهب الأصفر الخالص عيار 18 مع تشطيب داخلي مصقول.',
    vendor: 'Aurelia Joaillerie',
    productType: 'Jewelry',
    productTypeAr: 'المجوهرات',
    subcategory: 'jewelry',
    subcategoryAr: 'المجوهرات',
    departmentHandle: 'watches-jewelry',
    tags: ['New', '18k Gold'],
    availableForSale: true,
    isNew: true,
    createdAt: '2026-12-05T10:00:00Z',
    specs: [
      { label: 'Metal', labelAr: 'المعدن', value: 'Solid 18k Recycled Gold', valueAr: 'ذهب عيار 18 خالص' },
      { label: 'Weight', labelAr: 'الوزن', value: '48g approx.', valueAr: '48 غرام تقريباً' },
    ],
    priceRange: {
      minVariantPrice: { amount: '4950.00', currencyCode: 'USD' },
      maxVariantPrice: { amount: '4950.00', currencyCode: 'USD' },
    },
    featuredImage: { url: IMG_WATCHES, altText: 'Solstice Hand-Cast 18k Gold Cuff' },
    images: { nodes: [{ url: IMG_WATCHES, altText: 'Solstice Hand-Cast 18k Gold Cuff' }] },
    options: [{ id: 'opt-size-6', name: 'Size', values: ['Small', 'Medium'] }],
    variants: {
      nodes: [
        {
          id: 'demo-var-6-s',
          title: 'Small',
          sku: 'MA-JW-522-S',
          availableForSale: true,
          price: { amount: '4950.00', currencyCode: 'USD' },
          selectedOptions: [{ name: 'Size', value: 'Small' }],
        },
        {
          id: 'demo-var-6-m',
          title: 'Medium',
          sku: 'MA-JW-522-M',
          availableForSale: true,
          price: { amount: '4950.00', currencyCode: 'USD' },
          selectedOptions: [{ name: 'Size', value: 'Medium' }],
        },
      ],
    },
    collections: { nodes: [{ handle: 'watches-jewelry', title: 'Watches & Jewelry' }] },
  },
  {
    id: 'demo-prod-7',
    handle: 'alabaster-bronze-sculptural-lamp',
    title: 'Alabaster & Brushed Brass Table Lamp',
    titleAr: 'مصباح طاولة من المرمر والنحاس المصقول',
    description:
      'Hand-carved Spanish alabaster diffuser crowned over a faceted solid brushed-brass architectural plinth.',
    descriptionAr:
      'ناشر إضاءة منحوت يدوياً من المرمر الإسباني يعلو قاعدة معمارية من النحاس المصقول الصلب.',
    vendor: 'Aurelia Objects',
    productType: 'Lighting',
    productTypeAr: 'الإضاءة',
    subcategory: 'lighting',
    subcategoryAr: 'الإضاءة',
    departmentHandle: 'home-living',
    tags: ['Bestseller', 'Alabaster', 'Lighting'],
    availableForSale: true,
    bestseller: true,
    createdAt: '2026-10-08T10:00:00Z',
    specs: [
      { label: 'Materials', labelAr: 'المواد', value: 'Spanish Alabaster & Solid Brass', valueAr: 'مرمر إسباني ونحاس صلب' },
      { label: 'Dimensions', labelAr: 'الأبعاد', value: 'Height 42 cm · Diameter 26 cm', valueAr: 'الارتفاع 42 سم · القطر 26 سم' },
    ],
    priceRange: {
      minVariantPrice: { amount: '1650.00', currencyCode: 'USD' },
      maxVariantPrice: { amount: '1650.00', currencyCode: 'USD' },
    },
    compareAtPriceRange: {
      minVariantPrice: { amount: '1900.00', currencyCode: 'USD' },
    },
    featuredImage: { url: IMG_HOME, altText: 'Alabaster & Brushed Brass Table Lamp' },
    images: { nodes: [{ url: IMG_HOME, altText: 'Alabaster & Brushed Brass Table Lamp' }] },
    options: [{ id: 'opt-plug-7', name: 'Voltage', values: ['US 110V', 'EU / UK / GCC 220V'] }],
    variants: {
      nodes: [
        {
          id: 'demo-var-7-us',
          title: 'US 110V',
          sku: 'MA-HM-401-US',
          availableForSale: true,
          price: { amount: '1650.00', currencyCode: 'USD' },
          compareAtPrice: { amount: '1900.00', currencyCode: 'USD' },
          selectedOptions: [{ name: 'Voltage', value: 'US 110V' }],
        },
        {
          id: 'demo-var-7-eu',
          title: 'EU / UK / GCC 220V',
          sku: 'MA-HM-401-EU',
          availableForSale: true,
          price: { amount: '1650.00', currencyCode: 'USD' },
          compareAtPrice: { amount: '1900.00', currencyCode: 'USD' },
          selectedOptions: [{ name: 'Voltage', value: 'EU / UK / GCC 220V' }],
        },
      ],
    },
    collections: { nodes: [{ handle: 'home-living', title: 'Home & Living' }] },
  },
  {
    id: 'demo-prod-8',
    handle: 'tivoli-honed-travertine-tray',
    title: 'Tivoli Honed Travertine Architectural Tray',
    titleAr: 'صينية معمارية من حجر الترافرتين',
    description:
      'Milled from a single block of Roman Tivoli travertine with soft bullnose edges and natural open pores.',
    descriptionAr:
      'منحوتة من كتلة واحدة من حجر الترافرتين الروماني الفاخر بحواف ناعمة ومسام طبيعية.',
    vendor: 'Aurelia Objects',
    productType: 'Home Decoration',
    productTypeAr: 'ديكور المنزل',
    subcategory: 'home-decoration',
    subcategoryAr: 'ديكور المنزل',
    departmentHandle: 'home-living',
    tags: ['New', 'Travertine'],
    availableForSale: true,
    isNew: true,
    createdAt: '2026-12-02T10:00:00Z',
    specs: [
      { label: 'Stone', labelAr: 'الحجر', value: 'Unfilled Roman Travertine', valueAr: 'ترافرتين روماني طبيعي' },
      { label: 'Dimensions', labelAr: 'الأبعاد', value: '48 × 32 × 4 cm', valueAr: '48 × 32 × 4 سم' },
    ],
    priceRange: {
      minVariantPrice: { amount: '480.00', currencyCode: 'USD' },
      maxVariantPrice: { amount: '480.00', currencyCode: 'USD' },
    },
    featuredImage: { url: IMG_HOME, altText: 'Tivoli Honed Travertine Architectural Tray' },
    images: { nodes: [{ url: IMG_HOME, altText: 'Tivoli Honed Travertine Architectural Tray' }] },
    options: [{ id: 'opt-size-8', name: 'Finish', values: ['Honed Natural'] }],
    variants: {
      nodes: [
        {
          id: 'demo-var-8-nat',
          title: 'Honed Natural',
          sku: 'MA-HM-418',
          availableForSale: true,
          price: { amount: '480.00', currencyCode: 'USD' },
          selectedOptions: [{ name: 'Finish', value: 'Honed Natural' }],
        },
      ],
    },
    collections: { nodes: [{ handle: 'home-living', title: 'Home & Living' }] },
  },
  {
    id: 'demo-prod-9',
    handle: 'acoustique-m1-anodized-headphones',
    title: 'Acoustique M1 Anodized Studio Headphones',
    titleAr: 'سماعات أكوستيك M1 من الألمنيوم المؤكسد',
    description:
      'CNC-machined obsidian aluminum earcups, beryllium 40mm drivers, and lambskin memory cushions.',
    descriptionAr:
      'سماعات عالية الدقة بهيكل من الألمنيوم المؤكسد الأسود، محركات البيريليوم 40 مم ووسائد من جلد الحمل الناعم.',
    vendor: 'Aurelia Acoustics',
    productType: 'Smart Devices',
    productTypeAr: 'الأجهزة الذكية',
    subcategory: 'smart-devices',
    subcategoryAr: 'الأجهزة الذكية',
    departmentHandle: 'electronics-technology',
    tags: ['Bestseller', 'Audio'],
    availableForSale: true,
    bestseller: true,
    createdAt: '2026-11-05T10:00:00Z',
    specs: [
      { label: 'Drivers', labelAr: 'المحركات', value: '40mm Beryllium Dynamic', valueAr: 'محركات بيريليوم 40 مم' },
      { label: 'Battery', labelAr: 'البطارية', value: '38 hours lossless USB-C & wireless', valueAr: '38 ساعة تشغيل لاسلكي وسلكي' },
    ],
    priceRange: {
      minVariantPrice: { amount: '920.00', currencyCode: 'USD' },
      maxVariantPrice: { amount: '920.00', currencyCode: 'USD' },
    },
    featuredImage: { url: IMG_TECH, altText: 'Acoustique M1 Anodized Studio Headphones' },
    images: { nodes: [{ url: IMG_TECH, altText: 'Acoustique M1 Anodized Studio Headphones' }] },
    options: [{ id: 'opt-col-9', name: 'Finish', values: ['Anodized Obsidian', 'Brushed Titanium'] }],
    variants: {
      nodes: [
        {
          id: 'demo-var-9-obs',
          title: 'Anodized Obsidian',
          sku: 'MA-EL-601-O',
          availableForSale: true,
          price: { amount: '920.00', currencyCode: 'USD' },
          selectedOptions: [{ name: 'Finish', value: 'Anodized Obsidian' }],
        },
        {
          id: 'demo-var-9-tit',
          title: 'Brushed Titanium',
          sku: 'MA-EL-601-T',
          availableForSale: true,
          price: { amount: '920.00', currencyCode: 'USD' },
          selectedOptions: [{ name: 'Finish', value: 'Brushed Titanium' }],
        },
      ],
    },
    collections: { nodes: [{ handle: 'electronics-technology', title: 'Electronics & Technology' }] },
  },
  {
    id: 'demo-prod-10',
    handle: 'grand-tourer-pebbled-weekender',
    title: 'Grand Tourer Grained Calfskin Weekender',
    titleAr: 'حقيبة سفر غراند تورر من الجلد المحبب',
    description:
      'Cabin-proportioned travel duffle in full-grain bullhide with solid brass double zippers and leather passport folio.',
    descriptionAr:
      'حقيبة سفر بحجم المقصورة مصنوعة من الجلد المحبب الكامل مع سحابات نحاسية مزدوجة.',
    vendor: 'Maison Aurelia Voyage',
    productType: 'Travel Accessories',
    productTypeAr: 'إكسسوارات السفر',
    subcategory: 'travel-accessories',
    subcategoryAr: 'إكسسوارات السفر',
    departmentHandle: 'lifestyle-gifts',
    tags: ['New', 'Travel'],
    availableForSale: true,
    isNew: true,
    createdAt: '2026-12-06T10:00:00Z',
    specs: [
      { label: 'Capacity', labelAr: 'السعة', value: '42L International Cabin Approved', valueAr: '42 لتر مناسبة لمقصورة الطائرة' },
      { label: 'Leather', labelAr: 'الجلد', value: 'Full-grain Italian bullhide', valueAr: 'جلد إيطالي طبيعي كامل الحبة' },
    ],
    priceRange: {
      minVariantPrice: { amount: '1890.00', currencyCode: 'USD' },
      maxVariantPrice: { amount: '1890.00', currencyCode: 'USD' },
    },
    featuredImage: { url: IMG_TECH, altText: 'Grand Tourer Grained Calfskin Weekender' },
    images: { nodes: [{ url: IMG_TECH, altText: 'Grand Tourer Grained Calfskin Weekender' }] },
    options: [{ id: 'opt-col-10', name: 'Color', values: ['Obsidian', 'Saddle'] }],
    variants: {
      nodes: [
        {
          id: 'demo-var-10-obs',
          title: 'Obsidian',
          sku: 'MA-LF-702-O',
          availableForSale: true,
          price: { amount: '1890.00', currencyCode: 'USD' },
          selectedOptions: [{ name: 'Color', value: 'Obsidian' }],
        },
        {
          id: 'demo-var-10-sad',
          title: 'Saddle',
          sku: 'MA-LF-702-S',
          availableForSale: true,
          price: { amount: '1890.00', currencyCode: 'USD' },
          selectedOptions: [{ name: 'Color', value: 'Saddle' }],
        },
      ],
    },
    collections: { nodes: [{ handle: 'lifestyle-gifts', title: 'Lifestyle & Gifts' }] },
  },
];
