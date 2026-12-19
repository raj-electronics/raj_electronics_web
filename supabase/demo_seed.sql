-- Optional demo data for the Raj Electronics admin dashboard.
-- Run in Supabase SQL Editor after the initial schema migration.
-- Every product is explicitly labeled DEMO, unpublished, and has no product image.
-- This script is safe to run more than once.

insert into public.categories(name, slug, description)
select v.name, v.slug, v.description
from (values
  ('Demo Audio', 'demo-audio', 'DEMO category for trying the admin catalogue.'),
  ('Demo Accessories', 'demo-accessories', 'DEMO category for trying the admin catalogue.'),
  ('Demo Power', 'demo-power', 'DEMO category for trying the admin catalogue.')
) as v(name, slug, description)
where not exists (
  select 1 from public.categories c where lower(c.name) = lower(v.name) or c.slug = v.slug
);

insert into public.products
  (name, slug, description, category_id, image_path, image_alt,
   is_featured, is_published, availability_label, sort_order)
select v.name, v.slug, v.description, c.id, null, null,
       false, false, null, v.sort_order
from (values
  ('DEMO — Wireless earbuds', 'demo-wireless-earbuds',
   'DEMO PRODUCT — Sample description for testing the admin catalogue. Replace this entry with a real product and shop photograph before publishing.',
   'demo-audio', 10),
  ('DEMO — Portable Bluetooth speaker', 'demo-portable-speaker',
   'DEMO PRODUCT — Sample description for testing the admin catalogue. Replace this entry with a real product and shop photograph before publishing.',
   'demo-audio', 20),
  ('DEMO — USB-C charging cable', 'demo-usb-c-cable',
   'DEMO PRODUCT — Sample description for testing the admin catalogue. Replace this entry with a real product and shop photograph before publishing.',
   'demo-accessories', 30),
  ('DEMO — Multi-port wall charger', 'demo-wall-charger',
   'DEMO PRODUCT — Sample description for testing the admin catalogue. Replace this entry with a real product and shop photograph before publishing.',
   'demo-power', 40),
  ('DEMO — Power bank', 'demo-power-bank',
   'DEMO PRODUCT — Sample description for testing the admin catalogue. Replace this entry with a real product and shop photograph before publishing.',
   'demo-power', 50)
) as v(name, slug, description, category_slug, sort_order)
join public.categories c on c.slug = v.category_slug
where not exists (select 1 from public.products p where p.slug = v.slug);
