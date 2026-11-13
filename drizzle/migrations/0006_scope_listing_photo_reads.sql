DROP POLICY IF EXISTS "Anyone views listing photos" ON storage.objects;
CREATE POLICY "Owners view own listing photos" ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'listing-photos' AND (storage.foldername(name))[1] = auth.uid()::text);
CREATE POLICY "View photos of visible listings" ON storage.objects FOR SELECT TO anon, authenticated
  USING (bucket_id = 'listing-photos' AND EXISTS (
    SELECT 1 FROM public.listing_images li WHERE li.path = storage.objects.name
  ));