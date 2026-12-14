# Maison Aurelia — Shopify Storefront Setup & Production Deployment Guide

## 1. Architecture Note
Because this workspace runs on **Vite + React 19 + TypeScript + Express (`server.ts`)** rather than Next.js App Router, all server-side Shopify Storefront API calls, Admin API lookups, Zod request validation, rate limiting, `HttpOnly` customer session cookies, `/sitemap.xml`, and `/robots.txt` are implemented cleanly in the Express backend (`server.ts` and `server/shopify.ts`), while bilingual `/en/*` and `/ar/*` routing, RTL/LTR layout switching, and UI views run in the React SPA.

## 2. Obtaining Shopify Credentials
1. Log into your **Shopify Admin** (`https://admin.shopify.com`).
2. Go to **Settings -> Apps and sales channels -> Develop apps** (enable custom app development if needed).
3. Create an app (e.g., `Maison Aurelia Headless Storefront`).
4. Under **Configuration**:
   - Configure **Storefront API integration** scopes:
     - `unauthenticated_read_product_listings`
     - `unauthenticated_read_product_inventory`
     - `unauthenticated_read_collection_listings`
     - `unauthenticated_write_checkouts`
     - `unauthenticated_read_checkouts`
     - `unauthenticated_read_customers`
     - `unauthenticated_write_customers`
   - *(Optional, only required for `/api/track-order`)* Configure **Admin API integration** scope:
     - `read_orders`
5. Install the app and copy the generated **Storefront API access token** (and optional **Admin API access token**).

## 3. Environment Variables
Set these in your deployment environment or AI Studio Secrets panel (never commit real tokens or place private tokens in `VITE_*` / `NEXT_PUBLIC_*` client variables):

- `SHOPIFY_STORE_DOMAIN=your-store.myshopify.com`
- `SHOPIFY_STOREFRONT_ACCESS_TOKEN=your_storefront_token`
- `SHOPIFY_STOREFRONT_API_VERSION=2025-01`
- `SHOPIFY_ADMIN_ACCESS_TOKEN=` *(optional, server-side only for `/api/track-order`)*
- `NEXT_PUBLIC_SITE_URL=https://your-domain.com`

## 4. Shopify Markets & Bilingual Configuration
1. In **Shopify Admin -> Settings -> Languages**, add **Arabic (`ar`)** alongside **English (`en`)** and publish translations via Shopify Translate & Adapt.
2. In **Shopify Admin -> Settings -> Markets**, configure international countries, localized currencies, and shipping zones.
3. Organize your **Shopify Collections** to match or extend the 6 department handles:
   - `fashion-clothing`
   - `beauty-fragrances`
   - `electronics-technology`
   - `home-living`
   - `watches-jewelry`
   - `lifestyle-gifts`

## 5. Production Build & Start
```bash
npm run build
NODE_ENV=production npm start
```
The Express server serves the built static assets from `dist/` and all `/api/*` Shopify proxy routes on port `3000`.
