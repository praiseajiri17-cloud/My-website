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

async function verifyClerkToken(authHeader: string | null) {
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new Error('Missing or malformed Authorization header');
  }
  const token = authHeader.substring(7);
  if (!JWKS) {
    throw new Error('Clerk JWKS issuer (CLERK_ISSUER_URL) not configured on server');
  }
  const { payload } = await jwtVerify(token, JWKS, {
    issuer: clerkIssuerUrl,
  });
  if (!payload.sub) {
    throw new Error('Invalid token: missing subject (sub)');
  }
  return {
    userId: payload.sub as string,
    email: (payload.email || payload.primary_email_address || payload.email_addresses?.[0]?.email_address) as string | undefined,
  };
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get('Authorization');
    let verifiedUser;
    try {
      verifiedUser = await verifyClerkToken(authHeader);
    } catch (err) {
      console.error('[initialize-payment] Auth verification failed:', err);
      return new Response(JSON.stringify({ error: `Unauthorized: ${err.message}` }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
    const paystackSecretKey = Deno.env.get('PAYSTACK_SECRET_KEY') ?? '';

    const body = await req.json().catch(() => ({}));
    const { items, customer, callbackUrl } = body;

    const requestOrigin = req.headers.get('origin');
    const safeClientCallback =
      typeof callbackUrl === 'string' && /^https?:\/\/[^\s/$.?#].[^\s]*$/i.test(callbackUrl)
        ? callbackUrl.split('?')[0]
        : requestOrigin && /^https?:\/\/[^\s/$.?#].[^\s]*$/i.test(requestOrigin)
        ? `${requestOrigin.replace(/\/+$/, '')}/checkout`
        : undefined;
    const callbackBaseUrl = safeClientCallback || Deno.env.get('CALLBACK_URL');

    if (!callbackBaseUrl || !paystackSecretKey || !supabaseUrl || !supabaseServiceKey) {
      console.error('[initialize-payment] Missing server configuration env vars');
      return new Response(JSON.stringify({ error: 'Server configuration error: missing required environment variables' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    if (!items || !Array.isArray(items) || items.length === 0 || !customer) {
      console.error('[initialize-payment] Invalid payload - items or customer missing');
      return new Response(JSON.stringify({ error: 'Cart items and customer details are required' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Retrieve authoritative product prices from database
    const productIds = items.map((i: any) => i.productId);
    const { data: dbProducts, error: prodError } = await supabase
      .from('products')
      .select('*')
      .in('id', productIds);

    if (prodError || !dbProducts) {
      console.error('[initialize-payment] DB product fetch error:', prodError);
      return new Response(JSON.stringify({ error: 'Failed to validate product inventory' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    let calculatedSubtotal = 0;
    const validatedItems = [];

    for (const item of items) {
      const product = dbProducts.find((p) => p.id === item.productId);
      if (!product) {
        console.error(`[initialize-payment] Product not found in DB: ${item.productId}`);
        return new Response(JSON.stringify({ error: `Product not found: ${item.productId}` }), {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      const sizeObj = product.sizes?.find((s: any) => s.size === item.size);
      const unitPrice = sizeObj?.priceOverride ?? product.price;

      calculatedSubtotal += unitPrice * item.quantity;
      validatedItems.push({
        productId: product.id,
        productName: product.name,
        sku: product.sku,
        size: item.size,
        quantity: item.quantity,
        unitPrice,
      });
    }

    // Atomically reserve all stock in a single database transaction
    const { data: reserved, error: resError } = await supabase.rpc('reserve_cart_stock', {
      p_items: validatedItems.map(i => ({ productId: i.productId, size: i.size, quantity: i.quantity })),
    });

    if (resError || !reserved) {
      console.error('[initialize-payment] Stock reservation failed:', resError);
      return new Response(
        JSON.stringify({ error: `Stock reservation failed: ${resError?.message || 'Insufficient inventory'}` }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Apply verified privilege coupon if passed
    const cleanCode = typeof body.couponCode === 'string' ? body.couponCode.trim().toUpperCase() : '';
    let discountAmount = 0;
    let appliedCode: string | null = null;
    if (cleanCode === 'SAGE10' && calculatedSubtotal >= 100000) {
      discountAmount = Math.round(calculatedSubtotal * 0.1);
      appliedCode = 'SAGE10';
    } else if (cleanCode === 'OBSIDIAN15' && calculatedSubtotal >= 120000) {
      discountAmount = Math.min(15000, calculatedSubtotal);
      appliedCode = 'OBSIDIAN15';
    }

    const deliveryFee = 4000;
    const total = Math.max(0, calculatedSubtotal - discountAmount + deliveryFee);
    const amountKobo = Math.round(total * 100);

    const reference = `SL-PAY-${crypto.randomUUID()}`;
    const orderNumber = `SL-2026-${crypto.randomUUID().substring(0, 8).toUpperCase()}`;
    const orderId = `ord-${Date.now()}`;
    const nowIso = new Date().toISOString();

    // Create pending order linked to verified Clerk user ID (sub claim)
    let orderInsert = await supabase.from('orders').insert({
      id: orderId,
      order_number: orderNumber,
      customer_clerk_id: verifiedUser.userId,
      customer,
      items: validatedItems,
      subtotal: calculatedSubtotal,
      discount_code: appliedCode,
      discount_amount: discountAmount,
      delivery_fee: deliveryFee,
      total,
      payment_method: 'paystack',
      payment_status: 'Pending Verification',
      order_status: 'Awaiting Payment',
      payment_reference: reference,
      created_at: nowIso,
      updated_at: nowIso,
    });

    if (orderInsert.error && orderInsert.error.code === '42703') {
      orderInsert = await supabase.from('orders').insert({
        id: orderId,
        order_number: orderNumber,
        customer_clerk_id: verifiedUser.userId,
        customer,
        items: validatedItems,
        subtotal: calculatedSubtotal,
        discount_code: appliedCode,
        discount_amount: discountAmount,
        delivery_fee: deliveryFee,
        total,
        payment_method: 'paystack',
        payment_status: 'Pending Verification',
        order_status: 'Awaiting Payment',
        payment_reference: reference,
        created_at: nowIso,
      });
    }

    if (orderInsert.error) {
      console.error('[initialize-payment] Order insert error:', orderInsert.error);
      await supabase.rpc('release_cart_stock', {
        p_items: validatedItems.map(i => ({ productId: i.productId, size: i.size, quantity: i.quantity })),
      });
      return new Response(JSON.stringify({ error: 'Failed to record pending transaction order' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    await supabase.from('order_status_history').insert({
      order_id: orderId,
      previous_status: null,
      new_status: 'Awaiting Payment',
      previous_payment_status: null,
      new_payment_status: 'Pending Verification',
      note: 'Paystack checkout initialized',
      changed_by_clerk_id: verifiedUser.userId,
      changed_by_email: typeof customer.email === 'string' ? customer.email : verifiedUser.email ?? null,
      created_at: nowIso,
    });

    // Initialize Paystack transaction securely server-side
    const paystackRes = await fetch('https://api.paystack.co/transaction/initialize', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${paystackSecretKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: customer.email,
        amount: amountKobo,
        reference,
        callback_url: `${callbackBaseUrl}?reference=${reference}`,
        metadata: {
          orderNumber,
          customerClerkId: verifiedUser.userId,
          customerName: customer.fullName,
          phone: customer.phone,
          state: customer.state,
        },
      }),
    });

    const paystackData = await paystackRes.json();
    if (!paystackData.status) {
      console.error('[initialize-payment] Paystack gateway error:', paystackData);
      await supabase.from('orders').delete().eq('id', orderId);
      await supabase.rpc('release_cart_stock', {
        p_items: validatedItems.map(i => ({ productId: i.productId, size: i.size, quantity: i.quantity })),
      });
      return new Response(JSON.stringify({ error: paystackData.message || 'Paystack initialization failed' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    return new Response(
      JSON.stringify({
        status: true,
        reference,
        orderNumber,
        authorizationUrl: paystackData.data.authorization_url,
        accessCode: paystackData.data.access_code,
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (err) {
    console.error('[initialize-payment] Unhandled exception:', err);
    return new Response(JSON.stringify({ error: err.message || 'Internal server error' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
