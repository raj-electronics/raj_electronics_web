-- Raj Electronics showcase schema. Run in Supabase SQL Editor.
create extension if not exists pgcrypto;

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint categories_name_nonempty check (length(trim(name)) > 0)
);
create unique index if not exists categories_name_ci_unique on public.categories(lower(name));
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text not null,
  category_id uuid not null references public.categories(id) on delete restrict,
  image_path text,
  image_alt text,
  is_featured boolean not null default false,
  is_published boolean not null default false,
  availability_label text check (availability_label is null or availability_label in ('Available at Shop','Contact for Details')),
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint products_name_nonempty check (length(trim(name)) > 0),
  constraint products_description_nonempty check (length(trim(description)) > 0),
  constraint published_product_has_image check (not is_published or image_path is not null)
);
create index if not exists products_published_idx on public.products(is_published);
create index if not exists products_category_idx on public.products(category_id);
create index if not exists products_featured_idx on public.products(is_featured) where is_published;
create index if not exists products_name_idx on public.products(name);
create table if not exists public.shop_settings (
  id uuid primary key default gen_random_uuid(),
  shop_name text not null default 'Raj Electronics',
  shop_description text,
  about_text text,
  logo_path text,
  phone text,
  whatsapp text,
  address text,
  google_maps_url text,
  updated_at timestamptz not null default now(),
  constraint one_settings_row check (id = '00000000-0000-0000-0000-000000000001'::uuid)
);
insert into public.shop_settings(id,shop_name) values ('00000000-0000-0000-0000-000000000001','Raj Electronics') on conflict (id) do nothing;

create or replace function public.set_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin new.updated_at = now(); return new; end; $$;
drop trigger if exists categories_set_updated_at on public.categories;
create trigger categories_set_updated_at before update on public.categories for each row execute function public.set_updated_at();
drop trigger if exists products_set_updated_at on public.products;
create trigger products_set_updated_at before update on public.products for each row execute function public.set_updated_at();
drop trigger if exists settings_set_updated_at on public.shop_settings;
create trigger settings_set_updated_at before update on public.shop_settings for each row execute function public.set_updated_at();

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.admin_users where user_id = (select auth.uid()));
$$;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

alter table public.admin_users enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.shop_settings enable row level security;

-- SQL grants are required in addition to RLS policies. RLS determines which
-- rows each role can reach; these grants allow the Data API to run the queries.
grant usage on schema public to anon, authenticated;
grant select on public.admin_users to authenticated;
grant select on public.categories, public.products, public.shop_settings to anon, authenticated;
grant insert, update, delete on public.categories, public.products, public.shop_settings to authenticated;

drop policy if exists "Admins can read authorized admins" on public.admin_users;
create policy "Admins can read authorized admins" on public.admin_users for select to authenticated using (public.is_admin());
drop policy if exists "Public can read categories" on public.categories;
create policy "Public can read categories" on public.categories for select to anon, authenticated using (true);
drop policy if exists "Admins manage categories" on public.categories;
create policy "Admins manage categories" on public.categories for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "Public can read published products" on public.products;
create policy "Public can read published products" on public.products for select to anon using (is_published);
drop policy if exists "Authenticated users can read published products" on public.products;
create policy "Authenticated users can read published products" on public.products for select to authenticated using (is_published or public.is_admin());
drop policy if exists "Admins manage products" on public.products;
create policy "Admins manage products" on public.products for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "Public can read shop settings" on public.shop_settings;
create policy "Public can read shop settings" on public.shop_settings for select to anon, authenticated using (true);
drop policy if exists "Admins update shop settings" on public.shop_settings;
create policy "Admins update shop settings" on public.shop_settings for update to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "Admins insert shop settings" on public.shop_settings;
create policy "Admins insert shop settings" on public.shop_settings for insert to authenticated with check (public.is_admin());
drop policy if exists "Admins delete shop settings" on public.shop_settings;
create policy "Admins delete shop settings" on public.shop_settings for delete to authenticated using (public.is_admin());

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('product-images','product-images',true,5242880,array['image/jpeg','image/png','image/webp','image/svg+xml'])
on conflict (id) do update set public=true,file_size_limit=5242880,allowed_mime_types=array['image/jpeg','image/png','image/webp','image/svg+xml'];
drop policy if exists "Public may view product images" on storage.objects;
create policy "Public may view product images" on storage.objects for select to anon, authenticated using (bucket_id = 'product-images');
drop policy if exists "Admins upload product images" on storage.objects;
create policy "Admins upload product images" on storage.objects for insert to authenticated with check (bucket_id = 'product-images' and public.is_admin());
drop policy if exists "Admins update product images" on storage.objects;
create policy "Admins update product images" on storage.objects for update to authenticated using (bucket_id = 'product-images' and public.is_admin()) with check (bucket_id = 'product-images' and public.is_admin());
drop policy if exists "Admins delete product images" on storage.objects;
create policy "Admins delete product images" on storage.objects for delete to authenticated using (bucket_id = 'product-images' and public.is_admin());

-- No policy permits public insertion into admin_users. After creating an auth user,
-- an owner adds their UUID in the SQL Editor: insert into public.admin_users(user_id) values ('AUTH-USER-UUID');
