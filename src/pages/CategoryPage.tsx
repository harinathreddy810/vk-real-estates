import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { MessageCircle, Phone } from 'lucide-react';
import PropertyCard from '../components/PropertyCard';
import { fetchProperties } from '../services/propertyService';
import { Property } from '../types/property';
import { BRAND, getWhatsAppUrl } from '../config/brand';

interface CategoryPageProps {
  title: string;
  subtitle: string;
  subtypes: string[];
  matchCategory?: string;
  matchTypeKeywords?: string[];
  minAcres?: number;
  featuredOnly?: boolean;
}

export default function CategoryPage({
  title,
  subtitle,
  subtypes,
  matchCategory,
  matchTypeKeywords,
  minAcres,
  featuredOnly,
}: CategoryPageProps) {
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    document.title = `${title} | VK Real Estates — Vikarabad, Telangana & AP`;
    setLoading(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    fetchProperties()
      .then(({ data }) => {
        if (active) setProperties(data);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [title]);

  const filtered = useMemo(() => {
    return properties.filter((p) => {
      if (featuredOnly) return p.featured;
      if (minAcres && p.area_unit === 'Acres' && p.area_value >= minAcres) return true;
      if (matchCategory && p.category === matchCategory) return true;
      if (matchTypeKeywords && matchTypeKeywords.length > 0) {
        const hay = `${p.title} ${p.property_type || ''} ${p.category || ''} ${p.description}`.toLowerCase();
        return matchTypeKeywords.some((kw) => hay.includes(kw.toLowerCase()));
      }
      return !matchCategory && !matchTypeKeywords && !minAcres;
    });
  }, [properties, featuredOnly, minAcres, matchCategory, matchTypeKeywords]);

  return (
    <div className="min-h-screen bg-[#F7F3EA] pt-28 pb-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Category Header */}
        <div className="rounded-3xl bg-[#0E3B2E] p-8 text-white shadow-xl sm:p-12">
          <span className="text-xs font-semibold uppercase tracking-[0.25em] text-[#f2dc91]">
            VK REAL ESTATES • Vikarabad to Telangana &amp; AP
          </span>
          <h1 className="mt-3 font-serif text-4xl font-bold text-hero-gold sm:text-5xl">
            {title}
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-stone-200 sm:text-base">
            {subtitle}
          </p>

          {subtypes.length > 0 && (
            <div className="mt-6 flex flex-wrap gap-2">
              {subtypes.map((sub) => (
                <span
                  key={sub}
                  className="rounded-full border border-[#f2dc91]/40 bg-white/10 px-3.5 py-1 text-xs font-medium text-[#f7e7b4]"
                >
                  {sub}
                </span>
              ))}
            </div>
          )}

          <div className="mt-8 flex flex-wrap gap-3">
            <a href={BRAND.phoneHref} className="btn-gold">
              <Phone className="h-4 w-4" />
              Call {BRAND.phoneDisplay}
            </a>
            <a
              href={getWhatsAppUrl(`Hello VK REAL ESTATES, I am looking for ${title}.`)}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-[#f2dc91]/50 bg-white/10 px-6 py-3 text-sm font-semibold text-[#f7e7b4] hover:bg-white/20"
            >
              <MessageCircle className="h-4 w-4" />
              WhatsApp Enquiry
            </a>
          </div>
        </div>

        {/* Listings */}
        {loading ? (
          <div className="mt-12 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-[440px] animate-pulse rounded-2xl border border-[#e3dac6] bg-white/70"
              />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="glass-card mt-12 rounded-2xl p-12 text-center">
            <h2 className="font-serif text-3xl font-bold text-[#0E3B2E]">
              Off-Market &amp; Custom Deals Available in {title}
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm text-[#4F635B]">
              We maintain an extensive private inventory across Vikarabad, Telangana, and Andhra
              Pradesh from 10 Guntas to 300+ Acres. Contact us with your exact requirement.
            </p>
            <div className="mt-6 flex justify-center gap-3">
              <Link to="/contact" className="btn-gold">
                Submit Requirement
              </Link>
              <Link to="/" className="btn-outline-gold">
                View All Listings
              </Link>
            </div>
          </div>
        ) : (
          <div className="mt-12 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((prop, idx) => (
              <PropertyCard key={prop.id} property={prop} index={idx} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
