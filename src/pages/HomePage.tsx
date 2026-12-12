import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  ArrowRight,
  ShieldCheck,
  Truck,
  Building2,
  MapPin,
  ShoppingCart,
  Check,
  Tag,
  Sprout,
  Award,
  TrendingDown,
  PackageCheck,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { getProducts } from '../services/supabase';
import type { Product } from '../types/database.types';

const FEATURED_CATEGORIES = [
  {
    name: 'Kopi Specialty',
    description: 'Biji pilihan arabika & robusta langsung dari koperasi dataran tinggi',
    badge: 'Terlaris',
    query: 'Kopi',
  },
  {
    name: 'Rempah Nusantara',
    description: 'Kayu manis, pala, cengkeh, dan lada murni standar ekspor',
    badge: 'Grade A',
    query: 'Rempah',
  },
  {
    name: 'Beras & Biji-bijian',
    description: 'Beras organik & komoditas pangan lokal hasil panen terukur',
    badge: 'Organik',
    query: 'Beras',
  },
  {
    name: 'Kakao & Olahan',
    description: 'Biji kakao fermentasi dan bahan baku industri F&B',
    badge: 'B2B Ready',
    query: 'Kakao',
  },
];

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const { addToCart } = useCart();

  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [heroSearch, setHeroSearch] = useState<string>('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    const loadFeatured = async () => {
      try {
        setLoading(true);
        const data = await getProducts();
        if (isMounted && data) {
          setFeaturedProducts(data.slice(0, 6));
        }
      } catch {
        if (isMounted) {
          setFeaturedProducts([]);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadFeatured();
    return () => {
      isMounted = false;
    };
  }, []);

  const formatRupiah = (amount: number): string => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const handleHeroSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = heroSearch.trim();
    if (trimmed) {
      navigate(`/catalog?search=${encodeURIComponent(trimmed)}`);
    } else {
      navigate('/catalog');
    }
  };

  const handleQuickAdd = (product: Product) => {
    addToCart(product, 1);
    setToastMessage(`"${product.name}" ditambahkan ke keranjang!`);
    setTimeout(() => {
      setToastMessage((prev) =>
        prev === `"${product.name}" ditambahkan ke keranjang!` ? null : prev
      );
    }, 2800);
  };

  return (
    <div className="min-h-screen bg-stone-50">
      {/* Hero Section */}
      <section className="relative bg-emerald-950 text-white overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-emerald-800/40 via-emerald-950 to-stone-950" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 bg-emerald-900/90 border border-emerald-700/60 text-emerald-200 text-xs sm:text-sm font-medium px-3.5 py-1.5 rounded-full mb-6">
              <Sprout className="w-4 h-4 text-amber-400" />
              <span>Jembatan Digital Langsung antara Koperasi Tani & Pembeli</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
              Hasil Bumi Unggulan Nusantara,{' '}
              <span className="text-amber-400">Transparan dari Kebun ke Meja Anda.</span>
            </h1>

            <p className="mt-5 text-base sm:text-lg text-emerald-100/90 leading-relaxed max-w-2xl">
              NusaProduce memotong rantai tengkulak dengan menghubungkan Anda langsung ke
              koperasi petani terverifikasi. Nikmati harga eceran adil maupun diskon grosir
              B2B bertingkat untuk kafe, restoran, dan bisnis Anda.
            </p>

            {/* Quick Search Form */}
            <form
              onSubmit={handleHeroSearchSubmit}
              className="mt-8 bg-white p-2 rounded-2xl shadow-xl flex flex-col sm:flex-row gap-2 max-w-2xl"
            >
              <div className="relative flex-1">
                <Search className="w-5 h-5 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={heroSearch}
                  onChange={(e) => setHeroSearch(e.target.value)}
                  placeholder="Cari kopi Gayo, rempah, beras organik, atau nama koperasi..."
                  className="w-full pl-11 pr-4 py-3 text-stone-900 placeholder-stone-400 bg-transparent text-sm focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-sm rounded-xl transition cursor-pointer"
              >
                <span>Cari Komoditas</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            {/* Key Metrics */}
            <div className="mt-10 grid grid-cols-3 gap-4 sm:gap-8 max-w-xl pt-6 border-t border-emerald-800/70">
              <div>
                <p className="text-2xl sm:text-3xl font-bold text-white">100%</p>
                <p className="text-xs sm:text-sm text-emerald-200/80 mt-0.5">
                  Asal Koperasi Terlacak
                </p>
              </div>
              <div>
                <p className="text-2xl sm:text-3xl font-bold text-amber-400">Hemat 25%</p>
                <p className="text-xs sm:text-sm text-emerald-200/80 mt-0.5">
                  Harga Grosir B2B Tier
                </p>
              </div>
              <div>
                <p className="text-2xl sm:text-3xl font-bold text-white">QRIS & VA</p>
                <p className="text-xs sm:text-sm text-emerald-200/80 mt-0.5">
                  Transaksi Instan & Aman
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Value Propositions */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-stone-200 flex items-start gap-4">
            <div className="w-11 h-11 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-bold text-stone-900">Keterlacakan Pasca-Panen</h3>
              <p className="text-sm text-stone-600 mt-1">
                Setiap produk dilengkapi identitas koperasi, wilayah tanam, hingga profil
                sangrai dan kadar air.
              </p>
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-sm border border-stone-200 flex items-start gap-4">
            <div className="w-11 h-11 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
              <TrendingDown className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-bold text-stone-900">Harga Bertingkat B2C & B2B</h3>
              <p className="text-sm text-stone-600 mt-1">
                Beli satuan untuk rumah tangga atau otomatis dapatkan diskon grosir mulai 5
                pack dan ≥20 pack.
              </p>
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-sm border border-stone-200 flex items-start gap-4">
            <div className="w-11 h-11 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0">
              <Truck className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-bold text-stone-900">Dukungan Faktur Pajak & Kargo</h3>
              <p className="text-sm text-stone-600 mt-1">
                Siap melayani kebutuhan pengadaan kafe, hotel, dan distributor dengan opsi
                faktur pajak B2B.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
              Eksplorasi Komoditas
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-stone-900 mt-1">
              Kategori Hasil Bumi Pilihan
            </h2>
          </div>
          <Link
            to="/catalog"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 hover:text-emerald-800"
          >
            <span>Lihat Semua Katalog</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mt-6">
          {FEATURED_CATEGORIES.map((item) => (
            <Link
              key={item.name}
              to={`/catalog?search=${encodeURIComponent(item.query)}`}
              className="bg-white p-6 rounded-2xl border border-stone-200 hover:border-emerald-600 hover:shadow-md transition group flex flex-col justify-between"
            >
              <div>
                <span className="inline-block text-xs font-semibold bg-emerald-50 text-emerald-800 px-2.5 py-1 rounded-full">
                  {item.badge}
                </span>
                <h3 className="text-lg font-bold text-stone-900 mt-3 group-hover:text-emerald-700 transition">
                  {item.name}
                </h3>
                <p className="text-sm text-stone-600 mt-1.5 leading-relaxed">
                  {item.description}
                </p>
              </div>
              <div className="mt-5 inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                <span>Jelajahi kategori</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Products Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
              Panen Terbaru Koperasi
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-stone-900 mt-1">
              Komoditas Unggulan Minggu Ini
            </h2>
          </div>
          <Link
            to="/catalog"
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-medium rounded-xl transition self-start sm:self-auto"
          >
            <span>Buka Katalog Lengkap</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="bg-white rounded-2xl border border-stone-200 overflow-hidden animate-pulse"
              >
                <div className="h-48 bg-stone-200" />
                <div className="p-5 space-y-3">
                  <div className="h-4 bg-stone-200 rounded w-1/3" />
                  <div className="h-6 bg-stone-200 rounded w-3/4" />
                  <div className="h-10 bg-stone-200 rounded-xl mt-4" />
                </div>
              </div>
            ))}
          </div>
        ) : featuredProducts.length === 0 ? (
          <div className="mt-6 bg-white border border-stone-200 rounded-2xl p-8 text-center">
            <p className="text-stone-600 text-sm">
              Belum ada data produk yang dimuat. Pastikan koneksi Supabase aktif dan tabel
              produk sudah terisi.
            </p>
            <Link
              to="/catalog"
              className="mt-4 inline-flex items-center gap-2 px-5 py-2.5 bg-emerald-700 text-white text-sm font-medium rounded-xl hover:bg-emerald-800 transition"
            >
              <span>Cek Halaman Katalog</span>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">
            {featuredProducts.map((product) => (
              <div
                key={product.id}
                className="bg-white rounded-2xl border border-stone-200 shadow-sm hover:shadow-md transition flex flex-col overflow-hidden group"
              >
                <Link
                  to={`/product/${product.id}`}
                  className="relative block h-52 bg-stone-100 overflow-hidden"
                >
                  <img
                    src={product.image_url}
                    alt={product.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                  />
                  <span className="absolute top-3 left-3 bg-white/95 backdrop-blur-sm text-emerald-800 text-xs font-semibold px-3 py-1 rounded-full shadow-sm">
                    {product.category}
                  </span>
                </Link>

                <div className="p-5 flex-1 flex flex-col">
                  <div className="flex items-center gap-1.5 text-xs text-stone-500 mb-1.5">
                    <MapPin className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                    <span className="truncate">{product.origin_region}</span>
                  </div>

                  <Link
                    to={`/product/${product.id}`}
                    className="text-lg font-bold text-stone-900 hover:text-emerald-700 transition line-clamp-2"
                  >
                    {product.name}
                  </Link>

                  <p className="text-xs text-stone-600 mt-1 flex items-center gap-1.5">
                    <Building2 className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                    <span className="truncate">{product.cooperative_name}</span>
                  </p>

                  <div className="mt-4 pt-3 border-t border-stone-100">
                    <div>
                      <span className="text-xs text-stone-500 block">Harga Eceran</span>
                      <span className="text-lg font-bold text-emerald-800">
                        {formatRupiah(product.price_retail)}
                      </span>
                      <span className="text-xs text-stone-500">
                        {' '}
                        / {product.packaging_size}
                      </span>
                    </div>

                    <div className="mt-2 bg-amber-50 border border-amber-200/80 rounded-lg px-2.5 py-1.5 flex items-center gap-1.5 text-xs text-amber-900">
                      <Tag className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                      <span>
                        Grosir 5–19 pack:{' '}
                        <strong>{formatRupiah(product.price_b2b_tier1)}</strong>
                      </span>
                    </div>
                  </div>

                  <div className="mt-5 pt-2 flex items-center gap-2.5">
                    <Link
                      to={`/product/${product.id}`}
                      className="flex-1 text-center py-2.5 px-3 border border-stone-300 text-stone-700 hover:bg-stone-50 rounded-xl text-sm font-medium transition"
                    >
                      Detail
                    </Link>
                    <button
                      type="button"
                      disabled={product.stock <= 0}
                      onClick={() => handleQuickAdd(product)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-3 bg-emerald-700 hover:bg-emerald-800 disabled:bg-stone-300 text-white rounded-xl text-sm font-medium transition cursor-pointer disabled:cursor-not-allowed"
                    >
                      <ShoppingCart className="w-4 h-4" />
                      <span>{product.stock > 0 ? '+ Keranjang' : 'Habis'}</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* B2B Banner Callout */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-16 pb-20">
        <div className="bg-emerald-900 rounded-3xl p-8 sm:p-12 text-white flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 bg-emerald-800 text-amber-300 text-xs font-semibold px-3 py-1 rounded-full mb-4">
              <Award className="w-4 h-4" />
              <span>Skema Harga Grosir Otomatis di Keranjang</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold">
              Belanja Partai Besar untuk Kafe, Roastery, atau Restoran?
            </h2>
            <p className="mt-3 text-emerald-100 text-sm sm:text-base leading-relaxed">
              Sistem keranjang NusaProduce otomatis menghitung potongan harga{' '}
              <strong className="text-white">Tier 1 (5–19 pack)</strong> dan{' '}
              <strong className="text-white">Tier 2 (≥20 pack)</strong> tanpa perlu negosiasi
              manual, lengkap dengan opsi pengiriman kargo dan cetak faktur pajak.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 shrink-0 w-full lg:w-auto">
            <Link
              to="/catalog"
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-sm rounded-xl transition"
            >
              <PackageCheck className="w-4 h-4" />
              <span>Mulai Belanja Grosir</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 bg-stone-900 text-white px-4 py-3 rounded-xl shadow-lg flex items-center gap-2.5 text-sm">
          <div className="w-6 h-6 rounded-full bg-emerald-600 flex items-center justify-center shrink-0">
            <Check className="w-3.5 h-3.5 text-white" />
          </div>
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
};

export default HomePage;