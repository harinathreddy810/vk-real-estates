import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MapPin, Maximize2, ShieldCheck, ArrowUpRight, MessageCircle, Layers } from 'lucide-react';
import { Property } from '../types/property';
import { getWhatsAppUrl } from '../config/brand';

interface PropertyCardProps {
  property: Property;
  index?: number;
}

const statusStyles: Record<Property['status'], string> = {
  Available: 'border-emerald-700/30 bg-emerald-50 text-emerald-800',
  'Fast Selling': 'border-amber-600/40 bg-amber-50 text-amber-800',
  Sold: 'border-rose-600/30 bg-rose-50 text-rose-800',
};

export default function PropertyCard({ property, index = 0 }: PropertyCardProps) {
  const imageUrl =
    property.cover_image ||
    property.media?.find((m) => m.media_type === 'image')?.url ||
    'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1200&q=80';

  const extentText = property.extent_label || `${property.area_value} ${property.area_unit}`;

  return (
    <motion.article
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.55, delay: Math.min(index * 0.08, 0.35) }}
      whileHover={{ y: -6 }}
      className="group glass-card flex flex-col overflow-hidden rounded-2xl transition-all duration-300 hover:border-[#b8891e]/55 hover:shadow-[0_24px_50px_rgba(14,59,46,0.14)]"
    >
      {/* Image Container */}
      <Link to={`/properties/${property.id}`} className="relative block h-64 overflow-hidden">
        <img
          src={imageUrl}
          alt={property.title}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0E3B2E]/85 via-transparent to-transparent" />

        {/* Top Badges */}
        <div className="absolute inset-x-4 top-4 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/40 bg-white/90 px-3 py-1 text-xs font-semibold text-[#0E3B2E] backdrop-blur-md shadow-sm">
            <ShieldCheck className="h-3.5 w-3.5 text-[#b8891e]" />
            {property.approval_type}
          </span>
          <span
            className={`rounded-full border px-3 py-1 text-xs font-semibold shadow-sm backdrop-blur-md ${
              statusStyles[property.status]
            }`}
          >
            {property.status}
          </span>
        </div>

        {/* Bottom Location Badge */}
        <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1 text-xs font-medium text-[#0E3B2E] shadow-sm">
            <MapPin className="h-3.5 w-3.5 text-[#b8891e]" />
            {property.location}
          </span>
        </div>
      </Link>

      {/* Card Body */}
      <div className="flex flex-1 flex-col justify-between p-6">
        <div>
          {property.category && (
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-[#9e7316]">
              <Layers className="h-3 w-3" />
              {property.category}
              {property.property_type ? ` • ${property.property_type}` : ''}
            </span>
          )}
          <Link to={`/properties/${property.id}`}>
            <h3 className="mt-1.5 font-serif text-2xl font-bold text-[#0E3B2E] transition-colors group-hover:text-[#b8891e]">
              {property.title}
            </h3>
          </Link>
          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[#4F635B]">
            {property.description}
          </p>
        </div>

        <div className="mt-6 border-t border-[#e9e1cf] pt-4">
          <div className="flex items-end justify-between gap-4">
            <div>
              <span className="block text-[11px] uppercase tracking-wider text-[#6F827A]">
                Price
              </span>
              <span className="font-serif text-xl font-bold text-[#9e7316]">
                {property.price_label || 'Price on Request'}
              </span>
            </div>

            <div className="text-right">
              <span className="block text-[11px] uppercase tracking-wider text-[#6F827A]">
                Land Extent
              </span>
              <span className="inline-flex items-center gap-1 text-sm font-semibold text-[#0E3B2E]">
                <Maximize2 className="h-3.5 w-3.5 text-emerald-700" />
                {extentText}
              </span>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-2.5">
            <Link
              to={`/properties/${property.id}`}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-[#b8891e]/35 bg-[#b8891e]/10 py-2.5 text-xs font-semibold text-[#8f6811] transition-all hover:border-[#b8891e] hover:bg-[#b8891e] hover:text-white"
            >
              View Details
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
            <a
              href={getWhatsAppUrl(
                `Hello VK REAL ESTATES, I am interested in "${property.title}" (${extentText} in ${property.location}). Please share details.`
              )}
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-center gap-1.5 rounded-xl border border-emerald-700/30 bg-emerald-50 py-2.5 text-xs font-semibold text-emerald-800 transition-all hover:bg-emerald-700 hover:text-white"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              WhatsApp
            </a>
          </div>
        </div>
      </div>
    </motion.article>
  );
}
