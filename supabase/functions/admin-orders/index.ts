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

const ADMIN_EMAIL = 'praiseajiri17@gmail.com';
const VALID_ORDER_STATUSES = new Set([
  'Awaiting Payment',
  'Payment Received',
  'Processing',
  'Ready for Dispatch',
  'Dispatched',
  'Delivered',
  'Cancelled',
]);
const VALID_PAYMENT_STATUSES = new Set([
  'Awaiting WhatsApp Confirmation',
  'Pending Verification',
  'Paid',
  'Failed',
  'Abandoned',
  'Unpaid',
]);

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
  const { payload } = await jwtVerify(token, JWKS, { issuer: clerkIssuerUrl });
  if (!payload.sub) {
    throw new Error('Invalid token: missing subject (sub)');
  }
  const emailCandidate =
    payload.email ||
    payload.primary_email_address ||
    (Array.isArray(payload.email_addresses) ? payload.email_addresses[0]?.email_address : undefined);

  return {
    userId: payload.sub as string,
    email: typeof emailCandidate === 'string' ? emailCandidate.trim().toLowerCase() : undefined,
  };
}

async function verifyAdminCaller(
  supabase: ReturnType<typeof createClient>,
  verifiedUser: { userId: string; email?: string }
): Promise<{ authorized: boolean; adminEmail: string }> {
  const { data: adminRow } = await supabase
    .from('admins')
    .select('id, email')
    .eq('clerk_id', verifiedUser.userId)
    .maybeSingle();

  if (adminRow) {
    return { authorized: true, adminEmail: adminRow.email || verifiedUser.email || ADMIN_EMAIL };
  }

  if (verifiedUser.email === ADMIN_EMAIL) {
    await supabase
      .from('admins')
      .upsert({ clerk_id: verifiedUser.userId, email: ADMIN_EMAIL }, { onConflict: 'clerk_id' });
    return { authorized: true, adminEmail: ADMIN_EMAIL };
  }

  const clerkSecretKey = Deno.env.get('CLERK_SECRET_KEY');
  if (clerkSecretKey) {
    try {
      const res = await fetch(`https://api.clerk.com/v1/users/${encodeURIComponent(verifiedUser.userId)}`, {
        headers: { Authorization: `Bearer ${clerkSecretKey}` },
      });
      if (res.ok) {
        const clerkUser = await res.json();
        const emails: string[] = Array.isArray(clerkUser.email_addresses)
          ? clerkUser.email_addresses.map((e: any) => String(e.email_address ?? '').trim().toLowerCase())
          : [];
        if (emails.includes(ADMIN_EMAIL)) {
          await supabase
            .from('admins')
            .upsert({ clerk_id: verifiedUser.userId, email: ADMIN_EMAIL }, { onConflict: 'clerk_id' });
          return { authorized: true, adminEmail: ADMIN_EMAIL };
        }
      }
    } catch (err) {
      console.warn('[admin-orders] Clerk Backend user lookup failed:', err);
    }
  }

  return { authorized: false, adminEmail: '' };
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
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

    let verifiedUser;
    try {
      verifiedUser = await verifyClerkToken(req.headers.get('Authorization'));
    } catch (err: any) {
      return new Response(JSON.stringify({ error: `Unauthorized: ${err.message}` }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey);
    const adminCheck = await verifyAdminCaller(supabase, verifiedUser);

    if (!adminCheck.authorized) {
      return new Response(
        JSON.stringify({
          error: 'Forbidden: Administrator access required.',
          clerkUserId: verifiedUser.userId,
        }),
        { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const body = await req.json().catch(() => ({}));
    const action = typeof body.action === 'string' ? body.action : 'list';

    if (action === 'list') {
      const { data: orders, error: ordersErr } = await supabase
        .from('orders')
        .select('*')
        .order('created_at', { ascending: false });

      if (ordersErr) {
        return new Response(JSON.stringify({ error: ordersErr.message }), {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      const { data: historyRows } = await supabase
        .from('order_status_history')
        .select('*')
        .order('created_at', { ascending: true });

      const historyMap = new Map<string, any[]>();
      (historyRows ?? []).forEach((row: any) => {
        const list = historyMap.get(row.order_id) ?? [];
        list.push(row);
        historyMap.set(row.order_id, list);
      });

      const enriched = (orders ?? []).map((ord: any) => ({
        ...ord,
        status_history: historyMap.get(ord.id) ?? [],
      }));

      return new Response(JSON.stringify({ success: true, orders: enriched }), {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    if (action === 'update-status') {
      const orderId = typeof body.orderId === 'string' ? body.orderId.trim() : '';
      const nextOrderStatus = typeof body.orderStatus === 'string' ? body.orderStatus.trim() : undefined;
      const nextPaymentStatus = typeof body.paymentStatus === 'string' ? body.paymentStatus.trim() : undefined;
      const note = typeof body.note === 'string' ? body.note.trim().slice(0, 500) : undefined;

      if (!orderId) {
        return new Response(JSON.stringify({ error: 'orderId is required' }), {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      if (nextOrderStatus && !VALID_ORDER_STATUSES.has(nextOrderStatus)) {
        return new Response(JSON.stringify({ error: `Invalid orderStatus: ${nextOrderStatus}` }), {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      if (nextPaymentStatus && !VALID_PAYMENT_STATUSES.has(nextPaymentStatus)) {
        return new Response(JSON.stringify({ error: `Invalid paymentStatus: ${nextPaymentStatus}` }), {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      const { data: currentOrder, error: fetchErr } = await supabase
        .from('orders')
        .select('*')
        .eq('id', orderId)
        .single();

      if (fetchErr || !currentOrder) {
        return new Response(JSON.stringify({ error: 'Order not found' }), {
          status: 404,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      const resolvedOrderStatus = nextOrderStatus ?? currentOrder.order_status;
      const resolvedPaymentStatus = nextPaymentStatus ?? currentOrder.payment_status;
      const nowIso = new Date().toISOString();

      let updateRes = await supabase
        .from('orders')
        .update({
          order_status: resolvedOrderStatus,
          payment_status: resolvedPaymentStatus,
          updated_at: nowIso,
        })
        .eq('id', orderId)
        .select('*')
        .single();

      if (updateRes.error && updateRes.error.code === '42703') {
        updateRes = await supabase
          .from('orders')
          .update({
            order_status: resolvedOrderStatus,
            payment_status: resolvedPaymentStatus,
          })
          .eq('id', orderId)
          .select('*')
          .single();
      }

      if (updateRes.error || !updateRes.data) {
        return new Response(JSON.stringify({ error: updateRes.error?.message || 'Failed to update order' }), {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      const statusChanged = resolvedOrderStatus !== currentOrder.order_status;
      const paymentChanged = resolvedPaymentStatus !== currentOrder.payment_status;

      if (statusChanged || paymentChanged || note) {
        await supabase.from('order_status_history').insert({
          order_id: orderId,
          previous_status: currentOrder.order_status,
          new_status: resolvedOrderStatus,
          previous_payment_status: currentOrder.payment_status,
          new_payment_status: resolvedPaymentStatus,
          note:
            note ||
            (statusChanged && paymentChanged
              ? `Order status updated to ${resolvedOrderStatus}; payment updated to ${resolvedPaymentStatus}`
              : paymentChanged
              ? `Payment status updated to ${resolvedPaymentStatus}`
              : `Order status updated to ${resolvedOrderStatus}`),
          changed_by_clerk_id: verifiedUser.userId,
          changed_by_email: adminCheck.adminEmail,
          created_at: nowIso,
        });
      }

      const { data: historyRows } = await supabase
        .from('order_status_history')
        .select('*')
        .eq('order_id', orderId)
        .order('created_at', { ascending: true });

      return new Response(
        JSON.stringify({
          success: true,
          order: {
            ...updateRes.data,
            status_history: historyRows ?? [],
          },
        }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    return new Response(JSON.stringify({ error: `Unsupported action: ${action}` }), {
      status: 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (err: any) {
    console.error('[admin-orders] Unhandled error:', err);
    return new Response(JSON.stringify({ error: err.message || 'Internal server error' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
