export type PropertyStatus = 'Available' | 'Fast Selling' | 'Sold';
export type ApprovalType = 'HMDA' | 'DTCP' | 'RERA' | 'GHMC' | 'Clear Title';
export type PropertyCategory =
  | 'Agricultural & Farm Lands'
  | 'Residential Properties'
  | 'Commercial Properties'
  | 'Venture Development Lands';

export interface PropertyMedia {
  id: string;
  property_id: string;
  media_type: 'image' | 'video';
  url: string;
  storage_path?: string | null;
  caption?: string | null;
  sort_order: number;
  created_at?: string;
}

export interface Property {
  id: string;
  title: string;
  slug?: string | null;
  category?: PropertyCategory | string | null;
  property_type?: string | null;
  extent_label?: string | null;
  description: string;
  price: number;
  price_label: string;
  area_value: number;
  area_unit: 'Sq. Yds' | 'Acres' | 'Sq. Ft' | 'Guntas';
  location: string;
  approval_type: ApprovalType;
  rera_number?: string | null;
  facing: string;
  road_width: string;
  status: PropertyStatus;
  amenities: string[];
  nearby_landmarks: string[];
  latitude?: number | null;
  longitude?: number | null;
  google_maps_url?: string | null;
  video_url?: string | null;
  featured: boolean;
  cover_image?: string | null;
  media?: PropertyMedia[];
  created_at?: string;
  updated_at?: string;
}

export interface Inquiry {
  id: string;
  property_id?: string | null;
  property_title?: string | null;
  name: string;
  email: string;
  phone: string;
  message: string;
  status: 'new' | 'contacted' | 'closed';
  created_at: string;
}
