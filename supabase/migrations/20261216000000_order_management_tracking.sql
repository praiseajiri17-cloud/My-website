-- ============================================================================
-- SAGE LUXURIES — ORDER MANAGEMENT, AUDIT HISTORY & SECURE TRACKING MIGRATION
-- ============================================================================

-- 1. Safely extend public.orders without touching existing rows or columns
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'orders' AND column_name = 'updated_at'
  ) THEN
    ALTER TABLE public.orders ADD COLUMN updated_at TIMESTAMPTZ NOT NULL DEFAULT now();
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'orders' AND column_name = 'idempotency_key'
  ) THEN
    ALTER TABLE public.orders ADD COLUMN idempotency_key TEXT UNIQUE;
  END IF;
END $$;

-- 2. Update default status on orders table for new orders
ALTER TABLE public.orders
  ALTER COLUMN order_status SET DEFAULT 'Awaiting Payment';

-- 3. Order Status History table (chronological audit log)
CREATE TABLE IF NOT EXISTS public.order_status_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id TEXT NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  previous_status TEXT,
  new_status TEXT NOT NULL,
  previous_payment_status TEXT,
  new_payment_status TEXT,
  note TEXT,
  changed_by_clerk_id TEXT,
  changed_by_email TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_order_status_history_order_created
  ON public.order_status_history (order_id, created_at ASC);

ALTER TABLE public.order_status_history ENABLE ROW LEVEL SECURITY;

-- 4. RLS Policies for order_status_history
DROP POLICY IF EXISTS "Admins can manage order status history" ON public.order_status_history;
CREATE POLICY "Admins can manage order status history" ON public.order_status_history
  FOR ALL USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Users can view own order status history" ON public.order_status_history;
CREATE POLICY "Users can view own order status history" ON public.order_status_history
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.orders o
      WHERE o.id = order_id
        AND o.customer_clerk_id = (auth.jwt()->>'sub')
    )
  );

-- 5. Keep orders INSERT RLS compatible with 'Awaiting Payment' and legacy initial status
DROP POLICY IF EXISTS "Users can insert own orders" ON public.orders;
CREATE POLICY "Users can insert own orders" ON public.orders
  FOR INSERT WITH CHECK (
    (auth.jwt()->>'sub') = customer_clerk_id
    AND payment_status IN ('Awaiting WhatsApp Confirmation', 'Pending Verification', 'Unpaid')
    AND order_status IN ('Awaiting Payment', 'Pending Confirmation')
  );

-- 6. Safely backfill initial audit history for existing orders that lack history rows
INSERT INTO public.order_status_history (
  order_id,
  previous_status,
  new_status,
  previous_payment_status,
  new_payment_status,
  note,
  created_at
)
SELECT
  o.id,
  NULL,
  CASE
    WHEN o.order_status = 'Pending Confirmation' THEN 'Awaiting Payment'
    WHEN o.order_status = 'Quality Inspection' THEN 'Processing'
    ELSE o.order_status
  END,
  NULL,
  o.payment_status,
  'Initial order record',
  COALESCE(o.created_at, now())
FROM public.orders o
WHERE NOT EXISTS (
  SELECT 1 FROM public.order_status_history h WHERE h.order_id = o.id
);
