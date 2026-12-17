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
  return { userId: payload.sub as string };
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
      return new Response(JSON.stringify({ error: `Unauthorized: ${err.message}` }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const { reference } = await req.json();
    if (!reference) {
      return new Response(JSON.stringify({ error: 'Transaction reference is required' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
    const paystackSecretKey = Deno.env.get('PAYSTACK_SECRET_KEY') ?? '';

    if (!supabaseUrl || !supabaseServiceKey || !paystackSecretKey) {
      return new Response(JSON.stringify({ error: 'Server configuration error' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const { data: order, error: orderErr } = await supabase
      .from('orders')
      .select('*')
      .eq('payment_reference', reference)
      .single();

    if (orderErr || !order) {
      return new Response(JSON.stringify({ error: 'Associated order not found for this reference' }), {
        status: 404,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Confirm authenticated customer owns the order
    if (order.customer_clerk_id !== verifiedUser.userId) {
      return new Response(JSON.stringify({ error: 'Unauthorized access to order verification' }), {
        status: 403,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Handle already paid orders idempotently
    if (order.payment_status === 'Paid') {
      return new Response(
        JSON.stringify({
          success: true,
          reference: order.payment_reference,
          amount: order.total,
          currency: 'NGN',
          orderNumber: order.order_number,
          alreadyPaid: true,
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const paystackRes = await fetch(`https://api.paystack.co/transaction/verify/${reference}`, {
      headers: { Authorization: `Bearer ${paystackSecretKey}` },
    });

    const paystackData = await paystackRes.json();
    const txData = paystackData.data;
    const nowIso = new Date().toISOString();

    if (!paystackData.status || !txData || txData.status !== 'success') {
      const gatewayStatus = String(txData?.status ?? 'failed').toLowerCase();
      const resolvedPaymentStatus = gatewayStatus === 'abandoned' ? 'Abandoned' : 'Failed';
      const gatewayMsg =
        txData?.gateway_response || paystackData.message || 'Transaction was not completed at Paystack gateway';

      if (order.payment_status !== resolvedPaymentStatus) {
        let failUpdate = await supabase
          .from('orders')
          .update({
            payment_status: resolvedPaymentStatus,
            paystack_gateway_response: gatewayMsg,
            updated_at: nowIso,
          })
          .eq('id', order.id);

        if (failUpdate.error && failUpdate.error.code === '42703') {
          await supabase
            .from('orders')
            .update({
              payment_status: resolvedPaymentStatus,
              paystack_gateway_response: gatewayMsg,
            })
            .eq('id', order.id);
        }

        await supabase.from('order_status_history').insert({
          order_id: order.id,
          previous_status: order.order_status,
          new_status: order.order_status,
          previous_payment_status: order.payment_status,
          new_payment_status: resolvedPaymentStatus,
          note: `Paystack transaction ${resolvedPaymentStatus.toLowerCase()}: ${gatewayMsg}`,
          changed_by_clerk_id: verifiedUser.userId,
          created_at: nowIso,
        });
      }

      return new Response(
        JSON.stringify({
          success: false,
          paymentStatus: resolvedPaymentStatus,
          orderNumber: order.order_number,
          message: gatewayMsg,
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const expectedAmountKobo = Math.round(order.total * 100);

    if (txData.amount !== expectedAmountKobo || txData.currency !== 'NGN' || txData.reference !== reference) {
      return new Response(
        JSON.stringify({ success: false, message: 'Transaction amount, currency, or reference mismatch' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    let updateRes = await supabase
      .from('orders')
      .update({
        payment_status: 'Paid',
        order_status: 'Payment Received',
        paystack_gateway_response: txData.gateway_response || 'Success',
        updated_at: nowIso,
      })
      .eq('id', order.id);

    if (updateRes.error && updateRes.error.code === '42703') {
      updateRes = await supabase
        .from('orders')
        .update({
          payment_status: 'Paid',
          order_status: 'Payment Received',
          paystack_gateway_response: txData.gateway_response || 'Success',
        })
        .eq('id', order.id);
    }

    if (updateRes.error) {
      return new Response(JSON.stringify({ error: 'Database error updating order payment status' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    await supabase.from('order_status_history').insert({
      order_id: order.id,
      previous_status: order.order_status,
      new_status: 'Payment Received',
      previous_payment_status: order.payment_status,
      new_payment_status: 'Paid',
      note: 'Paystack transaction verified successfully',
      changed_by_clerk_id: verifiedUser.userId,
      created_at: nowIso,
    });

    return new Response(
      JSON.stringify({
        success: true,
        reference: txData.reference,
        amount: txData.amount / 100,
        currency: txData.currency,
        orderNumber: order.order_number,
        orderStatus: 'Payment Received',
        paymentStatus: 'Paid',
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message || 'Internal server error' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
