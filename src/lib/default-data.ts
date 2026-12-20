import type { BlogPost, DiaryEntry, Profile, Project, Skill } from '@/types/database';

export const DEFAULT_PROFILE: Profile = {
  id: '00000000-0000-0000-0000-000000000001',
  full_name: 'Pamu Rana Prathap',
  identity_title: 'Software Engineer in the Making',
  tagline: 'B.Tech student at CBIT | Software engineer in the making | Problem solver.',
  bio: 'Computer Science and Engineering student passionate about software engineering, problem solving, AI, cloud computing, and building practical technology products.',
  location: 'Hyderabad, India',
  email: 'ranaprathap401@gmail.com',
  github_url: 'https://github.com/ranaprathap-codes',
  linkedin_url: 'https://www.linkedin.com/in/ranaprathap-pamu-b00755285',
  leetcode_url: 'https://leetcode.com/u/Pamu_Ranaprathap/',
  avatar_url: null,
  resume_url: null,
  education: [
    {
      institution: 'Chaitanya Bharathi Institute of Technology (CBIT), Hyderabad',
      degree: 'B.Tech in Computer Science and Engineering',
      period: 'Ongoing — Expected Graduation 2029',
      status: 'Ongoing',
      highlight: 'Focus on Software Engineering, AI, Cloud Computing, and Core CS',
    },
    {
      institution: 'Polytechnic / Diploma Engineering',
      degree: 'Diploma in Computer Science and Engineering',
      period: 'Completed',
      status: 'Completed',
      highlight: 'Foundational systems programming, databases, and web engineering',
    },
    {
      institution: 'Secondary School Education',
      degree: '10th Standard',
      period: 'Completed',
      status: 'Completed',
      highlight: '97% score',
    },
  ],
  interests: [
    'Software Engineering',
    'Problem Solving & DSA',
    'Artificial Intelligence',
    'Cloud Computing',
    'Practical Product Engineering',
  ],
  updated_at: '2026-12-20T00:00:00.000Z',
};

export const DEFAULT_PROJECTS: Project[] = [
  {
    id: '00000000-0000-0000-0000-000000000101',
    title: 'V-SURAKSHA',
    slug: 'v-suraksha',
    summary:
      'Fintech security awareness and scam intelligence platform built with Next.js, FastAPI, PostgreSQL, Supabase, and AI integration.',
    overview:
      'V-SURAKSHA is a fintech security awareness and scam intelligence platform designed to help users recognize digital financial fraud patterns, analyze suspicious messages or links, and build practical cyber-hygiene habits.',
    problem:
      'Digital payment adoption has grown rapidly, alongside increasingly convincing phishing links, impersonation attempts, and social-engineering scams targeting everyday users.',
    solution:
      'Combines an approachable Next.js web interface with a FastAPI analysis backend, PostgreSQL/Supabase persistence, and AI-assisted classification to break down scam indicators and surface educational guidance.',
    features: [
      'Scam pattern & suspicious message analysis workflow',
      'Fintech safety awareness guides and structured risk breakdowns',
      'FastAPI service layer paired with PostgreSQL and Supabase',
      'AI-assisted reasoning for contextual fraud indicators',
    ],
    tech_stack: ['Next.js', 'JavaScript', 'FastAPI', 'PostgreSQL', 'Supabase', 'AI Integration'],
    architecture:
      'Split frontend-backend architecture: Next.js client and web layer communicating with Python FastAPI services for intelligence workflows, backed by Supabase PostgreSQL for structured data storage.',
    learnings:
      'Designing clean boundaries between a Next.js UI and a Python FastAPI service while keeping security awareness explanations clear and non-alarmist.',
    status: 'in_development',
    cover_image: null,
    screenshots: [],
    github_url: null,
    live_url: null,
    featured: true,
    display_order: 1,
    published: true,
    created_at: '2026-12-01T00:00:00.000Z',
    updated_at: '2026-12-20T00:00:00.000Z',
  },
  {
    id: '00000000-0000-0000-0000-000000000102',
    title: 'ClientLoop',
    slug: 'clientloop',
    summary:
      'AI-assisted client feedback and support workflow platform that converts conversations and feedback into actionable tasks and tickets.',
    overview:
      'ClientLoop bridges the gap between unstructured client conversations and organized engineering or support execution by turning raw feedback into structured, trackable tickets.',
    problem:
      'Teams often lose valuable bug reports, feature requests, and client context inside scattered chat threads and emails, slowing down triage and follow-through.',
    solution:
      'Uses AI-assisted parsing and workflow automation to extract intent, summarize context, and convert incoming client messages into clear, prioritized tasks and support tickets.',
    features: [
      'Conversation-to-ticket extraction with structured summaries',
      'Actionable task triage and workflow status tracking',
      'Organized client feedback pipeline for engineering teams',
    ],
    tech_stack: ['Next.js', 'TypeScript', 'Supabase', 'PostgreSQL', 'AI Integration'],
    architecture:
      'Structured web application backed by relational ticket and feedback tables in PostgreSQL/Supabase with AI-driven extraction pipelines.',
    learnings:
      'Modeling human-in-the-loop review flows so AI-generated tasks remain accurate, editable, and accountable inside real support workflows.',
    status: 'in_development',
    cover_image: null,
    screenshots: [],
    github_url: null,
    live_url: null,
    featured: true,
    display_order: 2,
    published: true,
    created_at: '2026-12-10T00:00:00.000Z',
    updated_at: '2026-12-20T00:00:00.000Z',
  },
];

export const DEFAULT_SKILLS: Skill[] = [
  { id: 's-1', name: 'C', category: 'Languages', proficiency: 85, description: 'Procedural systems programming, pointers, memory fundamentals, and algorithmic foundations.', icon: 'terminal', featured: true, display_order: 1, created_at: '2026-12-20T00:00:00.000Z', updated_at: '2026-12-20T00:00:00.000Z' },
  { id: 's-2', name: 'C++', category: 'Languages', proficiency: 88, description: 'STL, object-oriented design, and competitive/DSA problem solving.', icon: 'cpu', featured: true, display_order: 2, created_at: '2026-12-20T00:00:00.000Z', updated_at: '2026-12-20T00:00:00.000Z' },
  { id: 's-3', name: 'Java', category: 'Languages', proficiency: 84, description: 'Object-oriented architecture and core computer science implementations.', icon: 'coffee', featured: true, display_order: 3, created_at: '2026-12-20T00:00:00.000Z', updated_at: '2026-12-20T00:00:00.000Z' },
  { id: 's-4', name: 'Python', category: 'Languages', proficiency: 90, description: 'Backend APIs with FastAPI/Flask, scripting, automation, and AI integration.', icon: 'code-2', featured: true, display_order: 4, created_at: '2026-12-20T00:00:00.000Z', updated_at: '2026-12-20T00:00:00.000Z' },
  { id: 's-5', name: 'JavaScript', category: 'Languages', proficiency: 88, description: 'Modern ES+ web applications, asynchronous programming, and full-stack tooling.', icon: 'braces', featured: true, display_order: 5, created_at: '2026-12-20T00:00:00.000Z', updated_at: '2026-12-20T00:00:00.000Z' },
  { id: 's-6', name: 'PHP', category: 'Languages', proficiency: 75, description: 'Server-side web scripting and relational database-driven applications.', icon: 'server', featured: false, display_order: 6, created_at: '2026-12-20T00:00:00.000Z', updated_at: '2026-12-20T00:00:00.000Z' },
  { id: 's-7', name: 'HTML', category: 'Frontend', proficiency: 92, description: 'Semantic markup, accessibility structure, and SEO-friendly document architecture.', icon: 'layout', featured: true, display_order: 7, created_at: '2026-12-20T00:00:00.000Z', updated_at: '2026-12-20T00:00:00.000Z' },
  { id: 's-8', name: 'CSS', category: 'Frontend', proficiency: 88, description: 'Responsive layouts, Grid/Flexbox, motion choreography, and visual systems.', icon: 'palette', featured: true, display_order: 8, created_at: '2026-12-20T00:00:00.000Z', updated_at: '2026-12-20T00:00:00.000Z' },
  { id: 's-9', name: 'React', category: 'Frontend', proficiency: 88, description: 'Component architecture, state management, hooks, and interactive UI engineering.', icon: 'atom', featured: true, display_order: 9, created_at: '2026-12-20T00:00:00.000Z', updated_at: '2026-12-20T00:00:00.000Z' },
  { id: 's-10', name: 'Next.js', category: 'Frontend', proficiency: 88, description: 'App Router, server/client boundaries, full-stack routing, and production web apps.', icon: 'globe', featured: true, display_order: 10, created_at: '2026-12-20T00:00:00.000Z', updated_at: '2026-12-20T00:00:00.000Z' },
  { id: 's-11', name: 'FastAPI', category: 'Backend', proficiency: 85, description: 'Typed Python REST APIs, Pydantic validation, and AI backend services.', icon: 'zap', featured: true, display_order: 11, created_at: '2026-12-20T00:00:00.000Z', updated_at: '2026-12-20T00:00:00.000Z' },
  { id: 's-12', name: 'Flask', category: 'Backend', proficiency: 80, description: 'Lightweight Python web services and rapid backend prototyping.', icon: 'flame', featured: false, display_order: 12, created_at: '2026-12-20T00:00:00.000Z', updated_at: '2026-12-20T00:00:00.000Z' },
  { id: 's-13', name: 'SQL', category: 'Databases', proficiency: 86, description: 'Relational schema design, joins, indexing, and analytical queries.', icon: 'database', featured: true, display_order: 13, created_at: '2026-12-20T00:00:00.000Z', updated_at: '2026-12-20T00:00:00.000Z' },
  { id: 's-14', name: 'PostgreSQL', category: 'Databases', proficiency: 85, description: 'Production relational modeling, constraints, triggers, and row-level security.', icon: 'hard-drive', featured: true, display_order: 14, created_at: '2026-12-20T00:00:00.000Z', updated_at: '2026-12-20T00:00:00.000Z' },
  { id: 's-15', name: 'SQLite', category: 'Databases', proficiency: 82, description: 'Embedded relational persistence for local tools and lightweight services.', icon: 'layers', featured: false, display_order: 15, created_at: '2026-12-20T00:00:00.000Z', updated_at: '2026-12-20T00:00:00.000Z' },
  { id: 's-16', name: 'Supabase', category: 'Databases', proficiency: 86, description: 'Auth, PostgreSQL, Row Level Security, and cloud storage integration.', icon: 'shield-check', featured: true, display_order: 16, created_at: '2026-12-20T00:00:00.000Z', updated_at: '2026-12-20T00:00:00.000Z' },
  { id: 's-17', name: 'AWS', category: 'Cloud & DevOps', proficiency: 76, description: 'Cloud infrastructure fundamentals, compute, and deployment architecture.', icon: 'cloud', featured: true, display_order: 17, created_at: '2026-12-20T00:00:00.000Z', updated_at: '2026-12-20T00:00:00.000Z' },
  { id: 's-18', name: 'Docker', category: 'Cloud & DevOps', proficiency: 78, description: 'Containerized development environments and reproducible service packaging.', icon: 'box', featured: true, display_order: 18, created_at: '2026-12-20T00:00:00.000Z', updated_at: '2026-12-20T00:00:00.000Z' },
  { id: 's-19', name: 'Git', category: 'Cloud & DevOps', proficiency: 88, description: 'Version control workflows, branching, and collaborative history management.', icon: 'git-branch', featured: true, display_order: 19, created_at: '2026-12-20T00:00:00.000Z', updated_at: '2026-12-20T00:00:00.000Z' },
  { id: 's-20', name: 'GitHub', category: 'Cloud & DevOps', proficiency: 88, description: 'Repository workflows, pull requests, and CI/CD deployment integration.', icon: 'github', featured: true, display_order: 20, created_at: '2026-12-20T00:00:00.000Z', updated_at: '2026-12-20T00:00:00.000Z' },
  { id: 's-21', name: 'AI Integration', category: 'AI & Core CS', proficiency: 84, description: 'Practical LLM workflows, structured extraction, and intelligent product features.', icon: 'sparkles', featured: true, display_order: 21, created_at: '2026-12-20T00:00:00.000Z', updated_at: '2026-12-20T00:00:00.000Z' },
  { id: 's-22', name: 'DSA', category: 'AI & Core CS', proficiency: 86, description: 'Data structures, algorithms, complexity analysis, and structured problem solving.', icon: 'network', featured: true, display_order: 22, created_at: '2026-12-20T00:00:00.000Z', updated_at: '2026-12-20T00:00:00.000Z' },
  { id: 's-23', name: 'Core Computer Science', category: 'AI & Core CS', proficiency: 85, description: 'Operating systems, DBMS, computer networks, and OOP principles.', icon: 'book-open', featured: true, display_order: 23, created_at: '2026-12-20T00:00:00.000Z', updated_at: '2026-12-20T00:00:00.000Z' },
];

export const DEFAULT_BLOG_POSTS: BlogPost[] = [
  {
    id: '00000000-0000-0000-0000-000000000201',
    title: 'Designing V-SURAKSHA: Bridging Next.js Interfaces with FastAPI Intelligence',
    slug: 'designing-v-suraksha-nextjs-fastapi',
    excerpt:
      'Architectural notes on separating a modern Next.js web experience from Python FastAPI analysis workflows while keeping data consistent in PostgreSQL.',
    content: `## Why Split the Web Layer and Intelligence Service?

While building **V-SURAKSHA**, one of the earliest architectural choices was keeping user-facing web flows in **Next.js** while isolating scam-pattern analysis and AI workflows inside **FastAPI**.

### Clear Responsibility Boundaries

1. **Next.js** handles responsive UI rendering, awareness guides, and fast user interactions.
2. **FastAPI** provides typed request validation via Pydantic and clean endpoints for Python-native AI tooling.
3. **PostgreSQL & Supabase** act as the shared source of truth for structured records and security rules.

\`\`\`python
from pydantic import BaseModel

class SignalInput(BaseModel):
    channel: str
    message_text: str
\`\`\`

### Key Takeaway

Keeping the service boundary explicit makes it far easier to iterate on detection heuristics without coupling UI deployments to backend model changes.`,
    category: 'Projects',
    tags: ['Next.js', 'FastAPI', 'PostgreSQL', 'Architecture'],
    cover_image: null,
    reading_time_minutes: 4,
    featured: true,
    published: true,
    published_at: '2026-12-15T10:00:00.000Z',
    created_at: '2026-12-15T10:00:00.000Z',
    updated_at: '2026-12-15T10:00:00.000Z',
  },
  {
    id: '00000000-0000-0000-0000-000000000202',
    title: 'Turning Unstructured Conversations into Structured Tickets in ClientLoop',
    slug: 'unstructured-conversations-to-tickets-clientloop',
    excerpt:
      'Notes on schema design, human-in-the-loop validation, and avoiding brittle automation when converting client feedback into actionable tasks.',
    content: `## The Problem with Raw Feedback

Client conversations rarely arrive in neat issue templates. A single message might contain a bug symptom, a priority hint, and a feature request all in one paragraph.

### Designing for Human Review

Instead of blindly auto-creating final engineering tasks, **ClientLoop** treats AI extraction as a structured proposal step:

- Extract candidate title, category, and action items.
- Preserve the original conversation snippet alongside the ticket.
- Let the team review and confirm before committing to the sprint queue.

\`\`\`ts
export interface ExtractedTask {
  title: string;
  priority: "low" | "medium" | "high";
  sourceSummary: string;
}
\`\`\`

Good workflow software respects human judgment while eliminating repetitive formatting work.`,
    category: 'AI',
    tags: ['AI Integration', 'ClientLoop', 'Workflow', 'TypeScript'],
    cover_image: null,
    reading_time_minutes: 3,
    featured: true,
    published: true,
    published_at: '2026-12-18T10:00:00.000Z',
    created_at: '2026-12-18T10:00:00.000Z',
    updated_at: '2026-12-18T10:00:00.000Z',
  },
  {
    id: '00000000-0000-0000-0000-000000000203',
    title: 'From Diploma Foundations to B.Tech CSE: Why Core CS Still Matters',
    slug: 'diploma-foundations-to-btech-core-cs',
    excerpt:
      'Reflections on how C, C++, DBMS, and Data Structures compound when learning modern cloud and web stacks.',
    content: `## Frameworks Change, Fundamentals Compound

Moving from a **Diploma in CSE** into **B.Tech CSE at CBIT** reinforces a pattern I see in every project: frameworks evolve quickly, but understanding memory, relational modeling, and algorithmic trade-offs stays relevant everywhere.

### Where Core CS Shows Up Daily

- **DBMS & SQL**: Understanding normalization and indexes prevents slow queries before caching is even needed.
- **DSA**: Helps decompose ambiguous product problems into clean, predictable state transitions.
- **OS & Networks**: Makes debugging containers, HTTP latency, and cloud deployments much less mysterious.

Building practical products while sharpening fundamentals is the balance I aim to keep every semester.`,
    category: 'Learning and Problem Solving',
    tags: ['DSA', 'Core CS', 'PostgreSQL', 'Engineering'],
    cover_image: null,
    reading_time_minutes: 3,
    featured: false,
    published: true,
    published_at: '2026-12-19T10:00:00.000Z',
    created_at: '2026-12-19T10:00:00.000Z',
    updated_at: '2026-12-19T10:00:00.000Z',
  },
];

export const DEFAULT_DIARY_ENTRIES: DiaryEntry[] = [
  {
    id: '00000000-0000-0000-0000-000000000301',
    title: 'First Press of the Personal Chronicle',
    slug: 'first-press-of-the-personal-chronicle',
    entry_date: '2026-12-20',
    excerpt:
      'Why I wanted a quiet newsprint corner alongside an engineering portfolio — a place for observations, milestones, and honest reflections.',
    content: `Most developer websites show only finished headlines: clean cards, neatly arranged badges, and polished summaries. Yet the real journey happens in the margins between late-night debugging sessions, early morning commutes to CBIT, and small moments of clarity after staring at a problem for hours.

I built this Personal Chronicle with an older editorial feel on purpose. The engineering log is where systems, code, and architecture live. Here, the pace slows down. It is a notebook printed like a morning paper—dedicated to thoughts worth remembering as I grow from student to software engineer.`,
    mood: 'Reflective',
    cover_image: null,
    images: [],
    tags: ['Beginnings', 'CBIT', 'Journal'],
    published: true,
    created_at: '2026-12-20T00:00:00.000Z',
    updated_at: '2026-12-20T00:00:00.000Z',
  },
  {
    id: '00000000-0000-0000-0000-000000000302',
    title: 'Notes Between Classes and Shipping Code',
    slug: 'notes-between-classes-and-shipping-code',
    entry_date: '2026-12-14',
    excerpt:
      'Balancing B.Tech coursework in Hyderabad with building practical software products from scratch.',
    content: `There is a distinct energy in Hyderabad when the afternoon lectures wrap up and evening project work begins. Coming from a Diploma in CSE into B.Tech at CBIT has taught me to appreciate both structured theory and hands-on building.

When a concept from DBMS or operating systems clicks right in the middle of debugging a real Next.js or FastAPI route, education stops feeling abstract. That bridge—between classroom fundamentals and real products people can actually use—is what keeps me curious every day.`,
    mood: 'Focused',
    cover_image: null,
    images: [],
    tags: ['Hyderabad', 'Learning', 'Engineering'],
    published: true,
    created_at: '2026-12-14T00:00:00.000Z',
    updated_at: '2026-12-14T00:00:00.000Z',
  },
];
