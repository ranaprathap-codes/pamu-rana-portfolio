import { z } from 'zod';

export const BLOG_CATEGORIES = [
  'Engineering',
  'AI',
  'Cloud Computing',
  'Software Development',
  'Projects',
  'Learning and Problem Solving',
] as const;

export const SKILL_CATEGORIES = [
  'Languages',
  'Frontend',
  'Backend',
  'Databases',
  'Cloud & DevOps',
  'AI & Core CS',
] as const;

export const PROJECT_STATUSES = [
  'in_development',
  'completed',
  'archived',
  'research',
] as const;

const optionalUrlSchema = z
  .string()
  .trim()
  .optional()
  .nullable()
  .transform((val) => (val && val.length > 0 ? val : null))
  .refine(
    (val) => {
      if (!val) return true;
      try {
        const u = new URL(val);
        return u.protocol === 'https:' || u.protocol === 'http:';
      } catch {
        return false;
      }
    },
    { message: 'Must be a valid http(s) URL' }
  );

export const contactFormSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(100),
  email: z.string().trim().email('Please enter a valid email address').max(200),
  subject: z.string().trim().min(2, 'Subject must be at least 2 characters').max(200),
  message: z.string().trim().min(10, 'Message must be at least 10 characters').max(5000),
  website: z.string().max(0).optional(), // Honeypot field
});

export const diaryCommentSchema = z.object({
  diary_entry_id: z.string().uuid('Invalid diary entry'),
  author_name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80),
  author_email: z
    .string()
    .trim()
    .email('Invalid email')
    .max(200)
    .optional()
    .or(z.literal('')),
  content: z.string().trim().min(3, 'Comment must be at least 3 characters').max(2000),
  company: z.string().max(0).optional(), // Honeypot field
});

export const projectInputSchema = z.object({
  title: z.string().trim().min(2).max(160),
  slug: z.string().trim().min(2).max(160).regex(/^[a-z0-9-]+$/, 'Lowercase letters, numbers, and hyphens only'),
  summary: z.string().trim().min(10).max(500),
  overview: z.string().trim().min(10).max(8000),
  problem: z.string().trim().max(8000).default(''),
  solution: z.string().trim().max(8000).default(''),
  features: z.array(z.string().trim().min(1)).default([]),
  tech_stack: z.array(z.string().trim().min(1)).default([]),
  architecture: z.string().trim().max(8000).default(''),
  learnings: z.string().trim().max(8000).default(''),
  status: z.enum(PROJECT_STATUSES).default('in_development'),
  cover_image: optionalUrlSchema,
  screenshots: z.array(z.string().trim().url()).default([]),
  github_url: optionalUrlSchema,
  live_url: optionalUrlSchema,
  featured: z.boolean().default(false),
  display_order: z.number().int().min(0).max(999).default(0),
  published: z.boolean().default(false),
});

export const blogPostInputSchema = z.object({
  title: z.string().trim().min(3).max(200),
  slug: z.string().trim().min(2).max(200).regex(/^[a-z0-9-]+$/, 'Lowercase letters, numbers, and hyphens only'),
  excerpt: z.string().trim().min(10).max(600),
  content: z.string().trim().min(20).max(100000),
  category: z.enum(BLOG_CATEGORIES),
  tags: z.array(z.string().trim().min(1)).default([]),
  cover_image: optionalUrlSchema,
  reading_time_minutes: z.number().int().min(1).max(120).optional(),
  featured: z.boolean().default(false),
  published: z.boolean().default(false),
});

export const diaryEntryInputSchema = z.object({
  title: z.string().trim().min(2).max(200),
  slug: z.string().trim().min(2).max(200).regex(/^[a-z0-9-]+$/, 'Lowercase letters, numbers, and hyphens only'),
  entry_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD date format'),
  excerpt: z.string().trim().max(600).default(''),
  content: z.string().trim().min(10).max(100000),
  mood: z.string().trim().max(60).optional().nullable(),
  cover_image: optionalUrlSchema,
  images: z.array(z.string().trim().url()).default([]),
  tags: z.array(z.string().trim().min(1)).default([]),
  published: z.boolean().default(false),
});

export const skillInputSchema = z.object({
  name: z.string().trim().min(1).max(80),
  category: z.enum(SKILL_CATEGORIES),
  proficiency: z.number().int().min(1).max(100).default(80),
  description: z.string().trim().max(400).default(''),
  icon: z.string().trim().max(40).default('code'),
  featured: z.boolean().default(true),
  display_order: z.number().int().min(0).max(999).default(0),
});

export const profileInputSchema = z.object({
  full_name: z.string().trim().min(2).max(120),
  identity_title: z.string().trim().min(2).max(160),
  tagline: z.string().trim().min(2).max(240),
  bio: z.string().trim().min(10).max(2000),
  location: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(200),
  github_url: optionalUrlSchema,
  linkedin_url: optionalUrlSchema,
  leetcode_url: optionalUrlSchema,
  avatar_url: optionalUrlSchema,
  resume_url: optionalUrlSchema,
  education: z.array(
    z.object({
      institution: z.string().trim().min(2).max(200),
      degree: z.string().trim().min(2).max(200),
      period: z.string().trim().min(2).max(120),
      status: z.string().trim().min(2).max(60),
      highlight: z.string().trim().max(300),
    })
  ),
  interests: z.array(z.string().trim().min(1)).default([]),
});
