import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { auth } from './firebase';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
    supabaseAnonKey &&
    !supabaseUrl.includes('your-project-ref') &&
    !supabaseAnonKey.includes('your_supabase_anon_key')
);

/**
 * Supabase client configured for Third-Party Auth with Firebase.
 * Forwards the current Firebase user's ID token on every request so
 * Supabase RLS policies can inspect `(auth.jwt() ->> 'role') = 'admin'`.
 */
export const supabase: SupabaseClient = createClient(
  supabaseUrl || 'https://placeholder.supabase.co',
  supabaseAnonKey || 'placeholder-anon-key',
  {
    accessToken: async () => {
      const user = auth?.currentUser;
      if (!user) return null;
      return await user.getIdToken();
    },
  }
);

export const PROPERTY_MEDIA_BUCKET = 'property-media';
