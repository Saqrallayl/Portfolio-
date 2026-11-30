import { db, initSchema, logActivity } from './db';

const HERO_IMG = '/src/assets/images/hero_architecture_1795953340136.jpg';
const AL_HUJJAH_IMG = '/src/assets/images/project_al_hujjah_1795953341241.jpg';
const BYAMIRAH_IMG = '/src/assets/images/project_byamirah_1795953341155.jpg';
const VELYRION_IMG = '/src/assets/images/project_velyrion_1795953341839.jpg';
const MAHAD_IMG = '/src/assets/images/project_mahad_khiyar_1795953342394.jpg';
const PORTRAIT_IMG = '/src/assets/images/about_portrait_1795953342087.jpg';

export function seedDatabaseIfEmpty(): void {
  initSchema();

  const existingProfile = db.prepare('SELECT id FROM profile WHERE id = 1').get();
  if (existingProfile) {
    return;
  }

  const insertAll = db.transaction(() => {
    // 1. Default admin user row (password_hash empty until claimed or overridden by ADMIN_PASSWORD)
    db.prepare(
      `INSERT INTO users (email, name, role, password_hash) VALUES (?, ?, 'admin', '')`
    ).run('usmanabdulfatah0730@gmail.com', 'Abdulfatah Usman');

    // 2. Site Settings
    db.prepare(
      `INSERT INTO site_settings (id, site_name, tagline, default_theme, accent_color, seo_title, seo_description, footer_note)
       VALUES (1, ?, ?, 'ivory', '#B85C38', ?, ?, ?)`
    ).run(
      'ABDULFATAH USMAN',
      'Digital products, interfaces and systems — from the first interaction to the final deployment.',
      'Abdulfatah Usman — Product Engineer & Web Developer',
      'Personal digital studio of Abdulfatah Usman. Designing and building web products, interfaces, backend APIs, and AI-powered tools.',
      'Designed and built by Abdulfatah Usman. Managed via an integrated studio CMS.'
    );

    // 3. Homepage Settings
    db.prepare(
      `INSERT INTO homepage_settings (
        id, hero_label, hero_headline, hero_highlight, hero_subtext,
        primary_cta_label, secondary_cta_label, hero_image,
        demo_video_title, demo_video_notes,
        selected_work_title, capabilities_headline, lab_headline,
        contact_cta_headline, contact_cta_subtext,
        section_order_json, section_visibility_json
      ) VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      'PRODUCT ENGINEER / WEB DEVELOPER',
      'I build things for the web.',
      'web',
      'Digital products, interfaces and systems — from the first interaction to the final deployment.',
      'Explore My Work',
      'Watch Demo',
      HERO_IMG,
      'Studio Architecture & Product Walkthrough',
      'An interactive walkthrough of selected builds, design systems, and full-stack architecture across Al-Hujjah, ByAmirah, Velyrion, and Ma\'had Khiyar Al-Huffadh.',
      'Selected Work',
      'A complete engineering stack.',
      'Experiments. Ideas. What’s next.',
      'Let’s build something meaningful.',
      'Available for product engineering collaborations, web application builds, and thoughtful technical conversations.',
      JSON.stringify(['hero', 'selected_work', 'how_i_build', 'lab', 'about', 'now', 'contact']),
      JSON.stringify({
        hero: true,
        selected_work: true,
        how_i_build: true,
        lab: true,
        about: true,
        now: true,
        contact: true,
      })
    );

    // 4. Navigation Settings
    const navItems = [
      { label: 'Home', path: '/', order: 1 },
      { label: 'Work', path: '/work', order: 2 },
      { label: 'Lab', path: '/lab', order: 3 },
      { label: 'About', path: '/about', order: 4 },
      { label: 'Now', path: '/now', order: 5 },
      { label: 'Contact', path: '/contact', order: 6 },
    ];
    const insertNav = db.prepare(
      'INSERT INTO navigation_settings (label, path, visible, sort_order) VALUES (?, ?, 1, ?)'
    );
    for (const item of navItems) {
      insertNav.run(item.label, item.path, item.order);
    }

    // 5. Profile / About
    db.prepare(
      `INSERT INTO profile (
        id, name, title, statement, bio, philosophy, interests, direction,
        profile_image, cv_url, email, location, current_focus, availability, social_links_json
      ) VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      'Abdulfatah Usman',
      'Product Engineer / Web Developer',
      "I'm interested in what happens when engineering meets good design.",
      'I am a student developer and aspiring Product Engineer focused on building clear, resilient web products. Rather than separating interface craft from backend systems, I work across the full lifecycle — shaping typography, layout, APIs, database models, and deployment.',
      'Good software respects the person using it. It avoids visual noise, keeps data models clean, loads quickly on modest connections, and makes complex workflows feel calm and obvious.',
      'Frontend architecture, backend API design, PostgreSQL data modeling, UI/UX systems, AI-assisted product workflows, and digital product engineering.',
      'Deepening full-stack engineering fundamentals while shipping real web products and exploring practical AI interfaces.',
      PORTRAIT_IMG,
      '',
      'usmanabdulfatah0730@gmail.com',
      'Remote / Available Worldwide',
      'Building Velyrion & refining full-stack system architecture.',
      'Open to internships, collaborations, and product builds',
      JSON.stringify({
        github: 'https://github.com',
        linkedin: 'https://linkedin.com',
        x: 'https://x.com',
        website: '',
      })
    );

    // 6. Experience / Journey Timeline
    const timeline = [
      {
        year: '2024',
        title: 'Started exploring web development.',
        desc: 'Learned the fundamentals of HTML, CSS, JavaScript, responsive layout, and how interfaces translate into working browser experiences.',
        order: 1,
      },
      {
        year: '2025',
        title: 'Built first serious projects.',
        desc: 'Moved into React, TypeScript, Next.js, and backend databases, designing end-to-end platforms with real authentication and structured content.',
        order: 2,
      },
      {
        year: '2026',
        title: 'Product development, AI and full-stack exploration.',
        desc: 'Focusing on complete product engineering — pairing editorial UI craft with Node.js APIs, PostgreSQL, cloud deployment, and practical AI integrations.',
        order: 3,
      },
      {
        year: 'NOW',
        title: 'Building bigger digital products.',
        desc: 'Designing and engineering cohesive digital platforms with custom content management, thoughtful interaction design, and scalable architecture.',
        order: 4,
      },
    ];
    const insertExp = db.prepare(
      'INSERT INTO experience (year_label, title, description, sort_order) VALUES (?, ?, ?, ?)'
    );
    for (const t of timeline) {
      insertExp.run(t.year, t.title, t.desc, t.order);
    }

    // 7. Skills (Zero fake percentages!)
    const skillsData: Array<{ name: string; category: string; description: string; icon: string }> = [
      // INTERFACE
      { name: 'HTML', category: 'INTERFACE', description: 'Semantic document structure and accessible markup.', icon: 'Code' },
      { name: 'CSS', category: 'INTERFACE', description: 'Modern layout systems, responsive grids, and restrained motion.', icon: 'Layout' },
      { name: 'JavaScript', category: 'INTERFACE', description: 'Interactive browser logic and asynchronous workflows.', icon: 'Braces' },
      { name: 'TypeScript', category: 'INTERFACE', description: 'Type-safe interfaces across client and server boundaries.', icon: 'FileCode' },
      { name: 'React', category: 'INTERFACE', description: 'Modular component architecture and predictable state.', icon: 'Component' },
      { name: 'Next.js', category: 'INTERFACE', description: 'Full-stack React routing, rendering, and SEO foundations.', icon: 'Globe' },
      // BACKEND
      { name: 'Node.js', category: 'BACKEND', description: 'Server-side runtime for APIs, auth, and automation.', icon: 'Server' },
      { name: 'APIs', category: 'BACKEND', description: 'Clean REST endpoints, validation, and structured responses.', icon: 'Webhook' },
      { name: 'Authentication', category: 'BACKEND', description: 'Session security, hashed credentials, and access control.', icon: 'Shield' },
      { name: 'Server-side systems', category: 'BACKEND', description: 'Reliable request handling, uploads, and background logic.', icon: 'Cpu' },
      // DATA
      { name: 'PostgreSQL', category: 'DATA', description: 'Relational schema design, indexing, and integrity.', icon: 'Database' },
      { name: 'Supabase', category: 'DATA', description: 'Managed Postgres, auth workflows, and file storage.', icon: 'Layers' },
      { name: 'Databases', category: 'DATA', description: 'Structured persistence for dynamic CMS and product data.', icon: 'HardDrive' },
      // INFRASTRUCTURE
      { name: 'Git', category: 'INFRASTRUCTURE', description: 'Clean commit history, branching, and code discipline.', icon: 'GitBranch' },
      { name: 'GitHub', category: 'INFRASTRUCTURE', description: 'Repository workflows, versioning, and collaboration.', icon: 'Github' },
      { name: 'Vercel', category: 'INFRASTRUCTURE', description: 'Fast edge previews and production web deployments.', icon: 'Triangle' },
      { name: 'Cloud deployment', category: 'INFRASTRUCTURE', description: 'Environment secrets, containers, and production readiness.', icon: 'Cloud' },
      // AI & EXPLORATION
      { name: 'AI integrations', category: 'AI & EXPLORATION', description: 'Grounding language models in real product workflows.', icon: 'Sparkles' },
      { name: 'Automation', category: 'AI & EXPLORATION', description: 'Reducing repetitive tasks with reliable backend scripts.', icon: 'Workflow' },
      { name: 'Machine learning', category: 'AI & EXPLORATION', description: 'Exploring practical model capabilities and evaluation.', icon: 'Brain' },
      { name: 'Experiments', category: 'AI & EXPLORATION', description: 'Prototyping new interface patterns in the Lab.', icon: 'FlaskConical' },
      // DESIGN
      { name: 'UI/UX', category: 'DESIGN', description: 'Clear hierarchy, editorial typography, and calm user flows.', icon: 'PenTool' },
      { name: 'Interaction design', category: 'DESIGN', description: 'Intentional transitions and tactile feedback budgets.', icon: 'MousePointer' },
      { name: 'Motion', category: 'DESIGN', description: 'Restrained, GPU-composited transitions that aid clarity.', icon: 'Move' },
    ];
    const insertSkill = db.prepare(
      'INSERT INTO skills (name, category, description, icon, visible, sort_order) VALUES (?, ?, ?, ?, 1, ?)'
    );
    skillsData.forEach((s, idx) => {
      insertSkill.run(s.name, s.category, s.description, s.icon, idx + 1);
    });

    // 8. Projects (4 authentic, CMS-editable case studies with honest non-fabricated outcomes)
    const projectsSeed = [
      {
        number: '01',
        title: 'Al-Hujjah',
        slug: 'al-hujjah',
        category: 'Learning Platform',
        short_description: 'A modern Islamic learning platform designed for students and seekers of knowledge.',
        long_description:
          'Al-Hujjah is an editorial learning web application built to organize structured courses, reading paths, and student study progress inside a calm, distraction-free interface.',
        year: '2025',
        duration: 'Editable in CMS',
        status: 'published',
        featured: 1,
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
        seo_description: 'Case study for Al-Hujjah, a modern Islamic learning platform engineered with Next.js, TypeScript, and PostgreSQL.',
        sections: [
          {
            block_type: 'QUOTE',
            heading: 'Design Principle',
            content: 'Educational interfaces should get out of the way of study — clarity and pace are the product.',
            media_url: '',
            caption: '',
            data: { author: 'Al-Hujjah Product Direction' },
          },
          {
            block_type: 'CODE_SNIPPET',
            heading: 'Curriculum Data Model',
            content: `type LessonProgress = {\n  courseSlug: string;\n  moduleId: string;\n  completedAt: string | null;\n};`,
            media_url: '',
            caption: 'Typed progress tracking structure',
            data: { language: 'typescript' },
          },
        ],
      },
      {
        number: '02',
        title: 'ByAmirah',
        slug: 'byamirah',
        category: 'Fashion Commerce',
        short_description: 'An editorial modest fashion storefront built around clean product presentation and calm checkout flows.',
        long_description:
          'ByAmirah pairs a lookbook-inspired browsing experience with practical e-commerce architecture — curated collections, crisp fabric details, and mobile-first shopping.',
        year: '2025',
        duration: 'Editable in CMS',
        status: 'published',
        featured: 1,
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
        next_steps:
          'Integrate live inventory webhooks and order fulfillment tracking.',
        seo_title: 'ByAmirah — Fashion Commerce Case Study | Abdulfatah Usman',
        seo_description: 'Case study for ByAmirah, an editorial modest fashion commerce platform built with React and TypeScript.',
        sections: [],
      },
      {
        number: '03',
        title: 'Velyrion',
        slug: 'velyrion',
        category: 'AI Student-Life Platform',
        short_description: 'An AI-assisted student-life workspace bringing schedules, study sessions, and academic focus into one system.',
        long_description:
          'Velyrion is an ongoing product exploration combining structured student planning with practical AI workflows to help students organize coursework without overwhelm.',
        year: '2026',
        duration: 'Ongoing',
        status: 'published',
        featured: 1,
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
        seo_description: 'Case study for Velyrion, an AI-assisted student productivity platform built by Abdulfatah Usman.',
        sections: [],
      },
      {
        number: '04',
        title: "Ma'had Khiyar Al-Huffadh",
        slug: 'mahad-khiyar-al-huffadh',
        category: 'Islamic Institute',
        short_description: 'A calm digital home for an Islamic memorization and classical studies institute.',
        long_description:
          "Designed for Ma'had Khiyar Al-Huffadh to present academic programs, admissions information, and institutional identity with clarity and dignity.",
        year: '2025',
        duration: 'Editable in CMS',
        status: 'published',
        featured: 1,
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
        next_steps:
          'Add dynamic announcements and a lightweight student portal.',
        seo_title: "Ma'had Khiyar Al-Huffadh — Islamic Institute Case Study | Abdulfatah Usman",
        seo_description: "Case study for Ma'had Khiyar Al-Huffadh digital institute platform designed and engineered by Abdulfatah Usman.",
        sections: [],
      },
    ];

    const insertProject = db.prepare(`
      INSERT INTO projects (
        number, title, slug, category, short_description, long_description,
        year, duration, status, featured, sort_order,
        cover_image, hero_image, gallery_json, technologies_json,
        live_url, github_url, demo_url,
        problem, objective, solution, features_json,
        design_process, development_process, results, lessons_learned, next_steps,
        seo_title, seo_description
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const insertSection = db.prepare(`
      INSERT INTO project_sections (
        project_id, block_type, heading, content, media_url, caption, data_json, sort_order
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);

    for (const p of projectsSeed) {
      const info = insertProject.run(
        p.number,
        p.title,
        p.slug,
        p.category,
        p.short_description,
        p.long_description,
        p.year,
        p.duration,
        p.status,
        p.featured,
        p.sort_order,
        p.cover_image,
        p.hero_image,
        JSON.stringify(p.gallery),
        JSON.stringify(p.technologies),
        p.live_url,
        p.github_url,
        p.demo_url,
        p.problem,
        p.objective,
        p.solution,
        JSON.stringify(p.features),
        p.design_process,
        p.development_process,
        p.results,
        p.lessons_learned,
        p.next_steps,
        p.seo_title,
        p.seo_description
      );
      const projectId = Number(info.lastInsertRowid);
      p.sections.forEach((sec, idx) => {
        insertSection.run(
          projectId,
          sec.block_type,
          sec.heading,
          sec.content,
          sec.media_url,
          sec.caption,
          JSON.stringify(sec.data),
          idx + 1
        );
      });
    }

    // 9. Lab Experiments
    const experimentsSeed = [
      {
        code: 'LAB / 001',
        title: 'Magnetic Navigation Experiment',
        slug: 'magnetic-navigation-experiment',
        category: 'UI Experiments',
        description: 'A tactile cursor-reactive navigation surface exploring spring physics, restrained displacement, and keyboard accessibility.',
        status: 'Active',
        published: 1,
        featured: 1,
        date_label: '2026',
        visual_type: 'magnetic',
        technologies: ['React', 'TypeScript', 'Motion'],
        sort_order: 1,
      },
      {
        code: 'LAB / 002',
        title: 'AI Interface Experiment',
        slug: 'ai-interface-experiment',
        category: 'AI',
        description: 'Exploring calm, structured AI response layouts that replace generic chat bubbles with editable workspace artifacts.',
        status: 'Exploring',
        published: 1,
        featured: 1,
        date_label: '2026',
        visual_type: 'ai-wave',
        technologies: ['TypeScript', 'Node.js', 'AI integrations'],
        sort_order: 2,
      },
      {
        code: 'LAB / 003',
        title: '3D Product Viewer',
        slug: '3d-product-viewer',
        category: 'UI Experiments',
        description: 'An interactive isometric geometry study testing pointer-driven rotation, studio rim lighting, and crisp wireframe depth.',
        status: 'Active',
        published: 1,
        featured: 1,
        date_label: '2026',
        visual_type: 'cube-3d',
        technologies: ['SVG', 'TypeScript', 'Interaction design'],
        sort_order: 3,
      },
      {
        code: 'LAB / 004',
        title: 'Authentication Experiment',
        slug: 'authentication-experiment',
        category: 'Tools',
        description: 'Testing stateless HMAC session tokens, scrypt password hashing, and seamless protected admin route transitions.',
        status: 'Active',
        published: 1,
        featured: 0,
        date_label: '2026',
        visual_type: 'auth-shield',
        technologies: ['Node.js', 'Express', 'Authentication'],
        sort_order: 4,
      },
    ];

    const insertExpRow = db.prepare(`
      INSERT INTO experiments (
        code, title, slug, category, description, status, published, featured,
        date_label, visual_type, image_url, video_url, demo_url, technologies_json, sort_order
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, '', '', '', ?, ?)
    `);
    for (const exp of experimentsSeed) {
      insertExpRow.run(
        exp.code,
        exp.title,
        exp.slug,
        exp.category,
        exp.description,
        exp.status,
        exp.published,
        exp.featured,
        exp.date_label,
        exp.visual_type,
        JSON.stringify(exp.technologies),
        exp.sort_order
      );
    }

    // 10. Now Entries
    const nowData = [
      {
        key: 'building',
        title: 'CURRENTLY BUILDING',
        items: [
          'Velyrion — refining the student workspace data model and AI study workflows.',
          'This digital studio and its integrated CMS architecture.',
        ],
        order: 1,
      },
      {
        key: 'learning',
        title: 'CURRENTLY LEARNING',
        items: [
          'Backend system design, relational database indexing, and query optimization.',
          'Server-side authentication patterns and API security hardening.',
        ],
        order: 2,
      },
      {
        key: 'exploring',
        title: 'CURRENTLY EXPLORING',
        items: [
          'Editorial web typography and restrained interaction design.',
          'Practical AI interfaces that integrate cleanly with structured databases.',
        ],
        order: 3,
      },
      {
        key: 'reading',
        title: 'CURRENTLY READING',
        items: [
          'Designing Data-Intensive Applications (selected chapters on data models).',
          'Notes on editorial grid systems and Swiss typographic discipline.',
        ],
        order: 4,
      },
      {
        key: 'focus',
        title: 'CURRENT FOCUS',
        items: [
          'Shipping complete, end-to-end web products rather than isolated UI mockups.',
          'Writing cleaner, modular TypeScript across frontend and backend.',
        ],
        order: 5,
      },
      {
        key: 'looking_for',
        title: 'LOOKING FOR',
        items: [
          'Product engineering internships or collaborative web builds.',
          'Feedback from senior designers and engineers on craft and architecture.',
        ],
        order: 6,
      },
    ];
    const insertNow = db.prepare(
      'INSERT INTO now_entries (section_key, title, items_json, sort_order) VALUES (?, ?, ?, ?)'
    );
    for (const n of nowData) {
      insertNow.run(n.key, n.title, JSON.stringify(n.items), n.order);
    }

    logActivity('Initialized portfolio studio', 'All CMS collections seeded');
  });

  insertAll();
}
