-- Apply this if the initial schema was run before explicit Data API grants
-- were added. RLS policies still restrict rows and writes after these grants.
grant usage on schema public to anon, authenticated;
grant select on public.admin_users to authenticated;
grant select on public.categories, public.products, public.shop_settings to anon, authenticated;
grant insert, update, delete on public.categories, public.products, public.shop_settings to authenticated;
