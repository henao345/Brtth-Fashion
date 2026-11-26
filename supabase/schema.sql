create table categories(id uuid primary key default gen_random_uuid(), name text not null unique, description text, image_url text, created_at timestamptz default now());
create table products(id uuid primary key default gen_random_uuid(), name text not null, description text, price numeric not null check(price>=0), previous_price numeric, image_url text,
  category_id uuid not null references categories(id) on delete restrict, is_active boolean default true, is_featured boolean default false, created_at timestamptz default now(), updated_at timestamptz default now());
-- Administradoras autorizadas (se agregan a mano, nunca desde el frontend)
create table admins(user_id uuid primary key references auth.users(id) on delete cascade);
create function is_admin() returns boolean language sql security definer stable set search_path=public as
  $$ select exists(select 1 from admins where user_id=auth.uid()) $$;
alter table categories enable row level security; alter table products enable row level security; alter table admins enable row level security;
create policy "cat_read" on categories for select using(true);
create policy "cat_admin" on categories for all using(is_admin()) with check(is_admin());
create policy "prod_read" on products for select using(is_active or is_admin());
create policy "prod_admin" on products for all using(is_admin()) with check(is_admin());
insert into storage.buckets(id,name,public) values('images','images',true);
create policy "img_read" on storage.objects for select using(bucket_id='images');
create policy "img_admin" on storage.objects for all using(bucket_id='images' and is_admin()) with check(bucket_id='images' and is_admin());
