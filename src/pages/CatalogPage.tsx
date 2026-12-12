import React, { useState, useEffect, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Search,
  SlidersHorizontal,
  ArrowUpDown,
  ShoppingCart,
  Check,
  Package,
  MapPin,
  RotateCcw,
  Building2,
  Tag,
  AlertCircle,
  X,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { getProducts } from '../services/supabase';
import type { Product } from '../types/database.types';

export const CatalogPage: React.FC = () => {
  const { addToCart } = useCart();
  const [searchParams, setSearchParams] = useSearchParams();

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [selectedCategory, setSelectedCategory] = useState<string>(
    searchParams.get('category') || 'Semua'
  );
  const [searchInput, setSearchInput] = useState<string>(
    searchParams.get('search') || ''
  );
  const [sortBy, setSortBy] = useState<'default' | 'price-asc' | 'price-desc'>('default');
  const [mobileFilterOpen, setMobileFilterOpen] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    const catParam = searchParams.get('category');
    const searchParam = searchParams.get('search');
    setSelectedCategory(catParam || 'Semua');
    if (searchParam !== null) {
      setSearchInput(searchParam);
    }
  }, [searchParams]);

  useEffect(() => {
    let isMounted = true;
    const fetchCatalog = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await getProducts();
        if (isMounted) {
          setProducts(data || []);
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err instanceof Error
              ? err.message
              : 'Gagal memuat katalog produk dari server.'
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchCatalog();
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

  const categoriesList = useMemo(() => {
    const unique = Array.from(new Set(products.map((p) => p.category).filter(Boolean)));
    return ['Semua', ...unique];
  }, [products]);

  const filteredProducts = useMemo(() => {
    return products
      .filter((product) => {
        const matchesCategory =
          selectedCategory === 'Semua' || product.category === selectedCategory;
        const q = searchInput.trim().toLowerCase();
        const matchesSearch =
          !q ||
          product.name.toLowerCase().includes(q) ||
          product.origin_region.toLowerCase().includes(q) ||
          product.cooperative_name.toLowerCase().includes(q) ||
          product.category.toLowerCase().includes(q);
        return matchesCategory && matchesSearch;
      })
      .sort((a, b) => {
        if (sortBy === 'price-asc') return a.price_retail - b.price_retail;
        if (sortBy === 'price-desc') return b.price_retail - a.price_retail;
        return 0;
      });
  }, [products, selectedCategory, searchInput, sortBy]);

  const handleCategoryChange = (category: string) => {
    setSelectedCategory(category);
    const nextParams = new URLSearchParams(searchParams);
    if (category === 'Semua') {
      nextParams.delete('category');
    } else {
      nextParams.set('category', category);
    }
    setSearchParams(nextParams);
    setMobileFilterOpen(false);
  };

  const handleSearchChange = (value: string) => {
    setSearchInput(value);
    const nextParams = new URLSearchParams(searchParams);
    if (value.trim()) {
      nextParams.set('search', value);
    } else {
      nextParams.delete('search');
    }
    setSearchParams(nextParams);
  };

  const handleResetFilters = () => {
    setSelectedCategory('Semua');
    setSearchInput('');
    setSortBy('default');
    setSearchParams({});
  };

  const handleAddToCart = (product: Product) => {
    addToCart(product, 1);
    setToastMessage(`"${product.name}" ditambahkan ke keranjang!`);
    setTimeout(() => {
      setToastMessage((prev) =>
        prev === `"${product.name}" ditambahkan ke keranjang!` ? null : prev
      );
    }, 2800);
  };

  return (
    <div className="min-h-screen bg-stone-50 pb-16">
      {/* Header Banner */}
      <div className="bg-emerald-900 text-white py-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="inline-flex items-center gap-2 bg-emerald-800/80 text-emerald-100 text-xs font-medium px-3 py-1 rounded-full mb-3">
            <Building2 className="w-3.5 h-3.5" />
            <span>Rantai Pasok Transparan Langsung dari Koperasi Tani</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
            Katalog Komoditas Unggulan
          </h1>
          <p className="mt-2 text-emerald-100 max-w-2xl text-sm sm:text-base">
            Pilih hasil bumi kualitas ekspor dengan keterlacakan asal kebun yang jelas.
            Tersedia harga grosir B2B otomatis untuk pembelian partai besar.
          </p>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        {/* Search & Sort Bar */}
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-stone-200 flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between">
          <div className="relative flex-1">
            <Search className="w-5 h-5 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder="Cari nama komoditas, daerah asal, atau nama koperasi..."
              className="w-full pl-11 pr-10 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:bg-white transition"
            />
            {searchInput && (
              <button
                type="button"
                onClick={() => handleSearchChange('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600"
                aria-label="Hapus pencarian"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileFilterOpen(!mobileFilterOpen)}
              className="md:hidden inline-flex items-center gap-2 px-4 py-2.5 bg-stone-100 hover:bg-stone-200 text-stone-700 rounded-xl text-sm font-medium transition"
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span>Kategori</span>
            </button>

            <div className="relative flex-1 md:flex-initial">
              <ArrowUpDown className="w-4 h-4 text-stone-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                value={sortBy}
                onChange={(e) =>
                  setSortBy(e.target.value as 'default' | 'price-asc' | 'price-desc')
                }
                className="w-full md:w-52 pl-9 pr-4 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-sm text-stone-700 focus:outline-none focus:ring-2 focus:ring-emerald-600"
              >
                <option value="default">Urutkan: Rekomendasi</option>
                <option value="price-asc">Harga: Terendah - Tertinggi</option>
                <option value="price-desc">Harga: Tertinggi - Terendah</option>
              </select>
            </div>
          </div>
        </div>

        {/* Category Pills */}
        <div
          className={`${
            mobileFilterOpen ? 'flex' : 'hidden md:flex'
          } flex-wrap items-center gap-2 mt-4`}
        >
          {categoriesList.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => handleCategoryChange(cat)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition ${
                  active
                    ? 'bg-emerald-700 text-white shadow-sm'
                    : 'bg-white text-stone-700 border border-stone-200 hover:border-emerald-600 hover:text-emerald-700'
                }`}
              >
                {cat}
              </button>
            );
          })}

          {(selectedCategory !== 'Semua' || searchInput || sortBy !== 'default') && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-amber-700 hover:text-amber-800"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Filter</span>
            </button>
          )}
        </div>

        {/* Status Info */}
        {!loading && !error && (
          <p className="mt-5 text-sm text-stone-500">
            Menampilkan <span className="font-semibold text-stone-800">{filteredProducts.length}</span> komoditas tersedia
          </p>
        )}

        {/* Loading State */}
        {loading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div
                key={n}
                className="bg-white rounded-2xl border border-stone-200 overflow-hidden animate-pulse"
              >
                <div className="h-48 bg-stone-200" />
                <div className="p-5 space-y-3">
                  <div className="h-4 bg-stone-200 rounded w-1/3" />
                  <div className="h-6 bg-stone-200 rounded w-3/4" />
                  <div className="h-4 bg-stone-200 rounded w-1/2" />
                  <div className="h-10 bg-stone-200 rounded-xl mt-4" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Error State */}
        {!loading && error && (
          <div className="mt-8 bg-red-50 border border-red-200 rounded-2xl p-6 text-center max-w-lg mx-auto">
            <AlertCircle className="w-10 h-10 text-red-600 mx-auto mb-3" />
            <h3 className="text-lg font-semibold text-red-900">Gagal Memuat Data</h3>
            <p className="text-sm text-red-700 mt-1">{error}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-4 px-5 py-2 bg-red-600 text-white text-sm font-medium rounded-xl hover:bg-red-700 transition"
            >
              Coba Lagi
            </button>
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && filteredProducts.length === 0 && (
          <div className="mt-8 bg-white border border-stone-200 rounded-2xl p-10 text-center max-w-lg mx-auto">
            <Package className="w-12 h-12 text-stone-400 mx-auto mb-3" />
            <h3 className="text-lg font-semibold text-stone-800">
              Komoditas Tidak Ditemukan
            </h3>
            <p className="text-sm text-stone-500 mt-1">
              Tidak ada produk yang cocok dengan kata kunci atau kategori yang dipilih.
            </p>
            <button
              type="button"
              onClick={handleResetFilters}
              className="mt-4 inline-flex items-center gap-2 px-5 py-2.5 bg-emerald-700 text-white text-sm font-medium rounded-xl hover:bg-emerald-800 transition"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Tampilkan Semua Produk</span>
            </button>
          </div>
        )}

        {/* Product Grid */}
        {!loading && !error && filteredProducts.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">
            {filteredProducts.map((product) => (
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
                  {product.stock <= 10 && product.stock > 0 && (
                    <span className="absolute top-3 right-3 bg-amber-500 text-white text-xs font-semibold px-2.5 py-1 rounded-full">
                      Sisa {product.stock}
                    </span>
                  )}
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

                  {/* Pricing Box */}
                  <div className="mt-4 pt-3 border-t border-stone-100">
                    <div className="flex items-baseline justify-between">
                      <div>
                        <span className="text-xs text-stone-500 block">Harga Eceran</span>
                        <span className="text-lg font-bold text-emerald-800">
                          {formatRupiah(product.price_retail)}
                        </span>
                        <span className="text-xs text-stone-500"> / {product.packaging_size}</span>
                      </div>
                    </div>

                    <div className="mt-2 bg-amber-50 border border-amber-200/80 rounded-lg px-2.5 py-1.5 flex items-center gap-1.5 text-xs text-amber-900">
                      <Tag className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                      <span>
                        Grosir B2B (5–19 pack):{' '}
                        <strong>{formatRupiah(product.price_b2b_tier1)}</strong> | ≥20:{' '}
                        <strong>{formatRupiah(product.price_b2b_tier2)}</strong>
                      </span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="mt-5 pt-2 flex items-center gap-2.5">
                    <Link
                      to={`/product/${product.id}`}
                      className="flex-1 text-center py-2.5 px-3 border border-stone-300 text-stone-700 hover:bg-stone-50 rounded-xl text-sm font-medium transition"
                    >
                      Detail & Trace
                    </Link>
                    <button
                      type="button"
                      disabled={product.stock <= 0}
                      onClick={() => handleAddToCart(product)}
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
      </div>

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

export default CatalogPage;