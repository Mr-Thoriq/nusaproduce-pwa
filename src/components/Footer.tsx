import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Leaf, HeartHandshake, MapPin, Mail, Phone, ExternalLink } from 'lucide-react';
import { CATEGORIES } from './Navbar';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-[#111111] text-gray-300 pt-16 pb-12 border-t border-gray-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Top Trust Badges Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pb-12 border-b border-gray-800 text-left">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-gray-800 flex items-center justify-center shrink-0 text-[#EAB308]">
              <Leaf className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-white font-semibold mb-1">100% Produk Murni & Traceable</h4>
              <p className="text-sm text-gray-400">Setiap produk memiliki transparansi asal daerah, ketinggian kebun, hingga cupping score.</p>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-gray-800 flex items-center justify-center shrink-0 text-[#EAB308]">
              <HeartHandshake className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-white font-semibold mb-1">Rantai Pasok Adil (Fair Trade)</h4>
              <p className="text-sm text-gray-400">Bermitra langsung dengan Koperasi Tani Nusantara tanpa tengkulak untuk kesejahteraan petani.</p>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-gray-800 flex items-center justify-center shrink-0 text-[#EAB308]">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-white font-semibold mb-1">Grosir B2B Otomatis</h4>
              <p className="text-sm text-gray-400">Harga berjenjang otomatis untuk kafe, restoran, dan toko ritel dengan faktur pajak digital.</p>
            </div>
          </div>
        </div>

        {/* Main Footer Links */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 py-12 border-b border-gray-800 text-left">
          <div className="space-y-4 md:col-span-1">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-lg bg-[#EAB308] flex items-center justify-center text-[#111111] font-bold text-lg">
                NP
              </div>
              <span className="text-xl font-bold tracking-tight text-white">NusaProduce</span>
            </div>
            <p className="text-sm text-gray-400 leading-relaxed">
              Platform Marketplace Agri-Food & Specialty Produce Nusantara yang menghubungkan Koperasi Tani secara langsung dengan konsumen dan bisnis F&B.
            </p>
            <div className="pt-2 text-xs text-gray-400 space-y-1">
              <p className="flex items-center gap-2"><MapPin className="w-4 h-4 text-[#EAB308] shrink-0" /> Kawasan Agropolitan Nusantara, Jakarta & Bandung</p>
              <p className="flex items-center gap-2"><Phone className="w-4 h-4 text-[#EAB308] shrink-0" /> +62 21 555-NUSA (6872)</p>
              <p className="flex items-center gap-2"><Mail className="w-4 h-4 text-[#EAB308] shrink-0" /> mitra@nusaproduce.com</p>
            </div>
          </div>

          <div>
            <h5 className="text-white font-semibold mb-4 tracking-wide text-sm uppercase">Navigasi Utama</h5>
            <ul className="space-y-2.5 text-sm text-gray-400">
              <li><Link to="/" className="hover:text-[#EAB308] transition">Beranda Utama</Link></li>
              <li><Link to="/catalog" className="hover:text-[#EAB308] transition">Katalog Komoditas</Link></li>
              <li><Link to="/cart" className="hover:text-[#EAB308] transition">Keranjang Belanja</Link></li>
              <li><Link to="/orders" className="hover:text-[#EAB308] transition">Riwayat Pesanan</Link></li>
            </ul>
          </div>

          <div>
            <h5 className="text-white font-semibold mb-4 tracking-wide text-sm uppercase">Kategori Komoditas</h5>
            <ul className="space-y-2.5 text-sm text-gray-400">
              {CATEGORIES.map(cat => (
                <li key={cat}>
                  <Link to={`/catalog?category=${encodeURIComponent(cat)}`} className="hover:text-[#EAB308] transition">
                    {cat}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h5 className="text-white font-semibold mb-4 tracking-wide text-sm uppercase">Koperasi Tani Mitra</h5>
            <ul className="space-y-2.5 text-sm text-gray-400">
              <li><span className="text-gray-300">Kop. Gayo Organik (Aceh)</span></li>
              <li><span className="text-gray-300">Kop. Maju Bersama (Simalungun)</span></li>
              <li><span className="text-gray-300">Poktan Gunung Halu (Jabar)</span></li>
              <li><span className="text-gray-300">Kop. Nira Mandiri (Yogyakarta)</span></li>
              <li className="pt-2">
                <span className="inline-flex items-center gap-1 text-xs text-[#EAB308] bg-gray-800 px-2.5 py-1 rounded-md">
                  15+ Koperasi Aktif <ExternalLink className="w-3 h-3" />
                </span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Copyright */}
        <div className="pt-8 flex flex-col md:flex-row items-center justify-between text-xs text-gray-500 gap-4">
          <p>© 2026 PT. NusaProduce Tani Indonesia. Hak Cipta Dilindungi Undang-Undang.</p>
          <div className="flex items-center gap-6">
            <span className="hover:text-gray-400 cursor-pointer">Kebijakan Privasi</span>
            <span className="hover:text-gray-400 cursor-pointer">Syarat & Ketentuan Kemitraan</span>
            <span className="hover:text-gray-400 cursor-pointer">Sertifikasi Halal & Organik</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
