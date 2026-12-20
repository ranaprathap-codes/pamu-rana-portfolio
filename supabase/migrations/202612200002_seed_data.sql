-- Seed data strictly reflecting verified personal information for Pamu Rana Prathap

insert into public.admin_users (email, role)
values ('ranaprathap401@gmail.com', 'admin')
on conflict (email) do nothing;

insert into public.profiles (
  full_name,
  identity_title,
  tagline,
  bio,
  location,
  email,
  github_url,
  linkedin_url,
  leetcode_url,
  education,
  interests
)
select
  'Pamu Rana Prathap',
  'Software Engineer in the Making',
  'B.Tech student at CBIT | Software engineer in the making | Problem solver.',
  'Computer Science and Engineering student passionate about software engineering, problem solving, AI, cloud computing, and building practical technology products.',
  'Hyderabad, India',
  'ranaprathap401@gmail.com',
  'https://github.com/ranaprathap-codes',
  'https://www.linkedin.com/in/ranaprathap-pamu-b00755285',
  'https://leetcode.com/u/Pamu_Ranaprathap/',
  '[
    {
      "institution": "Chaitanya Bharathi Institute of Technology (CBIT), Hyderabad",
      "degree": "B.Tech in Computer Science and Engineering",
      "period": "Ongoing — Expected Graduation 2029",
      "status": "Ongoing",
      "highlight": "Focus on Software Engineering, AI, Cloud Computing, and Core CS"
    },
    {
      "institution": "Polytechnic / Diploma Engineering",
      "degree": "Diploma in Computer Science and Engineering",
      "period": "Completed",
      "status": "Completed",
      "highlight": "Foundational systems programming, databases, and web engineering"
    },
    {
      "institution": "Secondary School Education",
      "degree": "10th Standard",
      "period": "Completed",
      "status": "Completed",
      "highlight": "97% score"
    }
  ]'::jsonb,
  array[
    'Software Engineering',
    'Problem Solving & DSA',
    'Artificial Intelligence',
    'Cloud Computing',
    'Practical Product Engineering'
  ]
where not exists (select 1 from public.profiles);

-- Featured Projects (No fabricated URLs or fake metrics)
insert into public.projects (
  title,
  slug,
  summary,
  overview,
  problem,
  solution,
  features,
  tech_stack,
  architecture,
  learnings,
  status,
  featured,
  display_order,
  published
)
values
(
  'V-SURAKSHA',
  'v-suraksha',
  'Fintech security awareness and scam intelligence platform built with Next.js, FastAPI, PostgreSQL, Supabase, and AI integration.',
  'V-SURAKSHA is a fintech security awareness and scam intelligence platform designed to help users recognize digital financial fraud patterns, analyze suspicious messages or links, and build practical cyber-hygiene habits.',
  'Digital payment adoption has grown rapidly, alongside increasingly convincing phishing links, impersonation attempts, and social-engineering scams targeting everyday users.',
  'Combines an approachable Next.js web interface with a FastAPI analysis backend, PostgreSQL/Supabase persistence, and AI-assisted classification to break down scam indicators and surface educational guidance.',
  array[
    'Scam pattern & suspicious message analysis workflow',
    'Fintech safety awareness guides and structured risk breakdowns',
    'FastAPI service layer paired with PostgreSQL and Supabase',
    'AI-assisted reasoning for contextual fraud indicators'
  ],
  array['Next.js', 'JavaScript', 'FastAPI', 'PostgreSQL', 'Supabase', 'AI Integration'],
  'Split frontend-backend architecture: Next.js client and web layer communicating with Python FastAPI services for intelligence workflows, backed by Supabase PostgreSQL for structured data storage.',
  'Designing clean boundaries between a Next.js UI and a Python FastAPI service while keeping security awareness explanations clear and non-alarmist.',
  'in_development',
  true,
  1,
  true
),
(
  'ClientLoop',
  'clientloop',
  'AI-assisted client feedback and support workflow platform that converts conversations and feedback into actionable tasks and tickets.',
  'ClientLoop bridges the gap between unstructured client conversations and organized engineering or support execution by turning raw feedback into structured, trackable tickets.',
  'Teams often lose valuable bug reports, feature requests, and client context inside scattered chat threads and emails, slowing down triage and follow-through.',
  'Uses AI-assisted parsing and workflow automation to extract intent, summarize context, and convert incoming client messages into clear, prioritized tasks and support tickets.',
  array[
    'Conversation-to-ticket extraction with structured summaries',
    'Actionable task triage and workflow status tracking',
    'Organized client feedback pipeline for engineering teams'
  ],
  array['Next.js', 'TypeScript', 'Supabase', 'PostgreSQL', 'AI Integration'],
  'Structured web application backed by relational ticket and feedback tables in PostgreSQL/Supabase with AI-driven extraction pipelines.',
  'Modeling human-in-the-loop review flows so AI-generated tasks remain accurate, editable, and accountable inside real support workflows.',
  'in_development',
  true,
  2,
  true
)
on conflict (slug) do nothing;

-- Skills (Strictly matching stated skills)
insert into public.skills (name, category, proficiency, description, icon, featured, display_order)
values
  ('C', 'Languages', 85, 'Procedural systems programming, pointers, memory fundamentals, and algorithmic foundations.', 'terminal', true, 1),
  ('C++', 'Languages', 88, 'STL, object-oriented design, and competitive/DSA problem solving.', 'cpu', true, 2),
  ('Java', 'Languages', 84, 'Object-oriented architecture and core computer science implementations.', 'coffee', true, 3),
  ('Python', 'Languages', 90, 'Backend APIs with FastAPI/Flask, scripting, automation, and AI integration.', 'code-2', true, 4),
  ('JavaScript', 'Languages', 88, 'Modern ES+ web applications, asynchronous programming, and full-stack tooling.', 'braces', true, 5),
  ('PHP', 'Languages', 75, 'Server-side web scripting and relational database-driven applications.', 'server', false, 6),
  ('HTML', 'Frontend', 92, 'Semantic markup, accessibility structure, and SEO-friendly document architecture.', 'layout', true, 7),
  ('CSS', 'Frontend', 88, 'Responsive layouts, Grid/Flexbox, motion choreography, and visual systems.', 'palette', true, 8),
  ('React', 'Frontend', 88, 'Component architecture, state management, hooks, and interactive UI engineering.', 'atom', true, 9),
  ('Next.js', 'Frontend', 88, 'App Router, server/client boundaries, full-stack routing, and production web apps.', 'globe', true, 10),
  ('FastAPI', 'Backend', 85, 'Typed Python REST APIs, Pydantic validation, and AI backend services.', 'zap', true, 11),
  ('Flask', 'Backend', 80, 'Lightweight Python web services and rapid backend prototyping.', 'flame', false, 12),
  ('SQL', 'Databases', 86, 'Relational schema design, joins, indexing, and analytical queries.', 'database', true, 13),
  ('PostgreSQL', 'Databases', 85, 'Production relational modeling, constraints, triggers, and row-level security.', 'hard-drive', true, 14),
  ('SQLite', 'Databases', 82, 'Embedded relational persistence for local tools and lightweight services.', 'layers', false, 15),
  ('Supabase', 'Databases', 86, 'Auth, PostgreSQL, Row Level Security, and cloud storage integration.', 'shield-check', true, 16),
  ('AWS', 'Cloud & DevOps', 76, 'Cloud infrastructure fundamentals, compute, and deployment architecture.', 'cloud', true, 17),
  ('Docker', 'Cloud & DevOps', 78, 'Containerized development environments and reproducible service packaging.', 'box', true, 18),
  ('Git', 'Cloud & DevOps', 88, 'Version control workflows, branching, and collaborative history management.', 'git-branch', true, 19),
  ('GitHub', 'Cloud & DevOps', 88, 'Repository workflows, pull requests, and CI/CD deployment integration.', 'github', true, 20),
  ('AI Integration', 'AI & Core CS', 84, 'Practical LLM workflows, structured extraction, and intelligent product features.', 'sparkles', true, 21),
  ('DSA', 'AI & Core CS', 86, 'Data structures, algorithms, complexity analysis, and structured problem solving.', 'network', true, 22),
  ('Core Computer Science', 'AI & Core CS', 85, 'Operating systems, DBMS, computer networks, and OOP principles.', 'book-open', true, 23)
on conflict (name) do nothing;

-- Initial Engineering Blog Articles (Editable & replaceable via CMS)
insert into public.blog_posts (
  title,
  slug,
  excerpt,
  content,
  category,
  tags,
  reading_time_minutes,
  featured,
  published,
  published_at
)
values
(
  'Designing V-SURAKSHA: Bridging Next.js Interfaces with FastAPI Intelligence',
  'designing-v-suraksha-nextjs-fastapi',
  'Architectural notes on separating a modern Next.js web experience from Python FastAPI analysis workflows while keeping data consistent in PostgreSQL.',
  E'## Why Split the Web Layer and Intelligence Service?\n\nWhile building **V-SURAKSHA**, one of the earliest architectural choices was keeping user-facing web flows in **Next.js** while isolating scam-pattern analysis and AI workflows inside **FastAPI**.\n\n### Clear Responsibility Boundaries\n\n1. **Next.js** handles responsive UI rendering, awareness guides, and fast user interactions.\n2. **FastAPI** provides typed request validation via Pydantic and clean endpoints for Python-native AI tooling.\n3. **PostgreSQL & Supabase** act as the shared source of truth for structured records and security rules.\n\n```python\nfrom pydantic import BaseModel\n\nclass SignalInput(BaseModel):\n    channel: str\n    message_text: str\n```\n\n### Key Takeaway\n\nKeeping the service boundary explicit makes it far easier to iterate on detection heuristics without coupling UI deployments to backend model changes.',
  'Projects',
  array['Next.js', 'FastAPI', 'PostgreSQL', 'Architecture'],
  4,
  true,
  true,
  now() - interval '5 days'
),
(
  'Turning Unstructured Conversations into Structured Tickets in ClientLoop',
  'unstructured-conversations-to-tickets-clientloop',
  'Notes on schema design, human-in-the-loop validation, and avoiding brittle automation when converting client feedback into actionable tasks.',
  E'## The Problem with Raw Feedback\n\nClient conversations rarely arrive in neat issue templates. A single message might contain a bug symptom, a priority hint, and a feature request all in one paragraph.\n\n### Designing for Human Review\n\nInstead of blindly auto-creating final engineering tasks, **ClientLoop** treats AI extraction as a structured proposal step:\n\n- Extract candidate title, category, and action items.\n- Preserve the original conversation snippet alongside the ticket.\n- Let the team review and confirm before committing to the sprint queue.\n\n```ts\nexport interface ExtractedTask {\n  title: string;\n  priority: \"low\" | \"medium\" | \"high\";\n  sourceSummary: string;\n}\n```\n\nGood workflow software respects human judgment while eliminating repetitive formatting work.',
  'AI',
  array['AI Integration', 'ClientLoop', 'Workflow', 'TypeScript'],
  3,
  true,
  true,
  now() - interval '2 days'
),
(
  'From Diploma Foundations to B.Tech CSE: Why Core CS Still Matters',
  'diploma-foundations-to-btech-core-cs',
  'Reflections on how C, C++, DBMS, and Data Structures compound when learning modern cloud and web stacks.',
  E'## Frameworks Change, Fundamentals Compound\n\nMoving from a **Diploma in CSE** into **B.Tech CSE at CBIT** reinforces a pattern I see in every project: frameworks evolve quickly, but understanding memory, relational modeling, and algorithmic trade-offs stays relevant everywhere.\n\n### Where Core CS Shows Up Daily\n\n- **DBMS & SQL**: Understanding normalization and indexes prevents slow queries before caching is even needed.\n- **DSA**: Helps decompose ambiguous product problems into clean, predictable state transitions.\n- **OS & Networks**: Makes debugging containers, HTTP latency, and cloud deployments much less mysterious.\n\nBuilding practical products while sharpening fundamentals is the balance I aim to keep every semester.',
  'Learning and Problem Solving',
  array['DSA', 'Core CS', 'PostgreSQL', 'Engineering'],
  3,
  false,
  true,
  now() - interval '1 day'
)
on conflict (slug) do nothing;

-- Initial Personal Diary Entries (Vintage Newspaper Chronicle — Editable in CMS)
insert into public.diary_entries (
  title,
  slug,
  entry_date,
  excerpt,
  content,
  mood,
  tags,
  published
)
values
(
  'First Press of the Personal Chronicle',
  'first-press-of-the-personal-chronicle',
  '2026-12-20',
  'Why I wanted a quiet newsprint corner alongside an engineering portfolio — a place for observations, milestones, and honest reflections.',
  E'Most developer websites show only finished headlines: clean cards, neatly arranged badges, and polished summaries. Yet the real journey happens in the margins between late-night debugging sessions, early morning commutes to CBIT, and small moments of clarity after staring at a problem for hours.\n\nI built this Personal Chronicle with an older editorial feel on purpose. The engineering log is where systems, code, and architecture live. Here, the pace slows down. It is a notebook printed like a morning paper—dedicated to thoughts worth remembering as I grow from student to software engineer.',
  'Reflective',
  array['Beginnings', 'CBIT', 'Journal'],
  true
),
(
  'Notes Between Classes and Shipping Code',
  'notes-between-classes-and-shipping-code',
  '2026-12-14',
  'Balancing B.Tech coursework in Hyderabad with building practical software products from scratch.',
  E'There is a distinct energy in Hyderabad when the afternoon lectures wrap up and evening project work begins. Coming from a Diploma in CSE into B.Tech at CBIT has taught me to appreciate both structured theory and hands-on building.\n\nWhen a concept from DBMS or operating systems clicks right in the middle of debugging a real Next.js or FastAPI route, education stops feeling abstract. That bridge—between classroom fundamentals and real products people can actually use—is what keeps me curious every day.',
  'Focused',
  array['Hyderabad', 'Learning', 'Engineering'],
  true
)
on conflict (slug) do nothing;
