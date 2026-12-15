-- ============================================================================
-- SAGE LUXURIES — COMPLETE DATABASE SCHEMA, RLS & STORAGE MIGRATION
-- Database: PostgreSQL / Supabase
-- Authentication: Clerk Third-Party JWT Integration
-- ============================================================================

-- 1. TABLES CREATION (Ensuring base tables exist before enabling RLS and policies)

CREATE TABLE IF NOT EXISTS public.admins (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    clerk_id TEXT UNIQUE NOT NULL,
    email TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.categories (
    slug TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    headline TEXT,
    description TEXT,
    image TEXT,
    created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.products (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    brand TEXT NOT NULL,
    category TEXT NOT NULL,
    price NUMERIC NOT NULL,
    compare_at_price NUMERIC,
    cost NUMERIC,
    sku TEXT UNIQUE,
    stock INTEGER DEFAULT 0,
    sizes JSONB DEFAULT '[]'::jsonb,
    images JSONB DEFAULT '[]'::jsonb,
    video_url TEXT,
    status TEXT DEFAULT 'published',
    is_active BOOLEAN DEFAULT true,
    is_featured BOOLEAN DEFAULT false,
    review_status TEXT DEFAULT 'approved',
    review_issues TEXT[] DEFAULT '{}',
    watch_specs JSONB,
    created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.customers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    clerk_id TEXT UNIQUE NOT NULL,
    full_name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT,
    city TEXT,
    state TEXT,
    address TEXT,
    created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.orders (
    id TEXT PRIMARY KEY,
    order_number TEXT UNIQUE NOT NULL,
    customer_clerk_id TEXT NOT NULL,
    customer JSONB NOT NULL,
    items JSONB NOT NULL,
    subtotal NUMERIC NOT NULL,
    discount_code TEXT,
    discount_amount NUMERIC DEFAULT 0,
    delivery_fee NUMERIC DEFAULT 0,
    total NUMERIC NOT NULL,
    payment_method TEXT DEFAULT 'whatsapp',
    payment_status TEXT DEFAULT 'Awaiting WhatsApp Confirmation',
    order_status TEXT DEFAULT 'Pending Confirmation',
    created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.wishlists (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    clerk_id TEXT NOT NULL,
    product_id TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT now(),
    UNIQUE(clerk_id, product_id)
);

CREATE TABLE IF NOT EXISTS public.reviews (
    id TEXT PRIMARY KEY,
    product_id TEXT NOT NULL,
    user_clerk_id TEXT NOT NULL,
    author_name TEXT NOT NULL,
    rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
    title TEXT NOT NULL,
    comment TEXT NOT NULL,
    status TEXT DEFAULT 'pending',
    created_at TIMESTAMPTZ DEFAULT now()
);

-- 2. SECURE SECURITY DEFINER FUNCTION FOR ADMINISTRATOR CHECK
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
SET search_path = pg_catalog, public
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1 
    FROM public.admins 
    WHERE clerk_id = (auth.jwt()->>'sub')
  );
$$;

REVOKE EXECUTE ON FUNCTION public.is_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_admin() TO service_role;

-- 3. ENABLE ROW LEVEL SECURITY (RLS) ON ALL TABLES
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wishlists ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admins ENABLE ROW LEVEL SECURITY;

-- 4. ADMINS TABLE POLICIES
DROP POLICY IF EXISTS "Admins can view admin list" ON admins;
CREATE POLICY "Admins can view admin list" ON admins
    FOR SELECT USING (public.is_admin());

-- 5. PRODUCTS POLICIES
DROP POLICY IF EXISTS "Public can view active products" ON products;
CREATE POLICY "Public can view active products" ON products
    FOR SELECT USING (is_active = true OR public.is_admin());

DROP POLICY IF EXISTS "Admins can manage products" ON products;
CREATE POLICY "Admins can manage products" ON products
    FOR ALL USING (public.is_admin())
    WITH CHECK (public.is_admin());

-- 6. CATEGORIES POLICIES
DROP POLICY IF EXISTS "Public can view categories" ON categories;
CREATE POLICY "Public can view categories" ON categories
    FOR SELECT USING (true);

DROP POLICY IF EXISTS "Admins can manage categories" ON categories;
CREATE POLICY "Admins can manage categories" ON categories
    FOR ALL USING (public.is_admin())
    WITH CHECK (public.is_admin());

-- 7. ORDERS POLICIES
DROP POLICY IF EXISTS "Users can view own orders" ON orders;
CREATE POLICY "Users can view own orders" ON orders
    FOR SELECT USING (
        (auth.jwt()->>'sub') = customer_clerk_id OR public.is_admin()
    );

DROP POLICY IF EXISTS "Users can insert own orders" ON orders;
CREATE POLICY "Users can insert own orders" ON orders
    FOR INSERT WITH CHECK (
        (auth.jwt()->>'sub') = customer_clerk_id
        AND payment_status IN ('Awaiting WhatsApp Confirmation', 'Pending Verification', 'Unpaid')
        AND order_status = 'Pending Confirmation'
    );

DROP POLICY IF EXISTS "Users can update own orders limited" ON orders;
CREATE POLICY "Users can update own orders limited" ON orders
    FOR UPDATE USING (
        (auth.jwt()->>'sub') = customer_clerk_id OR public.is_admin()
    )
    WITH CHECK (
        (
            public.is_admin()
        ) OR (
            (auth.jwt()->>'sub') = customer_clerk_id
            AND customer_clerk_id = (auth.jwt()->>'sub')
            AND payment_status NOT IN ('Paid')
        )
    );

DROP POLICY IF EXISTS "Admins can manage orders" ON orders;
CREATE POLICY "Admins can manage orders" ON orders
    FOR DELETE USING (public.is_admin());

-- 8. CUSTOMERS POLICIES
DROP POLICY IF EXISTS "Users can view own customer record" ON customers;
CREATE POLICY "Users can view own customer record" ON customers
    FOR SELECT USING (
        (auth.jwt()->>'sub') = clerk_id OR public.is_admin()
    );

DROP POLICY IF EXISTS "Users can insert own customer record" ON customers;
CREATE POLICY "Users can insert own customer record" ON customers
    FOR INSERT WITH CHECK (
        (auth.jwt()->>'sub') = clerk_id
    );

DROP POLICY IF EXISTS "Users can update own customer record" ON customers;
CREATE POLICY "Users can update own customer record" ON customers
    FOR UPDATE USING (
        (auth.jwt()->>'sub') = clerk_id OR public.is_admin()
    )
    WITH CHECK (
        (auth.jwt()->>'sub') = clerk_id OR public.is_admin()
    );

DROP POLICY IF EXISTS "Admins can delete customers" ON customers;
CREATE POLICY "Admins can delete customers" ON customers
    FOR DELETE USING (public.is_admin());

-- 9. WISHLISTS POLICIES
DROP POLICY IF EXISTS "Users can manage own wishlist" ON wishlists;
CREATE POLICY "Users can manage own wishlist" ON wishlists
    FOR ALL USING (
        (auth.jwt()->>'sub') = clerk_id
    )
    WITH CHECK (
        (auth.jwt()->>'sub') = clerk_id
    );

-- 10. REVIEWS POLICIES
DROP POLICY IF EXISTS "Public can view approved reviews" ON reviews;
CREATE POLICY "Public can view approved reviews" ON reviews
    FOR SELECT USING (
        status = 'approved' OR (auth.jwt()->>'sub') = user_clerk_id OR public.is_admin()
    );

DROP POLICY IF EXISTS "Users can create reviews" ON reviews;
CREATE POLICY "Users can create reviews" ON reviews
    FOR INSERT WITH CHECK (
        (auth.jwt()->>'sub') = user_clerk_id
        AND (status = 'pending' OR status IS NULL)
    );

DROP POLICY IF EXISTS "Admins can manage reviews" ON reviews;
CREATE POLICY "Admins can manage reviews" ON reviews
    FOR UPDATE USING (public.is_admin())
    WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can delete reviews" ON reviews;
CREATE POLICY "Admins can delete reviews" ON reviews
    FOR DELETE USING (public.is_admin());

-- 11. SUPABASE STORAGE POLICIES (`product-media` bucket)
DROP POLICY IF EXISTS "Public Read Product Media" ON storage.objects;
DROP POLICY IF EXISTS "Admin Write Product Media" ON storage.objects;
DROP POLICY IF EXISTS "Admin Update Product Media" ON storage.objects;
DROP POLICY IF EXISTS "Admin Delete Product Media" ON storage.objects;

CREATE POLICY "Public Read Product Media" ON storage.objects
    FOR SELECT USING (bucket_id = 'product-media');

CREATE POLICY "Admin Write Product Media" ON storage.objects
    FOR INSERT WITH CHECK (
        bucket_id = 'product-media' AND public.is_admin()
    );

CREATE POLICY "Admin Update Product Media" ON storage.objects
    FOR UPDATE USING (
        bucket_id = 'product-media' AND public.is_admin()
    )
    WITH CHECK (
        bucket_id = 'product-media' AND public.is_admin()
    );

CREATE POLICY "Admin Delete Product Media" ON storage.objects
    FOR DELETE USING (
        bucket_id = 'product-media' AND public.is_admin()
    );
