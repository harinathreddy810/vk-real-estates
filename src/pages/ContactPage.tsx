import { useEffect, useState } from 'react';
import {
  Phone,
  MessageCircle,
  MapPin,
  Instagram,
  Radio,
  Send,
  CheckCircle2,
} from 'lucide-react';
import {
  ALL_AREA_UNITS,
  BRAND,
  PROPERTY_CATEGORIES,
  getDefaultUnitForSelection,
  getExtentsForSelection,
  getWhatsAppUrl,
} from '../config/brand';
import { submitInquiry } from '../services/propertyService';

export default function ContactPage() {
  useEffect(() => {
    document.title = 'Contact Us | VK Real Estates — Vikarabad (7032737712)';
  }, []);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [reqType, setReqType] = useState<'Buy' | 'Sell'>('Buy');
  const [category, setCategory] = useState(PROPERTY_CATEGORIES[0].title);
  const [extentValue, setExtentValue] = useState('1');
  const [extentUnit, setExtentUnit] = useState<string>(
    getDefaultUnitForSelection(PROPERTY_CATEGORIES[0].title)
  );
  const [location, setLocation] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  const extentPresets = getExtentsForSelection(category);

  const handleCategoryChange = (nextCategory: string) => {
    setCategory(nextCategory);
    setExtentUnit(getDefaultUnitForSelection(nextCategory));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    const formattedExtent = `${extentValue} ${extentUnit}`.trim();
    const fullMessage = `[${reqType} Requirement] Category: ${category} | Extent/Size: ${formattedExtent} | Preferred Location: ${location || 'Any TS/AP'} | Notes: ${message}`;
    const res = await submitInquiry({
      property_title: `${reqType} — ${category} (${formattedExtent})`,
      name,
      email: email || 'noemail@vkrealestates.com',
      phone,
      message: fullMessage,
    });
    setSubmitting(false);
    if (res.ok) {
      setSent(true);
      setName('');
      setPhone('');
      setEmail('');
      setLocation('');
      setMessage('');
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F3EA] pt-28 pb-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <span className="text-xs font-semibold uppercase tracking-[0.25em] text-[#9e7316]">
            Contact VK Real Estates
          </span>
          <h1 className="mt-2 font-serif text-4xl font-bold text-[#0E3B2E] sm:text-5xl">
            Let&rsquo;s Discuss Your Property Deal
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-sm text-[#4F635B] sm:text-base">
            Based in Vikarabad, serving all over Telangana &amp; Andhra Pradesh. Call or WhatsApp{' '}
            <strong>{BRAND.phoneDisplay}</strong> directly, or submit your buy/sell requirement below.
          </p>
        </div>

        <div className="mt-12 grid gap-10 lg:grid-cols-5">
          {/* Left: Direct Contact + Map */}
          <div className="space-y-6 lg:col-span-2">
            <div className="glass-card-gold rounded-2xl p-6 space-y-5">
              <div className="overflow-hidden rounded-xl border border-[#dfd4bc] bg-white">
                <img
                  src={BRAND.founderImage}
                  alt="VK Real Estates"
                  className="h-auto w-full object-contain"
                />
              </div>
              <div>
                <h2 className="font-serif text-2xl font-bold text-[#0E3B2E]">VK REAL ESTATES</h2>
                <p className="text-xs font-semibold text-[#9e7316]">
                  Call / WhatsApp: {BRAND.phoneDisplay}
                </p>
              </div>

              <div className="flex flex-col gap-3">
                <a href={BRAND.phoneHref} className="btn-gold w-full justify-center">
                  <Phone className="h-4 w-4" />
                  Direct Phone Call: {BRAND.phoneDisplay}
                </a>
                <a
                  href={getWhatsAppUrl('Hello VK REAL ESTATES, I have a property inquiry.')}
                  target="_blank"
                  rel="noreferrer"
                  className="flex w-full items-center justify-center gap-2 rounded-full border border-emerald-700/35 bg-emerald-50 px-6 py-3 text-sm font-semibold text-emerald-800 hover:bg-emerald-100"
                >
                  <MessageCircle className="h-4 w-4" />
                  WhatsApp Enquiry
                </a>
              </div>

              <div className="border-t border-[#e9e1cf] pt-4 space-y-2.5 text-sm text-[#384F47]">
                <div className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#b8891e]" />
                  <span>{BRAND.officeAddress}</span>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 pt-1">
                <a
                  href={BRAND.instagramUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#dfd4bc] bg-[#FAF7F0] px-3.5 py-1.5 text-xs font-semibold text-[#0E3B2E] hover:border-[#b8891e]"
                >
                  <Instagram className="h-3.5 w-3.5 text-[#b8891e]" />
                  Instagram
                </a>
                <a
                  href={BRAND.whatsappChannelUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-emerald-700/30 bg-emerald-50 px-3.5 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
                >
                  <Radio className="h-3.5 w-3.5" />
                  WhatsApp Channel
                </a>
              </div>
            </div>

            <div className="h-72 overflow-hidden rounded-2xl border border-[#dfd4bc] shadow-sm">
              <iframe
                title="VK Real Estates Vikarabad Location"
                src={BRAND.mapsEmbedVikarabad}
                className="h-full w-full"
                loading="lazy"
              />
            </div>
          </div>

          {/* Right: Contact & Property Requirement Form */}
          <div className="glass-card-gold rounded-2xl p-6 sm:p-8 lg:col-span-3">
            <h2 className="font-serif text-3xl font-bold text-[#0E3B2E]">
              Contact &amp; Property Requirement Form
            </h2>
            <p className="mt-1 text-sm text-[#4F635B]">
              Share your Buy or Sell requirement and our Vikarabad / TS &amp; AP desk will assist you.
            </p>

            {sent ? (
              <div className="mt-8 rounded-2xl border border-emerald-300 bg-emerald-50 p-8 text-center">
                <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-700" />
                <h3 className="mt-3 font-serif text-2xl font-bold text-[#0E3B2E]">
                  Requirement Submitted Successfully
                </h3>
                <p className="mt-2 text-sm text-[#384F47]">
                  Thank you for contacting VK REAL ESTATES. We will reach out shortly.
                </p>
                <button
                  type="button"
                  onClick={() => setSent(false)}
                  className="mt-5 text-xs font-semibold text-[#9e7316] underline"
                >
                  Submit Another Requirement
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                <div className="inline-flex rounded-full border border-[#dfd4bc] bg-[#FAF7F0] p-1">
                  {(['Buy', 'Sell'] as const).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setReqType(mode)}
                      className={`rounded-full px-5 py-1.5 text-xs font-semibold transition ${
                        reqType === mode ? 'bg-[#0E3B2E] text-[#f2dc91]' : 'text-[#4F635B]'
                      }`}
                    >
                      I Want to {mode}
                    </button>
                  ))}
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#0E3B2E]">
                      Full Name *
                    </label>
                    <input
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your Name"
                      className="w-full rounded-xl border border-[#dfd4bc] bg-[#FAF7F0] px-4 py-2.5 text-sm text-[#142822] outline-none focus:border-[#b8891e]"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#0E3B2E]">
                      Phone / WhatsApp *
                    </label>
                    <input
                      required
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="e.g. 7032737712"
                      className="w-full rounded-xl border border-[#dfd4bc] bg-[#FAF7F0] px-4 py-2.5 text-sm text-[#142822] outline-none focus:border-[#b8891e]"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#0E3B2E]">
                      Email Address
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full rounded-xl border border-[#dfd4bc] bg-[#FAF7F0] px-4 py-2.5 text-sm text-[#142822] outline-none focus:border-[#b8891e]"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#0E3B2E]">
                      Property Category
                    </label>
                    <select
                      value={category}
                      onChange={(e) => handleCategoryChange(e.target.value)}
                      className="w-full rounded-xl border border-[#dfd4bc] bg-[#FAF7F0] px-4 py-2.5 text-sm text-[#142822] outline-none focus:border-[#b8891e]"
                    >
                      {PROPERTY_CATEGORIES.map((c) => (
                        <option key={c.id} value={c.title}>
                          {c.title}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#0E3B2E]">
                      Extent / Size (Flexible Unit)
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        list="contact-extent-presets"
                        value={extentValue}
                        onChange={(e) => setExtentValue(e.target.value)}
                        placeholder="e.g. 20, 5, 300"
                        className="w-full rounded-xl border border-[#dfd4bc] bg-[#FAF7F0] px-3 py-2.5 text-sm text-[#142822] outline-none focus:border-[#b8891e]"
                      />
                      <datalist id="contact-extent-presets">
                        {extentPresets.map((p) => (
                          <option key={p} value={p} />
                        ))}
                      </datalist>
                      <select
                        value={extentUnit}
                        onChange={(e) => setExtentUnit(e.target.value)}
                        className="w-full rounded-xl border border-[#dfd4bc] bg-[#FAF7F0] px-3 py-2.5 text-sm text-[#142822] outline-none focus:border-[#b8891e]"
                      >
                        {ALL_AREA_UNITS.map((u) => (
                          <option key={u} value={u}>
                            {u}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#0E3B2E]">
                      Preferred Location (District / Village / City)
                    </label>
                    <input
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      placeholder="e.g. Vikarabad, Hyderabad, Vijayawada"
                      className="w-full rounded-xl border border-[#dfd4bc] bg-[#FAF7F0] px-4 py-2.5 text-sm text-[#142822] outline-none focus:border-[#b8891e]"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#0E3B2E]">
                    Additional Details / Budget *
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Share your budget range, road frontage preference, or land details if selling..."
                    className="w-full rounded-xl border border-[#dfd4bc] bg-[#FAF7F0] px-4 py-2.5 text-sm text-[#142822] outline-none focus:border-[#b8891e]"
                  />
                </div>

                <button type="submit" disabled={submitting} className="btn-gold w-full">
                  <Send className="h-4 w-4" />
                  {submitting ? 'Submitting...' : 'Submit Property Requirement'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
