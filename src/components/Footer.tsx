import { Link } from 'react-router-dom';
import {
  Compass,
  MapPin,
  Phone,
  Instagram,
  MessageCircle,
  Radio,
} from 'lucide-react';
import { BRAND, getWhatsAppUrl } from '../config/brand';

export default function Footer() {
  return (
    <footer
      id="footer"
      className="relative border-t border-[#d4af37]/30 bg-[#0E3B2E] pt-16 pb-24 text-stone-200 md:pb-10"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="space-y-4">
            <Link to="/" className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#d4af37]/50 bg-[#0A2B21]">
                <Compass className="h-5 w-5 text-[#f2dc91]" />
              </div>
              <div>
                <span className="font-serif text-2xl font-bold text-white">
                  VK <span className="text-hero-gold">REAL ESTATES</span>
                </span>
              </div>
            </Link>
            <p className="text-sm font-medium text-[#f2dc91]">{BRAND.tagline}</p>
            <p className="text-xs leading-relaxed text-stone-300">
              From 10 Guntas to 300+ Acres. From Village Agricultural Lands to Premium City
              Commercial Properties across Vikarabad, Telangana &amp; Andhra Pradesh.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <a
                href={BRAND.instagramUrl}
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
                className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3.5 py-2 text-xs font-medium text-white transition hover:border-[#e5c158] hover:text-[#f2dc91]"
              >
                <Instagram className="h-4 w-4" />
                Instagram
              </a>
              <a
                href={BRAND.whatsappChannelUrl}
                target="_blank"
                rel="noreferrer"
                aria-label="WhatsApp Channel"
                className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/35 bg-emerald-900/50 px-3.5 py-2 text-xs font-medium text-emerald-200 transition hover:border-emerald-300"
              >
                <Radio className="h-4 w-4" />
                WhatsApp Channel
              </a>
            </div>
          </div>

          {/* Property Pages */}
          <div>
            <h3 className="font-serif text-lg font-semibold text-[#f2dc91]">Property Categories</h3>
            <ul className="mt-4 space-y-2 text-sm text-stone-300">
              <li>
                <Link to="/agricultural-lands" className="hover:text-[#f2dc91]">
                  Agricultural Lands
                </Link>
              </li>
              <li>
                <Link to="/farm-lands" className="hover:text-[#f2dc91]">
                  Farm Lands
                </Link>
              </li>
              <li>
                <Link to="/residential-properties" className="hover:text-[#f2dc91]">
                  Residential Properties
                </Link>
              </li>
              <li>
                <Link to="/villas-apartments" className="hover:text-[#f2dc91]">
                  Villas &amp; Apartments
                </Link>
              </li>
              <li>
                <Link to="/open-plots" className="hover:text-[#f2dc91]">
                  Open Plots
                </Link>
              </li>
              <li>
                <Link to="/commercial-properties" className="hover:text-[#f2dc91]">
                  Commercial Properties
                </Link>
              </li>
              <li>
                <Link to="/venture-development-lands" className="hover:text-[#f2dc91]">
                  Venture Development Lands
                </Link>
              </li>
              <li>
                <Link to="/bulk-land-deals" className="hover:text-[#f2dc91]">
                  Bulk Land Deals
                </Link>
              </li>
            </ul>
          </div>

          {/* Company & Office */}
          <div>
            <h3 className="font-serif text-lg font-semibold text-[#f2dc91]">Office &amp; Links</h3>
            <ul className="mt-4 space-y-3 text-sm text-stone-300">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#e5c158]" />
                <span>{BRAND.officeAddress}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-[#e5c158]" />
                <a href={BRAND.phoneHref} className="font-semibold hover:text-[#f2dc91]">
                  +91 {BRAND.phoneDisplay}
                </a>
              </li>
              <li className="pt-1">
                <Link to="/about" className="hover:text-[#f2dc91]">
                  About VK Real Estates
                </Link>
              </li>
              <li>
                <Link to="/featured-properties" className="hover:text-[#f2dc91]">
                  Featured Properties
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-[#f2dc91]">
                  Contact Us
                </Link>
              </li>
            </ul>
          </div>

          {/* Direct WhatsApp */}
          <div>
            <h3 className="font-serif text-lg font-semibold text-[#f2dc91]">
              Direct Property Desk
            </h3>
            <p className="mt-4 text-sm leading-relaxed text-stone-300">
              Your Property. Our Priority. Your Trust. Our Strength. Connect directly for site
              visits across Vikarabad, Telangana &amp; Andhra Pradesh.
            </p>
            <div className="mt-5 flex flex-col gap-3">
              <a
                href={getWhatsAppUrl(
                  'Hello VK REAL ESTATES, I would like to inquire about buying/selling a property.'
                )}
                target="_blank"
                rel="noreferrer"
                className="btn-gold w-full justify-center py-2.5 text-xs"
              >
                <MessageCircle className="h-4 w-4" />
                WhatsApp: {BRAND.phoneDisplay}
              </a>
              <a
                href={BRAND.whatsappChannelUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#f2dc91]/45 bg-white/10 px-4 py-2.5 text-xs font-semibold text-[#f7e7b4] transition hover:bg-white/20"
              >
                <Radio className="h-4 w-4" />
                Follow WhatsApp Channel
              </a>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/15 pt-8 text-xs text-stone-400 sm:flex-row">
          <p>
            &copy; {new Date().getFullYear()} VK REAL ESTATES. Every Size, Every Type, Every
            Location.
          </p>
          <p>Vikarabad &bull; Telangana &bull; Andhra Pradesh</p>
        </div>
      </div>
    </footer>
  );
}
