/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const resendApiKey = Deno.env.get('RESEND_API_KEY');
    if (!resendApiKey) {
      console.error('[Send Order Email] RESEND_API_KEY not set');
      return new Response(JSON.stringify({ error: 'RESEND_API_KEY not configured on server' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const { order } = await req.json();
    if (!order) {
      return new Response(JSON.stringify({ error: 'Order details required' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const adminEmail = 'praiseajiri17@gmail.com';

    const itemsHtml = order.items
      .map(
        (i: any) => `
      <tr>
        <td style="padding: 10px; border-bottom: 1px solid #333; color: #F5F2EC;">${i.productName}</td>
        <td style="padding: 10px; border-bottom: 1px solid #333; color: #C9A86A; text-align: center;">EU ${i.size}</td>
        <td style="padding: 10px; border-bottom: 1px solid #333; color: #F5F2EC; text-align: center;">${i.quantity}</td>
        <td style="padding: 10px; border-bottom: 1px solid #333; color: #F5F2EC; text-align: right;">₦${(i.unitPrice * i.quantity).toLocaleString('en-NG')}</td>
      </tr>
    `
      )
      .join('');

    const htmlContent = `
      <div style="background-color: #0A0A0B; color: #F5F2EC; font-family: serif; padding: 30px; max-width: 600px; margin: 0 auto; border: 1px solid #C9A86A44;">
        <h2 style="color: #C9A86A; margin-top: 0; font-size: 24px; border-bottom: 1px solid #333; padding-bottom: 15px;">New Order Received — Sage Luxuries</h2>
        <p style="font-family: sans-serif; font-size: 14px; color: #BDB7AB;">Order reference: <strong style="color: #C9A86A; font-family: monospace;">${order.orderNumber}</strong></p>
        
        <div style="background-color: #131316; padding: 20px; margin: 20px 0; border: 1px solid rgba(255,255,255,0.1); font-family: sans-serif; font-size: 13px;">
          <h3 style="color: #C9A86A; margin-top: 0; font-size: 16px;">Customer Details</h3>
          <p style="margin: 5px 0;"><strong>Full Name:</strong> ${order.customer.fullName}</p>
          <p style="margin: 5px 0;"><strong>Email:</strong> ${order.customer.email}</p>
          <p style="margin: 5px 0;"><strong>Phone / WhatsApp:</strong> ${order.customer.phone}</p>
          <p style="margin: 5px 0;"><strong>Delivery Address:</strong> ${order.customer.address}, ${order.customer.city}, ${order.customer.state}</p>
          ${order.customer.notes ? `<p style="margin: 5px 0;"><strong>Notes:</strong> ${order.customer.notes}</p>` : ''}
        </div>

        <h3 style="font-family: sans-serif; font-size: 16px; color: #C9A86A; margin-top: 25px;">Ordered Items</h3>
        <table style="width: 100%; border-collapse: collapse; font-family: sans-serif; font-size: 13px;">
          <thead>
            <tr style="background-color: #131316; color: #C9A86A; text-align: left;">
              <th style="padding: 10px;">Item</th>
              <th style="padding: 10px; text-align: center;">Size</th>
              <th style="padding: 10px; text-align: center;">Qty</th>
              <th style="padding: 10px; text-align: right;">Total</th>
            </tr>
          </thead>
          <tbody>
            ${itemsHtml}
          </tbody>
        </table>

        <div style="background-color: #131316; padding: 15px 20px; margin-top: 20px; font-family: sans-serif; font-size: 13px; border: 1px solid rgba(255,255,255,0.1);">
          <div style="display: flex; justify-content: space-between; margin-bottom: 8px;">
            <span>Subtotal:</span>
            <span>₦${order.subtotal.toLocaleString('en-NG')}</span>
          </div>
          <div style="display: flex; justify-content: space-between; margin-bottom: 8px;">
            <span>Delivery Fee:</span>
            <span>₦${order.deliveryFee ?? 0}</span>
          </div>
          <div style="display: flex; justify-content: space-between; font-weight: bold; color: #C9A86A; font-size: 15px; border-top: 1px solid #333; padding-top: 8px; margin-top: 8px;">
            <span>Total Amount:</span>
            <span>₦${order.total.toLocaleString('en-NG')}</span>
          </div>
          <p style="margin: 10px 0 0 0; color: #9C978E; font-size: 12px;">Payment Method: <strong>${order.paymentMethod}</strong> (${order.paymentStatus})</p>
        </div>

        <div style="text-align: center; margin-top: 30px; font-family: sans-serif;">
          <a href="https://ais-dev-rrzqedozbvd5ahg5d3xzwk-986045182101.europe-west2.run.app/admin" style="background-color: #C9A86A; color: #0A0A0B; padding: 12px 24px; text-decoration: none; font-weight: bold; font-size: 13px; display: inline-block;">Open Admin Dashboard</a>
        </div>
      </div>
    `;

    const resendRes = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${resendApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: 'Sage Luxuries <orders@resend.dev>',
        to: [adminEmail],
        subject: `New Order Received — Sage Luxuries (${order.orderNumber})`,
        html: htmlContent,
      }),
    });

    const resendData = await resendRes.json();
    if (!resendRes.ok) {
      console.error('[Resend API Error]', resendData);
      return new Response(JSON.stringify({ error: 'Failed to send email via Resend', details: resendData }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    return new Response(JSON.stringify({ success: true, id: resendData.id }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (err: any) {
    console.error('[Edge Function Error]', err);
    return new Response(JSON.stringify({ error: err.message || 'Internal server error' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
