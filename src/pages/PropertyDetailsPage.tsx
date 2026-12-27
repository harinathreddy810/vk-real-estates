import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  CheckCircle2,
  Compass,
  ExternalLink,
  MapPin,
  Maximize2,
  MessageCircle,
  Navigation,
  Phone,
  Send,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { fetchPropertyById, submitInquiry } from '../services/propertyService';
import { Property } from '../types/property';
import { BRAND, getWhatsAppUrl } from '../config/brand';
import LightboxModal from '../components/LightboxModal';
import VideoWalkthrough from '../components/VideoWalkthrough';

export default function PropertyDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const [property, setProperty] = useState<Property | null>(null);
  const [loading, setLoading] = useState(true);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  // Inquiry form state
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (!id) return;
    setLoading(true);
    fetchPropertyById(id)
      .then(({ data }) => {
        setProperty(data);
        if (data) {
          document.title = `${data.title} (${data.location}) | VK Real Estates`;
        }
      })
      .finally(() => setLoading(false));
  }, [id]);

  const galleryImages = useMemo(() => {
    if (!property) return [];
    const mediaImgs = (property.media || [])
      .filter((m) => m.media_type === 'image')
      .map((m) => ({ url: m.url, caption: m.caption }));

    if (property.cover_image && !mediaImgs.some((m) => m.url === property.cover_image)) {
      mediaImgs.unshift({ url: property.cover_image, caption: property.title });
    }
    return mediaImgs;
  }, [property]);

  const videoUrl = useMemo(() => {
    if (!property) return '';
    const uploadedVideo = property.media?.find((m) => m.media_type === 'video')?.url;
    return uploadedVideo || property.video_url || '';
  }, [property]);

  const mapsEmbedUrl = useMemo(() => {
    if (!property) return '';
    if (property.latitude && property.longitude) {
      return `https://maps.google.com/maps?q=${property.latitude},${property.longitude}&z=14&output=embed`;
    }
    return `https://maps.google.com/maps?q=${encodeURIComponent(property.location)}&z=13&output=embed`;
  }, [property]);

  const mapsDirectionsUrl = useMemo(() => {
    if (!property) return 'https://maps.google.com';
    if (property.google_maps_url) return property.google_maps_url;
    if (property.latitude && property.longitude) {
      return `https://www.google.com/maps/dir/?api=1&destination=${property.latitude},${property.longitude}`;
    }
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(property.location)}`;
  }, [property]);

  const handleInquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!property) return;
    setSubmitting(true);
    setSubmitError('');

    const res = await submitInquiry({
      property_id: property.id,
      property_title: property.title,
      name,
      email,
      phone,
      message,
    });

    setSubmitting(false);
    if (res.ok) {
      setSubmitted(true);
      setName('');
      setEmail('');
      setPhone('');
      setMessage('');
    } else {
      setSubmitError(res.error || 'Could not submit inquiry. Please try again.');
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F7F3EA] pt-24">
        <div className="h-12 w-12 animate-spin rounded-full border-2 border-[#b8891e] border-t-transparent" />
      </div>
    );
  }

  if (!property) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#F7F3EA] px-4 pt-24 text-center">
        <h1 className="font-serif text-4xl text-[#0E3B2E]">Property Not Found</h1>
        <p className="mt-3 text-[#4F635B]">The requested land listing could not be located.</p>
        <Link to="/" className="btn-gold mt-6">
          Return to Listings
        </Link>
      </div>
    );
  }

  const heroImage =
    galleryImages[0]?.url ||
    'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1400&q=85';

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.45 }}
      className="min-h-screen bg-[#F7F3EA] pt-28 pb-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Back Breadcrumb */}
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm font-medium text-[#4F635B] transition-colors hover:text-[#9e7316]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to All Estates
        </Link>

        {/* Header Banner */}
        <div className="mt-6 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#d4af37]/50 bg-white px-3 py-1 text-xs font-semibold text-[#9e7316]">
                <ShieldCheck className="h-3.5 w-3.5" />
                {property.approval_type} Approved
              </span>
              <span className="rounded-full border border-emerald-700/30 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
                {property.status}
              </span>
            </div>

            <h1 className="mt-4 font-serif text-4xl font-bold text-[#0E3B2E] sm:text-5xl">
              {property.title}
            </h1>

            <p className="mt-2 flex items-center gap-2 text-sm text-[#4F635B]">
              <MapPin className="h-4 w-4 text-[#b8891e]" />
              {property.location}
            </p>
          </div>

          <div className="glass-card-gold rounded-2xl px-6 py-4 text-left lg:text-right">
            <span className="block text-xs uppercase tracking-wider text-[#6F827A]">
              Starting Investment
            </span>
            <span className="font-serif text-3xl font-bold text-gold-gradient sm:text-4xl">
              {property.price_label || `₹${(property.price / 100000).toFixed(1)} Lakhs`}
            </span>
          </div>
        </div>

        {/* Photo Gallery */}
        <div className="mt-8 grid gap-4 lg:grid-cols-3">
          <button
            type="button"
            onClick={() => setLightboxIndex(0)}
            className="group relative h-80 overflow-hidden rounded-2xl border border-[#dfd4bc] shadow-md lg:col-span-2 lg:h-[440px]"
          >
            <img
              src={heroImage}
              alt={property.title}
              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0E3B2E]/60 via-transparent to-transparent" />
            <span className="absolute bottom-4 right-4 rounded-full border border-white/40 bg-white/90 px-3.5 py-1.5 text-xs font-semibold text-[#0E3B2E] backdrop-blur-md">
              Click to Expand Gallery ({galleryImages.length})
            </span>
          </button>

          <div className="grid grid-cols-2 gap-4 lg:grid-cols-1">
            {galleryImages.slice(1, 3).map((img, i) => (
              <button
                key={img.url + i}
                type="button"
                onClick={() => setLightboxIndex(i + 1)}
                className="group relative h-40 overflow-hidden rounded-2xl border border-[#dfd4bc] shadow-sm lg:h-[212px]"
              >
                <img
                  src={img.url}
                  alt={img.caption || property.title}
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
              </button>
            ))}
          </div>
        </div>

        {/* Main Content + Lead Form Sidebar */}
        <div className="mt-12 grid gap-10 lg:grid-cols-3">
          {/* Left 2 Columns */}
          <div className="space-y-8 lg:col-span-2">
            {/* Overview */}
            <div className="glass-card rounded-2xl p-6 sm:p-8">
              <h2 className="font-serif text-3xl font-bold text-[#0E3B2E]">
                Estate Overview
              </h2>
              <p className="mt-4 leading-relaxed text-[#384F47]">{property.description}</p>
            </div>

            {/* Plot Specifications Table */}
            <div className="glass-card rounded-2xl p-6 sm:p-8">
              <h2 className="font-serif text-3xl font-bold text-[#0E3B2E]">
                Plot Specifications
              </h2>
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-[#e9e1cf] bg-[#FAF7F0] p-4">
                  <span className="text-xs uppercase tracking-wider text-[#6F827A]">Price</span>
                  <div className="mt-1 font-serif text-xl font-bold text-[#9e7316]">
                    {property.price_label}
                  </div>
                </div>
                <div className="rounded-xl border border-[#e9e1cf] bg-[#FAF7F0] p-4">
                  <span className="text-xs uppercase tracking-wider text-[#6F827A]">Extent / Area</span>
                  <div className="mt-1 flex items-center gap-2 font-serif text-xl font-bold text-[#0E3B2E]">
                    <Maximize2 className="h-4 w-4 text-emerald-700" />
                    {property.extent_label || `${property.area_value} ${property.area_unit}`}
                  </div>
                </div>
                <div className="rounded-xl border border-[#e9e1cf] bg-[#FAF7F0] p-4">
                  <span className="text-xs uppercase tracking-wider text-[#6F827A]">Facing</span>
                  <div className="mt-1 flex items-center gap-2 font-semibold text-[#0E3B2E]">
                    <Compass className="h-4 w-4 text-[#b8891e]" />
                    {property.facing}
                  </div>
                </div>
                <div className="rounded-xl border border-[#e9e1cf] bg-[#FAF7F0] p-4">
                  <span className="text-xs uppercase tracking-wider text-[#6F827A]">Road Width</span>
                  <div className="mt-1 font-semibold text-[#0E3B2E]">{property.road_width}</div>
                </div>
                <div className="rounded-xl border border-[#e9e1cf] bg-[#FAF7F0] p-4 sm:col-span-2">
                  <span className="text-xs uppercase tracking-wider text-[#6F827A]">
                    Approval &amp; RERA Status
                  </span>
                  <div className="mt-1 font-semibold text-emerald-800">
                    {property.approval_type}{' '}
                    {property.rera_number ? `• RERA ID: ${property.rera_number}` : ''}
                  </div>
                </div>
              </div>

              {/* Amenities */}
              {property.amenities.length > 0 && (
                <div className="mt-8">
                  <h3 className="flex items-center gap-2 font-serif text-2xl font-bold text-[#0E3B2E]">
                    <Sparkles className="h-5 w-5 text-[#b8891e]" />
                    Signature Amenities
                  </h3>
                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    {property.amenities.map((amenity) => (
                      <div
                        key={amenity}
                        className="flex items-center gap-2.5 text-sm text-[#384F47]"
                      >
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" />
                        {amenity}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Video Walkthrough */}
            {videoUrl && <VideoWalkthrough url={videoUrl} title={property.title} />}

            {/* Embedded Google Map + Nearby Landmarks */}
            <div className="glass-card rounded-2xl p-6 sm:p-8">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <h2 className="font-serif text-3xl font-bold text-[#0E3B2E]">
                    Location &amp; Connectivity
                  </h2>
                  <p className="mt-1 text-sm text-[#4F635B]">{property.location}</p>
                </div>
                <a
                  href={mapsDirectionsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-outline-gold px-5 py-2.5 text-xs"
                >
                  <Navigation className="h-4 w-4" />
                  View on Google Maps
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>

              <div className="mt-6 h-80 overflow-hidden rounded-xl border border-[#dfd4bc]">
                <iframe
                  title={`Map of ${property.title}`}
                  src={mapsEmbedUrl}
                  className="h-full w-full"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>

              {property.nearby_landmarks.length > 0 && (
                <div className="mt-6">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-[#9e7316]">
                    Key Nearby Landmarks
                  </h3>
                  <div className="mt-3 flex flex-wrap gap-2.5">
                    {property.nearby_landmarks.map((landmark) => (
                      <span
                        key={landmark}
                        className="rounded-full border border-[#dfd4bc] bg-[#FAF7F0] px-3.5 py-1.5 text-xs font-medium text-[#0E3B2E]"
                      >
                        {landmark}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Lead Inquiry Form */}
          <div className="lg:col-span-1">
            <div className="glass-card-gold sticky top-28 rounded-2xl p-6 sm:p-7">
              <h2 className="font-serif text-3xl font-bold text-[#0E3B2E]">
                Inquire About This Plot
              </h2>
              <p className="mt-2 text-sm text-[#4F635B]">
                Receive the layout masterplan, price sheet, and arrange a private site tour.
              </p>

              {submitted ? (
                <div className="mt-6 rounded-xl border border-emerald-300 bg-emerald-50 p-5 text-center">
                  <CheckCircle2 className="mx-auto h-9 w-9 text-emerald-700" />
                  <h3 className="mt-3 font-serif text-xl font-bold text-[#0E3B2E]">
                    Inquiry Received
                  </h3>
                  <p className="mt-1 text-xs text-[#384F47]">
                    Our senior land advisor will contact you shortly.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="mt-4 text-xs font-semibold text-[#9e7316] underline"
                  >
                    Send Another Inquiry
                  </button>
                </div>
              ) : (
                <form onSubmit={handleInquirySubmit} className="mt-6 space-y-4">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#0E3B2E]">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Vikramaditya Rao"
                      className="w-full rounded-xl border border-[#dfd4bc] bg-[#FAF7F0] px-4 py-2.5 text-sm text-[#142822] outline-none focus:border-[#b8891e]"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#0E3B2E]">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full rounded-xl border border-[#dfd4bc] bg-[#FAF7F0] px-4 py-2.5 text-sm text-[#142822] outline-none focus:border-[#b8891e]"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#0E3B2E]">
                      Phone / WhatsApp *
                    </label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      className="w-full rounded-xl border border-[#dfd4bc] bg-[#FAF7F0] px-4 py-2.5 text-sm text-[#142822] outline-none focus:border-[#b8891e]"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#0E3B2E]">
                      Preferred Plot Size / Message
                    </label>
                    <textarea
                      rows={3}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder={`I'm interested in ${property.title}...`}
                      className="w-full rounded-xl border border-[#dfd4bc] bg-[#FAF7F0] px-4 py-2.5 text-sm text-[#142822] outline-none focus:border-[#b8891e]"
                    />
                  </div>

                  {submitError && <p className="text-xs text-rose-700">{submitError}</p>}

                  <button type="submit" disabled={submitting} className="btn-gold w-full">
                    <Send className="h-4 w-4" />
                    {submitting ? 'Submitting...' : 'Request Brochure & Callback'}
                  </button>
                </form>
              )}

              <div className="my-5 flex items-center gap-3">
                <div className="h-px flex-1 bg-[#e3dac6]" />
                <span className="text-xs uppercase tracking-wider text-[#6F827A]">or</span>
                <div className="h-px flex-1 bg-[#e3dac6]" />
              </div>

              <div className="grid gap-3">
                <a
                  href={getWhatsAppUrl(
                    `Hello VK REAL ESTATES, I am interested in "${property.title}" (${property.location}). Please share layout details and availability.`
                  )}
                  target="_blank"
                  rel="noreferrer"
                  className="flex w-full items-center justify-center gap-2 rounded-full border border-emerald-700/35 bg-emerald-50 px-6 py-3 text-sm font-semibold text-emerald-800 transition hover:bg-emerald-100"
                >
                  <MessageCircle className="h-4 w-4" />
                  Direct WhatsApp Inquiry
                </a>
                <a
                  href={BRAND.phoneHref}
                  className="flex w-full items-center justify-center gap-2 rounded-full border border-[#dfd4bc] bg-[#FAF7F0] px-6 py-3 text-sm font-semibold text-[#0E3B2E] transition hover:border-[#b8891e]"
                >
                  <Phone className="h-4 w-4 text-[#b8891e]" />
                  Call {BRAND.phoneDisplay}
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>

      <LightboxModal
        images={galleryImages}
        activeIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onChangeIndex={(idx) => setLightboxIndex(idx)}
      />
    </motion.div>
  );
}
