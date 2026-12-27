import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Instagram, MessageCircle, Phone, Radio, Building2 } from 'lucide-react';
import { BRAND, SERVICES_LIST, WHY_CHOOSE_POINTS, getWhatsAppUrl } from '../config/brand';

export default function AboutPage() {
  useEffect(() => {
    document.title = 'About Us | VK Real Estates — Vikarabad, Telangana & AP';
  }, []);
  return (
    <div className="min-h-screen bg-[#F7F3EA] pt-28 pb-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div>
            <span className="text-xs font-semibold uppercase tracking-[0.25em] text-[#9e7316]">
              About VK Real Estates
            </span>
            <h1 className="mt-3 font-serif text-4xl font-bold text-[#0E3B2E] sm:text-5xl">
              Your Trusted Partner in Every Property Deal.
            </h1>
            <p className="mt-5 text-base leading-relaxed text-[#384F47]">
              Headquartered in <strong>Vikarabad</strong> and operating across{' '}
              <strong>Telangana &amp; Andhra Pradesh</strong>, <strong>VK REAL ESTATES</strong>{' '}
              specializes in every size, every type, and every location—from 10 Guntas of fertile
              village agricultural land to 300+ Acre bulk venture parcels and prime city commercial
              properties.
            </p>
            <p className="mt-4 text-base leading-relaxed text-[#384F47]">
              Our mission is simple: connect genuine landowners, buyers, builders, and investors
              through transparent dealings, verified titles, and dedicated on-ground assistance.
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <a href={BRAND.phoneHref} className="btn-gold">
                <Phone className="h-4 w-4" />
                Call {BRAND.phoneDisplay}
              </a>
              <a
                href={getWhatsAppUrl('Hello VK REAL ESTATES, I would like to connect with your team.')}
                target="_blank"
                rel="noreferrer"
                className="btn-outline-gold"
              >
                <MessageCircle className="h-4 w-4" />
                WhatsApp Us
              </a>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href={BRAND.instagramUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-[#dfd4bc] bg-white px-4 py-2 text-xs font-semibold text-[#0E3B2E] hover:border-[#b8891e]"
              >
                <Instagram className="h-4 w-4 text-[#b8891e]" />
                Follow on Instagram
              </a>
              <a
                href={BRAND.whatsappChannelUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-emerald-700/30 bg-emerald-50 px-4 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
              >
                <Radio className="h-4 w-4" />
                Follow WhatsApp Channel
              </a>
            </div>
          </div>

          <div className="glass-card-gold overflow-hidden rounded-3xl p-3">
            <img
              src={BRAND.founderImage}
              alt="VK Real Estates Brand Banner"
              className="h-auto w-full rounded-2xl object-contain"
            />
          </div>
        </div>

        {/* Services & Why Choose */}
        <div className="mt-20 grid gap-10 lg:grid-cols-2">
          <div className="glass-card rounded-2xl p-8">
            <h2 className="font-serif text-3xl font-bold text-[#0E3B2E]">Our Services</h2>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {SERVICES_LIST.map((s) => (
                <div
                  key={s}
                  className="flex items-center gap-2.5 rounded-xl border border-[#e9e1cf] bg-[#FAF7F0] px-3.5 py-2.5 text-sm font-medium text-[#0E3B2E]"
                >
                  <Building2 className="h-4 w-4 shrink-0 text-[#b8891e]" />
                  {s}
                </div>
              ))}
            </div>
          </div>

          <div className="glass-card rounded-2xl p-8">
            <h2 className="font-serif text-3xl font-bold text-[#0E3B2E]">
              Why Choose VK REAL ESTATES?
            </h2>
            <div className="mt-6 space-y-4">
              {WHY_CHOOSE_POINTS.map((pt) => (
                <div key={pt.title} className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
                  <div>
                    <div className="font-semibold text-[#0E3B2E]">{pt.title}</div>
                    <div className="text-xs text-[#4F635B]">{pt.detail}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-14 text-center">
          <Link to="/contact" className="btn-gold">
            Schedule a Consultation
          </Link>
        </div>
      </div>
    </div>
  );
}
