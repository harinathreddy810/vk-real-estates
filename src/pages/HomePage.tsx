import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Search,
  MapPin,
  Maximize2,
  ArrowDown,
  Sparkles,
  CheckCircle2,
  Phone,
  MessageCircle,
  Instagram,
  Radio,
  ArrowRight,
  Building2,
  Send,
} from 'lucide-react';
import HeroTerrain3D from '../components/HeroTerrain3D';
import PropertyCard from '../components/PropertyCard';
import { fetchProperties, submitInquiry } from '../services/propertyService';
import { Property } from '../types/property';
import {
  BRAND,
  LAND_EXTENTS,
  PROPERTY_CATEGORIES,
  SERVICES_LIST,
  WHY_CHOOSE_POINTS,
  getExtentsForSelection,
  getWhatsAppUrl,
} from '../config/brand';

export default function HomePage() {
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);

  // Advanced Search states
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [locationFilter, setLocationFilter] = useState('');
  const [extentFilter, setExtentFilter] = useState('All');
  const [minBudget, setMinBudget] = useState('');
  const [maxBudget, setMaxBudget] = useState('');
  const [propertyTypeFilter, setPropertyTypeFilter] = useState('All');
  const [requirementType, setRequirementType] = useState<'Buy' | 'Sell'>('Buy');

  // Quick Contact / Requirement form
  const [contactName, setContactName] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactMessage, setContactMessage] = useState('');
  const [contactSent, setContactSent] = useState(false);
  const [contactSubmitting, setContactSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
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
  }, []);

  const propertyTypes = useMemo(() => {
    const all = new Set<string>();
    PROPERTY_CATEGORIES.forEach((c) => c.subtypes.forEach((s) => all.add(s)));
    return ['All', ...Array.from(all)];
  }, []);

  const searchExtents = useMemo(
    () => getExtentsForSelection(categoryFilter, propertyTypeFilter),
    [categoryFilter, propertyTypeFilter]
  );

  const filteredProperties = useMemo(() => {
    return properties.filter((p) => {
      if (categoryFilter !== 'All' && p.category !== categoryFilter) return false;
      if (
        locationFilter.trim() &&
        !p.location.toLowerCase().includes(locationFilter.trim().toLowerCase()) &&
        !p.title.toLowerCase().includes(locationFilter.trim().toLowerCase())
      ) {
        return false;
      }
      if (propertyTypeFilter !== 'All' && p.property_type !== propertyTypeFilter) {
        return false;
      }
      if (extentFilter !== 'All') {
        const label = (p.extent_label || `${p.area_value} ${p.area_unit}`).toLowerCase();
        if (!label.includes(extentFilter.toLowerCase())) {
          // Allow approximate acre matching for 300+ Acres or ranges
          if (extentFilter === '300+ Acres' && !(p.area_unit === 'Acres' && p.area_value >= 300)) {
            return false;
          } else if (extentFilter !== '300+ Acres') {
            return false;
          }
        }
      }
      const minVal = minBudget ? Number(minBudget) * 100000 : 0;
      const maxVal = maxBudget ? Number(maxBudget) * 100000 : Infinity;
      if (p.price > 0 && (p.price < minVal || p.price > maxVal)) return false;

      return true;
    });
  }, [
    properties,
    categoryFilter,
    locationFilter,
    propertyTypeFilter,
    extentFilter,
    minBudget,
    maxBudget,
  ]);

  const scrollToListings = () => {
    document.getElementById('listings')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleQuickContact = async (e: React.FormEvent) => {
    e.preventDefault();
    setContactSubmitting(true);
    const res = await submitInquiry({
      property_title: `${requirementType} Requirement — Home Inquiry`,
      name: contactName,
      email: contactEmail || 'noemail@vkrealestates.com',
      phone: contactPhone,
      message: contactMessage,
    });
    setContactSubmitting(false);
    if (res.ok) {
      setContactSent(true);
      setContactName('');
      setContactPhone('');
      setContactEmail('');
      setContactMessage('');
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F3EA]">
      {/* =================================================================== */}
      {/* 1. FULL-SCREEN CINEMATIC 3D HERO SECTION                            */}
      {/* =================================================================== */}
      <section className="relative flex min-h-[78vh] flex-col justify-center overflow-hidden bg-[#0E3B2E] pt-24 pb-20 sm:min-h-[85vh] sm:pt-32 sm:pb-28">
        {/* Cinematic aerial backdrop blended with interactive 3D terrain */}
        <div
          className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-25 mix-blend-luminosity"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1800&q=80')",
          }}
        />
        <HeroTerrain3D />

        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 26 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
            className="max-w-3xl"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-[#f2dc91]/45 bg-[#0E3B2E]/85 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#f2dc91] backdrop-blur-md sm:text-xs">
              <Sparkles className="h-3.5 w-3.5 text-[#e5c158]" />
              {BRAND.tagline}
            </div>

            <h1 className="mt-5 font-serif text-4xl font-bold leading-[1.08] tracking-tight text-white sm:text-6xl lg:text-7xl">
              WELCOME TO <span className="text-hero-gold">VK REAL ESTATES</span>
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-relaxed text-stone-100 sm:text-lg">
              &ldquo;From Village Agricultural Lands to Premium Commercial Properties in Developed
              Cities – We Deal in Every Type of Land and Property.&rdquo;
            </p>

            <p className="mt-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#e5c158]">
              Based in Vikarabad &bull; Serving All Over Telangana &amp; Andhra Pradesh
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3 sm:gap-4">
              <button type="button" onClick={scrollToListings} className="btn-gold">
                EXPLORE PROPERTIES
                <ArrowDown className="h-4 w-4" />
              </button>
              <Link
                to="/contact"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-[#f2dc91]/60 bg-white/10 px-6 py-3 text-sm font-semibold tracking-wide text-[#f7e7b4] backdrop-blur-md transition-all hover:bg-white/20"
              >
                CONTACT US
              </Link>
            </div>

            {/* Compact Hero Highlights Strip */}
            <div className="mt-10 grid max-w-2xl grid-cols-3 gap-3 border-t border-white/15 pt-6 text-left sm:gap-6">
              <div>
                <div className="font-serif text-xl font-bold text-[#f2dc91] sm:text-2xl">
                  10 Guntas – 300+ Ac
                </div>
                <div className="text-[11px] text-stone-300 sm:text-xs">All Land Extents</div>
              </div>
              <div>
                <div className="font-serif text-xl font-bold text-[#f2dc91] sm:text-2xl">
                  TS &amp; AP
                </div>
                <div className="text-[11px] text-stone-300 sm:text-xs">Vikarabad &amp; Beyond</div>
              </div>
              <div>
                <div className="font-serif text-xl font-bold text-[#f2dc91] sm:text-2xl">
                  4 Categories
                </div>
                <div className="text-[11px] text-stone-300 sm:text-xs">Agri, Res, Comm, Venture</div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* 2. ADVANCED PROPERTY SEARCH SECTION (OVERLAPPING HERO CLEANLY)      */}
      {/* =================================================================== */}
      <section className="relative z-20 -mt-12 px-4 sm:-mt-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.15 }}
            className="glass-card-gold rounded-2xl p-5 sm:p-6"
          >
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-serif text-2xl font-bold text-[#0E3B2E]">
                Advanced Property Search
              </h2>
              <div className="inline-flex rounded-full border border-[#dfd4bc] bg-[#FAF7F0] p-1">
                {(['Buy', 'Sell'] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setRequirementType(mode)}
                    className={`rounded-full px-4 py-1 text-xs font-semibold transition ${
                      requirementType === mode
                        ? 'bg-[#0E3B2E] text-[#f2dc91]'
                        : 'text-[#4F635B] hover:text-[#0E3B2E]'
                    }`}
                  >
                    {mode} Property
                  </button>
                ))}
              </div>
            </div>

            <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#0E3B2E]">
                  Property Category
                </label>
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="w-full rounded-xl border border-[#dfd4bc] bg-[#FAF7F0] px-3 py-2.5 text-sm text-[#142822] outline-none focus:border-[#b8891e]"
                >
                  <option value="All">All Categories</option>
                  {PROPERTY_CATEGORIES.map((c) => (
                    <option key={c.id} value={c.title}>
                      {c.title}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#0E3B2E]">
                  Location / District / Village / City
                </label>
                <input
                  type="text"
                  value={locationFilter}
                  onChange={(e) => setLocationFilter(e.target.value)}
                  placeholder="e.g. Vikarabad, Hyderabad, Vijayawada"
                  className="w-full rounded-xl border border-[#dfd4bc] bg-[#FAF7F0] px-3 py-2.5 text-sm text-[#142822] outline-none focus:border-[#b8891e]"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#0E3B2E]">
                  Extent / Size ({categoryFilter === 'Residential Properties' ? 'Sq. Yds / Sq. Ft' : 'Guntas / Acres / Sq. Yds'})
                </label>
                <select
                  value={extentFilter}
                  onChange={(e) => setExtentFilter(e.target.value)}
                  className="w-full rounded-xl border border-[#dfd4bc] bg-[#FAF7F0] px-3 py-2.5 text-sm text-[#142822] outline-none focus:border-[#b8891e]"
                >
                  <option value="All">Any Extent / Size</option>
                  {searchExtents.map((ext) => (
                    <option key={ext} value={ext}>
                      {ext}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#0E3B2E]">
                  Property Type
                </label>
                <select
                  value={propertyTypeFilter}
                  onChange={(e) => setPropertyTypeFilter(e.target.value)}
                  className="w-full rounded-xl border border-[#dfd4bc] bg-[#FAF7F0] px-3 py-2.5 text-sm text-[#142822] outline-none focus:border-[#b8891e]"
                >
                  {propertyTypes.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#0E3B2E]">
                  Min Budget (₹ Lakhs)
                </label>
                <input
                  type="number"
                  min={0}
                  value={minBudget}
                  onChange={(e) => setMinBudget(e.target.value)}
                  placeholder="e.g. 15"
                  className="w-full rounded-xl border border-[#dfd4bc] bg-[#FAF7F0] px-3 py-2.5 text-sm text-[#142822] outline-none focus:border-[#b8891e]"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#0E3B2E]">
                  Max Budget (₹ Lakhs)
                </label>
                <input
                  type="number"
                  min={0}
                  value={maxBudget}
                  onChange={(e) => setMaxBudget(e.target.value)}
                  placeholder="e.g. 500"
                  className="w-full rounded-xl border border-[#dfd4bc] bg-[#FAF7F0] px-3 py-2.5 text-sm text-[#142822] outline-none focus:border-[#b8891e]"
                />
              </div>

              <div className="flex items-end sm:col-span-2">
                {requirementType === 'Sell' ? (
                  <a
                    href="#requirement-form"
                    className="btn-gold w-full py-2.5"
                  >
                    <Send className="h-4 w-4" />
                    SUBMIT PROPERTY TO SELL
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={scrollToListings}
                    className="btn-gold w-full py-2.5"
                  >
                    <Search className="h-4 w-4" />
                    SEARCH NOW ({filteredProperties.length} Properties)
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* 3. OUR PROPERTY CATEGORIES                                          */}
      {/* =================================================================== */}
      <section className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <span className="text-xs font-semibold uppercase tracking-[0.25em] text-[#9e7316]">
              Complete Real Estate Spectrum
            </span>
            <h2 className="mt-2 font-serif text-4xl font-bold text-[#0E3B2E] sm:text-5xl">
              Our Property Categories
            </h2>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {PROPERTY_CATEGORIES.map((cat) => (
              <Link
                key={cat.id}
                to={cat.route}
                className="group glass-card flex flex-col overflow-hidden rounded-2xl transition-all hover:-translate-y-1 hover:border-[#b8891e]/55"
              >
                <div className="relative h-44 overflow-hidden">
                  <img
                    src={cat.image}
                    alt={cat.title}
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0E3B2E]/85 via-transparent to-transparent" />
                  <h3 className="absolute bottom-3 left-4 right-4 font-serif text-xl font-bold text-white">
                    {cat.title}
                  </h3>
                </div>
                <div className="flex flex-1 flex-col justify-between p-5">
                  <ul className="space-y-1.5 text-xs text-[#4F635B]">
                    {cat.subtypes.map((sub) => (
                      <li key={sub} className="flex items-center gap-1.5">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#b8891e]" />
                        {sub}
                      </li>
                    ))}
                  </ul>
                  <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#9e7316] group-hover:text-[#0E3B2E]">
                    Explore Category <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* 4. ALL LAND EXTENTS HIGHLIGHT (10 GUNTAS TO 300+ ACRES)             */}
      {/* =================================================================== */}
      <section className="border-y border-[#d4af37]/30 bg-[#0E3B2E] py-16 text-white">
        <div className="mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
          <span className="text-xs font-semibold uppercase tracking-[0.25em] text-[#f2dc91]">
            Small to Large Land Transactions
          </span>
          <h2 className="mt-2 font-serif text-4xl font-bold text-hero-gold sm:text-5xl">
            FROM 10 GUNTAS TO 300+ ACRES
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm text-stone-200">
            No matter whether it is a small agricultural property in a village or a huge commercial
            land parcel in a developed city, we deal with all sizes of properties.
          </p>

          <div className="mt-8 flex flex-wrap justify-center gap-2.5">
            {LAND_EXTENTS.map((ext) => (
              <button
                key={ext}
                type="button"
                onClick={() => {
                  setCategoryFilter('All');
                  setPropertyTypeFilter('All');
                  setExtentFilter(ext);
                  scrollToListings();
                }}
                className="rounded-full border border-[#f2dc91]/40 bg-white/10 px-4 py-2 text-xs font-semibold text-[#f7e7b4] transition hover:bg-[#d4af37] hover:text-[#0E3B2E]"
              >
                <Maximize2 className="mr-1.5 inline h-3 w-3" />
                {ext}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* 5. FEATURED PROPERTIES GRID                                         */}
      {/* =================================================================== */}
      <section id="listings" className="relative py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <span className="text-xs font-semibold uppercase tracking-[0.25em] text-[#9e7316]">
                Curated Portfolio
              </span>
              <h2 className="mt-2 font-serif text-4xl font-bold text-[#0E3B2E] sm:text-5xl">
                Featured Properties
              </h2>
            </div>
            {(categoryFilter !== 'All' ||
              locationFilter ||
              extentFilter !== 'All' ||
              propertyTypeFilter !== 'All' ||
              minBudget ||
              maxBudget) && (
              <button
                type="button"
                onClick={() => {
                  setCategoryFilter('All');
                  setLocationFilter('');
                  setExtentFilter('All');
                  setPropertyTypeFilter('All');
                  setMinBudget('');
                  setMaxBudget('');
                }}
                className="text-sm font-semibold text-[#9e7316] underline underline-offset-4"
              >
                Reset Search Filters
              </button>
            )}
          </div>

          {loading ? (
            <div className="mt-10 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="h-[440px] animate-pulse rounded-2xl border border-[#e3dac6] bg-white/70"
                />
              ))}
            </div>
          ) : filteredProperties.length === 0 ? (
            <div className="glass-card mt-10 rounded-2xl p-10 text-center">
              <p className="font-serif text-2xl text-[#0E3B2E]">
                No listed properties match your exact filter.
              </p>
              <p className="mt-2 text-sm text-[#4F635B]">
                We have off-market properties across Telangana &amp; AP! Call or WhatsApp{' '}
                <a href={BRAND.phoneHref} className="font-bold text-[#9e7316]">
                  {BRAND.phoneDisplay}
                </a>{' '}
                with your requirement.
              </p>
            </div>
          ) : (
            <div className="mt-10 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
              {filteredProperties.map((property, index) => (
                <PropertyCard key={property.id} property={property} index={index} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* =================================================================== */}
      {/* 6. FOUNDER SPOTLIGHT + SERVICES + WHY CHOOSE VK                     */}
      {/* =================================================================== */}
      <section className="border-y border-[#e3dac6] bg-[#EFE9DC] py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-5">
            {/* Founder Photo */}
            <div className="lg:col-span-2">
              <div className="glass-card-gold overflow-hidden rounded-3xl p-3">
                <img
                  src={BRAND.founderImage}
                  alt="VK Real Estates Brand Banner"
                  className="h-auto w-full rounded-2xl object-contain"
                />
                <div className="p-4 text-center">
                  <h3 className="font-serif text-2xl font-bold text-[#0E3B2E]">VK REAL ESTATES</h3>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#9e7316]">
                    Vikarabad • Telangana &amp; Andhra Pradesh
                  </p>
                  <div className="mt-3 flex flex-wrap justify-center gap-2">
                    <a
                      href={BRAND.instagramUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#dfd4bc] bg-[#FAF7F0] px-3 py-1.5 text-xs font-semibold text-[#0E3B2E] hover:border-[#b8891e]"
                    >
                      <Instagram className="h-3.5 w-3.5 text-[#b8891e]" />
                      @vk_real_estats
                    </a>
                    <a
                      href={BRAND.whatsappChannelUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full border border-emerald-700/30 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
                    >
                      <Radio className="h-3.5 w-3.5" />
                      WhatsApp Channel
                    </a>
                  </div>
                </div>
              </div>
            </div>

            {/* Our Services & Why Choose Us */}
            <div className="space-y-8 lg:col-span-3">
              <div>
                <span className="text-xs font-semibold uppercase tracking-[0.25em] text-[#9e7316]">
                  Our Services
                </span>
                <h2 className="mt-2 font-serif text-4xl font-bold text-[#0E3B2E]">
                  End-to-End Property Solutions
                </h2>
                <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
                  {SERVICES_LIST.map((service) => (
                    <div
                      key={service}
                      className="flex items-center gap-2.5 rounded-xl border border-[#dfd4bc] bg-white/80 px-3.5 py-2.5 text-sm font-medium text-[#0E3B2E]"
                    >
                      <Building2 className="h-4 w-4 shrink-0 text-[#b8891e]" />
                      {service}
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="font-serif text-3xl font-bold text-[#0E3B2E]">
                  Why Choose VK REAL ESTATES?
                </h3>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {WHY_CHOOSE_POINTS.map((pt) => (
                    <div key={pt.title} className="flex items-start gap-2.5">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
                      <div>
                        <div className="text-sm font-bold text-[#0E3B2E]">{pt.title}</div>
                        <div className="text-xs text-[#4F635B]">{pt.detail}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* 7. CONTACT & FINAL BRAND MESSAGE SECTION                            */}
      {/* =================================================================== */}
      <section className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-2">
            <div className="space-y-6">
              <span className="text-xs font-semibold uppercase tracking-[0.25em] text-[#9e7316]">
                VK REAL ESTATES – Every Size, Every Type, Every Location
              </span>
              <h2 className="font-serif text-4xl font-bold text-[#0E3B2E] sm:text-5xl">
                WE DEAL IN ALL TYPES OF LANDS &amp; REAL ESTATE PROPERTIES.
              </h2>
              <p className="text-base font-medium text-[#384F47]">
                From 10 Guntas to 300+ Acres. From Village Agricultural Lands to Premium City
                Commercial Properties. Your Property. Our Priority. Your Trust. Our Strength.
              </p>

              <div className="flex flex-wrap gap-3">
                <a href={BRAND.phoneHref} className="btn-gold">
                  <Phone className="h-4 w-4" />
                  Call {BRAND.phoneDisplay}
                </a>
                <a
                  href={getWhatsAppUrl('Hello VK REAL ESTATES, I have a property inquiry.')}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-emerald-700/40 bg-emerald-50 px-6 py-3 text-sm font-semibold text-emerald-800 transition hover:bg-emerald-100"
                >
                  <MessageCircle className="h-4 w-4" />
                  WhatsApp Enquiry
                </a>
              </div>

              <div className="h-64 overflow-hidden rounded-2xl border border-[#dfd4bc] shadow-sm">
                <iframe
                  title="VK Real Estates Vikarabad Map"
                  src={BRAND.mapsEmbedVikarabad}
                  className="h-full w-full"
                  loading="lazy"
                />
              </div>
              <p className="flex items-center gap-2 text-xs font-medium text-[#4F635B]">
                <MapPin className="h-4 w-4 text-[#b8891e]" />
                {BRAND.officeAddress}
              </p>
            </div>

            <div id="requirement-form" className="glass-card-gold rounded-2xl p-6 sm:p-8">
              <h3 className="font-serif text-3xl font-bold text-[#0E3B2E]">
                Submit Your Property Requirement
              </h3>
              <p className="mt-1 text-sm text-[#4F635B]">
                Looking to buy or sell land anywhere in Telangana or Andhra Pradesh?
              </p>

              {contactSent ? (
                <div className="mt-6 rounded-xl border border-emerald-300 bg-emerald-50 p-6 text-center">
                  <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-700" />
                  <h4 className="mt-3 font-serif text-2xl font-bold text-[#0E3B2E]">
                    Thank You!
                  </h4>
                  <p className="mt-1 text-sm text-[#384F47]">
                    Our team will reach out shortly, or call us directly at {BRAND.phoneDisplay}.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleQuickContact} className="mt-6 space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <input
                      required
                      value={contactName}
                      onChange={(e) => setContactName(e.target.value)}
                      placeholder="Your Name *"
                      className="w-full rounded-xl border border-[#dfd4bc] bg-[#FAF7F0] px-4 py-3 text-sm text-[#142822] outline-none focus:border-[#b8891e]"
                    />
                    <input
                      required
                      type="tel"
                      value={contactPhone}
                      onChange={(e) => setContactPhone(e.target.value)}
                      placeholder="Phone / WhatsApp *"
                      className="w-full rounded-xl border border-[#dfd4bc] bg-[#FAF7F0] px-4 py-3 text-sm text-[#142822] outline-none focus:border-[#b8891e]"
                    />
                  </div>
                  <input
                    type="email"
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    placeholder="Email Address (Optional)"
                    className="w-full rounded-xl border border-[#dfd4bc] bg-[#FAF7F0] px-4 py-3 text-sm text-[#142822] outline-none focus:border-[#b8891e]"
                  />
                  <textarea
                    rows={4}
                    required
                    value={contactMessage}
                    onChange={(e) => setContactMessage(e.target.value)}
                    placeholder="Tell us your Buy/Sell requirement (Category, Location, Land Extent, Budget)..."
                    className="w-full rounded-xl border border-[#dfd4bc] bg-[#FAF7F0] px-4 py-3 text-sm text-[#142822] outline-none focus:border-[#b8891e]"
                  />
                  <button type="submit" disabled={contactSubmitting} className="btn-gold w-full">
                    <Send className="h-4 w-4" />
                    {contactSubmitting ? 'Sending...' : 'Send Requirement'}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
