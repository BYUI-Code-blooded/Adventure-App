-- Run in the Supabase SQL Editor to add the team's favorite Rexburg spots.
-- Safe to run more than once: rows with the same category and name are left alone.

with favorite_spots (
  name,
  description,
  address,
  website_url,
  photo_url,
  weekly_hours,
  google_rating,
  google_maps_url,
  google_rating_checked_at,
  lat,
  lon,
  category,
  is_featured
) as (
  values
    (
      'Miniature Manager Hobbies and Games',
      'I love to play Magic: The Gathering here, and I love the community-focused vibe!'
        || E'\n' || 'Team favorite: Andrew',
      null,
      null,
      null,
      null::jsonb,
      null::numeric,
      null,
      null::date,
      43.82801696126015::double precision,
      -111.7816161125511::double precision,
      'indoor',
      true
    ),
    (
      'Sugarbeast',
      'They have really good, high-quality ice cream, karaoke nights, and a large upstairs game room with a bunch of classic board and card games!'
        || E'\n' || 'Team favorite: Asher',
      null,
      null,
      null,
      null::jsonb,
      null::numeric,
      null,
      null::date,
      43.817959::double precision,
      -111.787076::double precision,
      'food',
      true
    ),
    (
      'Pizza Pie Cafe',
      'They have really good pizza!'
        || E'\n' || 'Team favorite: Dallas',
      null,
      null,
      null,
      null::jsonb,
      null::numeric,
      null,
      null::date,
      43.831609::double precision,
      -111.777626::double precision,
      'food',
      true
    ),
    (
      'Grand Teton Gun & Range',
      'It''s a lot of fun!'
        || E'\n' || 'Team favorite: Vinicius',
      null,
      null,
      null,
      null::jsonb,
      null::numeric,
      null,
      null::date,
      43.844202::double precision,
      -111.777321::double precision,
      'outdoor',
      true
    )
)
insert into public.activities (
  name,
  description,
  address,
  website_url,
  photo_url,
  weekly_hours,
  google_rating,
  google_maps_url,
  google_rating_checked_at,
  lat,
  lon,
  category,
  is_featured,
  status
)
select
  spot.name,
  spot.description,
  spot.address,
  spot.website_url,
  spot.photo_url,
  spot.weekly_hours,
  spot.google_rating,
  spot.google_maps_url,
  spot.google_rating_checked_at,
  spot.lat,
  spot.lon,
  spot.category,
  spot.is_featured,
  'approved'
from favorite_spots as spot
where not exists (
  select 1
  from public.activities as existing
  where existing.category = spot.category
    and existing.name = spot.name
);

select name, description, address, lat, lon, category, is_featured, status
from public.activities
where (category, name) in (
  ('indoor', 'Miniature Manager Hobbies and Games'),
  ('food', 'Sugarbeast'),
  ('food', 'Pizza Pie Cafe'),
  ('outdoor', 'Grand Teton Gun & Range')
)
order by name;
