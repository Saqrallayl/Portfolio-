import { db, initSchema, logActivity } from './db';
import {
  DEFAULT_EXPERIENCE,
  DEFAULT_EXPERIMENTS,
  DEFAULT_HOMEPAGE_SETTINGS,
  DEFAULT_NAVIGATION,
  DEFAULT_NOW_ENTRIES,
  DEFAULT_PROFILE,
  DEFAULT_PROJECTS,
  DEFAULT_SITE_SETTINGS,
  DEFAULT_SKILLS,
} from '../data/defaultStudio';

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
    ).run('usmanabdulfatah0730@gmail.com', DEFAULT_PROFILE.name);

    // 2. Site Settings
    db.prepare(
      `INSERT INTO site_settings (id, site_name, tagline, default_theme, accent_color, seo_title, seo_description, footer_note)
       VALUES (1, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      DEFAULT_SITE_SETTINGS.site_name,
      DEFAULT_SITE_SETTINGS.tagline,
      DEFAULT_SITE_SETTINGS.default_theme,
      DEFAULT_SITE_SETTINGS.accent_color,
      DEFAULT_SITE_SETTINGS.seo_title,
      DEFAULT_SITE_SETTINGS.seo_description,
      DEFAULT_SITE_SETTINGS.footer_note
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
      DEFAULT_HOMEPAGE_SETTINGS.hero_label,
      DEFAULT_HOMEPAGE_SETTINGS.hero_headline,
      DEFAULT_HOMEPAGE_SETTINGS.hero_highlight,
      DEFAULT_HOMEPAGE_SETTINGS.hero_subtext,
      DEFAULT_HOMEPAGE_SETTINGS.primary_cta_label,
      DEFAULT_HOMEPAGE_SETTINGS.secondary_cta_label,
      DEFAULT_HOMEPAGE_SETTINGS.hero_image,
      DEFAULT_HOMEPAGE_SETTINGS.demo_video_title,
      DEFAULT_HOMEPAGE_SETTINGS.demo_video_notes,
      DEFAULT_HOMEPAGE_SETTINGS.selected_work_title,
      DEFAULT_HOMEPAGE_SETTINGS.capabilities_headline,
      DEFAULT_HOMEPAGE_SETTINGS.lab_headline,
      DEFAULT_HOMEPAGE_SETTINGS.contact_cta_headline,
      DEFAULT_HOMEPAGE_SETTINGS.contact_cta_subtext,
      JSON.stringify(DEFAULT_HOMEPAGE_SETTINGS.section_order),
      JSON.stringify(DEFAULT_HOMEPAGE_SETTINGS.section_visibility)
    );

    // 4. Navigation Settings
    const insertNav = db.prepare(
      'INSERT INTO navigation_settings (label, path, visible, sort_order) VALUES (?, ?, ?, ?)'
    );
    for (const item of DEFAULT_NAVIGATION) {
      insertNav.run(item.label, item.path, item.visible ? 1 : 0, item.sort_order);
    }

    // 5. Profile / About
    db.prepare(
      `INSERT INTO profile (
        id, name, title, statement, bio, philosophy, interests, direction,
        profile_image, cv_url, email, location, current_focus, availability, social_links_json
      ) VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      DEFAULT_PROFILE.name,
      DEFAULT_PROFILE.title,
      DEFAULT_PROFILE.statement,
      DEFAULT_PROFILE.bio,
      DEFAULT_PROFILE.philosophy,
      DEFAULT_PROFILE.interests,
      DEFAULT_PROFILE.direction,
      DEFAULT_PROFILE.profile_image,
      DEFAULT_PROFILE.cv_url,
      DEFAULT_PROFILE.email,
      DEFAULT_PROFILE.location,
      DEFAULT_PROFILE.current_focus,
      DEFAULT_PROFILE.availability,
      JSON.stringify(DEFAULT_PROFILE.social_links)
    );

    // 6. Experience / Journey Timeline
    const insertExp = db.prepare(
      'INSERT INTO experience (year_label, title, description, sort_order) VALUES (?, ?, ?, ?)'
    );
    for (const t of DEFAULT_EXPERIENCE) {
      insertExp.run(t.year_label, t.title, t.description, t.sort_order);
    }

    // 7. Skills
    const insertSkill = db.prepare(
      'INSERT INTO skills (name, category, description, icon, visible, sort_order) VALUES (?, ?, ?, ?, ?, ?)'
    );
    for (const s of DEFAULT_SKILLS) {
      insertSkill.run(s.name, s.category, s.description, s.icon, s.visible ? 1 : 0, s.sort_order);
    }

    // 8. Projects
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

    for (const p of DEFAULT_PROJECTS) {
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
        p.featured ? 1 : 0,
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
      (p.sections || []).forEach((sec, idx) => {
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
    const insertExpRow = db.prepare(`
      INSERT INTO experiments (
        code, title, slug, category, description, status, published, featured,
        date_label, visual_type, image_url, video_url, demo_url, technologies_json, sort_order
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const exp of DEFAULT_EXPERIMENTS) {
      insertExpRow.run(
        exp.code,
        exp.title,
        exp.slug,
        exp.category,
        exp.description,
        exp.status,
        exp.published ? 1 : 0,
        exp.featured ? 1 : 0,
        exp.date_label,
        exp.visual_type,
        exp.image_url,
        exp.video_url,
        exp.demo_url,
        JSON.stringify(exp.technologies),
        exp.sort_order
      );
    }

    // 10. Now Entries
    const insertNow = db.prepare(
      'INSERT INTO now_entries (section_key, title, items_json, sort_order) VALUES (?, ?, ?, ?)'
    );
    for (const n of DEFAULT_NOW_ENTRIES) {
      insertNow.run(n.section_key, n.title, JSON.stringify(n.items), n.sort_order);
    }

    logActivity('Initialized portfolio studio', 'All CMS collections seeded');
  });

  insertAll();
}
