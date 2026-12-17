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
  if (!authHeader || !authHeader.startsWith('Bearer ') || !JWKS) {
    return null;
  }
  try {
    const token = authHeader.substring(7);
    const { payload } = await jwtVerify(token, JWKS, { issuer: clerkIssuerUrl });
    return typeof payload.sub === 'string' ? payload.sub : null;
  } catch {
    return null;
  }
}

function generateUniqueOrderNumber(): string {
  const randomPart = crypto.randomUUID().replace(/-/g, '').substring(0, 6).toUpperCase();
  return `SL-2026-${randomPart}`;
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
      return new Response(JSON.stringify({ error: 'Server configuration error: Supabase credentials missing' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey);
    const body = await req.json().catch(() => ({}));
    const { items, customer, couponCode, idempotencyKey, deliveryFeeOverride } = body;

    if (!Array.isArray(items) || items.length === 0 || !customer) {
      return new Response(JSON.stringify({ error: 'Cart items and customer delivery details are required' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const requiredFields = ['fullName', 'email', 'phone', 'state', 'city', 'address'] as const;
    for (const field of requiredFields) {
      if (typeof customer[field] !== 'string' || !customer[field].trim()) {
        return new Response(JSON.stringify({ error: `Missing required customer field: ${field}` }), {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
    }

    const cleanIdempotencyKey =
      typeof idempotencyKey === 'string' && idempotencyKey.trim().length >= 8
        ? idempotencyKey.trim().slice(0, 128)
        : null;

    // 1. Prevent accidental duplicate orders on double-clicks / retries
    if (cleanIdempotencyKey) {
      const { data: existingOrder } = await supabase
        .from('orders')
        .select('*')
        .eq('idempotency_key', cleanIdempotencyKey)
        .maybeSingle();

      if (existingOrder) {
        const { data: historyRows } = await supabase
          .from('order_status_history')
          .select('*')
          .eq('order_id', existingOrder.id)
          .order('created_at', { ascending: true });

        return new Response(
          JSON.stringify({
            success: true,
            duplicatePrevented: true,
            order: {
              ...existingOrder,
              status_history: historyRows ?? [],
            },
          }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
    }

    const clerkUserId = await tryVerifyClerkUser(req.headers.get('Authorization'));

    // 2. Fetch authoritative prices from products table when available
    const productIds = items
      .map((i: any) => (typeof i.productId === 'string' ? i.productId : ''))
      .filter(Boolean);

    const { data: dbProducts } = await supabase
      .from('products')
      .select('id, name, sku, price, sizes')
      .in('id', productIds);

    const dbMap = new Map((dbProducts ?? []).map((p: any) => [p.id, p]));

    let subtotal = 0;
    const validatedItems: Array<{
      productId: string;
      productName: string;
      sku: string;
      size: number;
      quantity: number;
      unitPrice: number;
    }> = [];

    for (const rawItem of items) {
      const qty = Number(rawItem.quantity);
      const size = Number(rawItem.size);
      if (!rawItem.productId || !Number.isInteger(qty) || qty <= 0 || qty > 50) {
        return new Response(JSON.stringify({ error: 'Invalid cart item quantity' }), {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      const dbProd = dbMap.get(rawItem.productId);
      let unitPrice = 0;
      let productName = '';
      let sku = '';

      if (dbProd) {
        const sizeObj = Array.isArray(dbProd.sizes)
          ? dbProd.sizes.find((s: any) => Number(s.size) === size)
          : undefined;
        unitPrice = Number(sizeObj?.priceOverride ?? dbProd.price);
        productName = String(dbProd.name);
        sku = String(dbProd.sku ?? rawItem.sku ?? '');
      } else {
        unitPrice = Number(rawItem.unitPrice);
        productName = String(rawItem.productName ?? '').trim();
        sku = String(rawItem.sku ?? '').trim();
      }

      if (!productName || !Number.isFinite(unitPrice) || unitPrice <= 0) {
        return new Response(JSON.stringify({ error: `Invalid pricing for item ${rawItem.productId}` }), {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      subtotal += unitPrice * qty;
      validatedItems.push({
        productId: String(rawItem.productId),
        productName,
        sku,
        size: Number.isFinite(size) ? size : -1,
        quantity: qty,
        unitPrice,
      });
    }

    // 3. Apply verified privilege code if provided
    const cleanCode = typeof couponCode === 'string' ? couponCode.trim().toUpperCase() : '';
    let discountAmount = 0;
    let appliedCode: string | null = null;
    if (cleanCode === 'SAGE10' && subtotal >= 100000) {
      discountAmount = Math.round(subtotal * 0.1);
      appliedCode = 'SAGE10';
    } else if (cleanCode === 'OBSIDIAN15' && subtotal >= 120000) {
      discountAmount = Math.min(15000, subtotal);
      appliedCode = 'OBSIDIAN15';
    }

    const deliveryFee =
      typeof deliveryFeeOverride === 'number' && deliveryFeeOverride >= 0 && deliveryFeeOverride <= 25000
        ? Math.round(deliveryFeeOverride)
        : 4000;
    const total = Math.max(0, subtotal - discountAmount + deliveryFee);

    const sanitizedCustomer = {
      fullName: customer.fullName.trim(),
      email: customer.email.trim(),
      phone: customer.phone.trim(),
      state: customer.state.trim(),
      city: customer.city.trim(),
      address: customer.address.trim(),
      notes: typeof customer.notes === 'string' ? customer.notes.trim() : '',
    };

    const orderId = `ord-${Date.now()}-${crypto.randomUUID().slice(0, 6)}`;
    const orderNumber = generateUniqueOrderNumber();
    const nowIso = new Date().toISOString();

    const orderRow: Record<string, unknown> = {
      id: orderId,
      order_number: orderNumber,
      customer_clerk_id: clerkUserId ?? 'guest-whatsapp',
      customer: sanitizedCustomer,
      items: validatedItems,
      subtotal,
      discount_code: appliedCode,
      discount_amount: discountAmount,
      delivery_fee: deliveryFee,
      total,
      payment_method: 'whatsapp',
      payment_status: 'Awaiting WhatsApp Confirmation',
      order_status: 'Awaiting Payment',
      created_at: nowIso,
      updated_at: nowIso,
    };
    if (cleanIdempotencyKey) {
      orderRow.idempotency_key = cleanIdempotencyKey;
    }

    let insertResult = await supabase.from('orders').insert(orderRow).select('*').single();

    // Backward-compatible fallback if updated_at / idempotency_key migration has not been run yet
    if (insertResult.error && insertResult.error.code === '42703') {
      const legacyRow = { ...orderRow };
      delete legacyRow.updated_at;
      delete legacyRow.idempotency_key;
      insertResult = await supabase.from('orders').insert(legacyRow).select('*').single();
    }

    if (insertResult.error || !insertResult.data) {
      console.error('[create-whatsapp-order] Order insert failed:', insertResult.error);
      return new Response(
        JSON.stringify({
          error: insertResult.error?.message || 'Unable to persist order in database. Please retry.',
        }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const historyInsert = await supabase
      .from('order_status_history')
      .insert({
        order_id: orderId,
        previous_status: null,
        new_status: 'Awaiting Payment',
        previous_payment_status: null,
        new_payment_status: 'Awaiting WhatsApp Confirmation',
        note: 'WhatsApp order placed via checkout',
        changed_by_clerk_id: clerkUserId,
        changed_by_email: sanitizedCustomer.email,
      })
      .select('*');

    return new Response(
      JSON.stringify({
        success: true,
        duplicatePrevented: false,
        order: {
          ...insertResult.data,
          status_history: historyInsert.data ?? [],
        },
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (err: any) {
    console.error('[create-whatsapp-order] Unhandled exception:', err);
    return new Response(JSON.stringify({ error: err.message || 'Internal server error' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
