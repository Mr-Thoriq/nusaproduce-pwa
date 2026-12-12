import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { ShoppingCart, Search, Menu, X, PackageOpen, History } from 'lucide-react';
import { useCart } from '../context/CartContext';

export const CATEGORIES = [
  'Kopi Spesialti',
  'Teh Artisan',
  'Rempah Murni',
  'Gula Kelapa',
  'Kakao'
];

export const Navbar: React.FC = () => {
  const { cart } = useCart();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const totalCartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/catalog?search=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      navigate('/catalog');
    }
    setMobileMenuOpen(false);
  };

  const handleCategoryClick = (cat: string) => {
    navigate(`/catalog?category=${encodeURIComponent(cat)}`);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-gray-200 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20 gap-4">
          <Link to="/" className="flex items-center gap-2.5 shrink-0">
            <div className="w-10 h-10 rounded-lg bg-[#111111] flex items-center justify-center text-[#EAB308] font-bold text-xl shadow-md">
              NP
            </div>
            <div className="text-left">
              <span className="text-xl font-bold tracking-tight text-[#111111] block">NusaProduce</span>
              <span className="text-[10px] uppercase tracking-widest text-gray-500 font-semibold block">Koperasi Tani Nusantara</span>
            </div>
          </Link>

          <form onSubmit={handleSearchSubmit} className="hidden md:flex flex-1 max-w-xl mx-4">
            <div className="relative w-full">
              <input
                type="text"
                placeholder="Cari kopi, rempah, teh, atau koperasi tani..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-4 pr-12 py-2.5 bg-gray-50 border border-gray-300 rounded-full text-sm text-[#111111] focus:outline-none focus:ring-2 focus:ring-[#111111] focus:bg-white transition"
              />
              <button
                type="submit"
                className="absolute right-1.5 top-1.5 bottom-1.5 px-4 bg-[#111111] text-white rounded-full hover:bg-gray-800 transition flex items-center justify-center"
              >
                <Search className="w-4 h-4 text-[#EAB308]" />
              </button>
            </div>
          </form>

          <div className="flex items-center gap-3 sm:gap-4">
            <Link
              to="/orders"
              className={`hidden sm:flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition ${
                location.pathname === '/orders' ? 'bg-gray-100 text-[#111111]' : 'text-gray-700 hover:bg-gray-50'
              }`}
              title="Riwayat Pesanan"
            >
              <History className="w-4 h-4 text-gray-600" />
              <span>Riwayat</span>
            </Link>

            <Link
              to="/catalog"
              className="hidden lg:flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition"
            >
              <PackageOpen className="w-4 h-4 text-gray-600" />
              <span>Katalog</span>
            </Link>

            <Link
              to="/cart"
              className="relative p-2.5 rounded-full bg-gray-100 hover:bg-gray-200 text-[#111111] transition flex items-center justify-center"
              title="Keranjang Belanja"
            >
              <ShoppingCart className="w-5 h-5" />
              {totalCartCount > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-[#EAB308] text-[#111111] text-xs font-bold rounded-full flex items-center justify-center shadow-xs">
                  {totalCartCount}
                </span>
              )}
            </Link>

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2.5 rounded-lg bg-gray-100 text-[#111111] hover:bg-gray-200 transition"
              aria-label="Toggle mobile menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        <div className="pb-3 md:hidden">
          <form onSubmit={handleSearchSubmit} className="relative w-full">
            <input
              type="text"
              placeholder="Cari komoditas atau koperasi..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-4 pr-12 py-2 bg-gray-50 border border-gray-300 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-[#111111]"
            />
            <button
              type="submit"
              className="absolute right-1 top-1 bottom-1 px-3 bg-[#111111] text-white rounded-full flex items-center justify-center"
            >
              <Search className="w-4 h-4 text-[#EAB308]" />
            </button>
          </form>
        </div>
      </div>
      {/* Category Sub-Bar (Desktop) */}
      <div className="hidden md:block bg-[#111111] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-12 text-sm font-medium">
            <div className="flex items-center gap-6 overflow-x-auto py-2">
              <Link to="/" className={`hover:text-[#EAB308] transition whitespace-nowrap ${location.pathname === '/' ? 'text-[#EAB308] font-semibold' : 'text-gray-300'}`}>
                Beranda
              </Link>
              <Link to="/catalog" className={`hover:text-[#EAB308] transition whitespace-nowrap ${location.pathname === '/catalog' && !location.search.includes('category') ? 'text-[#EAB308] font-semibold' : 'text-gray-300'}`}>
                Semua Katalog
              </Link>
              <span className="text-gray-600">|</span>
              {CATEGORIES.map(cat => (
                <button
                  key={cat}
                  onClick={() => handleCategoryClick(cat)}
                  className="hover:text-[#EAB308] transition whitespace-nowrap text-gray-300 hover:cursor-pointer"
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2 text-xs bg-[#222222] px-3 py-1.5 rounded-full text-[#EAB308] border border-gray-800">
              <span className="w-2 h-2 rounded-full bg-[#EAB308] animate-pulse"></span>
              <span>B2B Wholesale & Direct Farmer Partner</span>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Menu Dropdown / Slide-over */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-b border-gray-200 px-4 pt-2 pb-6 space-y-4 shadow-lg animate-in slide-in-from-top duration-200">
          <div className="space-y-2 pt-2">
            <Link
              to="/"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-lg text-base font-medium text-gray-900 hover:bg-gray-100"
            >
              Beranda
            </Link>
            <Link
              to="/catalog"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-lg text-base font-medium text-gray-900 hover:bg-gray-100"
            >
              Katalog Produk
            </Link>
            <Link
              to="/orders"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-lg text-base font-medium text-gray-900 hover:bg-gray-100 flex items-center gap-2"
            >
              <History className="w-5 h-5 text-gray-600" />
              <span>Riwayat Pesanan</span>
            </Link>
          </div>

          <div className="border-t border-gray-200 pt-4">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider px-3 mb-2">Kategori Komoditas</p>
            <div className="grid grid-cols-1 gap-1">
              {CATEGORIES.map(cat => (
                <button
                  key={cat}
                  onClick={() => handleCategoryClick(cat)}
                  className="text-left px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-lg font-medium"
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
