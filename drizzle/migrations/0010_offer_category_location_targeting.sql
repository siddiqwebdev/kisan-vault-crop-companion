ALTER TABLE public.offers
 ADD COLUMN category_id uuid REFERENCES public.categories(id),
 ADD COLUMN subcategory_id uuid REFERENCES public.subcategories(id),
 ADD COLUMN country_id uuid REFERENCES public.locations(id),
 ADD COLUMN state_id uuid REFERENCES public.locations(id),
 ADD COLUMN district_id uuid REFERENCES public.locations(id),
 ADD COLUMN town_id uuid REFERENCES public.locations(id),
 ADD COLUMN village_id uuid REFERENCES public.locations(id);
UPDATE public.offers o SET category_id=l.category_id,subcategory_id=l.subcategory_id,country_id=l.country_id,state_id=l.state_id,district_id=l.district_id,town_id=l.town_id,village_id=l.village_id FROM public.listings l WHERE o.listing_id=l.id;
CREATE INDEX offers_category_location_idx ON public.offers(category_id,subcategory_id,country_id,state_id,district_id,town_id,village_id);