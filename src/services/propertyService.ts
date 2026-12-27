import { supabase, isSupabaseConfigured, PROPERTY_MEDIA_BUCKET } from '../lib/supabase';
import { SAMPLE_PROPERTIES } from '../data/sampleProperties';
import { Inquiry, Property, PropertyMedia } from '../types/property';

export async function fetchProperties(): Promise<{ data: Property[]; isDemo: boolean }> {
  if (!isSupabaseConfigured) {
    return { data: SAMPLE_PROPERTIES, isDemo: true };
  }

  const { data, error } = await supabase
    .from('properties')
    .select('*, media:property_media(*)')
    .order('featured', { ascending: false })
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Supabase fetchProperties error:', error.message);
    return { data: SAMPLE_PROPERTIES, isDemo: true };
  }

  if (!data || data.length === 0) {
    return { data: SAMPLE_PROPERTIES, isDemo: true };
  }

  const normalized = (data as Property[]).map((item) => ({
    ...item,
    amenities: Array.isArray(item.amenities) ? item.amenities : [],
    nearby_landmarks: Array.isArray(item.nearby_landmarks) ? item.nearby_landmarks : [],
    media: Array.isArray(item.media)
      ? [...item.media].sort((a, b) => a.sort_order - b.sort_order)
      : [],
  }));

  return { data: normalized, isDemo: false };
}

export async function fetchPropertyById(id: string): Promise<{ data: Property | null; isDemo: boolean }> {
  if (!isSupabaseConfigured || id.startsWith('demo-')) {
    const found = SAMPLE_PROPERTIES.find((p) => p.id === id) || null;
    return { data: found, isDemo: true };
  }

  const { data, error } = await supabase
    .from('properties')
    .select('*, media:property_media(*)')
    .eq('id', id)
    .single();

  if (error || !data) {
    const fallback = SAMPLE_PROPERTIES.find((p) => p.id === id) || null;
    return { data: fallback, isDemo: Boolean(fallback) };
  }

  const property = data as Property;
  return {
    data: {
      ...property,
      amenities: Array.isArray(property.amenities) ? property.amenities : [],
      nearby_landmarks: Array.isArray(property.nearby_landmarks) ? property.nearby_landmarks : [],
      media: Array.isArray(property.media)
        ? [...property.media].sort((a, b) => a.sort_order - b.sort_order)
        : [],
    },
    isDemo: false,
  };
}

export async function submitInquiry(payload: {
  property_id?: string | null;
  property_title?: string | null;
  name: string;
  email: string;
  phone: string;
  message: string;
}): Promise<{ ok: boolean; error?: string }> {
  const web3formsKey =
    import.meta.env.VITE_WEB3FORMS_ACCESS_KEY || 'ce4875d2-32f5-43aa-85d9-bbc2e0488059';

  let web3Ok = false;
  let web3Error = '';

  if (web3formsKey) {
    try {
      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          access_key: web3formsKey,
          subject: `VK REAL ESTATES Inquiry: ${payload.property_title || 'General Contact'}`,
          from_name: 'VK REAL ESTATES Website',
          name: payload.name,
          email: payload.email,
          phone: payload.phone,
          property: payload.property_title || 'General Inquiry',
          message: payload.message,
        }),
      });
      const result = await response.json();
      web3Ok = Boolean(result.success);
      if (!web3Ok) {
        web3Error = result.message || 'Web3Forms submission failed.';
      }
    } catch (err) {
      web3Error = err instanceof Error ? err.message : 'Network error sending form.';
    }
  }

  let supabaseOk = true;
  let supabaseError = '';
  if (isSupabaseConfigured) {
    const safePropertyId =
      payload.property_id && !payload.property_id.startsWith('demo-') ? payload.property_id : null;

    const { error } = await supabase.from('inquiries').insert({
      property_id: safePropertyId,
      property_title: payload.property_title || null,
      name: payload.name,
      email: payload.email,
      phone: payload.phone,
      message: payload.message,
    });

    if (error) {
      supabaseOk = false;
      supabaseError = error.message;
    }
  }

  if (web3Ok || supabaseOk) {
    return { ok: true };
  }
  return { ok: false, error: web3Error || supabaseError || 'Could not submit inquiry.' };
}

// ============================================================================
// Admin Operations (Require Firebase Admin JWT via Supabase Third-Party Auth)
// ============================================================================

export async function createProperty(
  property: Omit<Property, 'id' | 'created_at' | 'updated_at' | 'media'>
): Promise<Property> {
  const { data, error } = await supabase
    .from('properties')
    .insert(property)
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data as Property;
}

export async function updateProperty(
  id: string,
  updates: Partial<Omit<Property, 'id' | 'created_at' | 'updated_at' | 'media'>>
): Promise<Property> {
  const { data, error } = await supabase
    .from('properties')
    .update(updates)
    .eq('id', id)
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data as Property;
}

export async function deleteProperty(id: string): Promise<void> {
  const { error } = await supabase.from('properties').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

export async function uploadPropertyMediaFile(
  propertyId: string,
  file: File,
  mediaType: 'image' | 'video',
  sortOrder: number
): Promise<PropertyMedia> {
  const cleanName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const storagePath = `${propertyId}/${Date.now()}-${cleanName}`;

  const { error: uploadError } = await supabase.storage
    .from(PROPERTY_MEDIA_BUCKET)
    .upload(storagePath, file, {
      cacheControl: '3600',
      upsert: false,
    });

  if (uploadError) throw new Error(uploadError.message);

  const { data: publicUrlData } = supabase.storage
    .from(PROPERTY_MEDIA_BUCKET)
    .getPublicUrl(storagePath);

  const { data: mediaRow, error: dbError } = await supabase
    .from('property_media')
    .insert({
      property_id: propertyId,
      media_type: mediaType,
      url: publicUrlData.publicUrl,
      storage_path: storagePath,
      sort_order: sortOrder,
    })
    .select()
    .single();

  if (dbError) throw new Error(dbError.message);
  return mediaRow as PropertyMedia;
}

export async function addExternalVideoMedia(
  propertyId: string,
  url: string,
  sortOrder: number
): Promise<PropertyMedia> {
  const { data, error } = await supabase
    .from('property_media')
    .insert({
      property_id: propertyId,
      media_type: 'video',
      url,
      sort_order: sortOrder,
    })
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data as PropertyMedia;
}

export async function deletePropertyMedia(media: PropertyMedia): Promise<void> {
  if (media.storage_path) {
    await supabase.storage.from(PROPERTY_MEDIA_BUCKET).remove([media.storage_path]);
  }
  const { error } = await supabase.from('property_media').delete().eq('id', media.id);
  if (error) throw new Error(error.message);
}

export async function fetchInquiries(): Promise<Inquiry[]> {
  if (!isSupabaseConfigured) return [];
  const { data, error } = await supabase
    .from('inquiries')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) throw new Error(error.message);
  return (data || []) as Inquiry[];
}

export async function updateInquiryStatus(
  id: string,
  status: 'new' | 'contacted' | 'closed'
): Promise<void> {
  const { error } = await supabase.from('inquiries').update({ status }).eq('id', id);
  if (error) throw new Error(error.message);
}

export async function seedSamplePropertiesToSupabase(): Promise<number> {
  let count = 0;
  for (const sample of SAMPLE_PROPERTIES) {
    const { id: _id, media, ...rest } = sample;
    const { data: inserted, error } = await supabase
      .from('properties')
      .upsert(rest, { onConflict: 'slug' })
      .select()
      .single();

    if (error) throw new Error(error.message);
    count++;

    if (inserted && Array.isArray(media) && media.length > 0) {
      const { data: existingMedia } = await supabase
        .from('property_media')
        .select('id')
        .eq('property_id', inserted.id);

      if (!existingMedia || existingMedia.length === 0) {
        await supabase.from('property_media').insert(
          media.map((m, idx) => ({
            property_id: inserted.id,
            media_type: m.media_type,
            url: m.url,
            caption: m.caption || null,
            sort_order: idx,
          }))
        );
      }
    }
  }
  return count;
}
