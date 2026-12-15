/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { createClient, SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error(
    '[Sage Luxuries Security Error] Missing required Supabase environment variables: VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY must be configured.'
  );
}

// Public Supabase client for public catalog, browsing, and unauthenticated queries
export const supabase: SupabaseClient = createClient(
  supabaseUrl || 'https://unconfigured.supabase.co',
  supabaseKey || 'unconfigured-publishable-key',
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
    },
  }
);

/**
 * Creates a Supabase client configured with Clerk native third-party authentication.
 * Uses the current official Supabase-Clerk integration by passing the native Clerk session JWT
 * via the accessToken callback returning null when unavailable.
 */
export function createClerkSupabaseClient(
  getToken: () => Promise<string | null>
): SupabaseClient {
  return createClient(
    supabaseUrl || 'https://unconfigured.supabase.co',
    supabaseKey || 'unconfigured-publishable-key',
    {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
      accessToken: async () => {
        try {
          const token = await getToken();
          return token ?? null;
        } catch (err) {
          console.warn('[Sage Luxuries] Failed to retrieve native Clerk session token for Supabase:', err);
          return null;
        }
      },
    }
  );
}
