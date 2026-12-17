import { CanonicalOrderStatus, CustomerDetails, OrderItem, OrderStatus } from '../types/store';

export function formatNaira(amount: number): string {
  return `₦${Math.round(amount).toLocaleString('en-NG')}`;
}

export function formatShortDate(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return isoDate;
  return date.toLocaleDateString('en-NG', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatDateTime(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return isoDate;
  return date.toLocaleString('en-NG', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function normalizeOrderStatus(status: OrderStatus | string): CanonicalOrderStatus {
  if (status === 'Pending Confirmation') return 'Awaiting Payment';
  if (status === 'Quality Inspection') return 'Processing';
  const valid: CanonicalOrderStatus[] = [
    'Awaiting Payment',
    'Payment Received',
    'Processing',
    'Ready for Dispatch',
    'Dispatched',
    'Delivered',
    'Cancelled',
  ];
  return (valid.includes(status as CanonicalOrderStatus) ? status : 'Awaiting Payment') as CanonicalOrderStatus;
}

export function sanitizeWhatsappDigits(phone: string): string {
  return phone.replace(/[^\d]/g, '');
}

export function normalizeNigerianWhatsAppDigits(phone: string): string {
  const digits = sanitizeWhatsappDigits(phone);
  if (digits.startsWith('0') && digits.length === 11) {
    return `234${digits.slice(1)}`;
  }
  return digits;
}

export interface WhatsAppOrderPayload {
  orderNumber: string;
  whatsappBusinessNumber: string;
  items: Array<{
    name: string;
    category?: string;
    size: number;
    quantity: number;
    unitPrice: number;
  }>;
  subtotal: number;
  discountCode?: string;
  discountAmount: number;
  deliveryFee: number;
  total: number;
  customer: CustomerDetails;
}

export function buildWhatsAppOrderMessage(payload: WhatsAppOrderPayload): string {
  const lines: string[] = [
    `*SAGE LUXURIES — NEW ORDER REQUEST*`,
    `Order Reference: ${payload.orderNumber}`,
    ``,
    `*ORDERED ITEMS:*`,
  ];

  payload.items.forEach((item, idx) => {
    const lineTotal = item.unitPrice * item.quantity;
    const sizeLabel = formatVariantSize(item.size, item.category);
    lines.push(
      `${idx + 1}. ${item.name} — ${sizeLabel} × ${item.quantity} (${formatNaira(item.unitPrice)} each = ${formatNaira(lineTotal)})`
    );
  });

  lines.push(``);
  lines.push(`*ORDER SUMMARY:*`);
  lines.push(`Subtotal: ${formatNaira(payload.subtotal)}`);
  if (payload.discountAmount > 0 && payload.discountCode) {
    lines.push(`Discount (${payload.discountCode}): -${formatNaira(payload.discountAmount)}`);
  }
  lines.push(
    `Nationwide Delivery Fee: ${payload.deliveryFee === 0 ? 'Complimentary' : formatNaira(payload.deliveryFee)}`
  );
  lines.push(`*Total Payable: ${formatNaira(payload.total)}*`);
  lines.push(``);
  lines.push(`*CUSTOMER DETAILS:*`);
  lines.push(`Name: ${payload.customer.fullName}`);
  lines.push(`Phone: ${payload.customer.phone}`);
  lines.push(`Email: ${payload.customer.email}`);
  lines.push(`Delivery Location: ${payload.customer.city}, ${payload.customer.state}`);
  lines.push(`Street Address: ${payload.customer.address}`);
  if (payload.customer.notes?.trim()) {
    lines.push(`Delivery Note: ${payload.customer.notes.trim()}`);
  }
  lines.push(``);
  lines.push(`Please confirm availability and payment details to finalize dispatch.`);

  return lines.join('\n');
}

export function buildWhatsAppOrderUrl(payload: WhatsAppOrderPayload): string {
  const digits = sanitizeWhatsappDigits(payload.whatsappBusinessNumber);
  const message = buildWhatsAppOrderMessage(payload);
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function buildConciergeWhatsAppUrl(whatsappBusinessNumber: string, text: string): string {
  const digits = sanitizeWhatsappDigits(whatsappBusinessNumber);
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}

export function buildCustomerStatusNotificationMessage(params: {
  customerName: string;
  orderNumber: string;
  orderStatus: OrderStatus | string;
  paymentStatus?: string;
  trackingUrl?: string;
}): string {
  const statusLabel = normalizeOrderStatus(params.orderStatus);
  const lines = [
    `Hello ${params.customerName},`,
    ``,
    `Update on your *SAGE LUXURIES* order *${params.orderNumber}*:`,
    `• Order Status: *${statusLabel}*`,
  ];
  if (params.paymentStatus) {
    lines.push(`• Payment Status: ${params.paymentStatus}`);
  }
  if (params.trackingUrl) {
    lines.push(``);
    lines.push(`Track your order timeline anytime: ${params.trackingUrl}`);
  }
  lines.push(``);
  lines.push(`Thank you for choosing SAGE LUXURIES.`);
  return lines.join('\n');
}

export function buildCustomerStatusWhatsAppUrl(params: {
  customerPhone: string;
  customerName: string;
  orderNumber: string;
  orderStatus: OrderStatus | string;
  paymentStatus?: string;
  trackingUrl?: string;
}): string {
  const digits = normalizeNigerianWhatsAppDigits(params.customerPhone);
  const message = buildCustomerStatusNotificationMessage(params);
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function generateOrderNumber(): string {
  const num = Math.floor(1060 + Math.random() * 8900);
  return `SL-2026-${num}`;
}

export function formatVariantSize(size: number, category?: string): string {
  if (size < 0) {
    return 'Standard';
  }
  const isHorology = category === 'Watches' || category === 'Smartwatches';
  if (size === 0) {
    return isHorology ? 'Standard Wrist Fit' : 'One Size';
  }
  if (isHorology) {
    return `${size}mm Case`;
  }
  return `EU ${size}`;
}

export function toOrderItems(
  items: Array<{ productId: string; name: string; sku: string; size: number; quantity: number; unitPrice: number }>
): OrderItem[] {
  return items.map((item) => ({
    productId: item.productId,
    productName: item.name,
    sku: item.sku,
    size: item.size,
    quantity: item.quantity,
    unitPrice: item.unitPrice,
  }));
}
