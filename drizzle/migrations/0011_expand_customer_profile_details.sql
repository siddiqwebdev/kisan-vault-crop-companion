ALTER TABLE public.profiles
 ADD COLUMN gender text NOT NULL DEFAULT '',
 ADD COLUMN profession text NOT NULL DEFAULT '',
 ADD COLUMN address text NOT NULL DEFAULT '',
 ADD COLUMN country_id uuid REFERENCES public.locations(id) ON DELETE SET NULL,
 ADD COLUMN state_id uuid REFERENCES public.locations(id) ON DELETE SET NULL,
 ADD COLUMN district_id uuid REFERENCES public.locations(id) ON DELETE SET NULL,
 ADD COLUMN mandal_id uuid REFERENCES public.locations(id) ON DELETE SET NULL,
 ADD COLUMN village_id uuid REFERENCES public.locations(id) ON DELETE SET NULL;
ALTER TABLE public.profiles ADD CONSTRAINT profiles_gender_check CHECK (gender IN ('','male','female','other','prefer_not_to_say'));
ALTER TABLE public.locations DROP CONSTRAINT locations_level_check;
ALTER TABLE public.locations ADD CONSTRAINT locations_level_check CHECK (level IN ('country','state','district','mandal','town','village'));