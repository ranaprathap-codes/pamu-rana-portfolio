-- Initial schema for Pamu Rana Prathap Personal Digital Universe
-- Tables: profiles, admin_users, projects, skills, blog_posts, diary_entries, comments, contact_messages, media_assets

create extension if not exists pgcrypto;

-- Shared updated_at trigger function
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- 1. Admin authorization table
create table if not exists public.admin_users (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique references auth.users(id) on delete cascade,
  email text not null unique,
  role text not null default 'admin' check (role in ('admin')),
  created_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;

-- Helper function for RLS policies
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.admin_users au
    where au.user_id = auth.uid()
       or (
         lower(au.email) = lower(coalesce(auth.jwt() ->> 'email', ''))
         and coalesce((auth.jwt() ->> 'email_verified')::boolean, false) = true
       )
  );
$$;

create policy "Admins can view admin_users"
  on public.admin_users for select
  using (public.is_admin());

create policy "Admins can manage admin_users"
  on public.admin_users for all
  using (public.is_admin())
  with check (public.is_admin());

-- 2. Profiles table
create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  identity_title text not null,
  tagline text not null,
  bio text not null,
  location text not null,
  email text not null,
  github_url text,
  linkedin_url text,
  leetcode_url text,
  avatar_url text,
  resume_url text,
  education jsonb not null default '[]'::jsonb,
  interests text[] not null default '{}',
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create trigger set_profiles_updated_at
  before update on public.profiles
  for each row execute function public.handle_updated_at();

create policy "Public can read profiles"
  on public.profiles for select
  using (true);

create policy "Admins can manage profiles"
  on public.profiles for all
  using (public.is_admin())
  with check (public.is_admin());

-- 3. Projects table
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  summary text not null,
  overview text not null,
  problem text not null default '',
  solution text not null default '',
  features text[] not null default '{}',
  tech_stack text[] not null default '{}',
  architecture text not null default '',
  learnings text not null default '',
  status text not null default 'in_development'
    check (status in ('in_development', 'completed', 'archived', 'research')),
  cover_image text,
  screenshots text[] not null default '{}',
  github_url text,
  live_url text,
  featured boolean not null default false,
  display_order integer not null default 0,
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_projects_slug on public.projects(slug);
create index if not exists idx_projects_published_order on public.projects(published, featured desc, display_order asc);

alter table public.projects enable row level security;

create trigger set_projects_updated_at
  before update on public.projects
  for each row execute function public.handle_updated_at();

create policy "Public can read published projects"
  on public.projects for select
  using (published = true or public.is_admin());

create policy "Admins can insert projects"
  on public.projects for insert
  with check (public.is_admin());

create policy "Admins can update projects"
  on public.projects for update
  using (public.is_admin())
  with check (public.is_admin());

create policy "Admins can delete projects"
  on public.projects for delete
  using (public.is_admin());

-- 4. Skills table
create table if not exists public.skills (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  category text not null
    check (category in ('Languages', 'Frontend', 'Backend', 'Databases', 'Cloud & DevOps', 'AI & Core CS')),
  proficiency integer not null default 80 check (proficiency between 1 and 100),
  description text not null default '',
  icon text not null default 'code',
  featured boolean not null default true,
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_skills_category_order on public.skills(category, display_order asc);

alter table public.skills enable row level security;

create trigger set_skills_updated_at
  before update on public.skills
  for each row execute function public.handle_updated_at();

create policy "Public can read skills"
  on public.skills for select
  using (true);

create policy "Admins can manage skills"
  on public.skills for all
  using (public.is_admin())
  with check (public.is_admin());

-- 5. Blog posts table
create table if not exists public.blog_posts (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  excerpt text not null,
  content text not null,
  category text not null
    check (category in (
      'Engineering',
      'AI',
      'Cloud Computing',
      'Software Development',
      'Projects',
      'Learning and Problem Solving'
    )),
  tags text[] not null default '{}',
  cover_image text,
  reading_time_minutes integer not null default 3 check (reading_time_minutes >= 1),
  featured boolean not null default false,
  published boolean not null default false,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_blog_posts_slug on public.blog_posts(slug);
create index if not exists idx_blog_posts_published_at on public.blog_posts(published, published_at desc nulls last, created_at desc);
create index if not exists idx_blog_posts_category on public.blog_posts(category);

alter table public.blog_posts enable row level security;

create trigger set_blog_posts_updated_at
  before update on public.blog_posts
  for each row execute function public.handle_updated_at();

create policy "Public can read published blog posts"
  on public.blog_posts for select
  using (published = true or public.is_admin());

create policy "Admins can insert blog posts"
  on public.blog_posts for insert
  with check (public.is_admin());

create policy "Admins can update blog posts"
  on public.blog_posts for update
  using (public.is_admin())
  with check (public.is_admin());

create policy "Admins can delete blog posts"
  on public.blog_posts for delete
  using (public.is_admin());

-- 6. Diary entries table
create table if not exists public.diary_entries (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  entry_date date not null default current_date,
  excerpt text not null default '',
  content text not null,
  mood text,
  cover_image text,
  images text[] not null default '{}',
  tags text[] not null default '{}',
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_diary_entries_slug on public.diary_entries(slug);
create index if not exists idx_diary_entries_date on public.diary_entries(published, entry_date desc, created_at desc);

alter table public.diary_entries enable row level security;

create trigger set_diary_entries_updated_at
  before update on public.diary_entries
  for each row execute function public.handle_updated_at();

create policy "Public can read published diary entries"
  on public.diary_entries for select
  using (published = true or public.is_admin());

create policy "Admins can insert diary entries"
  on public.diary_entries for insert
  with check (public.is_admin());

create policy "Admins can update diary entries"
  on public.diary_entries for update
  using (public.is_admin())
  with check (public.is_admin());

create policy "Admins can delete diary entries"
  on public.diary_entries for delete
  using (public.is_admin());

-- 7. Comments table (Diary visitor comments — moderated)
create table if not exists public.comments (
  id uuid primary key default gen_random_uuid(),
  diary_entry_id uuid not null references public.diary_entries(id) on delete cascade,
  author_name text not null check (char_length(trim(author_name)) between 2 and 80),
  author_email text,
  content text not null check (char_length(trim(content)) between 3 and 2000),
  approved boolean not null default false,
  ip_hash text,
  created_at timestamptz not null default now()
);

create index if not exists idx_comments_entry_approved on public.comments(diary_entry_id, approved, created_at asc);

alter table public.comments enable row level security;

create policy "Public can read approved comments on published diary entries"
  on public.comments for select
  using (
    public.is_admin()
    or (
      approved = true
      and exists (
        select 1 from public.diary_entries de
        where de.id = diary_entry_id and de.published = true
      )
    )
  );

create policy "Public can submit unapproved comments on published diary entries"
  on public.comments for insert
  with check (
    approved = false
    and exists (
      select 1 from public.diary_entries de
      where de.id = diary_entry_id and de.published = true
    )
  );

create policy "Admins can update comments"
  on public.comments for update
  using (public.is_admin())
  with check (public.is_admin());

create policy "Admins can delete comments"
  on public.comments for delete
  using (public.is_admin());

-- 8. Contact messages table
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) between 2 and 100),
  email text not null check (char_length(trim(email)) between 5 and 200),
  subject text not null check (char_length(trim(subject)) between 2 and 200),
  message text not null check (char_length(trim(message)) between 10 and 5000),
  status text not null default 'unread' check (status in ('unread', 'read', 'archived')),
  ip_hash text,
  created_at timestamptz not null default now()
);

create index if not exists idx_contact_messages_created on public.contact_messages(status, created_at desc);

alter table public.contact_messages enable row level security;

create policy "Public can submit contact messages"
  on public.contact_messages for insert
  with check (status = 'unread');

create policy "Admins can read contact messages"
  on public.contact_messages for select
  using (public.is_admin());

create policy "Admins can update contact messages"
  on public.contact_messages for update
  using (public.is_admin())
  with check (public.is_admin());

create policy "Admins can delete contact messages"
  on public.contact_messages for delete
  using (public.is_admin());

-- 9. Media assets table
create table if not exists public.media_assets (
  id uuid primary key default gen_random_uuid(),
  file_name text not null,
  storage_path text not null unique,
  public_url text not null,
  mime_type text not null,
  size_bytes bigint not null check (size_bytes >= 0),
  alt_text text not null default '',
  folder text not null default 'general',
  uploaded_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists idx_media_assets_created on public.media_assets(folder, created_at desc);

alter table public.media_assets enable row level security;

create policy "Public can view media metadata"
  on public.media_assets for select
  using (true);

create policy "Admins can manage media assets"
  on public.media_assets for all
  using (public.is_admin())
  with check (public.is_admin());

-- 10. Supabase Storage bucket & RLS policies
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'portfolio-media',
  'portfolio-media',
  true,
  10485760,
  array['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/gif', 'image/svg+xml']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

create policy "Public can view portfolio media objects"
  on storage.objects for select
  using (bucket_id = 'portfolio-media');

create policy "Admins can upload portfolio media objects"
  on storage.objects for insert
  with check (bucket_id = 'portfolio-media' and public.is_admin());

create policy "Admins can update portfolio media objects"
  on storage.objects for update
  using (bucket_id = 'portfolio-media' and public.is_admin())
  with check (bucket_id = 'portfolio-media' and public.is_admin());

create policy "Admins can delete portfolio media objects"
  on storage.objects for delete
  using (bucket_id = 'portfolio-media' and public.is_admin());
