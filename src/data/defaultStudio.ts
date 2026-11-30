import type {
  ExperienceItem,
  HomepageSettings,
  LabExperiment,
  NavigationItem,
  NowEntry,
  PortfolioBootstrap,
  ProfileData,
  Project,
  SiteSettings,
  SkillItem,
} from '../types/portfolio';

export const HERO_IMG = '/src/assets/images/hero_architecture_1795953340136.jpg';
export const AL_HUJJAH_IMG = '/src/assets/images/project_al_hujjah_1795953341241.jpg';
export const BYAMIRAH_IMG = '/src/assets/images/project_byamirah_1795953341155.jpg';
export const VELYRION_IMG = '/src/assets/images/project_velyrion_1795953341839.jpg';
export const MAHAD_IMG = '/src/assets/images/project_mahad_khiyar_1795953342394.jpg';
export const PORTRAIT_IMG = '/src/assets/images/about_portrait_1795953342087.jpg';

const SEED_TIMESTAMP = '2026-01-01T00:00:00.000Z';

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  id: 1,
  site_name: 'ABDULFATAH USMAN',
  tagline:
    'Digital products, interfaces and systems — from the first interaction to the final deployment.',
  default_theme: 'ivory',
  accent_color: '#B85C38',
  seo_title: 'Abdulfatah Usman — Product Engineer & Web Developer',
  seo_description:
    'Personal digital studio of Abdulfatah Usman. Designing and building web products, interfaces, backend APIs, and AI-powered tools.',
  footer_note: 'Designed and built by Abdulfatah Usman. Managed via an integrated studio CMS.',
};

export const DEFAULT_HOMEPAGE_SETTINGS: HomepageSettings = {
  id: 1,
  hero_label: 'PRODUCT ENGINEER / WEB DEVELOPER',
  hero_headline: 'I build things for the web.',
  hero_highlight: 'web',
  hero_subtext:
    'Digital products, interfaces and systems — from the first interaction to the final deployment.',
  primary_cta_label: 'Explore My Work',
  secondary_cta_label: 'Watch Demo',
  hero_image: HERO_IMG,
  demo_video_title: 'Studio Architecture & Product Walkthrough',
  demo_video_notes:
    "An interactive walkthrough of selected builds, design systems, and full-stack architecture across Al-Hujjah, ByAmirah, Velyrion, and Ma'had Khiyar Al-Huffadh.",
  selected_work_title: 'Selected Work',
  capabilities_headline: 'A complete engineering stack.',
  lab_headline: 'Experiments. Ideas. What’s next.',
  contact_cta_headline: 'Let’s build something meaningful.',
  contact_cta_subtext:
    'Available for product engineering collaborations, web application builds, and thoughtful technical conversations.',
  section_order: [
    'hero',
    'selected_work',
    'how_i_build',
    'lab',
    'about',
    'now',
    'contact',
  ],
  section_visibility: {
    hero: true,
    selected_work: true,
    how_i_build: true,
    lab: true,
    about: true,
    now: true,
    contact: true,
  },
};

export const DEFAULT_NAVIGATION: NavigationItem[] = [
  { id: 1, label: 'Home', path: '/', visible: true, sort_order: 1 },
  { id: 2, label: 'Work', path: '/work', visible: true, sort_order: 2 },
  { id: 3, label: 'Lab', path: '/lab', visible: true, sort_order: 3 },
  { id: 4, label: 'About', path: '/about', visible: true, sort_order: 4 },
  { id: 5, label: 'Now', path: '/now', visible: true, sort_order: 5 },
  { id: 6, label: 'Contact', path: '/contact', visible: true, sort_order: 6 },
];

export const DEFAULT_PROFILE: ProfileData = {
  id: 1,
  name: 'Abdulfatah Usman',
  title: 'Product Engineer / Web Developer',
  statement: "I'm interested in what happens when engineering meets good design.",
  bio: 'I am a student developer and aspiring Product Engineer focused on building clear, resilient web products. Rather than separating interface craft from backend systems, I work across the full lifecycle — shaping typography, layout, APIs, database models, and deployment.',
  philosophy:
    'Good software respects the person using it. It avoids visual noise, keeps data models clean, loads quickly on modest connections, and makes complex workflows feel calm and obvious.',
  interests:
    'Frontend architecture, backend API design, PostgreSQL data modeling, UI/UX systems, AI-assisted product workflows, and digital product engineering.',
  direction:
    'Deepening full-stack engineering fundamentals while shipping real web products and exploring practical AI interfaces.',
  profile_image: PORTRAIT_IMG,
  cv_url: '',
  email: 'usmanabdulfatah0730@gmail.com',
  location: 'Remote / Available Worldwide',
  current_focus: 'Building Velyrion & refining full-stack system architecture.',
  availability: 'Open to internships, collaborations, and product builds',
  social_links: {
    github: 'https://github.com',
    linkedin: 'https://linkedin.com',
    x: 'https://x.com',
    website: '',
  },
};

export const DEFAULT_EXPERIENCE: ExperienceItem[] = [
  {
    id: 1,
    year_label: '2024',
    title: 'Started exploring web development.',
    description:
      'Learned the fundamentals of HTML, CSS, JavaScript, responsive layout, and how interfaces translate into working browser experiences.',
    sort_order: 1,
  },
  {
    id: 2,
    year_label: '2025',
    title: 'Built first serious projects.',
    description:
      'Moved into React, TypeScript, Next.js, and backend databases, designing end-to-end platforms with real authentication and structured content.',
    sort_order: 2,
  },
  {
    id: 3,
    year_label: '2026',
    title: 'Product development, AI and full-stack exploration.',
    description:
      'Focusing on complete product engineering — pairing editorial UI craft with Node.js APIs, PostgreSQL, cloud deployment, and practical AI integrations.',
    sort_order: 3,
  },
  {
    id: 4,
    year_label: 'NOW',
    title: 'Building bigger digital products.',
    description:
      'Designing and engineering cohesive digital platforms with custom content management, thoughtful interaction design, and scalable architecture.',
    sort_order: 4,
  },
];

export const DEFAULT_SKILLS: SkillItem[] = [
  { id: 1, name: 'HTML', category: 'INTERFACE', description: 'Semantic document structure and accessible markup.', icon: 'Code', visible: true, sort_order: 1 },
  { id: 2, name: 'CSS', category: 'INTERFACE', description: 'Modern layout systems, responsive grids, and restrained motion.', icon: 'Layout', visible: true, sort_order: 2 },
  { id: 3, name: 'JavaScript', category: 'INTERFACE', description: 'Interactive browser logic and asynchronous workflows.', icon: 'Braces', visible: true, sort_order: 3 },
  { id: 4, name: 'TypeScript', category: 'INTERFACE', description: 'Type-safe interfaces across client and server boundaries.', icon: 'FileCode', visible: true, sort_order: 4 },
  { id: 5, name: 'React', category: 'INTERFACE', description: 'Modular component architecture and predictable state.', icon: 'Component', visible: true, sort_order: 5 },
  { id: 6, name: 'Next.js', category: 'INTERFACE', description: 'Full-stack React routing, rendering, and SEO foundations.', icon: 'Globe', visible: true, sort_order: 6 },
  { id: 7, name: 'Node.js', category: 'BACKEND', description: 'Server-side runtime for APIs, auth, and automation.', icon: 'Server', visible: true, sort_order: 7 },
  { id: 8, name: 'APIs', category: 'BACKEND', description: 'Clean REST endpoints, validation, and structured responses.', icon: 'Webhook', visible: true, sort_order: 8 },
  { id: 9, name: 'Authentication', category: 'BACKEND', description: 'Session security, hashed credentials, and access control.', icon: 'Shield', visible: true, sort_order: 9 },
  { id: 10, name: 'Server-side systems', category: 'BACKEND', description: 'Reliable request handling, uploads, and background logic.', icon: 'Cpu', visible: true, sort_order: 10 },
  { id: 11, name: 'PostgreSQL', category: 'DATA', description: 'Relational schema design, indexing, and integrity.', icon: 'Database', visible: true, sort_order: 11 },
  { id: 12, name: 'Supabase', category: 'DATA', description: 'Managed Postgres, auth workflows, and file storage.', icon: 'Layers', visible: true, sort_order: 12 },
  { id: 13, name: 'Databases', category: 'DATA', description: 'Structured persistence for dynamic CMS and product data.', icon: 'HardDrive', visible: true, sort_order: 13 },
  { id: 14, name: 'Git', category: 'INFRASTRUCTURE', description: 'Clean commit history, branching, and code discipline.', icon: 'GitBranch', visible: true, sort_order: 14 },
  { id: 15, name: 'GitHub', category: 'INFRASTRUCTURE', description: 'Repository workflows, versioning, and collaboration.', icon: 'Github', visible: true, sort_order: 15 },
  { id: 16, name: 'Vercel', category: 'INFRASTRUCTURE', description: 'Fast edge previews and production web deployments.', icon: 'Triangle', visible: true, sort_order: 16 },
  { id: 17, name: 'Cloud deployment', category: 'INFRASTRUCTURE', description: 'Environment secrets, containers, and production readiness.', icon: 'Cloud', visible: true, sort_order: 17 },
  { id: 18, name: 'AI integrations', category: 'AI & EXPLORATION', description: 'Grounding language models in real product workflows.', icon: 'Sparkles', visible: true, sort_order: 18 },
  { id: 19, name: 'Automation', category: 'AI & EXPLORATION', description: 'Reducing repetitive tasks with reliable backend scripts.', icon: 'Workflow', visible: true, sort_order: 19 },
  { id: 20, name: 'Machine learning', category: 'AI & EXPLORATION', description: 'Exploring practical model capabilities and evaluation.', icon: 'Brain', visible: true, sort_order: 20 },
  { id: 21, name: 'Experiments', category: 'AI & EXPLORATION', description: 'Prototyping new interface patterns in the Lab.', icon: 'FlaskConical', visible: true, sort_order: 21 },
  { id: 22, name: 'UI/UX', category: 'DESIGN', description: 'Clear hierarchy, editorial typography, and calm user flows.', icon: 'PenTool', visible: true, sort_order: 22 },
  { id: 23, name: 'Interaction design', category: 'DESIGN', description: 'Intentional transitions and tactile feedback budgets.', icon: 'MousePointer', visible: true, sort_order: 23 },
  { id: 24, name: 'Motion', category: 'DESIGN', description: 'Restrained, GPU-composited transitions that aid clarity.', icon: 'Move', visible: true, sort_order: 24 },
];

export const DEFAULT_PROJECTS: Project[] = [
  {
    id: 1,
    number: '01',
    title: 'Al-Hujjah',
    slug: 'al-hujjah',
    category: 'Learning Platform',
    short_description:
      'A modern Islamic learning platform designed for students and seekers of knowledge.',
    long_description:
      'Al-Hujjah is an editorial learning web application built to organize structured courses, reading paths, and student study progress inside a calm, distraction-free interface.',
    year: '2025',
    duration: 'Editable in CMS',
    status: 'published',
    featured: true,
    sort_order: 1,
    cover_image: AL_HUJJAH_IMG,
    hero_image: AL_HUJJAH_IMG,
    gallery: [AL_HUJJAH_IMG],
    technologies: ['Next.js', 'TypeScript', 'Supabase', 'Tailwind CSS', 'PostgreSQL'],
    live_url: '',
    github_url: '',
    demo_url: '',
    problem:
      'Students and seekers of Islamic knowledge often navigate fragmented resources, outdated PDFs, and cluttered portals that make sustained, structured study difficult.',
    objective:
      'Build a fast, accessible, and well-structured learning platform where curriculum paths, lessons, and personal study progress feel calm and effortless across desktop and mobile.',
    solution:
      'Designed an editorial learning workspace pairing warm, readable typography with structured course modules, authenticated progress tracking, and responsive multi-device layouts.',
    features: [
      { title: 'Structured Courses', description: 'Organized tracks breaking complex subjects into focused lessons.' },
      { title: 'Progress Tracking', description: 'Clear module completion state saved per authenticated learner.' },
      { title: 'Clean Reading Mode', description: 'Editorial typography and generous spacing for long study sessions.' },
      { title: 'Responsive Experience', description: 'Consistent layout across desktop study and mobile review.' },
    ],
    design_process:
      'Started with typography and reading comfort, testing warm ivory surfaces alongside deep forest and obsidian contrast so long-form lessons never fatigue the eye.',
    development_process:
      'Built with Next.js and TypeScript on the frontend, backed by relational database tables in Supabase/PostgreSQL for courses, lessons, and enrollment state.',
    results:
      'Delivered a cohesive full-stack learning prototype demonstrating structured curriculum navigation and responsive UI. (Live deployment metrics placeholder — editable in Admin CMS.)',
    lessons_learned:
      'Calm hierarchy and predictable navigation matter far more in educational software than decorative interface chrome.',
    next_steps:
      'Expand audio lesson support, offline reading notes, and instructor publishing tools.',
    seo_title: 'Al-Hujjah — Learning Platform Case Study | Abdulfatah Usman',
    seo_description:
      'Case study for Al-Hujjah, a modern Islamic learning platform engineered with Next.js, TypeScript, and PostgreSQL.',
    created_at: SEED_TIMESTAMP,
    updated_at: SEED_TIMESTAMP,
    sections: [
      {
        id: 1,
        project_id: 1,
        block_type: 'QUOTE',
        heading: 'Design Principle',
        content:
          'Educational interfaces should get out of the way of study — clarity and pace are the product.',
        media_url: '',
        caption: '',
        data: { author: 'Al-Hujjah Product Direction' },
        sort_order: 1,
      },
      {
        id: 2,
        project_id: 1,
        block_type: 'CODE_SNIPPET',
        heading: 'Curriculum Data Model',
        content:
          'type LessonProgress = {\n  courseSlug: string;\n  moduleId: string;\n  completedAt: string | null;\n};',
        media_url: '',
        caption: 'Typed progress tracking structure',
        data: { language: 'typescript' },
        sort_order: 2,
      },
    ],
  },
  {
    id: 2,
    number: '02',
    title: 'ByAmirah',
    slug: 'byamirah',
    category: 'Fashion Commerce',
    short_description:
      'An editorial modest fashion storefront built around clean product presentation and calm checkout flows.',
    long_description:
      'ByAmirah pairs a lookbook-inspired browsing experience with practical e-commerce architecture — curated collections, crisp fabric details, and mobile-first shopping.',
    year: '2025',
    duration: 'Editable in CMS',
    status: 'published',
    featured: true,
    sort_order: 2,
    cover_image: BYAMIRAH_IMG,
    hero_image: BYAMIRAH_IMG,
    gallery: [BYAMIRAH_IMG],
    technologies: ['React', 'TypeScript', 'Node.js', 'Tailwind CSS', 'Databases'],
    live_url: '',
    github_url: '',
    demo_url: '',
    problem:
      'Many independent fashion storefronts rely on generic templates that bury garment details behind popups, heavy scripts, and inconsistent product grids.',
    objective:
      'Create an unhurried, editorial commerce experience that highlights silhouettes, sizing clarity, and seamless mobile browsing.',
    solution:
      'Structured the storefront around generous lookbook imagery, clean variant selection, persistent cart state, and fast category filtering.',
    features: [
      { title: 'Editorial Lookbook Grid', description: 'Image-first presentation letting garments and textures lead.' },
      { title: 'Variant & Size Clarity', description: 'Direct size selection and fabric notes without modal clutter.' },
      { title: 'Persistent Bag State', description: 'Smooth drawer-based cart updates with zero page reloads.' },
      { title: 'Mobile-First Shopping', description: 'Thumb-reachable controls and horizontal lookbook galleries.' },
    ],
    design_process:
      'Drew from print fashion monographs: warm travertine neutrals, disciplined serif display headlines, and copper interactive accents.',
    development_process:
      'Engineered modular React product cards, clean state management for bag items, and structured product schema design.',
    results:
      'Produced a complete storefront showcase with end-to-end catalog browsing and cart workflows. (Storefront metrics placeholder — editable in Admin CMS.)',
    lessons_learned:
      'Restraint in typography and image framing immediately elevates perceived brand quality in digital commerce.',
    next_steps: 'Integrate live inventory webhooks and order fulfillment tracking.',
    seo_title: 'ByAmirah — Fashion Commerce Case Study | Abdulfatah Usman',
    seo_description:
      'Case study for ByAmirah, an editorial modest fashion commerce platform built with React and TypeScript.',
    created_at: SEED_TIMESTAMP,
    updated_at: SEED_TIMESTAMP,
    sections: [],
  },
  {
    id: 3,
    number: '03',
    title: 'Velyrion',
    slug: 'velyrion',
    category: 'AI Student-Life Platform',
    short_description:
      'An AI-assisted student-life workspace bringing schedules, study sessions, and academic focus into one system.',
    long_description:
      'Velyrion is an ongoing product exploration combining structured student planning with practical AI workflows to help students organize coursework without overwhelm.',
    year: '2026',
    duration: 'Ongoing',
    status: 'published',
    featured: true,
    sort_order: 3,
    cover_image: VELYRION_IMG,
    hero_image: VELYRION_IMG,
    gallery: [VELYRION_IMG],
    technologies: ['Next.js', 'TypeScript', 'Node.js', 'PostgreSQL', 'AI integrations'],
    live_url: '',
    github_url: '',
    demo_url: '',
    problem:
      'Students juggle fragmented calendars, scattered notes, and generic chat tools that lack context about their actual coursework and deadlines.',
    objective:
      'Build a unified student operating workspace where tasks, study blocks, and AI assistance work from a single structured data model.',
    solution:
      'Architected a calm dark-and-ivory productivity interface pairing focus timelines with context-aware study prompts and backend API persistence.',
    features: [
      { title: 'Focused Study Blocks', description: 'Structured session planning tied directly to active courses.' },
      { title: 'Context-Aware AI', description: 'Practical summaries and study breakdowns grounded in user notes.' },
      { title: 'Deadline Hierarchy', description: 'Clear prioritization without noisy gamified dashboards.' },
      { title: 'API-First Backend', description: 'Relational storage for courses, tasks, and study sessions.' },
    ],
    design_process:
      'Focused on lowering cognitive load — dark obsidian focus modes paired with warm copper focal points for the active task.',
    development_process:
      'Designing clean relational tables in PostgreSQL alongside server-side AI integration routes that keep credentials strictly on the server.',
    results:
      'Active flagship build currently evolving in architecture and AI workflow reliability. (Launch metrics placeholder — editable in Admin CMS.)',
    lessons_learned:
      'AI features feel genuinely useful only when anchored to structured user state rather than an empty prompt box.',
    next_steps:
      'Refine calendar sync, spaced-repetition study prompts, and multi-user testing.',
    seo_title: 'Velyrion — AI Student-Life Platform Case Study | Abdulfatah Usman',
    seo_description:
      'Case study for Velyrion, an AI-assisted student productivity platform built by Abdulfatah Usman.',
    created_at: SEED_TIMESTAMP,
    updated_at: SEED_TIMESTAMP,
    sections: [],
  },
  {
    id: 4,
    number: '04',
    title: "Ma'had Khiyar Al-Huffadh",
    slug: 'mahad-khiyar-al-huffadh',
    category: 'Islamic Institute',
    short_description:
      'A calm digital home for an Islamic memorization and classical studies institute.',
    long_description:
      "Designed for Ma'had Khiyar Al-Huffadh to present academic programs, admissions information, and institutional identity with clarity and dignity.",
    year: '2025',
    duration: 'Editable in CMS',
    status: 'published',
    featured: true,
    sort_order: 4,
    cover_image: MAHAD_IMG,
    hero_image: MAHAD_IMG,
    gallery: [MAHAD_IMG],
    technologies: ['React', 'TypeScript', 'Tailwind CSS', 'UI/UX'],
    live_url: '',
    github_url: '',
    demo_url: '',
    problem:
      'Prospective students and parents needed a trustworthy, easy-to-navigate portal to understand programs, schedule expectations, and enrollment steps.',
    objective:
      'Present institutional values and academic pathways clearly on any device, especially low-bandwidth mobile connections.',
    solution:
      'Built a lightweight editorial institute website featuring clear program breakdowns, fast-loading pages, and direct admissions guidance.',
    features: [
      { title: 'Program Directory', description: 'Clear breakdown of memorization and foundational study tracks.' },
      { title: 'Admissions Clarity', description: 'Step-by-step enrollment overview without buried PDFs.' },
      { title: 'Editorial Typography', description: 'Respectful visual tone balancing classical heritage with modern web craft.' },
      { title: 'Fast Mobile Delivery', description: 'Lightweight markup and optimized assets for quick loading.' },
    ],
    design_process:
      'Used warm parchment tones, classical arch framing, and disciplined spacing to reflect seriousness and warmth.',
    development_process:
      'Implemented semantic HTML structure, responsive CSS grids, and accessible navigation for families and students.',
    results:
      'Created a clean institutional web presence focused on clarity and accessibility. (Enrollment metrics placeholder — editable in Admin CMS.)',
    lessons_learned:
      'Clear information architecture solves more real-world user frustration than complex visual animations.',
    next_steps: 'Add dynamic announcements and a lightweight student portal.',
    seo_title: "Ma'had Khiyar Al-Huffadh — Islamic Institute Case Study | Abdulfatah Usman",
    seo_description:
      "Case study for Ma'had Khiyar Al-Huffadh digital institute platform designed and engineered by Abdulfatah Usman.",
    created_at: SEED_TIMESTAMP,
    updated_at: SEED_TIMESTAMP,
    sections: [],
  },
];

export const DEFAULT_EXPERIMENTS: LabExperiment[] = [
  {
    id: 1,
    code: 'LAB / 001',
    title: 'Magnetic Navigation Experiment',
    slug: 'magnetic-navigation-experiment',
    category: 'UI Experiments',
    description:
      'A tactile cursor-reactive navigation surface exploring spring physics, restrained displacement, and keyboard accessibility.',
    status: 'Active',
    published: true,
    featured: true,
    date_label: '2026',
    visual_type: 'magnetic',
    image_url: '',
    video_url: '',
    demo_url: '',
    technologies: ['React', 'TypeScript', 'Motion'],
    sort_order: 1,
    created_at: SEED_TIMESTAMP,
  },
  {
    id: 2,
    code: 'LAB / 002',
    title: 'AI Interface Experiment',
    slug: 'ai-interface-experiment',
    category: 'AI',
    description:
      'Exploring calm, structured AI response layouts that replace generic chat bubbles with editable workspace artifacts.',
    status: 'Exploring',
    published: true,
    featured: true,
    date_label: '2026',
    visual_type: 'ai-wave',
    image_url: '',
    video_url: '',
    demo_url: '',
    technologies: ['TypeScript', 'Node.js', 'AI integrations'],
    sort_order: 2,
    created_at: SEED_TIMESTAMP,
  },
  {
    id: 3,
    code: 'LAB / 003',
    title: '3D Product Viewer',
    slug: '3d-product-viewer',
    category: 'UI Experiments',
    description:
      'An interactive isometric geometry study testing pointer-driven rotation, studio rim lighting, and crisp wireframe depth.',
    status: 'Active',
    published: true,
    featured: true,
    date_label: '2026',
    visual_type: 'cube-3d',
    image_url: '',
    video_url: '',
    demo_url: '',
    technologies: ['SVG', 'TypeScript', 'Interaction design'],
    sort_order: 3,
    created_at: SEED_TIMESTAMP,
  },
  {
    id: 4,
    code: 'LAB / 004',
    title: 'Authentication Experiment',
    slug: 'authentication-experiment',
    category: 'Tools',
    description:
      'Testing stateless HMAC session tokens, scrypt password hashing, and seamless protected admin route transitions.',
    status: 'Active',
    published: true,
    featured: false,
    date_label: '2026',
    visual_type: 'auth-shield',
    image_url: '',
    video_url: '',
    demo_url: '',
    technologies: ['Node.js', 'Express', 'Authentication'],
    sort_order: 4,
    created_at: SEED_TIMESTAMP,
  },
];

export const DEFAULT_NOW_ENTRIES: NowEntry[] = [
  {
    id: 1,
    section_key: 'building',
    title: 'CURRENTLY BUILDING',
    items: [
      'Velyrion — refining the student workspace data model and AI study workflows.',
      'This digital studio and its integrated CMS architecture.',
    ],
    updated_at: SEED_TIMESTAMP,
    sort_order: 1,
  },
  {
    id: 2,
    section_key: 'learning',
    title: 'CURRENTLY LEARNING',
    items: [
      'Backend system design, relational database indexing, and query optimization.',
      'Server-side authentication patterns and API security hardening.',
    ],
    updated_at: SEED_TIMESTAMP,
    sort_order: 2,
  },
  {
    id: 3,
    section_key: 'exploring',
    title: 'CURRENTLY EXPLORING',
    items: [
      'Editorial web typography and restrained interaction design.',
      'Practical AI interfaces that integrate cleanly with structured databases.',
    ],
    updated_at: SEED_TIMESTAMP,
    sort_order: 3,
  },
  {
    id: 4,
    section_key: 'reading',
    title: 'CURRENTLY READING',
    items: [
      'Designing Data-Intensive Applications (selected chapters on data models).',
      'Notes on editorial grid systems and Swiss typographic discipline.',
    ],
    updated_at: SEED_TIMESTAMP,
    sort_order: 4,
  },
  {
    id: 5,
    section_key: 'focus',
    title: 'CURRENT FOCUS',
    items: [
      'Shipping complete, end-to-end web products rather than isolated UI mockups.',
      'Writing cleaner, modular TypeScript across frontend and backend.',
    ],
    updated_at: SEED_TIMESTAMP,
    sort_order: 5,
  },
  {
    id: 6,
    section_key: 'looking_for',
    title: 'LOOKING FOR',
    items: [
      'Product engineering internships or collaborative web builds.',
      'Feedback from senior designers and engineers on craft and architecture.',
    ],
    updated_at: SEED_TIMESTAMP,
    sort_order: 6,
  },
];

export function getDefaultPortfolioBootstrap(): PortfolioBootstrap {
  return {
    projects: DEFAULT_PROJECTS,
    experiments: DEFAULT_EXPERIMENTS,
    skills: DEFAULT_SKILLS,
    experience: DEFAULT_EXPERIENCE,
    profile: DEFAULT_PROFILE,
    nowEntries: DEFAULT_NOW_ENTRIES,
    homepage: DEFAULT_HOMEPAGE_SETTINGS,
    navigation: DEFAULT_NAVIGATION,
    siteSettings: DEFAULT_SITE_SETTINGS,
  };
}
