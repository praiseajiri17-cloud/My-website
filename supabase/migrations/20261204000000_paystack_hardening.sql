-- ============================================================================
-- SAGE LUXURIES — PAYSTACK SECURITY & INVENTORY HARDENING MIGRATION (ROUND 2)
-- Database: PostgreSQL / Supabase
-- ============================================================================

-- 1. PAYMENT EVENTS DEDUPLICATION TABLE (Unique event_id for Webhook Idempotency)
CREATE TABLE IF NOT EXISTS public.payment_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_id TEXT UNIQUE NOT NULL,
    event_type TEXT NOT NULL,
    reference TEXT NOT NULL,
    processed_status TEXT DEFAULT 'success',
    processed_at TIMESTAMPTZ DEFAULT now()
);
ALTER TABLE public.payment_events ENABLE ROW LEVEL SECURITY;

-- 2. ADD PAYMENT COLUMNS TO ORDERS IF NOT EXISTS
DO $$ 
BEGIN 
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='orders' and column_name='payment_reference') THEN
        ALTER TABLE public.orders ADD COLUMN payment_reference TEXT UNIQUE;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='orders' and column_name='paystack_gateway_response') THEN
        ALTER TABLE public.orders ADD COLUMN paystack_gateway_response TEXT;
    END IF;
END $$;

-- 3. BATCH ATOMIC STOCK RESERVATION FUNCTION
-- Validates and reserves stock for all cart items in a single atomic transaction.
-- Rolls back entirely if any item has insufficient stock.
CREATE OR REPLACE FUNCTION public.reserve_cart_stock(
    p_items JSONB
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
DECLARE
    v_item JSONB;
    v_product_id TEXT;
    v_size INTEGER;
    v_qty INTEGER;
    v_stock INTEGER;
    v_sizes JSONB;
    v_updated_sizes JSONB;
    v_size_found BOOLEAN;
    v_elem JSONB;
    v_s_size INTEGER;
    v_s_stock INTEGER;
    v_s_price NUMERIC;
BEGIN
    FOR v_item IN SELECT * FROM jsonb_array_elements(p_items)
    ORDER BY (v_item->>'productId')
    LOOP
        v_product_id := v_item->>'productId';
        v_size := (v_item->>'size')::INTEGER;
        v_qty := (v_item->>'quantity')::INTEGER;

        SELECT stock, sizes INTO v_stock, v_sizes
        FROM public.products
        WHERE id = v_product_id
        FOR UPDATE;

        IF NOT FOUND THEN
            RAISE EXCEPTION 'Product % not found', v_product_id;
        END IF;

        IF v_sizes IS NOT NULL AND jsonb_array_length(v_sizes) > 0 THEN
            v_size_found := false;
            v_updated_sizes := '[]'::jsonb;

            FOR v_elem IN SELECT * FROM jsonb_array_elements(v_sizes)
            LOOP
                v_s_size := (v_elem->>'size')::INTEGER;
                v_s_stock := (v_elem->>'stock')::INTEGER;
                v_s_price := (v_elem->>'priceOverride')::NUMERIC;

                IF v_s_size = v_size THEN
                    v_size_found := true;
                    IF v_s_stock < v_qty THEN
                        RAISE EXCEPTION 'Insufficient stock for product % size %', v_product_id, v_size;
                    END IF;
                    v_s_stock := v_s_stock - v_qty;
                END IF;

                v_updated_sizes := v_updated_sizes || jsonb_build_object(
                    'size', v_s_size,
                    'stock', v_s_stock,
                    'priceOverride', v_s_price
                );
            END LOOP;

            IF NOT v_size_found THEN
                RAISE EXCEPTION 'Size % not found for product %', v_size, v_product_id;
            END IF;

            UPDATE public.products
            SET sizes = v_updated_sizes
            WHERE id = v_product_id;
        ELSE
            IF v_stock < v_qty THEN
                RAISE EXCEPTION 'Insufficient global stock for product %', v_product_id;
            END IF;

            UPDATE public.products
            SET stock = stock - v_qty
            WHERE id = v_product_id;
        END IF;
    END LOOP;

    RETURN true;
END;
$$;

-- 4. STOCK RELEASE FUNCTION (For abandoned or failed checkouts)
CREATE OR REPLACE FUNCTION public.release_cart_stock(
    p_items JSONB
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
DECLARE
    v_item JSONB;
    v_product_id TEXT;
    v_size INTEGER;
    v_qty INTEGER;
    v_stock INTEGER;
    v_sizes JSONB;
    v_updated_sizes JSONB;
    v_elem JSONB;
    v_s_size INTEGER;
    v_s_stock INTEGER;
    v_s_price NUMERIC;
BEGIN
    FOR v_item IN SELECT * FROM jsonb_array_elements(p_items)
    ORDER BY (v_item->>'productId')
    LOOP
        v_product_id := v_item->>'productId';
        v_size := (v_item->>'size')::INTEGER;
        v_qty := (v_item->>'quantity')::INTEGER;

        SELECT stock, sizes INTO v_stock, v_sizes
        FROM public.products
        WHERE id = v_product_id
        FOR UPDATE;

        IF FOUND THEN
            IF v_sizes IS NOT NULL AND jsonb_array_length(v_sizes) > 0 THEN
                v_updated_sizes := '[]'::jsonb;
                FOR v_elem IN SELECT * FROM jsonb_array_elements(v_sizes)
                LOOP
                    v_s_size := (v_elem->>'size')::INTEGER;
                    v_s_stock := (v_elem->>'stock')::INTEGER;
                    v_s_price := (v_elem->>'priceOverride')::NUMERIC;

                    IF v_s_size = v_size THEN
                        v_s_stock := v_s_stock + v_qty;
                    END IF;

                    v_updated_sizes := v_updated_sizes || jsonb_build_object(
                        'size', v_s_size,
                        'stock', v_s_stock,
                        'priceOverride', v_s_price
                    );
                END LOOP;

                UPDATE public.products
                SET sizes = v_updated_sizes
                WHERE id = v_product_id;
            ELSE
                UPDATE public.products
                SET stock = stock + v_qty
                WHERE id = v_product_id;
            END IF;
        END IF;
    END LOOP;

    RETURN true;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.reserve_cart_stock FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.reserve_cart_stock TO authenticated;
GRANT EXECUTE ON FUNCTION public.reserve_cart_stock TO service_role;

REVOKE EXECUTE ON FUNCTION public.release_cart_stock FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.release_cart_stock TO service_role;
