/**
 * Future Integration Readiness Layer (Phase 2 & 3)
 * -----------------------------------------------------------------------------
 * Prepared cleanly for:
 * 1. Clerk Authentication & Role-Based Access Control (Admin vs Customer)
 * 2. Supabase Database & Storage (Products, Orders, Media Buckets)
 * 3. Paystack Payment Initialization via secure backend proxy (/api/paystack/*)
 *
 * SECURITY: Never place private keys (PAYSTACK_SECRET_KEY, SUPABASE_SERVICE_ROLE_KEY,
 * CLERK_SECRET_KEY) in frontend code or VITE_* environment variables.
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
      import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_ANON_KEY
    ),
    paystackPublicConfigured: Boolean(import.meta.env.VITE_PAYSTACK_PUBLIC_KEY),
  };
}

export interface PaystackInitRequest {
  orderNumber: string;
  email: string;
  amountKobo: number;
  metadata: {
    customerName: string;
    phone: string;
    state: string;
  };
}

export interface PaystackInitResult {
  ready: boolean;
  message: string;
}

/**
 * Placeholder boundary for Phase 3 Paystack backend handshake.
 * Intentionally does NOT simulate a fake successful payment.
 */
export async function requestPaystackInitialization(
  _payload: PaystackInitRequest
): Promise<PaystackInitResult> {
  return {
    ready: false,
    message:
      'Online Paystack checkout requires the Phase 3 secure server-side payment endpoint. Please use WhatsApp Ordering to complete your purchase immediately.',
  };
}
