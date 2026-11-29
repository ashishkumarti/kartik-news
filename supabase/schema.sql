create extension if not exists pgcrypto;
create table if not exists public.articles (
 id uuid primary key default gen_random_uuid(),
 title text not null,
 slug text not null unique,
 summary text,
 content text,
 category text not null default 'India',
 featured_image text,
 video_url text,
 author text default 'Kartik News',
 status text not null default 'draft' check (status in ('draft','published')),
 published_at timestamptz,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
alter table public.articles add column if not exists source_url text;
create table if not exists public.user_roles (
 user_id uuid primary key references auth.users(id) on delete cascade,
 role text not null check (role in ('admin','editor'))
);
create or replace function public.has_editor_role()
returns boolean language sql stable security definer set search_path=public
as $$ select exists(select 1 from public.user_roles where user_id=auth.uid() and role in ('admin','editor')); $$;
alter table public.articles enable row level security;
alter table public.user_roles enable row level security;
drop policy if exists "Public can read published articles" on public.articles;
create policy "Public can read published articles" on public.articles for select using (status='published' or public.has_editor_role());
drop policy if exists "Editors insert articles" on public.articles;
create policy "Editors insert articles" on public.articles for insert with check (public.has_editor_role());
drop policy if exists "Editors update articles" on public.articles;
create policy "Editors update articles" on public.articles for update using (public.has_editor_role()) with check (public.has_editor_role());
drop policy if exists "Editors delete articles" on public.articles;
create policy "Editors delete articles" on public.articles for delete using (public.has_editor_role());
drop policy if exists "Users read own role" on public.user_roles;
create policy "Users read own role" on public.user_roles for select using (user_id=auth.uid());
insert into storage.buckets(id,name,public) values ('news-media','news-media',true) on conflict(id) do nothing;
drop policy if exists "Public can view news media" on storage.objects;
create policy "Public can view news media" on storage.objects for select using (bucket_id='news-media');
drop policy if exists "Editors upload news media" on storage.objects;
create policy "Editors upload news media" on storage.objects for insert with check (bucket_id='news-media' and public.has_editor_role());
drop policy if exists "Editors update news media" on storage.objects;
create policy "Editors update news media" on storage.objects for update using (bucket_id='news-media' and public.has_editor_role());
drop policy if exists "Editors delete news media" on storage.objects;
create policy "Editors delete news media" on storage.objects for delete using (bucket_id='news-media' and public.has_editor_role());
