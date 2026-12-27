export const BRAND = {
  name: 'VK REAL ESTATES',
  shortName: 'VK Real Estates',
  tagline: 'Your Trusted Partner in Every Property Deal.',
  phoneDisplay: '7032737712',
  phoneHref: 'tel:+917032737712',
  whatsappNumber: import.meta.env.VITE_WHATSAPP_NUMBER || '917032737712',
  whatsappChannelUrl: 'https://whatsapp.com/channel/0029Vb9jkbx7tkjCdqgzjr0Z',
  instagramUrl: 'https://www.instagram.com/vk_real_estats?lqvp=cHM1bjJxODB5YWEw',
  email: 'concierge@vkrealestates.com',
  officeLocation: 'Vikarabad, Telangana — Serving All Over Telangana & Andhra Pradesh (AP)',
  officeAddress:
    'VK Real Estates Corporate Office, Main Road, Vikarabad, Telangana 501101 (Operations across Telangana & Andhra Pradesh)',
  founderImage: '/images/vk-brand-banner.jpg',
  mapsEmbedVikarabad:
    'https://maps.google.com/maps?q=Vikarabad,Telangana&z=12&output=embed',
  mapsUrlVikarabad: 'https://www.google.com/maps/search/?api=1&query=Vikarabad,Telangana',
};

export function getWhatsAppUrl(message: string) {
  return `https://wa.me/${BRAND.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

export const PROPERTY_CATEGORIES = [
  {
    id: 'agricultural',
    title: 'Agricultural & Farm Lands',
    route: '/agricultural-lands',
    description:
      'Fertile irrigated lands, dry lands, mango/sandalwood plantations, and expansive village agricultural estates.',
    image:
      'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1200&q=80',
    subtypes: [
      'Agricultural Lands',
      'Farm Lands',
      'Irrigated Lands',
      'Dry Lands',
      'Plantation Lands',
      'Large Agricultural Estates',
      'Village Agricultural Properties',
    ],
  },
  {
    id: 'residential',
    title: 'Residential Properties',
    route: '/residential-properties',
    description:
      'Open residential plots, luxury gated villas, independent houses, duplex homes, apartments, and farm houses.',
    image:
      'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80',
    subtypes: [
      'Residential Plots',
      'Open Plots',
      'Independent Houses',
      'Villas',
      'Apartments',
      'Duplex Houses',
      'Luxury Homes',
      'Farm Houses',
    ],
  },
  {
    id: 'commercial',
    title: 'Commercial Properties',
    route: '/commercial-properties',
    description:
      'High-visibility commercial plots, highway frontage lands, shopping complex sites, industrial & business properties.',
    image:
      'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=80',
    subtypes: [
      'Commercial Lands',
      'Commercial Plots',
      'Commercial Buildings',
      'Shopping Complex Lands',
      'Industrial Lands',
      'Business Establishment Properties',
      'City Commercial Properties',
    ],
  },
  {
    id: 'venture',
    title: 'Venture Development Lands',
    route: '/venture-development-lands',
    description:
      'HMDA & DTCP approved layout development lands, residential/commercial venture parcels, and bulk investment lands.',
    image:
      'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80',
    subtypes: [
      'Residential Venture Development Lands',
      'Commercial Venture Lands',
      'Layout Development Lands',
      'HMDA / DTCP Approved Layout Properties',
      'Investment Lands',
      'Bulk Land Parcels',
    ],
  },
];

export const LAND_EXTENTS = [
  '10 Guntas',
  '20 Guntas',
  '1 Acre',
  '2 Acres',
  '5 Acres',
  '10 Acres',
  '20 Acres',
  '50 Acres',
  '100 Acres',
  '200 Acres',
  '300 Acres',
  '300+ Acres',
];

export const ALL_AREA_UNITS = ['Guntas', 'Acres', 'Sq. Yds', 'Sq. Ft'] as const;

export const EXTENTS_BY_CATEGORY: Record<string, string[]> = {
  'Agricultural & Farm Lands': [
    '10 Guntas',
    '20 Guntas',
    '30 Guntas',
    '1 Acre',
    '2 Acres',
    '5 Acres',
    '10 Acres',
    '20 Acres',
    '50 Acres',
    '100 Acres',
    '200 Acres',
    '300+ Acres',
  ],
  'Residential Properties': [
    '150 Sq. Yds',
    '200 Sq. Yds',
    '267 Sq. Yds',
    '300 Sq. Yds',
    '400 Sq. Yds',
    '500 Sq. Yds',
    '1,000 Sq. Yds',
    '1,200 Sq. Ft',
    '1,800 Sq. Ft',
    '2,400 Sq. Ft',
    '3,500+ Sq. Ft',
  ],
  'Commercial Properties': [
    '200 Sq. Yds',
    '500 Sq. Yds',
    '1,000 Sq. Yds',
    '2,000 Sq. Ft',
    '5,000 Sq. Ft',
    '10,000+ Sq. Ft',
    '20 Guntas',
    '1 Acre',
    '2 Acres',
    '5+ Acres',
  ],
  'Venture Development Lands': [
    '2 Acres',
    '5 Acres',
    '10 Acres',
    '20 Acres',
    '50 Acres',
    '100 Acres',
    '200 Acres',
    '300 Acres',
    '300+ Acres',
  ],
};

export function getExtentsForSelection(category: string, propertyType?: string): string[] {
  const typeLower = (propertyType || '').toLowerCase();
  if (typeLower.includes('villa') || typeLower.includes('apartment') || typeLower.includes('duplex') || typeLower.includes('house')) {
    return ['1,200 Sq. Ft', '1,800 Sq. Ft', '2,400 Sq. Ft', '3,200 Sq. Ft', '4,500+ Sq. Ft', '200 Sq. Yds', '300 Sq. Yds', '400 Sq. Yds', '500+ Sq. Yds'];
  }
  if (typeLower.includes('plot')) {
    return ['150 Sq. Yds', '200 Sq. Yds', '267 Sq. Yds', '300 Sq. Yds', '400 Sq. Yds', '500 Sq. Yds', '1,000+ Sq. Yds'];
  }
  if (category !== 'All' && EXTENTS_BY_CATEGORY[category]) {
    return EXTENTS_BY_CATEGORY[category];
  }
  return [
    ...LAND_EXTENTS,
    '150 Sq. Yds',
    '200 Sq. Yds',
    '300 Sq. Yds',
    '400 Sq. Yds',
    '500 Sq. Yds',
    '1,500 Sq. Ft',
    '2,400 Sq. Ft',
    '5,000+ Sq. Ft',
  ];
}

export function getDefaultUnitForSelection(
  category: string,
  propertyType?: string
): 'Guntas' | 'Acres' | 'Sq. Yds' | 'Sq. Ft' {
  const typeLower = (propertyType || '').toLowerCase();
  if (typeLower.includes('apartment') || typeLower.includes('duplex') || typeLower.includes('luxury home')) {
    return 'Sq. Ft';
  }
  if (typeLower.includes('plot') || typeLower.includes('villa') || typeLower.includes('house')) {
    return 'Sq. Yds';
  }
  if (category === 'Agricultural & Farm Lands' || category === 'Venture Development Lands') {
    return 'Acres';
  }
  if (category === 'Residential Properties' || category === 'Commercial Properties') {
    return 'Sq. Yds';
  }
  return 'Acres';
}

export const SERVICES_LIST = [
  'Buying & Selling Properties',
  'Agricultural Land Deals',
  'Farm Land Deals',
  'Villa & Apartment Sales',
  'Residential Plot Sales',
  'Commercial Land Deals',
  'Bulk Land Transactions',
  'Land Investment Opportunities',
  'Venture Development',
  'Property Consultation',
  'Landowner & Investor Connections',
];

export const WHY_CHOOSE_POINTS = [
  {
    title: 'All Types of Properties Under One Roof',
    detail: 'Agricultural, farm, residential, villas, commercial, and venture development lands.',
  },
  {
    title: 'Small to Large Land Transactions',
    detail: 'Seamless execution from 10 Guntas up to 300+ Acre bulk estates.',
  },
  {
    title: 'Village to Developed City Properties',
    detail: 'Headquartered in Vikarabad with deep reach across Telangana & Andhra Pradesh.',
  },
  {
    title: 'Agricultural to Commercial Lands',
    detail: 'Diverse portfolio tailored for farmers, families, developers, and institutional investors.',
  },
  {
    title: 'Direct Buyer & Seller Connections',
    detail: 'Transparent negotiations connecting verified landowners and serious buyers.',
  },
  {
    title: 'Professional Property Assistance',
    detail: 'End-to-end site visits, title verification guidance, and documentation support.',
  },
  {
    title: 'High-Growth Investment Opportunities',
    detail: 'Curated corridors with strong appreciation potential across TS & AP.',
  },
];
