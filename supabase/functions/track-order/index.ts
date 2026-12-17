/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { jwtVerify, createRemoteJWKSet } from 'https://deno.land/x/jose@v4.14.4/index.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const clerkIssuerUrl = Deno.env.get('CLERK_ISSUER_URL') ?? '';
const JWKS = clerkIssuerUrl ? createRemoteJWKSet(new URL(`${clerkIssuerUrl}/.well-known/jwks.json`)) : null;

async function tryVerifyClerkUser(authHeader: string | null): Promise<string | null> {
  if (!authHeader || !authHeader.startsWith('Bearer ') || !JWKS) return null;
  try {
    const token = authHeader.substring(7);
    const { payload } = await jwtVerify(token, JWKS, { issuer: clerkIssuerUrl });
    return typeof payload.sub === 'string' ? payload.sub : null;
  } catch {
    return null;
  }
}

function normalizePhoneTail(raw: string): string {
  const digits = raw.replace(/[^\d]/g, '');
  if (digits.length >= 10) {
    return digits.slice(-10);
  }
  return digits;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), {
      status: 405,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
    if (!supabaseUrl || !supabaseServiceKey) {
      return new Response(JSON.stringify({ error: 'Server configuration error' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const body = await req.json().catch(() => ({}));
    const orderNumber = typeof body.orderNumber === 'string' ? body.orderNumber.trim() : '';
    const verification = typeof body.verification === 'string' ? body.verification.trim() : '';

    if (!orderNumber) {
      return new Response(
        JSON.stringify({ error: 'Please provide your order reference (e.g. SL-2026-XXXX).' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey);
    const clerkUserId = await tryVerifyClerkUser(req.headers.get('Authorization'));

    const { data: order, error: orderErr } = await supabase
      .from('orders')
      .select('*')
      .ilike('order_number', orderNumber)
      .maybeSingle();

    if (orderErr || !order) {
      return new Response(
        JSON.stringify({
          error: 'No order matched that reference and verification email or phone number.',
        }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const isOwnerByAuth = Boolean(clerkUserId && order.customer_clerk_id === clerkUserId);
    const customerEmail = String(order.customer?.email ?? '').trim().toLowerCase();
    const customerPhoneTail = normalizePhoneTail(String(order.customer?.phone ?? ''));
    const verLower = verification.toLowerCase();
    const verPhoneTail = normalizePhoneTail(verification);

    const emailMatches = Boolean(verLower && customerEmail && verLower === customerEmail);
    const phoneMatches = Boolean(
      verPhoneTail.length >= 10 && customerPhoneTail.length >= 10 && verPhoneTail === customerPhoneTail
    );

    if (!isOwnerByAuth && !emailMatches && !phoneMatches) {
      return new Response(
        JSON.stringify({
          error: 'No order matched that reference and verification email or phone number.',
        }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const { data: historyRows } = await supabase
      .from('order_status_history')
      .select('id, order_id, previous_status, new_status, previous_payment_status, new_payment_status, note, created_at')
      .eq('order_id', order.id)
      .order('created_at', { ascending: true });

    const customerSafe = {
      fullName: order.customer?.fullName ?? '',
      city: order.customer?.city ?? '',
      state: order.customer?.state ?? '',
      address: order.customer?.address ?? '',
      phone: order.customer?.phone ?? '',
      email: order.customer?.email ?? '',
    };

    return new Response(
      JSON.stringify({
        success: true,
        order: {
          id: order.id,
          order_number: order.order_number,
          created_at: order.created_at,
          updated_at: order.updated_at ?? order.created_at,
          customer: customerSafe,
          items: order.items ?? [],
          subtotal: Number(order.subtotal ?? 0),
          discount_code: order.discount_code ?? null,
          discount_amount: Number(order.discount_amount ?? 0),
          delivery_fee: Number(order.delivery_fee ?? 0),
          total: Number(order.total ?? 0),
          payment_method: order.payment_method,
          payment_status: order.payment_status,
          order_status: order.order_status,
          payment_reference: order.payment_reference ?? null,
          status_history: historyRows ?? [],
        },
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (err: any) {
    console.error('[track-order] Unhandled exception:', err);
    return new Response(JSON.stringify({ error: err.message || 'Internal server error' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
