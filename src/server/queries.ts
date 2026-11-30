import { db } from './db';
import { parseJsonSafe } from '../utils/portfolio';
import type {
  ActivityLog,
  ContactMessage,
  ExperienceItem,
  HomepageSectionId,
  HomepageSettings,
  LabExperiment,
  NavigationItem,
  NowEntry,
  PortfolioBootstrap,
  ProfileData,
  Project,
  ProjectFeature,
  ProjectSectionBlock,
  SiteSettings,
  SkillItem,
  SocialLinks,
} from '../types/portfolio';

function mapProjectRow(row: any): Project {
  return {
    id: row.id,
    number: row.number,
    title: row.title,
    slug: row.slug,
    category: row.category,
    short_description: row.short_description,
    long_description: row.long_description,
    year: row.year,
    duration: row.duration,
    status: row.status === 'published' ? 'published' : 'draft',
    featured: Boolean(row.featured),
    sort_order: row.sort_order,
    cover_image: row.cover_image,
    hero_image: row.hero_image,
    gallery: parseJsonSafe<string[]>(row.gallery_json, []),
    technologies: parseJsonSafe<string[]>(row.technologies_json, []),
    live_url: row.live_url,
    github_url: row.github_url,
    demo_url: row.demo_url,
    problem: row.problem,
    objective: row.objective,
    solution: row.solution,
    features: parseJsonSafe<ProjectFeature[]>(row.features_json, []),
    design_process: row.design_process,
    development_process: row.development_process,
    results: row.results,
    lessons_learned: row.lessons_learned,
    next_steps: row.next_steps,
    seo_title: row.seo_title,
    seo_description: row.seo_description,
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

function mapSectionRow(row: any): ProjectSectionBlock {
  return {
    id: row.id,
    project_id: row.project_id,
    block_type: row.block_type,
    heading: row.heading,
    content: row.content,
    media_url: row.media_url,
    caption: row.caption,
    data: parseJsonSafe(row.data_json, {}),
    sort_order: row.sort_order,
  };
}

function mapExperimentRow(row: any): LabExperiment {
  return {
    id: row.id,
    code: row.code,
    title: row.title,
    slug: row.slug,
    category: row.category,
    description: row.description,
    status: row.status,
    published: Boolean(row.published),
    featured: Boolean(row.featured),
    date_label: row.date_label,
    visual_type: row.visual_type,
    image_url: row.image_url,
    video_url: row.video_url,
    demo_url: row.demo_url,
    technologies: parseJsonSafe<string[]>(row.technologies_json, []),
    sort_order: row.sort_order,
    created_at: row.created_at,
  };
}

export function getProjects(includeDrafts: boolean): Project[] {
  const rows = includeDrafts
    ? db.prepare('SELECT * FROM projects ORDER BY sort_order ASC, id DESC').all()
    : db
        .prepare("SELECT * FROM projects WHERE status = 'published' ORDER BY sort_order ASC, id DESC")
        .all();

  return rows.map((row: any) => {
    const project = mapProjectRow(row);
    const sections = db
      .prepare('SELECT * FROM project_sections WHERE project_id = ? ORDER BY sort_order ASC, id ASC')
      .all(project.id)
      .map(mapSectionRow);
    project.sections = sections;
    return project;
  });
}

export function getProjectBySlug(slug: string, includeDrafts: boolean): Project | null {
  const row = includeDrafts
    ? db.prepare('SELECT * FROM projects WHERE slug = ?').get(slug)
    : db
        .prepare("SELECT * FROM projects WHERE slug = ? AND status = 'published'")
        .get(slug);
  if (!row) return null;
  const project = mapProjectRow(row);
  project.sections = db
    .prepare('SELECT * FROM project_sections WHERE project_id = ? ORDER BY sort_order ASC, id ASC')
    .all(project.id)
    .map(mapSectionRow);
  return project;
}

export function getExperiments(includeUnpublished: boolean): LabExperiment[] {
  const rows = includeUnpublished
    ? db.prepare('SELECT * FROM experiments ORDER BY sort_order ASC, id DESC').all()
    : db
        .prepare('SELECT * FROM experiments WHERE published = 1 ORDER BY sort_order ASC, id DESC')
        .all();
  return rows.map(mapExperimentRow);
}

export function getSkills(includeHidden: boolean): SkillItem[] {
  const rows = includeHidden
    ? db.prepare('SELECT * FROM skills ORDER BY sort_order ASC, id ASC').all()
    : db.prepare('SELECT * FROM skills WHERE visible = 1 ORDER BY sort_order ASC, id ASC').all();
  return rows.map((r: any) => ({
    id: r.id,
    name: r.name,
    category: r.category,
    description: r.description,
    icon: r.icon,
    visible: Boolean(r.visible),
    sort_order: r.sort_order,
  }));
}

export function getExperience(): ExperienceItem[] {
  return db
    .prepare('SELECT * FROM experience ORDER BY sort_order ASC, id ASC')
    .all() as ExperienceItem[];
}

export function getProfile(): ProfileData {
  const r = db.prepare('SELECT * FROM profile WHERE id = 1').get() as any;
  return {
    id: r.id,
    name: r.name,
    title: r.title,
    statement: r.statement,
    bio: r.bio,
    philosophy: r.philosophy,
    interests: r.interests,
    direction: r.direction,
    profile_image: r.profile_image,
    cv_url: r.cv_url,
    email: r.email,
    location: r.location,
    current_focus: r.current_focus,
    availability: r.availability,
    social_links: parseJsonSafe<SocialLinks>(r.social_links_json, {}),
  };
}

export function getNowEntries(): NowEntry[] {
  const rows = db.prepare('SELECT * FROM now_entries ORDER BY sort_order ASC, id ASC').all() as any[];
  return rows.map((r) => ({
    id: r.id,
    section_key: r.section_key,
    title: r.title,
    items: parseJsonSafe<string[]>(r.items_json, []),
    updated_at: r.updated_at,
    sort_order: r.sort_order,
  }));
}

export function getHomepageSettings(): HomepageSettings {
  const r = db.prepare('SELECT * FROM homepage_settings WHERE id = 1').get() as any;
  return {
    id: r.id,
    hero_label: r.hero_label,
    hero_headline: r.hero_headline,
    hero_highlight: r.hero_highlight,
    hero_subtext: r.hero_subtext,
    primary_cta_label: r.primary_cta_label,
    secondary_cta_label: r.secondary_cta_label,
    hero_image: r.hero_image,
    demo_video_title: r.demo_video_title,
    demo_video_notes: r.demo_video_notes,
    selected_work_title: r.selected_work_title,
    capabilities_headline: r.capabilities_headline,
    lab_headline: r.lab_headline,
    contact_cta_headline: r.contact_cta_headline,
    contact_cta_subtext: r.contact_cta_subtext,
    section_order: parseJsonSafe<HomepageSectionId[]>(r.section_order_json, [
      'hero',
      'selected_work',
      'how_i_build',
      'lab',
      'about',
      'now',
      'contact',
    ]),
    section_visibility: parseJsonSafe<Record<HomepageSectionId, boolean>>(
      r.section_visibility_json,
      {
        hero: true,
        selected_work: true,
        how_i_build: true,
        lab: true,
        about: true,
        now: true,
        contact: true,
      }
    ),
  };
}

export function getNavigationSettings(includeHidden: boolean): NavigationItem[] {
  const rows = includeHidden
    ? db.prepare('SELECT * FROM navigation_settings ORDER BY sort_order ASC, id ASC').all()
    : db
        .prepare('SELECT * FROM navigation_settings WHERE visible = 1 ORDER BY sort_order ASC, id ASC')
        .all();
  return rows.map((r: any) => ({
    id: r.id,
    label: r.label,
    path: r.path,
    visible: Boolean(r.visible),
    sort_order: r.sort_order,
  }));
}

export function getSiteSettings(): SiteSettings {
  return db.prepare('SELECT * FROM site_settings WHERE id = 1').get() as SiteSettings;
}

export function getMessages(): ContactMessage[] {
  const rows = db.prepare('SELECT * FROM messages ORDER BY id DESC').all() as any[];
  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    email: r.email,
    reason: r.reason,
    message: r.message,
    read: Boolean(r.read),
    created_at: r.created_at,
  }));
}

export function getActivityLogs(): ActivityLog[] {
  return db.prepare('SELECT * FROM activity_logs ORDER BY id DESC LIMIT 20').all() as ActivityLog[];
}

export function getPublicBootstrap(): PortfolioBootstrap {
  return {
    projects: getProjects(false),
    experiments: getExperiments(false),
    skills: getSkills(false),
    experience: getExperience(),
    profile: getProfile(),
    nowEntries: getNowEntries(),
    homepage: getHomepageSettings(),
    navigation: getNavigationSettings(false),
    siteSettings: getSiteSettings(),
  };
}
