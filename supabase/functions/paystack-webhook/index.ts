/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { crypto } from 'https://deno.land/std@0.168.0/crypto/mod.ts';
import { encode } from 'https://deno.land/std@0.168.0/encoding/hex.ts';

serve(async (req) => {
  if (req.method !== 'POST') {
    return new Response('Method not allowed', { status: 405 });
  }

  try {
    const paystackSecretKey = Deno.env.get('PAYSTACK_SECRET_KEY') ?? '';
    const signature = req.headers.get('x-paystack-signature');
    const bodyText = await req.text();

    if (!signature || !paystackSecretKey) {
      return new Response('Missing signature or secret key configuration', { status: 401 });
    }

    const encoder = new TextEncoder();
    const key = encoder.encode(paystackSecretKey);
    const data = encoder.encode(bodyText);
    const hmacKey = await crypto.subtle.importKey(
      'raw',
      key,
      { name: 'HMAC', hash: 'SHA-512' },
      false,
      ['sign']
    );
    const signatureBuffer = await crypto.subtle.sign('HMAC', hmacKey, data);
    const calculatedSignature = new TextDecoder().decode(encode(new Uint8Array(signatureBuffer)));

    if (calculatedSignature !== signature) {
      return new Response('Invalid webhook signature', { status: 401 });
    }

    const event = JSON.parse(bodyText);
    const eventId = String(event.id || event.data?.reference || crypto.randomUUID());

    const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Check payment_events for idempotency (deduplication)
    const { data: existingEvent } = await supabase
      .from('payment_events')
      .select('id')
      .eq('event_id', eventId)
      .single();

    if (existingEvent) {
      return new Response(JSON.stringify({ received: true, duplicate: true }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    if (event.event === 'charge.success') {
      const txData = event.data;
      const reference = txData.reference;
      const nowIso = new Date().toISOString();

      const paystackRes = await fetch(`https://api.paystack.co/transaction/verify/${reference}`, {
        headers: { Authorization: `Bearer ${paystackSecretKey}` },
      });

      const paystackData = await paystackRes.json();
      if (!paystackData.status || paystackData.data.status !== 'success') {
        return new Response('Transaction verification failed at gateway', { status: 400 });
      }

      const verifiedTx = paystackData.data;

      const { data: order } = await supabase
        .from('orders')
        .select('*')
        .eq('payment_reference', reference)
        .single();

      if (order) {
        if (order.payment_status === 'Paid') {
          // Already paid, record event and acknowledge
          await supabase.from('payment_events').insert({
            event_id: eventId,
            event_type: event.event,
            reference,
            processed_status: 'already_paid',
          });
          return new Response(JSON.stringify({ received: true, alreadyPaid: true }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' },
          });
        }

        const expectedAmountKobo = Math.round(order.total * 100);
        if (verifiedTx.amount === expectedAmountKobo && verifiedTx.currency === 'NGN') {
          let updateRes = await supabase
            .from('orders')
            .update({
              payment_status: 'Paid',
              order_status: 'Payment Received',
              paystack_gateway_response: verifiedTx.gateway_response || 'Webhook Verified Success',
              updated_at: nowIso,
            })
            .eq('id', order.id);

          if (updateRes.error && updateRes.error.code === '42703') {
            updateRes = await supabase
              .from('orders')
              .update({
                payment_status: 'Paid',
                order_status: 'Payment Received',
                paystack_gateway_response: verifiedTx.gateway_response || 'Webhook Verified Success',
              })
              .eq('id', order.id);
          }

          if (updateRes.error) {
            // Do not record event so Paystack can retry on database error
            return new Response('Database update error, retry expected', { status: 500 });
          }

          await supabase.from('order_status_history').insert({
            order_id: order.id,
            previous_status: order.order_status,
            new_status: 'Payment Received',
            previous_payment_status: order.payment_status,
            new_payment_status: 'Paid',
            note: 'Paystack webhook confirmed payment',
            created_at: nowIso,
          });
        }
      }
    } else if (event.event === 'charge.failed') {
      const reference = event.data?.reference;
      const nowIso = new Date().toISOString();
      if (reference) {
        const { data: order } = await supabase
          .from('orders')
          .select('*')
          .eq('payment_reference', reference)
          .maybeSingle();

        if (order && order.payment_status !== 'Paid') {
          const gatewayMsg = event.data?.gateway_response || 'Paystack charge failed';
          let failRes = await supabase
            .from('orders')
            .update({
              payment_status: 'Failed',
              paystack_gateway_response: gatewayMsg,
              updated_at: nowIso,
            })
            .eq('id', order.id);

          if (failRes.error && failRes.error.code === '42703') {
            await supabase
              .from('orders')
              .update({
                payment_status: 'Failed',
                paystack_gateway_response: gatewayMsg,
              })
              .eq('id', order.id);
          }

          await supabase.from('order_status_history').insert({
            order_id: order.id,
            previous_status: order.order_status,
            new_status: order.order_status,
            previous_payment_status: order.payment_status,
            new_payment_status: 'Failed',
            note: `Paystack webhook: ${gatewayMsg}`,
            created_at: nowIso,
          });
        }
      }
    }

    // Record successful event processing
    await supabase.from('payment_events').insert({
      event_id: eventId,
      event_type: event.event || 'unknown',
      reference: event.data?.reference || '',
      processed_status: 'success',
    });

    return new Response(JSON.stringify({ received: true }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
});
