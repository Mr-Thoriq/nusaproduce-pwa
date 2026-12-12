# Product Requirements Document (PRD): NusaProduce.com

## 1. Core Value Proposition
B2C & B2B agricultural commodity marketplace bridging Koperasi Tani Nusantara directly with consumers and cafes/restaurants, featuring origin traceability and automatic B2B tiered wholesale pricing.

## 2. Target User Flow (End-to-End Demo)
1. **Home Page (`/`):**
   - Top navigation bar with Logo, Search input, links (Home, Katalog, Tentan Kami), Wishlist icon, and Cart badge counter.
   - Category sub-bar: `Kopi Spesialti`, `Teh Artisan`, `Rempah Murni`, `Gula Kelapa`, `Kakao`.
   - Hero section: *"Pemberdayaan Petani Lokal Melalui Solusi Komoditas Nusantara"* with CTA *"Jelajahi Katalog"*, stats (`96% Tingkat Kepuasan`, `100% Murni & Traceable`).
   - Value proposition section (*Kemitraan Koperasi Tani, Rantai Pasok Adil, Jaminan Mutu*), key metrics (`2026`, `15+ Koperasi Mitra`, `100% Produk Murni`, `5+ Kategori`), *Komoditas Pilihan Nusantara* featured product cards, B2B testimonial (*Budi Santoso - Pemilik Kedai Kopi Kita*), FAQ accordion, and dark footer.
2. **Product Catalog / PLP (`/catalog`):**
   - Left filter sidebar (collapsible drawer on mobile): Price range (`From` - `To`), Koperasi Tani Mitra (`Kop. Maju Bersama (Simalungun)`, `Kop. Gayo Organik (Aceh)`, `Poktan Gunung Halu (Jabar)`, `Kop. Nira Mandiri`), Kemasan (`250 Gram`, `500 Gram`, `1 Kilogram (B2B Bulk)`), and Level Roasting (`Full Washed`, `Natural Process`, `Medium Roast`).
   - Top bar showing total products found and sort dropdown (`Paling Sesuai`, `Harga Terendah`, `Harga Tertinggi`).
   - Product grid cards showing image, title, retail price, `"Tersedia Harga Grosir B2B"` badge, Wishlist toggle, Add-to-Cart icon, and `"Beli Sekarang"` button.
3. **Product Detail Page / PDP (`/product/:id`):**
   - Breadcrumb navigation (`Beranda > Katalog > Kategori > Nama Produk`).
   - Left image gallery with thumbnails; Right purchase panel with title, retail price, packaging selector (`250g`, `500g`, `1kg`), and **B2B Tiered Pricing Cards**:
     - `1–4 pack`: Retail price (e.g., `Rp85.000 / pack`)
     - `5–19 pack`: B2B Tier 1 discounted price (e.g., `Rp78.000 / pack`)
     - `>= 20 pack`: B2B Tier 2 bulk price (e.g., `Rp70.000 / pack`)
   - Action buttons: `+ Favoritkan` and `+ Masukkan Keranjang`.
   - **Origin Traceability Table:** Asal Daerah, Mitra Pengolah, Varietas, Ketinggian Kebun, Proses Pascapanen, Cupping Score, Tingkat Sangrai.
   - Customer Reviews summary (4.8/5) and Related Products (*Produk Terkait*).
4. **Shopping Cart (`/cart`):**
   - List of added items showing thumbnail, title, SKU & Koperasi name, `- / +` quantity stepper (automatically recalculating unit price if quantity crosses B2B tier thresholds `>= 5` or `>= 20`), line subtotal, and remove (`X`) button.
   - Order Summary card: Promo code input (e.g., `NUSAFAIR` gives Rp20.000 discount), B2B Membership ID verification input (`ID Kemitraan Kafe / NIB`), Subtotal, Diskon Grosir B2B, Estimasi Ongkir, Total, and CTA *"Lanjut ke Pengiriman"*.
5. **Checkout Stepper Flow (`/checkout`):**
   - Visual 3-step progress header: **Langkah 1: Alamat Pengiriman** -> **Langkah 2: Opsi Pengiriman** -> **Langkah 3: Pembayaran & Faktur**.
   - **Step 1 (Alamat):** Radio selection between pre-loaded demo addresses (`Thoriq Haqqi - RUMAH / B2C` & `Kedai Kopi Kita (Budi S.) - KAFE / B2B`) plus an inline modal/form to *"Tambah Alamat Pengiriman Baru"*.
   - **Step 2 (Pengiriman):** Radio selection for shipping options:
     - `Ekspedisi Reguler (JNE / J&T / SiCepat)` — `Rp18.000` (2–3 Hari Kerja)
     - `Kargo B2B (JTR / Indah Cargo)` — `Rp45.000` (3–4 Hari Kerja)
     - `Pengiriman Instan / Sameday (GrabExpress / GoSend)` — `Rp25.000` (Pilih Jadwal Kirim)
   - **Step 3 (Pembayaran & Faktur):**
     - Left column: Final Ringkasan Pesanan (items, chosen address, chosen shipping, subtotal, B2B discount, shipping cost, final total).
     - Right column: Payment method tabs (`QRIS / E-Wallet` displaying a clean scannable QRIS card mock, `Virtual Account Bank`, `Transfer Bank`), checkbox *"Terbitkan Invoice & Faktur Pajak Digital Otomatis (Format PDF)"*, and primary button **"Bayar Sekarang"**.
     - **Action on Submit:** Saves the complete order payload into the Supabase `orders` table, clears the cart, and displays a success receipt modal with the generated `order_number` and option to view Order History (`/orders`).
6. **Order History (`/orders`):**
   - Fetches submitted orders from Supabase `orders` table so the lecturer can verify live database persistence during the demo.