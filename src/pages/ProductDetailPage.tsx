import React, { useState, useEffect, useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Building2,
  MapPin,
  Package,
  ShieldCheck,
  ShoppingCart,
  Check,
  Minus,
  Plus,
  Tag,
  Sparkles,
  AlertCircle,
  Flame,
  Info,
  FileCheck2,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { getProducts } from '../services/supabase';
import type { Product } from '../types/database.types';

export const ProductDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { addToCart } = useCart();

  const [product, setProduct] = useState<Product | null>(null);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [quantity, setQuantity] = useState<number>(1);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    const fetchProductDetail = async () => {
      try {
        setLoading(true);
        setError(null);
        setQuantity(1);

        const allProducts = await getProducts();
        if (!isMounted) return;

        const found = (allProducts || []).find((item) => item.id === id) || null;
        setProduct(found);

        if (found) {
          const related = (allProducts || [])
            .filter((item) => item.id !== found.id && item.category === found.category)
            .slice(0, 3);
          setRelatedProducts(related);
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err instanceof Error
              ? err.message
              : 'Gagal memuat detail komoditas dari server.'
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchProductDetail();
    return () => {
      isMounted = false;
    };
  }, [id]);

  const formatRupiah = (amount: number): string => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const pricingInfo = useMemo(() => {
    if (!product) {
      return {
        unitPrice: 0,
        tierLabel: 'Harga Eceran (B2C)',
        isDiscounted: false,
        savingsPerUnit: 0,
        subtotal: 0,
        totalSavings: 0,
      };
    }

    let unitPrice = product.price_retail;
    let tierLabel = 'Harga Eceran (1–4 pack)';
    let isDiscounted = false;

    if (quantity >= 20) {
      unitPrice = product.price_b2b_tier2;
      tierLabel = 'Grosir B2B Tier 2 (≥20 pack)';
      isDiscounted = true;
    } else if (quantity >= 5) {
      unitPrice = product.price_b2b_tier1;
      tierLabel = 'Grosir B2B Tier 1 (5–19 pack)';
      isDiscounted = true;
    }

    const savingsPerUnit = Math.max(0, product.price_retail - unitPrice);

    return {
      unitPrice,
      tierLabel,
      isDiscounted,
      savingsPerUnit,
      subtotal: unitPrice * quantity,
      totalSavings: savingsPerUnit * quantity,
    };
  }, [product, quantity]);

  const traceabilityEntries = useMemo(() => {
    if (!product?.traceability_specs || typeof product.traceability_specs !== 'object') {
      return [];
    }
    return Object.entries(product.traceability_specs).filter(
      ([, val]) => val !== null && val !== undefined && String(val).trim() !== ''
    );
  }, [product]);

  const formatSpecKey = (rawKey: string): string => {
    return rawKey
      .replace(/_/g, ' ')
      .replace(/\b\w/g, (char) => char.toUpperCase());
  };

  const handleDecreaseQty = () => {
    setQuantity((prev) => Math.max(1, prev - 1));
  };

  const handleIncreaseQty = () => {
    if (!product) return;
    setQuantity((prev) => Math.min(product.stock, prev + 1));
  };

  const handleQuantityInput = (value: string) => {
    if (!product) return;
    const parsed = parseInt(value, 10);
    if (isNaN(parsed) || parsed < 1) {
      setQuantity(1);
    } else {
      setQuantity(Math.min(product.stock, parsed));
    }
  };

  const handleAddToCart = () => {
    if (!product || product.stock <= 0) return;
    addToCart(product, quantity);
    setToastMessage(
      `${quantity} pack "${product.name}" ditambahkan ke keranjang!`
    );
    setTimeout(() => {
      setToastMessage((prev) =>
        prev === `${quantity} pack "${product.name}" ditambahkan ke keranjang!`
          ? null
          : prev
      );
    }, 3000);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-stone-50 py-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto animate-pulse space-y-8">
          <div className="h-5 w-40 bg-stone-200 rounded" />
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 bg-white p-6 sm:p-8 rounded-3xl border border-stone-200">
            <div className="h-80 sm:h-96 bg-stone-200 rounded-2xl" />
            <div className="space-y-4">
              <div className="h-4 w-32 bg-stone-200 rounded" />
              <div className="h-8 w-3/4 bg-stone-200 rounded" />
              <div className="h-4 w-1/2 bg-stone-200 rounded" />
              <div className="h-28 bg-stone-200 rounded-2xl" />
              <div className="h-12 bg-stone-200 rounded-xl" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="min-h-screen bg-stone-50 py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-lg mx-auto bg-white border border-stone-200 rounded-2xl p-8 text-center shadow-sm">
          <AlertCircle className="w-12 h-12 text-amber-600 mx-auto mb-3" />
          <h2 className="text-xl font-bold text-stone-900">
            {error ? 'Terjadi Kesalahan' : 'Komoditas Tidak Ditemukan'}
          </h2>
          <p className="text-sm text-stone-600 mt-2">
            {error ||
              'Produk yang Anda cari tidak tersedia atau telah dihapus dari katalog koperasi.'}
          </p>
          <Link
            to="/catalog"
            className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-medium rounded-xl transition"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali ke Katalog</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-stone-50 pb-20">
      {/* Breadcrumb Top Bar */}
      <div className="bg-white border-b border-stone-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between gap-4">
          <Link
            to="/catalog"
            className="inline-flex items-center gap-2 text-sm font-medium text-stone-600 hover:text-emerald-700 transition"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali ke Katalog</span>
          </Link>
          <span className="text-xs font-mono text-stone-400">SKU: {product.sku}</span>
        </div>
      </div>

      {/* Main Product Section */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        <div className="bg-white rounded-3xl border border-stone-200 shadow-sm overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 p-6 sm:p-8 lg:p-10">
            {/* Left: Image & Origin Card */}
            <div className="lg:col-span-5 flex flex-col gap-4">
              <div className="relative aspect-square rounded-2xl bg-stone-100 overflow-hidden border border-stone-200">
                <img
                  src={product.image_url}
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
                <span className="absolute top-3.5 left-3.5 bg-emerald-800 text-white text-xs font-semibold px-3 py-1.5 rounded-full shadow">
                  {product.category}
                </span>
              </div>

              {/* Cooperative Traceability Highlight Box */}
              <div className="bg-emerald-50/80 border border-emerald-200 rounded-2xl p-4 space-y-2.5">
                <div className="flex items-center gap-2 text-emerald-900 font-semibold text-sm">
                  <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" />
                  <span>Asal Koperasi & Wilayah Terverifikasi</span>
                </div>
                <div className="text-xs text-stone-700 space-y-1.5 pl-6">
                  <p className="flex items-center gap-1.5">
                    <Building2 className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                    <span>
                      Mitra: <strong>{product.cooperative_name}</strong>
                    </span>
                  </p>
                  <p className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                    <span>
                      Wilayah: <strong>{product.origin_region}</strong>
                    </span>
                  </p>
                </div>
              </div>
            </div>

            {/* Right: Product Info, Tier Pricing & Cart Actions */}
            <div className="lg:col-span-7 flex flex-col justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium bg-stone-100 text-stone-700 px-3 py-1 rounded-full">
                    <Package className="w-3.5 h-3.5 text-emerald-700" />
                    <span>Kemasan: {product.packaging_size}</span>
                  </span>
                  {product.roast_level && (
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium bg-amber-100 text-amber-900 px-3 py-1 rounded-full">
                      <Flame className="w-3.5 h-3.5 text-amber-700" />
                      <span>Profil: {product.roast_level}</span>
                    </span>
                  )}
                  <span
                    className={`text-xs font-semibold px-3 py-1 rounded-full ${
                      product.stock > 0
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-red-100 text-red-700'
                    }`}
                  >
                    {product.stock > 0 ? `Stok Tersedia: ${product.stock} pack` : 'Stok Habis'}
                  </span>
                </div>

                <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900 tracking-tight">
                  {product.name}
                </h1>

                {product.description && (
                  <p className="mt-3 text-sm sm:text-base text-stone-600 leading-relaxed">
                    {product.description}
                  </p>
                )}

                {/* Dynamic Price Display */}
                <div className="mt-6 p-5 rounded-2xl bg-stone-50 border border-stone-200">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
                      {pricingInfo.tierLabel}
                    </span>
                    {pricingInfo.isDiscounted && (
                      <span className="inline-flex items-center gap-1 text-xs font-bold bg-amber-500 text-stone-950 px-2.5 py-0.5 rounded-full">
                        <Sparkles className="w-3 h-3" />
                        <span>Hemat {formatRupiah(pricingInfo.savingsPerUnit)} / pack</span>
                      </span>
                    )}
                  </div>

                  <div className="mt-2 flex items-baseline gap-2.5">
                    <span className="text-3xl font-extrabold text-emerald-800">
                      {formatRupiah(pricingInfo.unitPrice)}
                    </span>
                    <span className="text-sm text-stone-500">/ {product.packaging_size}</span>
                    {pricingInfo.isDiscounted && (
                      <span className="text-sm text-stone-400 line-through">
                        {formatRupiah(product.price_retail)}
                      </span>
                    )}
                  </div>

                  {/* B2B Tier Breakdown Table */}
                  <div className="mt-4 pt-4 border-t border-stone-200/80">
                    <p className="text-xs font-semibold text-stone-700 flex items-center gap-1.5 mb-2.5">
                      <Tag className="w-3.5 h-3.5 text-amber-600" />
                      <span>Skema Harga Bertingkat (Otomatis Sesuai Jumlah):</span>
                    </p>
                    <div className="grid grid-cols-3 gap-2 text-xs">
                      <button
                        type="button"
                        onClick={() => setQuantity(1)}
                        className={`p-2.5 rounded-xl border text-left transition cursor-pointer ${
                          quantity < 5
                            ? 'bg-emerald-50 border-emerald-600 text-emerald-950'
                            : 'bg-white border-stone-200 text-stone-600 hover:border-stone-300'
                        }`}
                      >
                        <span className="block font-medium">Eceran (1–4)</span>
                        <span className="block font-bold text-sm mt-0.5">
                          {formatRupiah(product.price_retail)}
                        </span>
                      </button>

                      <button
                        type="button"
                        disabled={product.stock < 5}
                        onClick={() => setQuantity(Math.min(product.stock, 5))}
                        className={`p-2.5 rounded-xl border text-left transition cursor-pointer disabled:opacity-50 ${
                          quantity >= 5 && quantity < 20
                            ? 'bg-amber-50 border-amber-500 text-amber-950'
                            : 'bg-white border-stone-200 text-stone-600 hover:border-stone-300'
                        }`}
                      >
                        <span className="block font-medium">B2B Tier 1 (5–19)</span>
                        <span className="block font-bold text-sm mt-0.5 text-amber-800">
                          {formatRupiah(product.price_b2b_tier1)}
                        </span>
                      </button>

                      <button
                        type="button"
                        disabled={product.stock < 20}
                        onClick={() => setQuantity(Math.min(product.stock, 20))}
                        className={`p-2.5 rounded-xl border text-left transition cursor-pointer disabled:opacity-50 ${
                          quantity >= 20
                            ? 'bg-amber-50 border-amber-500 text-amber-950'
                            : 'bg-white border-stone-200 text-stone-600 hover:border-stone-300'
                        }`}
                      >
                        <span className="block font-medium">B2B Tier 2 (≥20)</span>
                        <span className="block font-bold text-sm mt-0.5 text-amber-800">
                          {formatRupiah(product.price_b2b_tier2)}
                        </span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Quantity Selector & Add to Cart */}
              <div className="mt-6 pt-5 border-t border-stone-200">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <label
                      htmlFor="qty-input"
                      className="block text-xs font-semibold text-stone-600 mb-1.5"
                    >
                      Jumlah Pembelian (Pack)
                    </label>
                    <div className="inline-flex items-center border border-stone-300 rounded-xl bg-white overflow-hidden">
                      <button
                        type="button"
                        onClick={handleDecreaseQty}
                        disabled={quantity <= 1 || product.stock <= 0}
                        className="p-2.5 text-stone-600 hover:bg-stone-100 disabled:opacity-40 cursor-pointer"
                        aria-label="Kurangi jumlah"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <input
                        id="qty-input"
                        type="number"
                        min={1}
                        max={product.stock}
                        value={quantity}
                        disabled={product.stock <= 0}
                        onChange={(e) => handleQuantityInput(e.target.value)}
                        className="w-16 text-center font-bold text-stone-900 text-sm focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={handleIncreaseQty}
                        disabled={quantity >= product.stock || product.stock <= 0}
                        className="p-2.5 text-stone-600 hover:bg-stone-100 disabled:opacity-40 cursor-pointer"
                        aria-label="Tambah jumlah"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="sm:text-right">
                    <span className="text-xs text-stone-500 block">Subtotal Estimasi</span>
                    <span className="text-2xl font-extrabold text-stone-900">
                      {formatRupiah(pricingInfo.subtotal)}
                    </span>
                    {pricingInfo.totalSavings > 0 && (
                      <span className="block text-xs font-semibold text-emerald-700">
                        Total hemat grosir: {formatRupiah(pricingInfo.totalSavings)}
                      </span>
                    )}
                  </div>
                </div>

                <div className="mt-5 flex flex-col sm:flex-row gap-3">
                  <button
                    type="button"
                    disabled={product.stock <= 0}
                    onClick={handleAddToCart}
                    className="flex-1 inline-flex items-center justify-center gap-2 py-3.5 px-6 bg-emerald-700 hover:bg-emerald-800 disabled:bg-stone-300 text-white font-bold text-sm sm:text-base rounded-xl shadow-sm transition cursor-pointer disabled:cursor-not-allowed"
                  >
                    <ShoppingCart className="w-5 h-5" />
                    <span>
                      {product.stock > 0
                        ? `Masukkan Keranjang (${quantity} Pack)`
                        : 'Stok Sedang Habis'}
                    </span>
                  </button>

                  <Link
                    to="/cart"
                    className="inline-flex items-center justify-center py-3.5 px-6 border border-stone-300 hover:bg-stone-50 text-stone-800 font-semibold text-sm rounded-xl transition"
                  >
                    Lihat Keranjang
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Traceability Specifications Section */}
          <div className="border-t border-stone-200 bg-stone-50/70 p-6 sm:p-8 lg:p-10">
            <div className="flex items-center gap-2.5 mb-4">
              <FileCheck2 className="w-5 h-5 text-emerald-700" />
              <h2 className="text-lg sm:text-xl font-bold text-stone-900">
                Paspor Keterlacakan & Spesifikasi Pasca-Panen
              </h2>
            </div>

            {traceabilityEntries.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {traceabilityEntries.map(([key, value]) => (
                  <div
                    key={key}
                    className="bg-white p-4 rounded-2xl border border-stone-200/90"
                  >
                    <span className="text-xs font-medium text-stone-500 block">
                      {formatSpecKey(key)}
                    </span>
                    <span className="text-sm font-bold text-stone-900 mt-1 block">
                      {typeof value === 'object' ? JSON.stringify(value) : String(value)}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-white p-5 rounded-2xl border border-stone-200 flex items-start gap-3 text-sm text-stone-600">
                <Info className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
                <p>
                  Komoditas ini dipanen dan dikemas langsung oleh{' '}
                  <strong>{product.cooperative_name}</strong> di wilayah{' '}
                  <strong>{product.origin_region}</strong> sesuai standar mutu NusaProduce.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <div className="mt-12">
            <h2 className="text-xl font-bold text-stone-900 mb-5">
              Komoditas Sejenis dari Kategori {product.category}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {relatedProducts.map((item) => (
                <Link
                  key={item.id}
                  to={`/product/${item.id}`}
                  className="bg-white rounded-2xl border border-stone-200 overflow-hidden hover:shadow-md transition flex flex-col"
                >
                  <div className="h-44 bg-stone-100">
                    <img
                      src={item.image_url}
                      alt={item.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-4 flex-1 flex flex-col justify-between">
                    <div>
                      <span className="text-xs text-stone-500">{item.origin_region}</span>
                      <h3 className="font-bold text-stone-900 mt-0.5 line-clamp-1">
                        {item.name}
                      </h3>
                    </div>
                    <p className="text-base font-bold text-emerald-800 mt-3">
                      {formatRupiah(item.price_retail)}{' '}
                      <span className="text-xs font-normal text-stone-500">
                        / {item.packaging_size}
                      </span>
                    </p>
                  </div>
                </Link>
              ))}
            </div>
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

export default ProductDetailPage;