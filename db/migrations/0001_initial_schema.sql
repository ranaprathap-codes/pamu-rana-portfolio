-- Initial PostgreSQL schema for Neon + Better Auth + Vercel Blob
-- Includes Better Auth core tables and Personal Digital Universe CMS tables

create extension if not exists pgcrypto;

-- Better Auth core tables
create table if not exists "user" (
  id text primary key,
  name text not null,
  email text not null unique,
  "emailVerified" boolean not null default false,
  image text,
  "createdAt" timestamptz not null default now(),
  "updatedAt" timestamptz not null default now()
);

create table if not exists "session" (
  id text primary key,
  "expiresAt" timestamptz not null,
  token text not null unique,
  "createdAt" timestamptz not null default now(),
  "updatedAt" timestamptz not null default now(),
  "ipAddress" text,
  "userAgent" text,
  "userId" text not null references "user"(id) on delete cascade
);

create table if not exists "account" (
  id text primary key,
  "accountId" text not null,
  "providerId" text not null,
  "userId" text not null references "user"(id) on delete cascade,
  "accessToken" text,
  "refreshToken" text,
  "idToken" text,
  "accessTokenExpiresAt" timestamptz,
  "refreshTokenExpiresAt" timestamptz,
  scope text,
  password text,
  "createdAt" timestamptz not null default now(),
  "updatedAt" timestamptz not null default now()
);

create table if not exists "verification" (
  id text primary key,
  identifier text not null,
  value text not null,
  "expiresAt" timestamptz not null,
  "createdAt" timestamptz not null default now(),
  "updatedAt" timestamptz not null default now()
);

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
  user_id text unique references "user"(id) on delete set null,
  email text not null unique,
  role text not null default 'admin' check (role in ('admin')),
  created_at timestamptz not null default now()
);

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

drop trigger if exists set_profiles_updated_at on public.profiles;
create trigger set_profiles_updated_at
  before update on public.profiles
  for each row execute function public.handle_updated_at();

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

drop trigger if exists set_projects_updated_at on public.projects;
create trigger set_projects_updated_at
  before update on public.projects
  for each row execute function public.handle_updated_at();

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

drop trigger if exists set_skills_updated_at on public.skills;
create trigger set_skills_updated_at
  before update on public.skills
  for each row execute function public.handle_updated_at();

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

drop trigger if exists set_blog_posts_updated_at on public.blog_posts;
create trigger set_blog_posts_updated_at
  before update on public.blog_posts
  for each row execute function public.handle_updated_at();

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

drop trigger if exists set_diary_entries_updated_at on public.diary_entries;
create trigger set_diary_entries_updated_at
  before update on public.diary_entries
  for each row execute function public.handle_updated_at();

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

-- 9. Media assets table (Vercel Blob tracked objects)
create table if not exists public.media_assets (
  id uuid primary key default gen_random_uuid(),
  file_name text not null,
  storage_path text not null unique,
  public_url text not null,
  mime_type text not null,
  size_bytes bigint not null check (size_bytes >= 0),
  alt_text text not null default '',
  folder text not null default 'general',
  uploaded_by text references "user"(id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists idx_media_assets_created on public.media_assets(folder, created_at desc);
