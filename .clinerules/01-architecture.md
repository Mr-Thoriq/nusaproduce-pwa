 # Project Rules & Architecture: NusaProduce PWA

## 1. Project Goal
Build a functional, mobile-first Progressive Web App (PWA) for **NusaProduce.com**, an Agri-Food & Specialty Produce Marketplace (B2C & B2B) connecting local farmer cooperatives (Koperasi Tani) directly with retail consumers and F&B businesses. The application must connect to a real Supabase database and be configured for seamless deployment on **GitHub Pages** and packaging via **PWABuilder**.

## 2. Tech Stack Constraints
- **Framework:** React 19 + Vite + TypeScript (`.tsx` / `.ts`)
- **Styling:** Tailwind CSS (Clean white `#FFFFFF` background, dark charcoal/black `#111111` primary buttons & footer, warm gold/amber `#EAB308` accent badges/highlights).
- **Icons:** `lucide-react`
- **Routing:** MUST use `HashRouter` from `react-router-dom`. NEVER use `BrowserRouter` to avoid 404 refresh errors on GitHub Pages.
- **Backend / DB:** `@supabase/supabase-js` reading `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` from `import.meta.env`.
- **PWA:** `vite-plugin-pwa` configured with `display: "standalone"`, valid manifest icons, and `base: "/nusaproduce-pwa/"` in `vite.config.ts`.

## 3. Clean 3-Layer Architecture
Strictly separate code responsibilities into these folders:
1. `src/types/database.types.ts` — Shared TypeScript interfaces matching the Supabase schema (`Product`, `CartItem`, `Order`, `ShippingAddress`).
2. `src/services/supabase.ts` — Supabase client initialization and pure data-access functions (`getProducts`, `getProductById`, `createOrder`, `getOrders`).
3. `src/context/CartContext.tsx` — Global state management for shopping cart items, automatic B2B tiered pricing calculations, promo codes (`NUSAFAIR`), selected shipping address, shipping method, and payment state.
4. `src/pages/` & `src/components/` — Responsive UI components and pages.

## 4. Strict Guardrails
- **Guest Checkout Flow (CRITICAL):** Do NOT block users with a mandatory Login/Register wall. Users must be able to browse from Home -> Catalog -> Product Detail -> Cart -> Checkout Steps 1-3 immediately and submit real orders to Supabase.
- **No Hardcoded Product Catalog:** All catalog items must be fetched dynamically from the `products` table in Supabase (you may provide a clean loading skeleton while fetching).
- **Mobile-First Responsiveness:** Desktop sidebars (like Catalog filters) must collapse into a slide-over drawer/modal on mobile viewports, and navigation must include a mobile-friendly menu or bottom bar.
- **Indonesian Language UI:** All user-facing labels, buttons, currency formatting (`Rp85.000`), and notifications must be in natural Bahasa Indonesia.