import { z } from 'zod';

export const localeSchema = z.enum(['EN', 'AR']).default('EN');
export const countrySchema = z
  .string()
  .regex(/^[A-Z]{2}$/, 'Invalid ISO 3166-1 alpha-2 country code')
  .default('US');

export const productsQuerySchema = z.object({
  country: countrySchema.optional(),
  language: localeSchema.optional(),
  collection: z.string().max(120).optional(),
  query: z.string().max(200).optional(),
  sort: z
    .enum(['FEATURED', 'NEWEST', 'BEST_SELLING', 'PRICE_ASC', 'PRICE_DESC'])
    .optional()
    .default('FEATURED'),
  after: z.string().max(200).optional(),
  first: z.coerce.number().int().min(1).max(48).optional().default(24),
});

export const searchQuerySchema = z.object({
  q: z.string().min(1).max(160),
  country: countrySchema.optional(),
  language: localeSchema.optional(),
});

export const cartLineInputSchema = z.object({
  merchandiseId: z.string().min(1).max(200),
  quantity: z.number().int().min(1).max(50),
});

export const cartCreateSchema = z.object({
  country: countrySchema.optional(),
  language: localeSchema.optional(),
  lines: z.array(cartLineInputSchema).max(50).optional().default([]),
});

export const cartLinesAddSchema = z.object({
  cartId: z.string().min(1).max(300),
  country: countrySchema.optional(),
  language: localeSchema.optional(),
  lines: z.array(cartLineInputSchema).min(1).max(50),
});

export const cartLinesUpdateSchema = z.object({
  cartId: z.string().min(1).max(300),
  country: countrySchema.optional(),
  language: localeSchema.optional(),
  lines: z
    .array(
      z.object({
        id: z.string().min(1).max(300),
        quantity: z.number().int().min(0).max(50),
      }),
    )
    .min(1)
    .max(50),
});

export const cartLinesRemoveSchema = z.object({
  cartId: z.string().min(1).max(300),
  country: countrySchema.optional(),
  language: localeSchema.optional(),
  lineIds: z.array(z.string().min(1).max(300)).min(1).max(50),
});

export const cartDiscountSchema = z.object({
  cartId: z.string().min(1).max(300),
  country: countrySchema.optional(),
  language: localeSchema.optional(),
  discountCodes: z.array(z.string().trim().min(1).max(64)).max(5),
});

export const customerLoginSchema = z.object({
  email: z.string().trim().email().max(180),
  password: z.string().min(5).max(128),
});

export const customerRegisterSchema = z.object({
  email: z.string().trim().email().max(180),
  password: z.string().min(5).max(128),
  firstName: z.string().trim().min(1).max(80),
  lastName: z.string().trim().min(1).max(80),
});

export const trackOrderSchema = z.object({
  orderNumber: z.string().trim().min(2).max(40),
  email: z.string().trim().email().max(180),
});

export const contactSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(180),
  subject: z.string().trim().min(2).max(160),
  message: z.string().trim().min(10).max(2000),
});

export const newsletterSchema = z.object({
  email: z.string().trim().email().max(180),
  locale: z.enum(['en', 'ar']).optional().default('en'),
});
