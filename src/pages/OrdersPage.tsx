import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Package,
  Search,
  Calendar,
  Truck,
  CreditCard,
  FileText,
  Building2,
  User,
  ShoppingBag,
  RefreshCw,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  Clock,
  Sparkles,
} from 'lucide-react';
import { supabase } from '../services/supabase';
import type { Order } from '../types/database.types';

export const OrdersPage: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [filterType, setFilterType] = useState<'ALL' | 'B2C' | 'B2B'>('ALL');
  const [expandedOrderNumber, setExpandedOrderNumber] = useState<string | null>(null);

  const loadOrders = async () => {
    setLoading(true);
    try {
      // 1. Ambil cadangan lokal dari localStorage
      const localRaw = localStorage.getItem('nusaproduce_orders');
      const localOrders: Order[] = localRaw ? JSON.parse(localRaw) : [];

      // 2. Ambil data dari Supabase tabel 'orders'
      const { data: remoteOrders, error } = await supabase
        .from('orders')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.warn('Menggunakan riwayat pesanan lokal:', error.message);
      }

      // 3. Gabungkan & hilangkan duplikat berdasarkan order_number
      const mergedMap = new Map<string, Order>();

      if (Array.isArray(remoteOrders)) {
        remoteOrders.forEach((order) => {
          if (order && order.order_number) {
            mergedMap.set(order.order_number, order as Order);
          }
        });
      }

      if (Array.isArray(localOrders)) {
        localOrders.forEach((order) => {
          if (order && order.order_number && !mergedMap.has(order.order_number)) {
            mergedMap.set(order.order_number, order);
          }
        });
      }

      const combined = Array.from(mergedMap.values()).sort((a, b) => {
        const dateA = a.created_at ? new Date(a.created_at).getTime() : 0;
        const dateB = b.created_at ? new Date(b.created_at).getTime() : 0;
        return dateB - dateA;
      });

      setOrders(combined);
      if (combined.length > 0 && !expandedOrderNumber) {
        setExpandedOrderNumber(combined[0].order_number);
      }
    } catch (err) {
      console.error('Gagal memuat riwayat pesanan:', err);
      const fallbackRaw = localStorage.getItem('nusaproduce_orders');
      setOrders(fallbackRaw ? JSON.parse(fallbackRaw) : []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const formatRupiah = (amount: number): string => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (isoString?: string): string => {
    if (!isoString) return 'Baru saja';
    try {
      return new Intl.DateTimeFormat('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }).format(new Date(isoString));
    } catch {
      return isoString;
    }
  };

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const matchesType =
        filterType === 'ALL' || order.customer_type?.toUpperCase() === filterType;
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        order.order_number.toLowerCase().includes(q) ||
        order.customer_name.toLowerCase().includes(q) ||
        order.payment_method.toLowerCase().includes(q);
      return matchesType && matchesSearch;
    });
  }, [orders, filterType, searchQuery]);

  const toggleExpand = (orderNumber: string) => {
    setExpandedOrderNumber((prev) => (prev === orderNumber ? null : orderNumber));
  };

  return (
    <div className="min-h-screen bg-stone-50 pb-20">
      {/* Header Banner */}
      <div className="bg-emerald-900 text-white py-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 bg-emerald-800 text-emerald-100 text-xs font-semibold px-3 py-1 rounded-full mb-2">
              <Package className="w-3.5 h-3.5" />
              <span>Pelacakan Transaksi & Invoice</span>
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Riwayat Pesanan Saya
            </h1>
            <p className="text-sm text-emerald-100/90 mt-1">
              Pantau status pembayaran, pengiriman kargo, dan rincian faktur B2C maupun B2B.
            </p>
          </div>

          <button
            type="button"
            onClick={loadOrders}
            disabled={loading}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-emerald-800 hover:bg-emerald-700 text-white text-sm font-medium rounded-xl border border-emerald-700 transition self-start sm:self-auto cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            <span>Segarkan Data</span>
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        {/* Search & Filter Bar */}
        <div className="bg-white p-4 rounded-2xl border border-stone-200 shadow-sm flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari nomor pesanan (NP-...) atau nama penerima..."
              className="w-full pl-10 pr-4 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:bg-white"
            />
          </div>

          <div className="flex items-center gap-2">
            {(['ALL', 'B2C', 'B2B'] as const).map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setFilterType(type)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                  filterType === type
                    ? 'bg-emerald-700 text-white'
                    : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                }`}
              >
                {type === 'ALL' ? 'Semua' : type}
              </button>
            ))}
          </div>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="mt-6 space-y-4">
            {[1, 2].map((n) => (
              <div
                key={n}
                className="bg-white rounded-2xl border border-stone-200 p-6 animate-pulse space-y-3"
              >
                <div className="h-4 bg-stone-200 rounded w-1/4" />
                <div className="h-6 bg-stone-200 rounded w-1/2" />
                <div className="h-4 bg-stone-200 rounded w-1/3" />
              </div>
            ))}
          </div>
        )}

        {/* Empty State */}
        {!loading && filteredOrders.length === 0 && (
          <div className="mt-8 bg-white border border-stone-200 rounded-3xl p-10 text-center shadow-sm max-w-lg mx-auto">
            <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center mx-auto mb-4">
              <ShoppingBag className="w-7 h-7" />
            </div>
            <h2 className="text-xl font-bold text-stone-900">
              {orders.length === 0
                ? 'Belum Ada Riwayat Pesanan'
                : 'Pesanan Tidak Ditemukan'}
            </h2>
            <p className="text-sm text-stone-600 mt-2">
              {orders.length === 0
                ? 'Transaksi yang Anda buat saat checkout akan otomatis tercatat di halaman ini.'
                : 'Coba ubah kata kunci pencarian atau filter tipe pembeli.'}
            </p>
            <Link
              to="/catalog"
              className="mt-6 inline-flex items-center gap-2 px-6 py-3 bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-sm rounded-xl transition"
            >
              <span>Jelajahi Katalog Komoditas</span>
            </Link>
          </div>
        )}

        {/* Orders List */}
        {!loading && filteredOrders.length > 0 && (
          <div className="mt-6 space-y-4">
            {filteredOrders.map((order) => {
              const isExpanded = expandedOrderNumber === order.order_number;
              const isPaid =
                order.status?.toLowerCase().includes('lunas') ||
                order.status?.toLowerCase().includes('paid');
              const orderItems = Array.isArray(order.items) ? order.items : [];

              return (
                <div
                  key={order.order_number}
                  className="bg-white rounded-2xl border border-stone-200 shadow-sm overflow-hidden"
                >
                  {/* Summary Header Row */}
                  <div
                    onClick={() => toggleExpand(order.order_number)}
                    className="p-5 sm:p-6 cursor-pointer hover:bg-stone-50/70 transition flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-sm font-extrabold text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded-lg border border-emerald-200">
                          {order.order_number}
                        </span>

                        <span
                          className={`inline-flex items-center gap-1 text-xs font-bold px-2.5 py-0.5 rounded-full ${
                            order.customer_type === 'B2B'
                              ? 'bg-amber-100 text-amber-900'
                              : 'bg-stone-100 text-stone-700'
                          }`}
                        >
                          {order.customer_type === 'B2B' ? (
                            <Building2 className="w-3 h-3" />
                          ) : (
                            <User className="w-3 h-3" />
                          )}
                          <span>{order.customer_type}</span>
                        </span>

                        <span
                          className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                            isPaid
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {isPaid ? (
                            <CheckCircle2 className="w-3 h-3" />
                          ) : (
                            <Clock className="w-3 h-3" />
                          )}
                          <span>{order.status || 'Diproses'}</span>
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-stone-500">
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5" />
                          {formatDate(order.created_at)}
                        </span>
                        <span>
                          Penerima: <strong className="text-stone-700">{order.customer_name}</strong>
                        </span>
                        <span>{orderItems.length} jenis produk</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-4 pt-3 sm:pt-0 border-t sm:border-t-0 border-stone-100">
                      <div className="sm:text-right">
                        <span className="text-xs text-stone-500 block">Total Transaksi</span>
                        <span className="text-lg font-extrabold text-stone-900">
                          {formatRupiah(order.total_amount)}
                        </span>
                      </div>
                      <div className="p-2 rounded-xl bg-stone-100 text-stone-600">
                        {isExpanded ? (
                          <ChevronUp className="w-4 h-4" />
                        ) : (
                          <ChevronDown className="w-4 h-4" />
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Expanded Order Details */}
                  {isExpanded && (
                    <div className="border-t border-stone-200 bg-stone-50/70 p-5 sm:p-6 space-y-5">
                      {/* Shipping & Payment Info Grid */}
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                        <div className="bg-white p-3.5 rounded-xl border border-stone-200">
                          <span className="text-stone-400 font-semibold flex items-center gap-1.5 mb-1">
                            <Truck className="w-3.5 h-3.5 text-emerald-700" />
                            <span>Pengiriman & Alamat</span>
                          </span>
                          <p className="font-bold text-stone-800">{order.shipping_method}</p>
                          <p className="text-stone-600 mt-1 leading-relaxed">
                            {order.shipping_address}
                          </p>
                        </div>

                        <div className="bg-white p-3.5 rounded-xl border border-stone-200">
                          <span className="text-stone-400 font-semibold flex items-center gap-1.5 mb-1">
                            <CreditCard className="w-3.5 h-3.5 text-emerald-700" />
                            <span>Metode Pembayaran</span>
                          </span>
                          <p className="font-bold text-stone-800">{order.payment_method}</p>
                          <p className="text-stone-500 mt-1">
                            Ongkir: {formatRupiah(order.shipping_cost)}
                          </p>
                        </div>

                        <div className="bg-white p-3.5 rounded-xl border border-stone-200">
                          <span className="text-stone-400 font-semibold flex items-center gap-1.5 mb-1">
                            <FileText className="w-3.5 h-3.5 text-amber-600" />
                            <span>Dokumen & Faktur Pajak</span>
                          </span>
                          <p className="font-bold text-stone-800">
                            {order.needs_tax_invoice
                              ? 'e-Faktur Pajak B2B Diterbitkan'
                              : 'Invoice Standar Digital'}
                          </p>
                          {order.discount_amount > 0 && (
                            <p className="text-emerald-700 font-semibold mt-1 flex items-center gap-1">
                              <Sparkles className="w-3 h-3 text-amber-500" />
                              <span>Hemat Grosir: {formatRupiah(order.discount_amount)}</span>
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Ordered Items List */}
                      {orderItems.length > 0 && (
                        <div className="bg-white rounded-xl border border-stone-200 divide-y divide-stone-100">
                          {orderItems.map((item, idx) => (
                            <div
                              key={`${order.order_number}-${item.product?.id || idx}`}
                              className="p-3.5 flex items-center justify-between gap-3 text-sm"
                            >
                              <div className="flex items-center gap-3 min-w-0">
                                {item.product?.image_url && (
                                  <img
                                    src={item.product.image_url}
                                    alt={item.product.name}
                                    className="w-11 h-11 rounded-lg object-cover bg-stone-100 shrink-0"
                                  />
                                )}
                                <div className="min-w-0">
                                  <p className="font-bold text-stone-900 truncate">
                                    {item.product?.name || 'Produk Komoditas'}
                                  </p>
                                  <p className="text-xs text-stone-500">
                                    {item.product?.cooperative_name} • {item.quantity} pack
                                  </p>
                                </div>
                              </div>
                              <span className="font-bold text-stone-800 shrink-0">
                                {formatRupiah(
                                  (item.quantity >= 20
                                    ? item.product?.price_b2b_tier2
                                    : item.quantity >= 5
                                    ? item.product?.price_b2b_tier1
                                    : item.product?.price_retail || 0) * item.quantity
                                )}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default OrdersPage;