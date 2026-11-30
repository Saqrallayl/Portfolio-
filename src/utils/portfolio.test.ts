import test from 'node:test';
import assert from 'node:assert/strict';
import {
  slugify,
  isSafeUrl,
  filterProjects,
  filterExperiments,
  getAdjacentProjects,
  validateContactInput,
  sanitizeChatHistory,
} from './portfolio';
import {
  ROUTE_CONTAINER_VARIANTS,
  SECTION_VARIANTS,
  STAGGER_GROUP_VARIANTS,
  STAGGER_ITEM_VARIANTS,
  toProgressPercent,
} from './motion';
import { getDefaultPortfolioBootstrap } from '../data/defaultStudio';
import type { LabExperiment, Project } from '../types/portfolio';

function makeProject(overrides: Partial<Project>): Project {
  return {
    id: 1,
    number: '01',
    title: 'Sample',
    slug: 'sample',
    category: 'Web Application',
    short_description: 'A sample project',
    long_description: '',
    year: '2026',
    duration: '4 Weeks',
    status: 'published',
    featured: true,
    sort_order: 1,
    cover_image: '/src/assets/images/sample.jpg',
    hero_image: '/src/assets/images/sample.jpg',
    gallery: [],
    technologies: ['React', 'TypeScript'],
    live_url: '',
    github_url: '',
    demo_url: '',
    problem: '',
    objective: '',
    solution: '',
    features: [],
    design_process: '',
    development_process: '',
    results: '',
    lessons_learned: '',
    next_steps: '',
    seo_title: '',
    seo_description: '',
    created_at: '',
    updated_at: '',
    ...overrides,
  };
}

test('slugify generates clean lowercase hyphenated slugs', () => {
  assert.equal(slugify("Ma'had Khiyar Al-Huffadh"), 'mahad-khiyar-al-huffadh');
  assert.equal(slugify('  Al-Hujjah  Learning! '), 'al-hujjah-learning');
});

test('isSafeUrl allows relative paths and https URLs while blocking javascript/data URIs', () => {
  assert.equal(isSafeUrl('/work/al-hujjah'), true);
  assert.equal(isSafeUrl('https://github.com/abdulfatah'), true);
  assert.equal(isSafeUrl('http://localhost:3000'), true);
  assert.equal(isSafeUrl('javascript:alert(1)'), false);
  assert.equal(isSafeUrl('data:text/html,<script>alert(1)</script>'), false);
  assert.equal(isSafeUrl('//evil.example.com'), false);
});

test('filterProjects filters by category and search query across title and technologies', () => {
  const list = [
    makeProject({ id: 1, title: 'Al-Hujjah', slug: 'al-hujjah', category: 'Learning', technologies: ['Next.js', 'Supabase'] }),
    makeProject({ id: 2, title: 'ByAmirah', slug: 'byamirah', category: 'E-Commerce', technologies: ['React', 'Stripe'] }),
  ];

  assert.equal(filterProjects(list, 'All', '').length, 2);
  assert.equal(filterProjects(list, 'E-Commerce', '').length, 1);
  assert.equal(filterProjects(list, 'All', 'supabase')[0].slug, 'al-hujjah');
  assert.equal(filterProjects(list, 'Learning', 'stripe').length, 0);
});

test('filterExperiments filters by category cleanly', () => {
  const exps: LabExperiment[] = [
    {
      id: 1,
      code: 'LAB / 001',
      title: 'Magnetic Nav',
      slug: 'magnetic-nav',
      category: 'UI Experiments',
      description: 'Magnetic effect',
      status: 'Active',
      published: true,
      featured: true,
      date_label: '2026',
      visual_type: 'magnetic',
      image_url: '',
      video_url: '',
      demo_url: '',
      technologies: ['React'],
      sort_order: 1,
      created_at: '',
    },
    {
      id: 2,
      code: 'LAB / 002',
      title: 'AI Interface',
      slug: 'ai-interface',
      category: 'AI',
      description: 'AI streaming UI',
      status: 'Exploring',
      published: true,
      featured: false,
      date_label: '2026',
      visual_type: 'ai-wave',
      image_url: '',
      video_url: '',
      demo_url: '',
      technologies: ['TypeScript'],
      sort_order: 2,
      created_at: '',
    },
  ];

  assert.equal(filterExperiments(exps, 'All').length, 2);
  assert.equal(filterExperiments(exps, 'AI')[0].slug, 'ai-interface');
});

test('getAdjacentProjects wraps around project list cleanly', () => {
  const list = [
    makeProject({ id: 1, slug: 'p1', sort_order: 1 }),
    makeProject({ id: 2, slug: 'p2', sort_order: 2 }),
    makeProject({ id: 3, slug: 'p3', sort_order: 3 }),
  ];
  const adj = getAdjacentProjects(list, 'p1');
  assert.equal(adj.previous?.slug, 'p3');
  assert.equal(adj.next?.slug, 'p2');
});

test('validateContactInput enforces required fields and valid reasons', () => {
  const bad = validateContactInput({ name: 'A', email: 'bad', reason: 'Invalid', message: 'Hi' });
  assert.equal(bad.valid, false);
  assert.ok(bad.errors.name);
  assert.ok(bad.errors.email);
  assert.ok(bad.errors.reason);
  assert.ok(bad.errors.message);

  const good = validateContactInput({
    name: 'Zayd Ahmad',
    email: 'zayd@example.com',
    reason: 'Build Something',
    message: 'Looking to collaborate on a web platform.',
  });
  assert.equal(good.valid, true);
});

test('sanitizeChatHistory normalizes roles, filters invalid items, and caps at 20 turns', () => {
  assert.deepEqual(sanitizeChatHistory(null), []);
  assert.deepEqual(sanitizeChatHistory('bad'), []);

  const sanitized = sanitizeChatHistory([
    { role: 'user', text: '  Hello  ' },
    { role: 'system', text: 'Spoofed role should become user' },
    { role: 'model', text: '   ' },
    null,
    { role: 'model', text: 'Valid reply' },
  ]);

  assert.deepEqual(sanitized, [
    { role: 'user', text: 'Hello' },
    { role: 'user', text: 'Spoofed role should become user' },
    { role: 'model', text: 'Valid reply' },
  ]);

  const manyTurns = Array.from({ length: 25 }, (_, i) => ({
    role: i % 2 === 0 ? 'user' : 'model',
    text: `Turn ${i + 1}`,
  }));
  const capped = sanitizeChatHistory(manyTurns);
  assert.equal(capped.length, 20);
  assert.equal(capped[0].text, 'Turn 6');
  assert.equal(capped[19].text, 'Turn 25');
});

test('motion route and section variants configure staggered GPU-composited transitions', () => {
  const enter = ROUTE_CONTAINER_VARIANTS.enter as any;
  const exit = ROUTE_CONTAINER_VARIANTS.exit as any;
  assert.ok(enter.transition.staggerChildren > 0);
  assert.ok(enter.transition.delayChildren >= 0);
  assert.equal(exit.transition.staggerChildren, undefined);
  assert.ok(exit.transition.duration <= enter.transition.duration);

  const allowedKeys = new Set(['opacity', 'y', 'x', 'scale', 'transition']);
  for (const variants of [
    ROUTE_CONTAINER_VARIANTS,
    SECTION_VARIANTS,
    STAGGER_GROUP_VARIANTS,
    STAGGER_ITEM_VARIANTS,
  ]) {
    for (const state of Object.values(variants)) {
      for (const key of Object.keys(state as Record<string, unknown>)) {
        assert.equal(allowedKeys.has(key), true, `Unexpected animated property: ${key}`);
      }
    }
  }
});

test('toProgressPercent clamps and rounds normalized scroll progress', () => {
  assert.equal(toProgressPercent(0), 0);
  assert.equal(toProgressPercent(-0.4), 0);
  assert.equal(toProgressPercent(0.456), 46);
  assert.equal(toProgressPercent(1.25), 100);
  assert.equal(toProgressPercent(Number.NaN), 0);
});

test('getDefaultPortfolioBootstrap returns full fallback studio data for offline/static hosting', () => {
  const bootstrap = getDefaultPortfolioBootstrap();
  assert.equal(bootstrap.profile.name, 'Abdulfatah Usman');
  assert.equal(bootstrap.projects.length, 4);
  assert.equal(bootstrap.experiments.length, 4);
  assert.equal(bootstrap.navigation.length, 6);
  assert.ok(bootstrap.skills.length >= 20);
  assert.ok(bootstrap.nowEntries.length >= 1);
  assert.ok(bootstrap.homepage.hero_headline.length > 0);
});

