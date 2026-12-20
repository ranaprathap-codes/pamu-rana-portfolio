# PR — Personal Digital Universe

Personal portfolio, 3D creative developer showcase, engineering blog, vintage editorial diary, and private Supabase-backed CMS for **Pamu Rana Prathap**.

## Tech Stack
- **Frontend**: Next.js App Router (`16.5`), React `19`, TypeScript, Tailwind CSS v4
- **3D & Motion**: Three.js, React Three Fiber, Drei, GSAP + ScrollTrigger, Framer Motion, Lenis
- **Backend**: Supabase (PostgreSQL, Auth, Storage, Row Level Security)
- **Content & Validation**: React Hook Form, Zod, React Markdown, remark-gfm, Shiki, Lucide React, Sonner
- **Hosting & Telemetry**: Vercel, `@vercel/analytics`, `@vercel/speed-insights`

## Routes
- `/` — Cinematic 3D Hero & Scroll-Driven Storytelling Homepage
- `/about` — Biography, Academic Timeline (CBIT Hyderabad, Diploma in CSE, 10th), and Skills Matrix
- `/projects` & `/projects/[slug]` — Product Case Studies (`V-SURAKSHA`, `ClientLoop`, and CMS projects)
- `/blog` & `/blog/[slug]` + `/rss.xml` — The Engineering Log (Shiki code highlighting, TOC, categories, tags, search, pagination)
- `/diary` & `/diary/[slug]` — The Rana Chronicle (Vintage editorial newspaper aesthetic + moderated reader comments)
- `/contact` — Validated contact form & direct links (Email, GitHub, LinkedIn, LeetCode)
- `/admin/login` & `/admin` — Server-verified Private CMS (Dashboard, Blog, Diary, Projects, Skills, Media, Profile, Moderation)

## Local Setup
1. Copy `.env.example` to `.env.local` and configure Supabase keys:
   ```bash
   cp .env.example .env.local
   ```
2. Apply Supabase migrations in `supabase/migrations/`:
   - `202612200001_initial_schema.sql`
   - `202612200002_seed_data.sql`
3. Install dependencies and run the development server:
   ```bash
   npm install
   npm run dev
   ```
