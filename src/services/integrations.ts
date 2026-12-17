/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface IntegrationStatus {
  clerkConfigured: boolean;
  supabaseConfigured: boolean;
  paystackPublicConfigured: boolean;
}

export function getIntegrationReadiness(): IntegrationStatus {
  return {
    clerkConfigured: Boolean(import.meta.env.VITE_CLERK_PUBLISHABLE_KEY),
    supabaseConfigured: Boolean(
      import.meta.env.VITE_SUPABASE_URL &&
        (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || import.meta.env.VITE_SUPABASE_ANON_KEY)
    ),
    paystackPublicConfigured: Boolean(import.meta.env.VITE_PAYSTACK_PUBLIC_KEY),
  };
}
