import type { LabExperiment, Project, ProjectSectionBlock } from '../types/portfolio';

/**
 * Converts any string into a clean URL-safe slug.
 */
export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

/**
 * Validates that a dynamic href/src URL uses a safe scheme (`http:`, `https:`, or relative `/`).
 * Blocks `javascript:`, `vbscript:`, and raw `data:` payloads.
 */
export function isSafeUrl(rawUrl: string | undefined | null): boolean {
  if (!rawUrl) return false;
  const trimmed = rawUrl.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/')) {
    return !trimmed.startsWith('//');
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function sanitizeUrl(rawUrl: string | undefined | null): string {
  if (!rawUrl) return '';
  const trimmed = rawUrl.trim();
  return isSafeUrl(trimmed) ? trimmed : '';
}

export function parseJsonSafe<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function filterProjects(
  projects: Project[],
  category: string,
  searchQuery: string
): Project[] {
  const normalizedCategory = category.trim().toLowerCase();
  const q = searchQuery.trim().toLowerCase();

  return projects.filter((p) => {
    const matchesCategory =
      !normalizedCategory ||
      normalizedCategory === 'all' ||
      p.category.toLowerCase() === normalizedCategory;

    if (!matchesCategory) return false;
    if (!q) return true;

    const hay = [
      p.title,
      p.category,
      p.short_description,
      ...(p.technologies || []),
    ]
      .join(' ')
      .toLowerCase();

    return hay.includes(q);
  });
}

export function filterExperiments(
  experiments: LabExperiment[],
  category: string
): LabExperiment[] {
  const normalized = category.trim().toLowerCase();
  if (!normalized || normalized === 'all') return experiments;
  return experiments.filter((e) => e.category.toLowerCase() === normalized);
}

export function getAdjacentProjects(
  projects: Project[],
  currentSlug: string
): { previous: Project | null; next: Project | null; index: number } {
  const sorted = [...projects].sort((a, b) => a.sort_order - b.sort_order);
  const index = sorted.findIndex((p) => p.slug === currentSlug);
  if (index === -1 || sorted.length <= 1) {
    return { previous: null, next: null, index };
  }
  const previous = sorted[(index - 1 + sorted.length) % sorted.length];
  const next = sorted[(index + 1) % sorted.length];
  return {
    previous: previous.slug === currentSlug ? null : previous,
    next: next.slug === currentSlug ? null : next,
    index,
  };
}

export interface ContactValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

const VALID_REASONS = ['Build Something', 'Collaborate', 'Say Hello'];

export function validateContactInput(input: {
  name?: string;
  email?: string;
  reason?: string;
  message?: string;
}): ContactValidationResult {
  const errors: Record<string, string> = {};
  const name = (input.name || '').trim();
  const email = (input.email || '').trim();
  const reason = (input.reason || '').trim();
  const message = (input.message || '').trim();

  if (name.length < 2) {
    errors.name = 'Please enter your name (at least 2 characters).';
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = 'Please provide a valid email address.';
  }
  if (!VALID_REASONS.includes(reason)) {
    errors.reason = 'Please choose a contact reason.';
  }
  if (message.length < 10) {
    errors.message = 'Please share at least 10 characters in your message.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function normalizeSectionsOrder(
  sections: ProjectSectionBlock[]
): ProjectSectionBlock[] {
  return [...sections]
    .sort((a, b) => a.sort_order - b.sort_order)
    .map((sec, idx) => ({ ...sec, sort_order: idx + 1 }));
}

export function formatShortDate(isoString: string): string {
  if (!isoString) return '';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export interface ChatTurnInput {
  role: 'user' | 'model';
  text: string;
}

export function sanitizeChatHistory(raw: unknown): ChatTurnInput[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(
      (item): item is { role: unknown; text: unknown } =>
        Boolean(item && typeof item === 'object')
    )
    .map((item) => ({
      role: (item.role === 'model' ? 'model' : 'user') as 'user' | 'model',
      text: typeof item.text === 'string' ? item.text.trim().slice(0, 2000) : '',
    }))
    .filter((item) => item.text.length > 0)
    .slice(-20);
}

