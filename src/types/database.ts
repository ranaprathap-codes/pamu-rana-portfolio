export type ProjectStatus = 'in_development' | 'completed' | 'archived' | 'research';

export type SkillCategory =
  | 'Languages'
  | 'Frontend'
  | 'Backend'
  | 'Databases'
  | 'Cloud & DevOps'
  | 'AI & Core CS';

export type BlogCategory =
  | 'Engineering'
  | 'AI'
  | 'Cloud Computing'
  | 'Software Development'
  | 'Projects'
  | 'Learning and Problem Solving';

export interface EducationItem {
  institution: string;
  degree: string;
  period: string;
  status: string;
  highlight: string;
}

export interface Profile {
  id: string;
  full_name: string;
  identity_title: string;
  tagline: string;
  bio: string;
  location: string;
  email: string;
  github_url: string | null;
  linkedin_url: string | null;
  leetcode_url: string | null;
  avatar_url: string | null;
  resume_url: string | null;
  education: EducationItem[];
  interests: string[];
  updated_at: string;
}

export interface Project {
  id: string;
  title: string;
  slug: string;
  summary: string;
  overview: string;
  problem: string;
  solution: string;
  features: string[];
  tech_stack: string[];
  architecture: string;
  learnings: string;
  status: ProjectStatus;
  cover_image: string | null;
  screenshots: string[];
  github_url: string | null;
  live_url: string | null;
  featured: boolean;
  display_order: number;
  published: boolean;
  created_at: string;
  updated_at: string;
}

export interface Skill {
  id: string;
  name: string;
  category: SkillCategory;
  proficiency: number;
  description: string;
  icon: string;
  featured: boolean;
  display_order: number;
  created_at: string;
  updated_at: string;
}

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  category: BlogCategory;
  tags: string[];
  cover_image: string | null;
  reading_time_minutes: number;
  featured: boolean;
  published: boolean;
  published_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface DiaryEntry {
  id: string;
  title: string;
  slug: string;
  entry_date: string;
  excerpt: string;
  content: string;
  mood: string | null;
  cover_image: string | null;
  images: string[];
  tags: string[];
  published: boolean;
  created_at: string;
  updated_at: string;
}

export interface DiaryComment {
  id: string;
  diary_entry_id: string;
  author_name: string;
  author_email?: string | null;
  content: string;
  approved: boolean;
  created_at: string;
  diary_entries?: {
    title: string;
    slug: string;
  } | null;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: 'unread' | 'read' | 'archived';
  created_at: string;
}

export interface MediaAsset {
  id: string;
  file_name: string;
  storage_path: string;
  public_url: string;
  mime_type: string;
  size_bytes: number;
  alt_text: string;
  folder: string;
  uploaded_by: string | null;
  created_at: string;
}
