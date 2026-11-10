create table public.testimonial_videos (
  id uuid primary key default gen_random_uuid(),
  youtube_id text not null,
  title text not null,
  speaker_name text not null,
  speaker_role text not null default '',
  is_active boolean not null default true,
  sort_order int not null default 0
);

grant select on public.testimonial_videos to anon;
grant select on public.testimonial_videos to authenticated;
grant all on public.testimonial_videos to service_role;

alter table public.testimonial_videos enable row level security;

create policy "Anyone can read active testimonial videos"
on public.testimonial_videos for select to anon, authenticated
using (is_active);

insert into public.testimonial_videos (youtube_id, title, speaker_name, speaker_role, sort_order) values
  ('9AjI0CM3qMA', 'How I doubled my income with direct selling', 'Lakshmi Reddy', 'Cotton & paddy · Warangal, Telangana', 1),
  ('8S0FDjFBj8o', 'My harvester now earns all season', 'Gurpreet Singh', 'Equipment owner · Ludhiana, Punjab', 2),
  ('uYJQ9Ah3LjM', 'Expert spraying services in one place', 'Sunita Patil', 'Grape grower · Nashik, Maharashtra', 3);