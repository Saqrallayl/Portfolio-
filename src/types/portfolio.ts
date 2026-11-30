export type ProjectStatus = 'published' | 'draft';

export type ProjectBlockType =
  | 'TEXT'
  | 'IMAGE'
  | 'VIDEO'
  | 'IMAGE_TEXT'
  | 'FULL_WIDTH_IMAGE'
  | 'QUOTE'
  | 'FEATURE_GRID'
  | 'TECH_LIST'
  | 'CODE_SNIPPET'
  | 'EMBED';

export interface ProjectSectionBlock {
  id: number;
  project_id: number;
  block_type: ProjectBlockType;
  heading: string;
  content: string;
  media_url: string;
  caption: string;
  data: {
    items?: Array<{ title: string; description: string }>;
    language?: string;
    author?: string;
  };
  sort_order: number;
}

export interface ProjectFeature {
  title: string;
  description: string;
  icon?: string;
}

export interface Project {
  id: number;
  number: string;
  title: string;
  slug: string;
  category: string;
  short_description: string;
  long_description: string;
  year: string;
  duration: string;
  status: ProjectStatus;
  featured: boolean;
  sort_order: number;
  cover_image: string;
  hero_image: string;
  gallery: string[];
  technologies: string[];
  live_url: string;
  github_url: string;
  demo_url: string;
  problem: string;
  objective: string;
  solution: string;
  features: ProjectFeature[];
  design_process: string;
  development_process: string;
  results: string;
  lessons_learned: string;
  next_steps: string;
  seo_title: string;
  seo_description: string;
  created_at: string;
  updated_at: string;
  sections?: ProjectSectionBlock[];
}

export type LabVisualType = 'magnetic' | 'ai-wave' | 'cube-3d' | 'auth-shield' | 'image';

export interface LabExperiment {
  id: number;
  code: string;
  title: string;
  slug: string;
  category: string;
  description: string;
  status: 'Active' | 'Exploring' | 'Archived';
  published: boolean;
  featured: boolean;
  date_label: string;
  visual_type: LabVisualType;
  image_url: string;
  video_url: string;
  demo_url: string;
  technologies: string[];
  sort_order: number;
  created_at: string;
}

export type SkillCategory =
  | 'INTERFACE'
  | 'BACKEND'
  | 'DATA'
  | 'INFRASTRUCTURE'
  | 'AI & EXPLORATION'
  | 'DESIGN';

export interface SkillItem {
  id: number;
  name: string;
  category: SkillCategory;
  description: string;
  icon: string;
  visible: boolean;
  sort_order: number;
}

export interface ExperienceItem {
  id: number;
  year_label: string;
  title: string;
  description: string;
  sort_order: number;
}

export interface SocialLinks {
  github?: string;
  linkedin?: string;
  x?: string;
  website?: string;
}

export interface ProfileData {
  id: number;
  name: string;
  title: string;
  statement: string;
  bio: string;
  philosophy: string;
  interests: string;
  direction: string;
  profile_image: string;
  cv_url: string;
  email: string;
  location: string;
  current_focus: string;
  availability: string;
  social_links: SocialLinks;
}

export type NowSectionKey =
  | 'building'
  | 'learning'
  | 'exploring'
  | 'reading'
  | 'focus'
  | 'looking_for';

export interface NowEntry {
  id: number;
  section_key: NowSectionKey;
  title: string;
  items: string[];
  updated_at: string;
  sort_order: number;
}

export type HomepageSectionId =
  | 'hero'
  | 'selected_work'
  | 'how_i_build'
  | 'lab'
  | 'about'
  | 'now'
  | 'contact';

export interface HomepageSettings {
  id: number;
  hero_label: string;
  hero_headline: string;
  hero_highlight: string;
  hero_subtext: string;
  primary_cta_label: string;
  secondary_cta_label: string;
  hero_image: string;
  demo_video_title: string;
  demo_video_notes: string;
  selected_work_title: string;
  capabilities_headline: string;
  lab_headline: string;
  contact_cta_headline: string;
  contact_cta_subtext: string;
  section_order: HomepageSectionId[];
  section_visibility: Record<HomepageSectionId, boolean>;
}

export interface NavigationItem {
  id: number;
  label: string;
  path: string;
  visible: boolean;
  sort_order: number;
}

export interface ContactMessage {
  id: number;
  name: string;
  email: string;
  reason: string;
  message: string;
  read: boolean;
  created_at: string;
}

export interface SiteSettings {
  id: number;
  site_name: string;
  tagline: string;
  default_theme: 'ivory' | 'obsidian';
  accent_color: string;
  seo_title: string;
  seo_description: string;
  footer_note: string;
}

export interface ActivityLog {
  id: number;
  action: string;
  target: string;
  created_at: string;
}

export interface PortfolioBootstrap {
  projects: Project[];
  experiments: LabExperiment[];
  skills: SkillItem[];
  experience: ExperienceItem[];
  profile: ProfileData;
  nowEntries: NowEntry[];
  homepage: HomepageSettings;
  navigation: NavigationItem[];
  siteSettings: SiteSettings;
}
