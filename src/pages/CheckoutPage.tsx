import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Building2,
  User,
  MapPin,
  Truck,
  CreditCard,
  QrCode,
  FileText,
  ShieldCheck,
  CheckCircle2,
  Loader2,
  Sparkles,
  AlertCircle,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { supabase } from '../services/supabase';
import type { Order, Product, ShippingAddress } from '../types/database.types';

const SHIPPING_METHODS = [
  {
    id: 'reguler',
    name: 'Kargo Reguler Nusantara (3–5 Hari)',
    cost: 28000,
    desc: 'Pengiriman standar bersegel kedap udara',
  },
  {
    id: 'express',
    name: 'Express Cold-Chain / Prioritas (1–2 Hari)',
    cost: 55000,
    desc: 'Pengiriman cepat untuk menjaga kesegaran aroma & kadar air',
  },
  {
    id: 'b2b-cargo',
    name: 'Armada Kargo B2B Koperasi (2–4 Hari)',
    cost: 85000,
    desc: 'Khusus partai besar / palet dengan surat jalan koperasi',
  },
];

const PAYMENT_METHODS = [
  {
    id: 'QRIS',
    name: 'QRIS Instan (Semua E-Wallet & Mobile Banking)',
    badge: 'Otomatis',
  },
  {
    id: 'VA_MANDIRI',
    name: 'Virtual Account Bank Mandiri',
    badge: 'B2C / B2B',
  },
  {
    id: 'VA_BCA',
    name: 'Virtual Account BCA',
    badge: 'Instan',
  },
  {
    id: 'INVOICE_B2B',
    name: 'Transfer Korporasi / Invoice B2B (Net 14 Hari)',
    badge: 'Khusus B2B',
  },
];

export const CheckoutPage: React.FC = () => {
  const { cart: items, clearCart } = useCart();

  const [customerType, setCustomerType] = useState<'B2C' | 'B2B'>('B2C');
  const [formData, setFormData] = useState<Omit<ShippingAddress, 'id' | 'customerType'>>({
    title: 'Alamat Utama',
    recipientName: '',
    phone: '',
    address: '',
    city: 'Medan',
    postalCode: '',
  });

  const [shippingMethodId, setShippingMethodId] = useState<string>('reguler');
  const [paymentMethod, setPaymentMethod] = useState<string>('QRIS');
  const [needsTaxInvoice, setNeedsTaxInvoice] = useState<boolean>(false);
  const [companyNpwp, setCompanyNpwp] = useState<string>('');

  const [submitting, setSubmitting] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [completedOrder, setCompletedOrder] = useState<Order | null>(null);

  const formatRupiah = (amount: number): string => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const getUnitPrice = (product: Product, quantity: number): number => {
    if (quantity >= 20) return product.price_b2b_tier2;
    if (quantity >= 5) return product.price_b2b_tier1;
    return product.price_retail;
  };

  const selectedShipping = useMemo(() => {
    return (
      SHIPPING_METHODS.find((m) => m.id === shippingMethodId) || SHIPPING_METHODS[0]
    );
  }, [shippingMethodId]);

  const totals = useMemo(() => {
    let originalSubtotal = 0;
    let discountedSubtotal = 0;

    items.forEach(({ product, quantity }) => {
      originalSubtotal += product.price_retail * quantity;
      discountedSubtotal += getUnitPrice(product, quantity) * quantity;
    });

    const discountAmount = Math.max(0, originalSubtotal - discountedSubtotal);
    const shippingCost = items.length > 0 ? selectedShipping.cost : 0;
    const totalAmount = discountedSubtotal + shippingCost;

    return {
      originalSubtotal,
      subtotal: discountedSubtotal,
      discountAmount,
      shippingCost,
      totalAmount,
    };
  }, [items, selectedShipping]);

  const generateOrderNumber = (): string => {
    const now = new Date();
    const datePart = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(
      2,
      '0'
    )}${String(now.getDate()).padStart(2, '0')}`;
    const randomPart = Math.floor(1000 + Math.random() * 9000);
    return `NP-${datePart}-${randomPart}`;
  };

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (items.length === 0) {
      setErrorMessage('Keranjang belanja Anda masih kosong.');
      return;
    }

    if (!formData.recipientName.trim() || !formData.phone.trim() || !formData.address.trim()) {
      setErrorMessage('Mohon lengkapi nama penerima, nomor telepon, dan alamat pengiriman.');
      return;
    }

    if (needsTaxInvoice && !companyNpwp.trim()) {
      setErrorMessage('Mohon isi NPWP perusahaan/instansi untuk penerbitan Faktur Pajak.');
      return;
    }

    setSubmitting(true);

    const formattedAddress = `${formData.address.trim()}, ${formData.city.trim()} ${formData.postalCode.trim()} (Telp: ${formData.phone.trim()})${
      needsTaxInvoice ? ` | NPWP: ${companyNpwp.trim()}` : ''
    }`;

    const newOrder: Order = {
      order_number: generateOrderNumber(),
      customer_name: formData.recipientName.trim(),
      customer_type: customerType,
      shipping_address: formattedAddress,
      shipping_method: selectedShipping.name,
      shipping_cost: totals.shippingCost,
      payment_method: paymentMethod,
      needs_tax_invoice: needsTaxInvoice,
      items: items,
      subtotal: totals.subtotal,
      discount_amount: totals.discountAmount,
      total_amount: totals.totalAmount,
      status: paymentMethod === 'INVOICE_B2B' ? 'Menunggu Pembayaran B2B' : 'Lunas (Simulasi)',
      created_at: new Date().toISOString(),
    };

    try {
      // Simpan ke tabel orders Supabase jika tersedia
      const { error: dbError } = await supabase.from('orders').insert([newOrder]);

      if (dbError) {
        console.warn('Fallback penyimpanan lokal:', dbError.message);
      }

      // Simpan riwayat lokal agar halaman OrdersPage selalu bisa menampilkannya
      const existingRaw = localStorage.getItem('nusaproduce_orders');
      const existingOrders: Order[] = existingRaw ? JSON.parse(existingRaw) : [];
      localStorage.setItem(
        'nusaproduce_orders',
        JSON.stringify([newOrder, ...existingOrders])
      );

      clearCart();
      setCompletedOrder(newOrder);
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : 'Terjadi kendala saat memproses pesanan Anda.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  // Tampilan Sukses & Simulasi Bukti Pembayaran / QRIS
  if (completedOrder) {
    return (
      <div className="min-h-screen bg-stone-50 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mx-auto bg-white rounded-3xl border border-stone-200 shadow-sm overflow-hidden">
          <div className="bg-emerald-900 text-white p-8 text-center">
            <div className="w-16 h-16 rounded-full bg-emerald-700/80 flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="w-10 h-10 text-amber-400" />
            </div>
            <span className="text-xs font-semibold uppercase tracking-wider text-emerald-200">
              Pesanan Berhasil Dibuat
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold mt-1">
              Terima Kasih, {completedOrder.customer_name}!
            </h1>
            <p className="text-sm text-emerald-100 mt-2">
              Nomor Pesanan:{' '}
              <span className="font-mono font-bold text-amber-300">
                {completedOrder.order_number}
              </span>
            </p>
          </div>

          <div className="p-6 sm:p-8 space-y-6">
            {/* Simulasi QRIS / Virtual Account Box */}
            {completedOrder.payment_method === 'QRIS' ? (
              <div className="bg-stone-50 border border-stone-200 rounded-2xl p-6 text-center">
                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-800 bg-emerald-100 px-3 py-1 rounded-full mb-3">
                  <QrCode className="w-4 h-4" />
                  <span>QRIS NusaProduce Verified</span>
                </div>
                <div className="w-44 h-44 mx-auto bg-white p-3 rounded-2xl border border-stone-300 flex items-center justify-center shadow-inner">
                  <QrCode className="w-36 h-36 text-stone-900" />
                </div>
                <p className="text-xs text-stone-500 mt-3">
                  Simulasi Pembayaran QRIS — Status:{' '}
                  <strong className="text-emerald-700">{completedOrder.status}</strong>
                </p>
              </div>
            ) : (
              <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 flex items-center justify-between">
                <div>
                  <span className="text-xs font-semibold text-amber-800 block">
                    Metode Pembayaran Terpilih
                  </span>
                  <span className="text-base font-bold text-stone-900">
                    {completedOrder.payment_method}
                  </span>
                </div>
                <span className="text-xs font-bold bg-emerald-700 text-white px-3 py-1.5 rounded-full">
                  {completedOrder.status}
                </span>
              </div>
            )}

            {/* Detail Ringkasan Pesanan */}
            <div className="border-t border-b border-stone-200 py-4 space-y-2.5 text-sm">
              <div className="flex justify-between">
                <span className="text-stone-500">Tipe Akun Pembeli</span>
                <span className="font-semibold text-stone-900">
                  {completedOrder.customer_type}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">Kurir Pengiriman</span>
                <span className="font-semibold text-stone-900">
                  {completedOrder.shipping_method}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">Faktur Pajak B2B</span>
                <span className="font-semibold text-stone-900">
                  {completedOrder.needs_tax_invoice ? 'Ya (Diterbitkan)' : 'Tidak'}
                </span>
              </div>
              {completedOrder.discount_amount > 0 && (
                <div className="flex justify-between text-emerald-700 font-semibold">
                  <span>Hemat Grosir B2B</span>
                  <span>- {formatRupiah(completedOrder.discount_amount)}</span>
                </div>
              )}
              <div className="flex justify-between pt-2 border-t border-stone-100 text-base font-extrabold text-stone-900">
                <span>Total Dibayar</span>
                <span className="text-emerald-800">
                  {formatRupiah(completedOrder.total_amount)}
                </span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <Link
                to="/orders"
                className="flex-1 text-center py-3 px-5 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-sm rounded-xl transition"
              >
                Lihat Riwayat Pesanan
              </Link>
              <Link
                to="/catalog"
                className="flex-1 text-center py-3 px-5 border border-stone-300 hover:bg-stone-50 text-stone-800 font-semibold text-sm rounded-xl transition"
              >
                Kembali ke Katalog
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-stone-50 pb-20">
      {/* Header */}
      <div className="bg-white border-b border-stone-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <Link
            to="/cart"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-stone-500 hover:text-emerald-700 mb-1.5"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Kembali ke Keranjang</span>
          </Link>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900">
            Checkout & Pengiriman Komoditas
          </h1>
        </div>
      </div>

      <form
        onSubmit={handleSubmitOrder}
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8"
      >
        {errorMessage && (
          <div className="mb-6 bg-red-50 border border-red-200 text-red-800 px-4 py-3.5 rounded-2xl flex items-center gap-2.5 text-sm">
            <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Customer Type, Address, Shipping, Payment */}
          <div className="lg:col-span-7 space-y-6">
            {/* 1. Tipe Pembeli (B2C vs B2B) */}
            <div className="bg-white rounded-2xl border border-stone-200 p-6 shadow-sm">
              <h2 className="text-base font-bold text-stone-900 mb-4">
                1. Tipe Transaksi Pembeli
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setCustomerType('B2C');
                    setNeedsTaxInvoice(false);
                  }}
                  className={`p-4 rounded-xl border text-left transition cursor-pointer flex items-start gap-3 ${
                    customerType === 'B2C'
                      ? 'bg-emerald-50 border-emerald-600 text-emerald-950'
                      : 'bg-white border-stone-200 text-stone-700 hover:border-stone-300'
                  }`}
                >
                  <User className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-sm block">Personal / Rumah Tangga (B2C)</span>
                    <span className="text-xs text-stone-500 mt-0.5 block">
                      Untuk konsumsi pribadi & kebutuhan harian
                    </span>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setCustomerType('B2B')}
                  className={`p-4 rounded-xl border text-left transition cursor-pointer flex items-start gap-3 ${
                    customerType === 'B2B'
                      ? 'bg-amber-50 border-amber-500 text-amber-950'
                      : 'bg-white border-stone-200 text-stone-700 hover:border-stone-300'
                  }`}
                >
                  <Building2 className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-sm block">Bisnis / Kafe / HoReCa (B2B)</span>
                    <span className="text-xs text-stone-500 mt-0.5 block">
                      Mendukung invoice korporasi & faktur pajak
                    </span>
                  </div>
                </button>
              </div>
            </div>

            {/* 2. Alamat Pengiriman */}
            <div className="bg-white rounded-2xl border border-stone-200 p-6 shadow-sm space-y-4">
              <div className="flex items-center gap-2">
                <MapPin className="w-5 h-5 text-emerald-700" />
                <h2 className="text-base font-bold text-stone-900">
                  2. Informasi Penerima & Alamat Pengiriman
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    {customerType === 'B2B' ? 'Nama PIC / Perusahaan *' : 'Nama Lengkap Penerima *'}
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.recipientName}
                    onChange={(e) =>
                      setFormData({ ...formData, recipientName: e.target.value })
                    }
                    placeholder={
                      customerType === 'B2B'
                        ? 'Contoh: Kopi Kenangan Nusantara / Budi'
                        : 'Contoh: Andi Pratama'
                    }
                    className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    Nomor WhatsApp / Telepon *
                  </label>
                  <input
                    type="tel"
                    required
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="Contoh: 081234567890"
                    className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Alamat Lengkap (Jalan, Nomor, Kecamatan) *
                </label>
                <textarea
                  rows={3}
                  required
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  placeholder="Contoh: Jl. Jamin Ginting No. 45, Padang Bulan"
                  className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:bg-white"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    Kota / Kabupaten *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    Kode Pos
                  </label>
                  <input
                    type="text"
                    value={formData.postalCode}
                    onChange={(e) =>
                      setFormData({ ...formData, postalCode: e.target.value })
                    }
                    placeholder="Contoh: 20155"
                    className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:bg-white"
                  />
                </div>
              </div>

              {/* Opsi Faktur Pajak B2B */}
              {customerType === 'B2B' && (
                <div className="pt-3 border-t border-stone-100">
                  <label className="flex items-center gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={needsTaxInvoice}
                      onChange={(e) => setNeedsTaxInvoice(e.target.checked)}
                      className="w-4 h-4 accent-emerald-700 rounded"
                    />
                    <span className="text-sm font-semibold text-stone-800 flex items-center gap-1.5">
                      <FileText className="w-4 h-4 text-amber-600" />
                      <span>Terbitkan Faktur Pajak Resmi (e-Faktur B2B)</span>
                    </span>
                  </label>

                  {needsTaxInvoice && (
                    <div className="mt-3">
                      <label className="block text-xs font-semibold text-stone-700 mb-1">
                        Nomor NPWP Perusahaan *
                      </label>
                      <input
                        type="text"
                        value={companyNpwp}
                        onChange={(e) => setCompanyNpwp(e.target.value)}
                        placeholder="00.000.000.0-000.000"
                        className="w-full px-3.5 py-2.5 bg-amber-50/50 border border-amber-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                      />
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* 3. Metode Pengiriman */}
            <div className="bg-white rounded-2xl border border-stone-200 p-6 shadow-sm space-y-3">
              <div className="flex items-center gap-2 mb-1">
                <Truck className="w-5 h-5 text-emerald-700" />
                <h2 className="text-base font-bold text-stone-900">
                  3. Pilih Layanan Pengiriman
                </h2>
              </div>

              {SHIPPING_METHODS.map((method) => {
                const selected = shippingMethodId === method.id;
                return (
                  <label
                    key={method.id}
                    className={`flex items-center justify-between p-4 rounded-xl border cursor-pointer transition ${
                      selected
                        ? 'bg-emerald-50/80 border-emerald-600'
                        : 'bg-white border-stone-200 hover:border-stone-300'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <input
                        type="radio"
                        name="shipping"
                        checked={selected}
                        onChange={() => setShippingMethodId(method.id)}
                        className="mt-1 accent-emerald-700"
                      />
                      <div>
                        <span className="font-bold text-sm text-stone-900 block">
                          {method.name}
                        </span>
                        <span className="text-xs text-stone-500">{method.desc}</span>
                      </div>
                    </div>
                    <span className="font-bold text-sm text-emerald-800 shrink-0 ml-3">
                      {formatRupiah(method.cost)}
                    </span>
                  </label>
                );
              })}
            </div>

            {/* 4. Metode Pembayaran */}
            <div className="bg-white rounded-2xl border border-stone-200 p-6 shadow-sm space-y-3">
              <div className="flex items-center gap-2 mb-1">
                <CreditCard className="w-5 h-5 text-emerald-700" />
                <h2 className="text-base font-bold text-stone-900">
                  4. Metode Pembayaran
                </h2>
              </div>

              {PAYMENT_METHODS.map((pm) => {
                const selected = paymentMethod === pm.id;
                return (
                  <label
                    key={pm.id}
                    className={`flex items-center justify-between p-4 rounded-xl border cursor-pointer transition ${
                      selected
                        ? 'bg-emerald-50/80 border-emerald-600'
                        : 'bg-white border-stone-200 hover:border-stone-300'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <input
                        type="radio"
                        name="payment"
                        checked={selected}
                        onChange={() => setPaymentMethod(pm.id)}
                        className="accent-emerald-700"
                      />
                      <span className="font-semibold text-sm text-stone-900">
                        {pm.name}
                      </span>
                    </div>
                    <span className="text-xs font-semibold bg-stone-100 text-stone-700 px-2.5 py-1 rounded-full shrink-0 ml-2">
                      {pm.badge}
                    </span>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Right Column: Order Summary */}
          <div className="lg:col-span-5 bg-white rounded-3xl border border-stone-200 p-6 shadow-sm sticky top-24">
            <h2 className="text-lg font-bold text-stone-900 pb-4 border-b border-stone-100">
              Ringkasan Pesanan ({items.length} Jenis Komoditas)
            </h2>

            <div className="mt-4 max-h-64 overflow-y-auto space-y-3 pr-1">
              {items.map(({ product, quantity }) => {
                const unitPrice = getUnitPrice(product, quantity);
                return (
                  <div
                    key={product.id}
                    className="flex items-center justify-between gap-3 text-sm"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-stone-900 truncate">
                        {product.name}
                      </p>
                      <p className="text-xs text-stone-500">
                        {quantity} pack × {formatRupiah(unitPrice)}
                      </p>
                    </div>
                    <span className="font-bold text-stone-800 shrink-0">
                      {formatRupiah(unitPrice * quantity)}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="mt-5 pt-4 border-t border-stone-200 space-y-2.5 text-sm">
              <div className="flex justify-between text-stone-600">
                <span>Subtotal Harga Normal</span>
                <span>{formatRupiah(totals.originalSubtotal)}</span>
              </div>

              {totals.discountAmount > 0 && (
                <div className="flex justify-between text-emerald-700 font-semibold">
                  <span className="inline-flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                    <span>Potongan Grosir B2B</span>
                  </span>
                  <span>- {formatRupiah(totals.discountAmount)}</span>
                </div>
              )}

              <div className="flex justify-between text-stone-600">
                <span>Ongkos Kirim</span>
                <span>{formatRupiah(totals.shippingCost)}</span>
              </div>
            </div>

            <div className="mt-5 pt-4 border-t border-stone-200 flex items-baseline justify-between">
              <span className="text-base font-bold text-stone-900">Total Tagihan</span>
              <span className="text-2xl font-extrabold text-emerald-800">
                {formatRupiah(totals.totalAmount)}
              </span>
            </div>

            <button
              type="submit"
              disabled={submitting || items.length === 0}
              className="mt-6 w-full inline-flex items-center justify-center gap-2 py-3.5 px-6 bg-emerald-700 hover:bg-emerald-800 disabled:bg-stone-300 text-white font-bold text-sm sm:text-base rounded-xl shadow-sm transition cursor-pointer disabled:cursor-not-allowed"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Memproses Pesanan...</span>
                </>
              ) : (
                <span>Buat Pesanan Sekarang</span>
              )}
            </button>

            <div className="mt-4 flex items-center justify-center gap-1.5 text-xs text-stone-500">
              <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" />
              <span>Transaksi terlindungi garansi mutu koperasi NusaProduce</span>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};

export default CheckoutPage;