import React, { useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ShoppingBag,
  Trash2,
  Plus,
  Minus,
  ArrowLeft,
  ArrowRight,
  Building2,
  MapPin,
  Tag,
  Sparkles,
  ShieldCheck,
  Package,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import type { Product } from '../types/database.types';

export const CartPage: React.FC = () => {
  const navigate = useNavigate();
  const { cart: items, updateQuantity, removeFromCart, clearCart } = useCart();

  const formatRupiah = (amount: number): string => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const getItemPricing = (product: Product, quantity: number) => {
    let unitPrice = product.price_retail;
    let tierLabel = 'Eceran';
    let isB2B = false;

    if (quantity >= 20) {
      unitPrice = product.price_b2b_tier2;
      tierLabel = 'B2B Tier 2 (≥20)';
      isB2B = true;
    } else if (quantity >= 5) {
      unitPrice = product.price_b2b_tier1;
      tierLabel = 'B2B Tier 1 (5–19)';
      isB2B = true;
    }

    const originalLineTotal = product.price_retail * quantity;
    const lineTotal = unitPrice * quantity;
    const lineSavings = Math.max(0, originalLineTotal - lineTotal);

    return {
      unitPrice,
      tierLabel,
      isB2B,
      originalLineTotal,
      lineTotal,
      lineSavings,
    };
  };

  const summary = useMemo(() => {
    let totalPacks = 0;
    let originalSubtotal = 0;
    let finalSubtotal = 0;

    items.forEach(({ product, quantity }) => {
      const pricing = getItemPricing(product, quantity);
      totalPacks += quantity;
      originalSubtotal += pricing.originalLineTotal;
      finalSubtotal += pricing.lineTotal;
    });

    const totalDiscount = Math.max(0, originalSubtotal - finalSubtotal);

    return {
      totalPacks,
      originalSubtotal,
      finalSubtotal,
      totalDiscount,
    };
  }, [items]);

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-stone-50 py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-lg mx-auto bg-white border border-stone-200 rounded-3xl p-10 text-center shadow-sm">
          <div className="w-16 h-16 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center mx-auto mb-4">
            <ShoppingBag className="w-8 h-8" />
          </div>
          <h1 className="text-2xl font-bold text-stone-900">
            Keranjang Belanja Kosong
          </h1>
          <p className="text-sm text-stone-600 mt-2 leading-relaxed">
            Belum ada komoditas yang ditambahkan. Jelajahi katalog hasil bumi langsung dari
            koperasi petani Nusantara.
          </p>
          <Link
            to="/catalog"
            className="mt-6 inline-flex items-center gap-2 px-6 py-3 bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-sm rounded-xl transition"
          >
            <Package className="w-4 h-4" />
            <span>Mulai Belanja di Katalog</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-stone-50 pb-20">
      {/* Top Header */}
      <div className="bg-white border-b border-stone-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <Link
              to="/catalog"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-stone-500 hover:text-emerald-700 mb-1.5"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Lanjut Belanja Komoditas</span>
            </Link>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900">
              Keranjang Belanja ({summary.totalPacks} Pack)
            </h1>
          </div>

          <button
            type="button"
            onClick={clearCart}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-600 hover:text-red-700 px-3.5 py-2 rounded-xl border border-red-200 hover:bg-red-50 transition self-start sm:self-auto cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Kosongkan Keranjang</span>
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Cart Items List */}
          <div className="lg:col-span-8 space-y-4">
            {items.map(({ product, quantity, selectedPackaging }) => {
              const pricing = getItemPricing(product, quantity);
              const nextTierHint =
                quantity < 5
                  ? `Tambah ${5 - quantity} pack lagi untuk harga B2B Tier 1 (${formatRupiah(
                      product.price_b2b_tier1
                    )}/pack)`
                  : quantity < 20
                  ? `Tambah ${20 - quantity} pack lagi untuk harga B2B Tier 2 (${formatRupiah(
                      product.price_b2b_tier2
                    )}/pack)`
                  : null;

              return (
                <div
                  key={product.id}
                  className="bg-white rounded-2xl border border-stone-200 p-4 sm:p-5 shadow-sm flex flex-col sm:flex-row gap-4"
                >
                  {/* Product Thumbnail */}
                  <Link
                    to={`/product/${product.id}`}
                    className="w-full sm:w-28 h-36 sm:h-28 rounded-xl bg-stone-100 overflow-hidden shrink-0 border border-stone-200"
                  >
                    <img
                      src={product.image_url}
                      alt={product.name}
                      className="w-full h-full object-cover"
                    />
                  </Link>

                  {/* Product Details & Controls */}
                  <div className="flex-1 flex flex-col justify-between">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2 mb-1">
                          <span className="text-xs font-semibold bg-emerald-50 text-emerald-800 px-2.5 py-0.5 rounded-full">
                            {product.category}
                          </span>
                          <span
                            className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                              pricing.isB2B
                                ? 'bg-amber-100 text-amber-900'
                                : 'bg-stone-100 text-stone-600'
                            }`}
                          >
                            {pricing.tierLabel}
                          </span>
                        </div>

                        <Link
                          to={`/product/${product.id}`}
                          className="text-base sm:text-lg font-bold text-stone-900 hover:text-emerald-700 transition"
                        >
                          {product.name}
                        </Link>

                        <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-stone-500">
                          <span className="inline-flex items-center gap-1">
                            <Building2 className="w-3.5 h-3.5 text-stone-400" />
                            {product.cooperative_name}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5 text-emerald-700" />
                            {product.origin_region}
                          </span>
                          <span>
                            Kemasan: <strong>{selectedPackaging || product.packaging_size}</strong>
                          </span>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeFromCart(product.id)}
                        className="p-2 text-stone-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition cursor-pointer"
                        aria-label="Hapus item"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Tier Upsell Hint */}
                    {nextTierHint && (
                      <div className="mt-3 bg-amber-50/80 border border-amber-200/80 rounded-lg px-3 py-1.5 flex items-center gap-1.5 text-xs text-amber-900">
                        <Tag className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                        <span>{nextTierHint}</span>
                      </div>
                    )}

                    {/* Bottom Row: Quantity Stepper & Line Subtotal */}
                    <div className="mt-4 pt-3 border-t border-stone-100 flex flex-wrap items-center justify-between gap-3">
                      <div className="inline-flex items-center border border-stone-300 rounded-xl bg-stone-50 overflow-hidden">
                        <button
                          type="button"
                          onClick={() => updateQuantity(product.id, quantity - 1)}
                          className="p-2 text-stone-600 hover:bg-stone-200/70 cursor-pointer"
                          aria-label="Kurangi jumlah"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-12 text-center text-sm font-bold text-stone-900">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          disabled={quantity >= product.stock}
                          onClick={() => updateQuantity(product.id, quantity + 1)}
                          className="p-2 text-stone-600 hover:bg-stone-200/70 disabled:opacity-40 cursor-pointer"
                          aria-label="Tambah jumlah"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="text-right">
                        <div className="text-xs text-stone-500">
                          {formatRupiah(pricing.unitPrice)} / pack
                          {pricing.isB2B && (
                            <span className="ml-1.5 line-through text-stone-400">
                              {formatRupiah(product.price_retail)}
                            </span>
                          )}
                        </div>
                        <div className="text-base sm:text-lg font-extrabold text-emerald-800">
                          {formatRupiah(pricing.lineTotal)}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right: Order Summary Card */}
          <div className="lg:col-span-4 bg-white rounded-3xl border border-stone-200 p-6 shadow-sm sticky top-24">
            <h2 className="text-lg font-bold text-stone-900 pb-4 border-b border-stone-100">
              Ringkasan Belanja
            </h2>

            <div className="mt-4 space-y-3 text-sm">
              <div className="flex justify-between text-stone-600">
                <span>Total Item ({summary.totalPacks} pack)</span>
                <span>{formatRupiah(summary.originalSubtotal)}</span>
              </div>

              {summary.totalDiscount > 0 && (
                <div className="flex justify-between text-emerald-700 font-semibold">
                  <span className="inline-flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                    <span>Diskon Grosir B2B</span>
                  </span>
                  <span>- {formatRupiah(summary.totalDiscount)}</span>
                </div>
              )}

              <div className="flex justify-between text-stone-500 text-xs">
                <span>Ongkos Kirim</span>
                <span>Dihitung saat checkout</span>
              </div>
            </div>

            <div className="mt-5 pt-4 border-t border-stone-200 flex items-baseline justify-between">
              <span className="text-sm font-bold text-stone-800">Subtotal</span>
              <span className="text-2xl font-extrabold text-emerald-800">
                {formatRupiah(summary.finalSubtotal)}
              </span>
            </div>

            {summary.totalDiscount > 0 && (
              <div className="mt-3 bg-emerald-50 border border-emerald-200 rounded-xl p-3 text-xs text-emerald-900 font-medium">
                Selamat! Anda menghemat{' '}
                <strong>{formatRupiah(summary.totalDiscount)}</strong> lewat skema harga
                grosir koperasi.
              </div>
            )}

            <button
              type="button"
              onClick={() => navigate('/checkout')}
              className="mt-6 w-full inline-flex items-center justify-center gap-2 py-3.5 px-6 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-sm rounded-xl shadow-sm transition cursor-pointer"
            >
              <span>Lanjut ke Checkout</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <div className="mt-4 flex items-center justify-center gap-1.5 text-xs text-stone-500">
              <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" />
              <span>Mendukung pembayaran QRIS, VA, & Faktur Pajak B2B</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CartPage;