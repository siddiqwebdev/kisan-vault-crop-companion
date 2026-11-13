CREATE TABLE public.offers (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 title text NOT NULL CHECK (length(title) BETWEEN 1 AND 120),
 description text NOT NULL DEFAULT '' CHECK (length(description) <= 1000),
 badge text NOT NULL DEFAULT '' CHECK (length(badge) <= 40),
 image_url text NOT NULL DEFAULT '',
 link_url text NOT NULL DEFAULT '',
 listing_id uuid REFERENCES public.listings(id) ON DELETE CASCADE,
 is_active boolean NOT NULL DEFAULT true,
 starts_at timestamptz,
 ends_at timestamptz,
 sort_order integer NOT NULL DEFAULT 0,
 created_at timestamptz NOT NULL DEFAULT now(),
 CONSTRAINT offer_dates CHECK (ends_at IS NULL OR starts_at IS NULL OR ends_at > starts_at),
 CONSTRAINT offer_link CHECK (link_url = '' OR link_url ~ '^https://'),
 CONSTRAINT offer_image CHECK (image_url = '' OR image_url ~ '^https://')
);
GRANT SELECT ON public.offers TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.offers TO authenticated;
GRANT ALL ON public.offers TO service_role;
ALTER TABLE public.offers ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Visible offers" ON public.offers FOR SELECT TO anon, authenticated USING (is_active AND (starts_at IS NULL OR starts_at <= now()) AND (ends_at IS NULL OR ends_at > now()) AND (listing_id IS NULL OR EXISTS (SELECT 1 FROM public.listings l WHERE l.id = listing_id AND l.status = 'approved')));
CREATE POLICY "Admins manage offers" ON public.offers FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE INDEX offers_display_idx ON public.offers(sort_order, created_at DESC);