import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, Compass, ChevronDown, Phone } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { BRAND } from '../config/brand';

const PROPERTY_MENU = [
  { label: 'Featured Properties', to: '/featured-properties' },
  { label: 'Agricultural Lands', to: '/agricultural-lands' },
  { label: 'Farm Lands', to: '/farm-lands' },
  { label: 'Residential Properties', to: '/residential-properties' },
  { label: 'Villas & Apartments', to: '/villas-apartments' },
  { label: 'Open Plots', to: '/open-plots' },
  { label: 'Commercial Properties', to: '/commercial-properties' },
  { label: 'Venture Development Lands', to: '/venture-development-lands' },
  { label: 'Bulk Land Deals', to: '/bulk-land-deals' },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 32);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setDropdownOpen(false);
  }, [location.pathname]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
        scrolled
          ? 'border-b border-[#e3dac6] bg-[#FAF7F0]/95 py-3 backdrop-blur-xl shadow-[0_8px_30px_rgba(14,59,46,0.08)]'
          : 'border-b border-white/10 bg-[#0E3B2E]/90 py-4 backdrop-blur-md'
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link to="/" className="group flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#d4af37]/50 bg-[#0E3B2E] shadow-md transition-transform duration-300 group-hover:scale-105">
            <Compass className="h-5 w-5 text-[#f2dc91]" />
          </div>
          <div>
            <span
              className={`block font-serif text-xl font-bold tracking-wide sm:text-2xl ${
                scrolled ? 'text-[#0E3B2E]' : 'text-white'
              }`}
            >
              VK <span className={scrolled ? 'text-gold-gradient' : 'text-hero-gold'}>REAL ESTATES</span>
            </span>
            <span
              className={`block text-[10px] uppercase tracking-[0.24em] ${
                scrolled ? 'text-[#5A6E66]' : 'text-stone-300'
              }`}
            >
              Vikarabad • Telangana &amp; AP
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-7 lg:flex">
          <Link
            to="/"
            className={`text-sm font-medium transition-colors ${
              scrolled ? 'text-[#244239] hover:text-[#b8891e]' : 'text-stone-100 hover:text-[#f2dc91]'
            }`}
          >
            Home
          </Link>

          <Link
            to="/about"
            className={`text-sm font-medium transition-colors ${
              scrolled ? 'text-[#244239] hover:text-[#b8891e]' : 'text-stone-100 hover:text-[#f2dc91]'
            }`}
          >
            About Us
          </Link>

          {/* Properties Dropdown */}
          <div
            className="relative"
            onMouseEnter={() => setDropdownOpen(true)}
            onMouseLeave={() => setDropdownOpen(false)}
          >
            <button
              type="button"
              onClick={() => setDropdownOpen((p) => !p)}
              className={`inline-flex items-center gap-1 text-sm font-medium transition-colors ${
                scrolled ? 'text-[#244239] hover:text-[#b8891e]' : 'text-stone-100 hover:text-[#f2dc91]'
              }`}
            >
              Properties
              <ChevronDown className="h-4 w-4" />
            </button>

            <AnimatePresence>
              {dropdownOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 8 }}
                  className="absolute left-0 top-full mt-2 w-64 rounded-2xl border border-[#dfd4bc] bg-white p-2 shadow-2xl"
                >
                  {PROPERTY_MENU.map((item) => (
                    <Link
                      key={item.to}
                      to={item.to}
                      className="block rounded-xl px-3.5 py-2 text-sm font-medium text-[#0E3B2E] transition-colors hover:bg-[#F7F3EA] hover:text-[#9e7316]"
                    >
                      {item.label}
                    </Link>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <Link
            to="/featured-properties"
            className={`text-sm font-medium transition-colors ${
              scrolled ? 'text-[#244239] hover:text-[#b8891e]' : 'text-stone-100 hover:text-[#f2dc91]'
            }`}
          >
            Featured
          </Link>

          <Link
            to="/contact"
            className={`text-sm font-medium transition-colors ${
              scrolled ? 'text-[#244239] hover:text-[#b8891e]' : 'text-stone-100 hover:text-[#f2dc91]'
            }`}
          >
            Contact Us
          </Link>

          <a href={BRAND.phoneHref} className="btn-gold px-5 py-2.5 text-xs uppercase tracking-wider">
            <Phone className="h-3.5 w-3.5" />
            {BRAND.phoneDisplay}
          </a>
        </nav>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
          className={`rounded-lg border p-2 lg:hidden ${
            scrolled
              ? 'border-[#dfd4bc] bg-white text-[#0E3B2E]'
              : 'border-white/20 bg-white/10 text-white'
          }`}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="max-h-[80vh] overflow-y-auto border-b border-[#dfd4bc] bg-[#FAF7F0] lg:hidden"
          >
            <div className="flex flex-col space-y-2 px-6 py-5">
              <Link to="/" className="py-1.5 text-base font-semibold text-[#0E3B2E]">
                Home
              </Link>
              <Link to="/about" className="py-1.5 text-base font-semibold text-[#0E3B2E]">
                About Us
              </Link>
              <div className="border-y border-[#e3dac6] py-2">
                <span className="block pb-1 text-xs font-semibold uppercase tracking-wider text-[#9e7316]">
                  Property Categories
                </span>
                {PROPERTY_MENU.map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    className="block py-1.5 text-sm font-medium text-[#244239] hover:text-[#9e7316]"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
              <Link to="/contact" className="py-1.5 text-base font-semibold text-[#0E3B2E]">
                Contact Us
              </Link>
              <a href={BRAND.phoneHref} className="btn-gold mt-2 w-full justify-center">
                <Phone className="h-4 w-4" />
                Call {BRAND.phoneDisplay}
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
