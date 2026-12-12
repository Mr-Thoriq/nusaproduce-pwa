-- 1. Create Products Table
CREATE TABLE IF NOT EXISTS public.products (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  sku TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  cooperative_name TEXT NOT NULL,
  origin_region TEXT NOT NULL,
  packaging_size TEXT NOT NULL,
  roast_level TEXT,
  price_retail NUMERIC NOT NULL,
  price_b2b_tier1 NUMERIC NOT NULL, -- 5 - 19 pack
  price_b2b_tier2 NUMERIC NOT NULL, -- >= 20 pack
  stock INTEGER NOT NULL DEFAULT 100,
  image_url TEXT NOT NULL,
  description TEXT,
  traceability_specs JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. Create Orders Table
CREATE TABLE IF NOT EXISTS public.orders (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  order_number TEXT UNIQUE NOT NULL,
  customer_name TEXT NOT NULL,
  customer_type TEXT NOT NULL DEFAULT 'B2C',
  shipping_address TEXT NOT NULL,
  shipping_method TEXT NOT NULL,
  shipping_cost NUMERIC NOT NULL,
  payment_method TEXT NOT NULL,
  needs_tax_invoice BOOLEAN DEFAULT false,
  items JSONB NOT NULL,
  subtotal NUMERIC NOT NULL,
  discount_amount NUMERIC NOT NULL DEFAULT 0,
  total_amount NUMERIC NOT NULL,
  status TEXT NOT NULL DEFAULT 'Dibayar (Menunggu Pengiriman)',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. Enable Row Level Security (RLS) with Public Demo Access
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read access on products"
  ON public.products FOR SELECT USING (true);

CREATE POLICY "Allow public insert access on orders"
  ON public.orders FOR INSERT WITH CHECK (true);

CREATE POLICY "Allow public read access on orders"
  ON public.orders FOR SELECT USING (true);

-- 4. Seed Initial Commodity Data (Matching NusaProduce UI Design)
INSERT INTO public.products (
  sku, name, category, cooperative_name, origin_region, packaging_size, roast_level,
  price_retail, price_b2b_tier1, price_b2b_tier2, stock, image_url, description, traceability_specs
) VALUES
(
  'KOP-GAYO-001',
  'Kopi Arabika Gayo Single Origin (1kg)',
  'Kopi Spesialti',
  'Kop. Gayo Organik (Aceh)',
  'Takengon, Aceh Tengah',
  '1 Kilogram (B2B)',
  'Medium Roast',
  85000, 78000, 70000, 150,
  'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?auto=format&fit=crop&w=800&q=80',
  'Dipanen langsung oleh Koperasi Tani Gayo Organik dari ketinggian 1.400 mdpl. Memiliki aroma floral yang kuat, acidity seimbang, serta sentuhan rasa fruity khas kopi Arabika Gayo murni.',
  '{"varietas": "Arabika (Abyssinia & Bourbon)", "ketinggian": "1.300 - 1.500 mdpl", "proses": "Full Washed Process", "cupping_score": "84.5 (Specialty Grade)"}'::jsonb
),
(
  'KOP-SIM-002',
  'Kopi Robusta Simalungun Specialty (250g)',
  'Kopi Spesialti',
  'Kop. Maju Bersama (Simalungun)',
  'Simalungun, Sumatera Utara',
  '250 Gram',
  'Natural Process',
  60000, 54000, 48000, 120,
  'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=800&q=80',
  'Biji kopi Robusta petik merah dari dataran tinggi Simalungun dengan body tebal dan notes cokelat hitam serta kacang panggang.',
  '{"varietas": "Robusta Fine", "ketinggian": "900 - 1.100 mdpl", "proses": "Natural Process", "cupping_score": "82.0"}'::jsonb
),
(
  'TEH-TLG-002',
  'Teh Telang Herbal Artisan (100g)',
  'Teh Artisan',
  'Poktan Gunung Halu (Jabar)',
  'Bandung Barat, Jawa Barat',
  '250 Gram',
  'Full Washed',
  45000, 40000, 35000, 90,
  'https://images.unsplash.com/photo-1564890369478-c89ca6d9cde9?auto=format&fit=crop&w=800&q=80',
  'Bunga telang biru organik yang dikeringkan secara higienis untuk menjaga kandungan antioksidan alami dan warna biru pekat saat diseduh.',
  '{"varietas": "Clitoria Ternatea Organik", "ketinggian": "1.000 mdpl", "proses": "Solar Dehydration", "sertifikasi": "P-IRT & Organik"}'::jsonb
),
(
  'GLA-KLP-003',
  'Gula Kelapa Organik Murni (1kg)',
  'Gula Kelapa',
  'Kop. Nira Mandiri',
  'Kulon Progo, Yogyakarta',
  '1 Kilogram (B2B)',
  NULL,
  32000, 29000, 26000, 200,
  'https://images.unsplash.com/photo-1622484211148-716598e494d4?auto=format&fit=crop&w=800&q=80',
  'Gula semut kelapa organik murni dengan indeks glikemik rendah, cocok untuk pemanis alami minuman kafe maupun kebutuhan rumah tangga.',
  '{"varietas": "Nira Kelapa Genjah", "kadar_air": "< 2%", "proses": "Kristalisasi Alami", "sertifikasi": "Halal & Organik"}'::jsonb
),
(
  'RMP-KYM-004',
  'Kayu Manis Murni Bubuk Premium (250g)',
  'Rempah Murni',
  'Kop. Maju Bersama (Simalungun)',
  'Kerinci, Jambi',
  '250 Gram',
  NULL,
  28000, 25000, 22000, 110,
  'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=800&q=80',
  'Bubuk kayu manis Cassia Vera pilihan dengan kadar minyak atsiri tinggi dan aroma manis pedas yang hangat.',
  '{"varietas": "Cinnamomum Burmannii", "ketinggian": "1.200 mdpl", "proses": "Fine Grinding", "sertifikasi": "P-IRT"}'::jsonb
),
(
  'KKO-NIB-005',
  'Cacao Nibs Panggang Fermentasi (500g)',
  'Kakao',
  'Poktan Gunung Halu (Jabar)',
  'Luwu Timur, Sulawesi Selatan',
  '500 Gram',
  'Medium Roast',
  55000, 49000, 44000, 80,
  'https://images.unsplash.com/photo-1548907040-4baa42d10919?auto=format&fit=crop&w=800&q=80',
  'Biji kakao fermentasi penuh yang disangrai dan dipecah kasar tanpa tambahan gula, ideal untuk topping minuman dan bakery.',
  '{"varietas": "Trinitario Fermentasi", "fermentasi": "5 Hari Box Kayu", "proses": "Medium Roast", "sertifikasi": "Halal"}'::jsonb
);