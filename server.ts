import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import multer from 'multer';
import { createServer as createViteServer } from 'vite';
import { db, logActivity } from './src/server/db';
import { seedDatabaseIfEmpty } from './src/server/seed';
import {
  clearSessionCookie,
  getAdminAuthConfigState,
  hashPassword,
  requireAdminAuth,
  setSessionCookie,
  signSessionToken,
  verifyAdminCredentials,
  verifySessionToken,
  SESSION_COOKIE_NAME,
  type AuthenticatedRequest,
} from './src/server/auth';
import {
  getActivityLogs,
  getExperience,
  getExperiments,
  getHomepageSettings,
  getMessages,
  getNavigationSettings,
  getNowEntries,
  getProfile,
  getProjectBySlug,
  getProjects,
  getPublicBootstrap,
  getSiteSettings,
  getSkills,
} from './src/server/queries';
import {
  sanitizeChatHistory,
  sanitizeUrl,
  slugify,
  validateContactInput,
} from './src/utils/portfolio';
import { runStudioChat, type ChatSpeedMode } from './src/server/chat';

seedDatabaseIfEmpty();

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const uploadsDir = path.resolve(process.cwd(), 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

app.use(express.json({ limit: '5mb' }));

// Configure strict file uploads (images & PDFs for CV)
const ALLOWED_MIME: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif',
  'application/pdf': '.pdf',
};

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadsDir),
  filename: (_req, file, cb) => {
    const ext = ALLOWED_MIME[file.mimetype] || '.bin';
    const id = crypto.randomUUID();
    cb(null, `${id}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (ALLOWED_MIME[file.mimetype]) {
      cb(null, true);
    } else {
      cb(new Error('Unsupported file type. Allowed: JPG, PNG, WEBP, GIF, PDF.'));
    }
  },
});

// Serve uploaded files safely with path confinement
app.get('/uploads/:filename', (req, res) => {
  const filename = path.basename(req.params.filename || '');
  const resolvedPath = path.resolve(uploadsDir, filename);
  if (!resolvedPath.startsWith(uploadsDir + path.sep) || !fs.existsSync(resolvedPath)) {
    res.status(404).json({ error: 'File not found.' });
    return;
  }
  res.sendFile(resolvedPath);
});

// SEO: robots.txt & dynamic sitemap.xml
app.get('/robots.txt', (req, res) => {
  const baseUrl = process.env.APP_URL?.replace(/\/$/, '') || `${req.protocol}://${req.get('host')}`;
  res.type('text/plain').send(
    `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/admin\n\nSitemap: ${baseUrl}/sitemap.xml\n`
  );
});

app.get('/sitemap.xml', (req, res) => {
  const baseUrl = process.env.APP_URL?.replace(/\/$/, '') || `${req.protocol}://${req.get('host')}`;
  const staticPaths = ['/', '/work', '/lab', '/about', '/now', '/contact'];
  const projects = getProjects(false);
  const urls = [
    ...staticPaths.map((p) => `<url><loc>${baseUrl}${p}</loc><changefreq>weekly</changefreq></url>`),
    ...projects.map(
      (p) =>
        `<url><loc>${baseUrl}/work/${encodeURIComponent(p.slug)}</loc><changefreq>monthly</changefreq></url>`
    ),
  ];
  res
    .type('application/xml')
    .send(
      `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join(
        '\n'
      )}\n</urlset>`
    );
});

// ---------------- PUBLIC API ----------------

app.get('/api/public/bootstrap', (_req, res) => {
  res.json(getPublicBootstrap());
});

app.get('/api/public/projects/:slug', (req, res) => {
  const project = getProjectBySlug(req.params.slug, false);
  if (!project) {
    res.status(404).json({ error: 'Project not found.' });
    return;
  }
  res.json(project);
});

app.post('/api/public/messages', (req, res) => {
  const { name, email, reason, message } = req.body || {};
  const validation = validateContactInput({ name, email, reason, message });
  if (!validation.valid) {
    res.status(400).json({ error: 'Validation failed.', errors: validation.errors });
    return;
  }

  const cleanName = String(name).trim().slice(0, 120);
  const cleanEmail = String(email).trim().slice(0, 180);
  const cleanReason = String(reason).trim();
  const cleanMessage = String(message).trim().slice(0, 4000);

  const result = db
    .prepare('INSERT INTO messages (name, email, reason, message) VALUES (?, ?, ?, ?)')
    .run(cleanName, cleanEmail, cleanReason, cleanMessage);

  logActivity('New visitor message', `${cleanName} · ${cleanReason}`);
  res.status(201).json({ id: Number(result.lastInsertRowid), status: 'received' });
});

app.post('/api/public/chat', async (req, res) => {
  const rawMessage = typeof req.body?.message === 'string' ? req.body.message.trim() : '';
  if (!rawMessage) {
    res.status(400).json({ error: 'Please enter a message before sending.' });
    return;
  }

  const message = rawMessage.slice(0, 2000);
  const history = sanitizeChatHistory(req.body?.history);
  const mode: ChatSpeedMode = req.body?.mode === 'fast' ? 'fast' : 'standard';

  try {
    const result = await runStudioChat({ message, history, mode });
    res.json(result);
  } catch (error: any) {
    const statusCode =
      typeof error?.statusCode === 'number' && error.statusCode >= 400 && error.statusCode < 600
        ? error.statusCode
        : 500;
    res.status(statusCode).json({
      error: error?.message || 'Unable to reach the Studio Guide right now. Please try again.',
    });
  }
});

// ---------------- AUTH API ----------------

app.get('/api/auth/status', (req, res) => {
  const configState = getAdminAuthConfigState();
  let authenticated = false;
  let admin: { email: string; name: string } | null = null;

  const authHeader = req.headers.authorization;
  let token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7).trim() : null;
  if (!token && req.headers.cookie) {
    const match = req.headers.cookie
      .split(';')
      .map((s) => s.trim())
      .find((s) => s.startsWith(`${SESSION_COOKIE_NAME}=`));
    if (match) {
      token = decodeURIComponent(match.split('=').slice(1).join('='));
    }
  }
  if (token) {
    const payload = verifySessionToken(token);
    if (payload) {
      authenticated = true;
      admin = { email: payload.email, name: payload.name };
    }
  }

  res.json({
    needsSetup: configState.needsSetup,
    envPasscodeConfigured: configState.envPasscodeConfigured,
    authenticated,
    admin,
  });
});

app.post('/api/auth/setup', (req, res) => {
  const configState = getAdminAuthConfigState();
  if (!configState.needsSetup) {
    res.status(403).json({ error: 'Admin access has already been configured.' });
    return;
  }

  const password = String(req.body?.password || '');
  if (password.length < 8) {
    res.status(400).json({ error: 'Choose a password of at least 8 characters.' });
    return;
  }

  const adminUser = db
    .prepare("SELECT id, email, name FROM users WHERE role = 'admin' ORDER BY id ASC LIMIT 1")
    .get() as { id: number; email: string; name: string } | undefined;

  if (!adminUser) {
    res.status(500).json({ error: 'Admin account record missing.' });
    return;
  }

  const hash = hashPassword(password);
  const update = db
    .prepare("UPDATE users SET password_hash = ? WHERE id = ? AND password_hash = ''")
    .run(hash, adminUser.id);

  if (update.changes === 0) {
    res.status(403).json({ error: 'Admin password was already claimed.' });
    return;
  }

  const token = signSessionToken({
    sub: String(adminUser.id),
    email: adminUser.email,
    name: adminUser.name,
    role: 'admin',
  });
  setSessionCookie(res, token);
  logActivity('Admin account claimed', adminUser.email);
  res.status(201).json({
    token,
    admin: { email: adminUser.email, name: adminUser.name },
  });
});

app.post('/api/auth/login', (req, res) => {
  const password = String(req.body?.password || '');
  if (!password) {
    res.status(400).json({ error: 'Password is required.' });
    return;
  }

  const { valid, adminUser } = verifyAdminCredentials(password);
  if (!valid || !adminUser) {
    res.status(401).json({ error: 'Invalid credentials.' });
    return;
  }

  const token = signSessionToken({
    sub: String(adminUser.id),
    email: adminUser.email,
    name: adminUser.name,
    role: 'admin',
  });
  setSessionCookie(res, token);
  logActivity('Admin signed in', adminUser.email);
  res.json({
    token,
    admin: { email: adminUser.email, name: adminUser.name },
  });
});

app.post('/api/auth/logout', (_req, res) => {
  clearSessionCookie(res);
  res.json({ ok: true });
});

app.post('/api/auth/change-password', requireAdminAuth, (req: AuthenticatedRequest, res) => {
  const configState = getAdminAuthConfigState();
  if (configState.envPasscodeConfigured) {
    res.status(400).json({
      error: 'ADMIN_PASSWORD is managed via environment secrets. Update it in Settings -> Secrets.',
    });
    return;
  }
  const currentPassword = String(req.body?.currentPassword || '');
  const newPassword = String(req.body?.newPassword || '');
  if (newPassword.length < 8) {
    res.status(400).json({ error: 'New password must be at least 8 characters.' });
    return;
  }
  const { valid, adminUser } = verifyAdminCredentials(currentPassword);
  if (!valid || !adminUser) {
    res.status(401).json({ error: 'Current password is incorrect.' });
    return;
  }
  db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(
    hashPassword(newPassword),
    adminUser.id
  );
  logActivity('Updated admin password', adminUser.email);
  res.json({ ok: true });
});

// ---------------- ADMIN CMS API (PROTECTED) ----------------

app.get('/api/admin/overview', requireAdminAuth, (_req, res) => {
  const projects = getProjects(true);
  const experiments = getExperiments(true);
  const skills = getSkills(true);
  const experience = getExperience();
  const profile = getProfile();
  const nowEntries = getNowEntries();
  const homepage = getHomepageSettings();
  const navigation = getNavigationSettings(true);
  const messages = getMessages();
  const siteSettings = getSiteSettings();
  const activity = getActivityLogs();

  res.json({
    projects,
    experiments,
    skills,
    experience,
    profile,
    nowEntries,
    homepage,
    navigation,
    messages,
    siteSettings,
    activity,
  });
});

// Upload image or CV file
app.post('/api/admin/upload', requireAdminAuth, (req, res) => {
  upload.single('file')(req, res, (err: any) => {
    if (err) {
      res.status(400).json({ error: err.message || 'Upload failed.' });
      return;
    }
    if (!req.file) {
      res.status(400).json({ error: 'No file provided.' });
      return;
    }
    const url = `/uploads/${req.file.filename}`;
    logActivity('Uploaded asset', req.file.originalname);
    res.status(201).json({ url, filename: req.file.filename });
  });
});

// Projects CRUD + Duplicate + Reorder
app.post('/api/admin/projects', requireAdminAuth, (req, res) => {
  const body = req.body || {};
  const title = String(body.title || '').trim();
  if (!title) {
    res.status(400).json({ error: 'Project title is required.' });
    return;
  }
  const rawSlug = slugify(String(body.slug || title)) || `project-${Date.now()}`;
  const existing = db.prepare('SELECT id FROM projects WHERE slug = ?').get(rawSlug);
  const finalSlug = existing ? `${rawSlug}-${Date.now().toString().slice(-4)}` : rawSlug;

  const maxOrderRow = db.prepare('SELECT COALESCE(MAX(sort_order), 0) AS m FROM projects').get() as { m: number };
  const nextOrder = maxOrderRow.m + 1;
  const numStr = String(body.number || String(nextOrder).padStart(2, '0'));

  const result = db
    .prepare(`
      INSERT INTO projects (
        number, title, slug, category, short_description, long_description,
        year, duration, status, featured, sort_order,
        cover_image, hero_image, gallery_json, technologies_json,
        live_url, github_url, demo_url,
        problem, objective, solution, features_json,
        design_process, development_process, results, lessons_learned, next_steps,
        seo_title, seo_description
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `)
    .run(
      numStr,
      title,
      finalSlug,
      String(body.category || 'Web Application'),
      String(body.short_description || ''),
      String(body.long_description || ''),
      String(body.year || '2026'),
      String(body.duration || ''),
      body.status === 'published' ? 'published' : 'draft',
      body.featured ? 1 : 0,
      nextOrder,
      sanitizeUrl(body.cover_image),
      sanitizeUrl(body.hero_image),
      JSON.stringify(Array.isArray(body.gallery) ? body.gallery.map(sanitizeUrl).filter(Boolean) : []),
      JSON.stringify(Array.isArray(body.technologies) ? body.technologies : []),
      sanitizeUrl(body.live_url),
      sanitizeUrl(body.github_url),
      sanitizeUrl(body.demo_url),
      String(body.problem || ''),
      String(body.objective || ''),
      String(body.solution || ''),
      JSON.stringify(Array.isArray(body.features) ? body.features : []),
      String(body.design_process || ''),
      String(body.development_process || ''),
      String(body.results || ''),
      String(body.lessons_learned || ''),
      String(body.next_steps || ''),
      String(body.seo_title || `${title} | Abdulfatah Usman`),
      String(body.seo_description || body.short_description || '')
    );

  const projectId = Number(result.lastInsertRowid);
  if (Array.isArray(body.sections)) {
    const insertSec = db.prepare(`
      INSERT INTO project_sections (
        project_id, block_type, heading, content, media_url, caption, data_json, sort_order
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    body.sections.forEach((sec: any, idx: number) => {
      insertSec.run(
        projectId,
        String(sec.block_type || 'TEXT'),
        String(sec.heading || ''),
        String(sec.content || ''),
        sanitizeUrl(sec.media_url),
        String(sec.caption || ''),
        JSON.stringify(sec.data || {}),
        idx + 1
      );
    });
  }

  logActivity('Created project', title);
  res.status(201).json(getProjectBySlug(finalSlug, true));
});

app.put('/api/admin/projects/:id', requireAdminAuth, (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM projects WHERE id = ?').get(id) as any;
  if (!existing) {
    res.status(404).json({ error: 'Project not found.' });
    return;
  }

  const body = req.body || {};
  const title = String(body.title ?? existing.title).trim();
  if (!title) {
    res.status(400).json({ error: 'Project title is required.' });
    return;
  }
  const slug = slugify(String(body.slug ?? existing.slug)) || existing.slug;
  const conflict = db.prepare('SELECT id FROM projects WHERE slug = ? AND id != ?').get(slug, id);
  if (conflict) {
    res.status(409).json({ error: 'Another project already uses that slug.' });
    return;
  }

  const tx = db.transaction(() => {
    db.prepare(`
      UPDATE projects SET
        number = ?, title = ?, slug = ?, category = ?, short_description = ?, long_description = ?,
        year = ?, duration = ?, status = ?, featured = ?, sort_order = ?,
        cover_image = ?, hero_image = ?, gallery_json = ?, technologies_json = ?,
        live_url = ?, github_url = ?, demo_url = ?,
        problem = ?, objective = ?, solution = ?, features_json = ?,
        design_process = ?, development_process = ?, results = ?, lessons_learned = ?, next_steps = ?,
        seo_title = ?, seo_description = ?, updated_at = datetime('now')
      WHERE id = ?
    `).run(
      String(body.number ?? existing.number),
      title,
      slug,
      String(body.category ?? existing.category),
      String(body.short_description ?? existing.short_description),
      String(body.long_description ?? existing.long_description),
      String(body.year ?? existing.year),
      String(body.duration ?? existing.duration),
      body.status === 'published' ? 'published' : 'draft',
      body.featured ? 1 : 0,
      Number(body.sort_order ?? existing.sort_order),
      body.cover_image !== undefined ? sanitizeUrl(body.cover_image) : existing.cover_image,
      body.hero_image !== undefined ? sanitizeUrl(body.hero_image) : existing.hero_image,
      body.gallery !== undefined
        ? JSON.stringify(body.gallery.map(sanitizeUrl).filter(Boolean))
        : existing.gallery_json,
      body.technologies !== undefined
        ? JSON.stringify(body.technologies)
        : existing.technologies_json,
      body.live_url !== undefined ? sanitizeUrl(body.live_url) : existing.live_url,
      body.github_url !== undefined ? sanitizeUrl(body.github_url) : existing.github_url,
      body.demo_url !== undefined ? sanitizeUrl(body.demo_url) : existing.demo_url,
      String(body.problem ?? existing.problem),
      String(body.objective ?? existing.objective),
      String(body.solution ?? existing.solution),
      body.features !== undefined ? JSON.stringify(body.features) : existing.features_json,
      String(body.design_process ?? existing.design_process),
      String(body.development_process ?? existing.development_process),
      String(body.results ?? existing.results),
      String(body.lessons_learned ?? existing.lessons_learned),
      String(body.next_steps ?? existing.next_steps),
      String(body.seo_title ?? existing.seo_title),
      String(body.seo_description ?? existing.seo_description),
      id
    );

    if (Array.isArray(body.sections)) {
      db.prepare('DELETE FROM project_sections WHERE project_id = ?').run(id);
      const insertSec = db.prepare(`
        INSERT INTO project_sections (
          project_id, block_type, heading, content, media_url, caption, data_json, sort_order
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `);
      body.sections.forEach((sec: any, idx: number) => {
        insertSec.run(
          id,
          String(sec.block_type || 'TEXT'),
          String(sec.heading || ''),
          String(sec.content || ''),
          sanitizeUrl(sec.media_url),
          String(sec.caption || ''),
          JSON.stringify(sec.data || {}),
          idx + 1
        );
      });
    }
  });

  tx();
  logActivity('Updated project', `${title} (${body.status === 'published' ? 'Published' : 'Draft'})`);
  res.json(getProjectBySlug(slug, true));
});

app.post('/api/admin/projects/:id/duplicate', requireAdminAuth, (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM projects WHERE id = ?').get(id) as any;
  if (!existing) {
    res.status(404).json({ error: 'Project not found.' });
    return;
  }
  const newTitle = `${existing.title} (Copy)`;
  const newSlug = `${existing.slug}-copy-${Date.now().toString().slice(-4)}`;
  const maxOrderRow = db.prepare('SELECT COALESCE(MAX(sort_order), 0) AS m FROM projects').get() as { m: number };
  const nextOrder = maxOrderRow.m + 1;

  const info = db
    .prepare(`
      INSERT INTO projects (
        number, title, slug, category, short_description, long_description,
        year, duration, status, featured, sort_order,
        cover_image, hero_image, gallery_json, technologies_json,
        live_url, github_url, demo_url,
        problem, objective, solution, features_json,
        design_process, development_process, results, lessons_learned, next_steps,
        seo_title, seo_description
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'draft', 0, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `)
    .run(
      String(nextOrder).padStart(2, '0'),
      newTitle,
      newSlug,
      existing.category,
      existing.short_description,
      existing.long_description,
      existing.year,
      existing.duration,
      nextOrder,
      existing.cover_image,
      existing.hero_image,
      existing.gallery_json,
      existing.technologies_json,
      existing.live_url,
      existing.github_url,
      existing.demo_url,
      existing.problem,
      existing.objective,
      existing.solution,
      existing.features_json,
      existing.design_process,
      existing.development_process,
      existing.results,
      existing.lessons_learned,
      existing.next_steps,
      existing.seo_title,
      existing.seo_description
    );

  const newId = Number(info.lastInsertRowid);
  const sections = db
    .prepare('SELECT * FROM project_sections WHERE project_id = ? ORDER BY sort_order ASC')
    .all(id) as any[];
  const insertSec = db.prepare(`
    INSERT INTO project_sections (
      project_id, block_type, heading, content, media_url, caption, data_json, sort_order
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const sec of sections) {
    insertSec.run(
      newId,
      sec.block_type,
      sec.heading,
      sec.content,
      sec.media_url,
      sec.caption,
      sec.data_json,
      sec.sort_order
    );
  }
  logActivity('Duplicated project', newTitle);
  res.status(201).json(getProjectBySlug(newSlug, true));
});

app.post('/api/admin/projects/reorder', requireAdminAuth, (req, res) => {
  const orderedIds: number[] = Array.isArray(req.body?.orderedIds) ? req.body.orderedIds : [];
  const update = db.prepare('UPDATE projects SET sort_order = ?, number = ? WHERE id = ?');
  const tx = db.transaction(() => {
    orderedIds.forEach((pid, idx) => {
      update.run(idx + 1, String(idx + 1).padStart(2, '0'), Number(pid));
    });
  });
  tx();
  logActivity('Reordered projects', `${orderedIds.length} items`);
  res.json(getProjects(true));
});

app.delete('/api/admin/projects/:id', requireAdminAuth, (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT title FROM projects WHERE id = ?').get(id) as { title: string } | undefined;
  if (!existing) {
    res.status(404).json({ error: 'Project not found.' });
    return;
  }
  db.prepare('DELETE FROM projects WHERE id = ?').run(id);
  logActivity('Deleted project', existing.title);
  res.json({ ok: true });
});

// Lab Experiments CRUD
app.post('/api/admin/experiments', requireAdminAuth, (req, res) => {
  const body = req.body || {};
  const title = String(body.title || '').trim();
  if (!title) {
    res.status(400).json({ error: 'Experiment title is required.' });
    return;
  }
  const rawSlug = slugify(String(body.slug || title)) || `lab-${Date.now()}`;
  const conflict = db.prepare('SELECT id FROM experiments WHERE slug = ?').get(rawSlug);
  const slug = conflict ? `${rawSlug}-${Date.now().toString().slice(-4)}` : rawSlug;
  const maxOrder = (db.prepare('SELECT COALESCE(MAX(sort_order), 0) AS m FROM experiments').get() as { m: number }).m;
  const code = String(body.code || `LAB / ${String(maxOrder + 1).padStart(3, '0')}`);

  db.prepare(`
    INSERT INTO experiments (
      code, title, slug, category, description, status, published, featured,
      date_label, visual_type, image_url, video_url, demo_url, technologies_json, sort_order
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    code,
    title,
    slug,
    String(body.category || 'UI Experiments'),
    String(body.description || ''),
    String(body.status || 'Exploring'),
    body.published === false ? 0 : 1,
    body.featured ? 1 : 0,
    String(body.date_label || '2026'),
    String(body.visual_type || 'magnetic'),
    sanitizeUrl(body.image_url),
    sanitizeUrl(body.video_url),
    sanitizeUrl(body.demo_url),
    JSON.stringify(Array.isArray(body.technologies) ? body.technologies : []),
    maxOrder + 1
  );

  logActivity('Created experiment', title);
  res.status(201).json(getExperiments(true));
});

app.put('/api/admin/experiments/:id', requireAdminAuth, (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM experiments WHERE id = ?').get(id) as any;
  if (!existing) {
    res.status(404).json({ error: 'Experiment not found.' });
    return;
  }
  const body = req.body || {};
  const title = String(body.title ?? existing.title).trim();
  db.prepare(`
    UPDATE experiments SET
      code = ?, title = ?, category = ?, description = ?, status = ?,
      published = ?, featured = ?, date_label = ?, visual_type = ?,
      image_url = ?, video_url = ?, demo_url = ?, technologies_json = ?
    WHERE id = ?
  `).run(
    String(body.code ?? existing.code),
    title,
    String(body.category ?? existing.category),
    String(body.description ?? existing.description),
    String(body.status ?? existing.status),
    body.published !== undefined ? (body.published ? 1 : 0) : existing.published,
    body.featured !== undefined ? (body.featured ? 1 : 0) : existing.featured,
    String(body.date_label ?? existing.date_label),
    String(body.visual_type ?? existing.visual_type),
    body.image_url !== undefined ? sanitizeUrl(body.image_url) : existing.image_url,
    body.video_url !== undefined ? sanitizeUrl(body.video_url) : existing.video_url,
    body.demo_url !== undefined ? sanitizeUrl(body.demo_url) : existing.demo_url,
    body.technologies !== undefined ? JSON.stringify(body.technologies) : existing.technologies_json,
    id
  );
  logActivity('Updated experiment', title);
  res.json(getExperiments(true));
});

app.delete('/api/admin/experiments/:id', requireAdminAuth, (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT title FROM experiments WHERE id = ?').get(id) as { title: string } | undefined;
  if (!existing) {
    res.status(404).json({ error: 'Experiment not found.' });
    return;
  }
  db.prepare('DELETE FROM experiments WHERE id = ?').run(id);
  logActivity('Deleted experiment', existing.title);
  res.json(getExperiments(true));
});

// Skills CRUD
app.post('/api/admin/skills', requireAdminAuth, (req, res) => {
  const body = req.body || {};
  const name = String(body.name || '').trim();
  if (!name) {
    res.status(400).json({ error: 'Skill name is required.' });
    return;
  }
  const maxOrder = (db.prepare('SELECT COALESCE(MAX(sort_order), 0) AS m FROM skills').get() as { m: number }).m;
  db.prepare(
    'INSERT INTO skills (name, category, description, icon, visible, sort_order) VALUES (?, ?, ?, ?, ?, ?)'
  ).run(
    name,
    String(body.category || 'INTERFACE'),
    String(body.description || ''),
    String(body.icon || 'Code'),
    body.visible === false ? 0 : 1,
    maxOrder + 1
  );
  logActivity('Added skill', name);
  res.status(201).json(getSkills(true));
});

app.put('/api/admin/skills/:id', requireAdminAuth, (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM skills WHERE id = ?').get(id) as any;
  if (!existing) {
    res.status(404).json({ error: 'Skill not found.' });
    return;
  }
  const body = req.body || {};
  db.prepare(
    'UPDATE skills SET name = ?, category = ?, description = ?, icon = ?, visible = ?, sort_order = ? WHERE id = ?'
  ).run(
    String(body.name ?? existing.name),
    String(body.category ?? existing.category),
    String(body.description ?? existing.description),
    String(body.icon ?? existing.icon),
    body.visible !== undefined ? (body.visible ? 1 : 0) : existing.visible,
    Number(body.sort_order ?? existing.sort_order),
    id
  );
  logActivity('Updated skill', String(body.name ?? existing.name));
  res.json(getSkills(true));
});

app.delete('/api/admin/skills/:id', requireAdminAuth, (req, res) => {
  const id = Number(req.params.id);
  db.prepare('DELETE FROM skills WHERE id = ?').run(id);
  logActivity('Removed skill', `#${id}`);
  res.json(getSkills(true));
});

// Experience Timeline CRUD
app.post('/api/admin/experience', requireAdminAuth, (req, res) => {
  const body = req.body || {};
  const year_label = String(body.year_label || '').trim();
  const title = String(body.title || '').trim();
  if (!year_label || !title) {
    res.status(400).json({ error: 'Year and title are required.' });
    return;
  }
  const maxOrder = (db.prepare('SELECT COALESCE(MAX(sort_order), 0) AS m FROM experience').get() as { m: number }).m;
  db.prepare(
    'INSERT INTO experience (year_label, title, description, sort_order) VALUES (?, ?, ?, ?)'
  ).run(year_label, title, String(body.description || ''), maxOrder + 1);
  logActivity('Added journey milestone', `${year_label} — ${title}`);
  res.status(201).json(getExperience());
});

app.put('/api/admin/experience/:id', requireAdminAuth, (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM experience WHERE id = ?').get(id) as any;
  if (!existing) {
    res.status(404).json({ error: 'Milestone not found.' });
    return;
  }
  const body = req.body || {};
  db.prepare(
    'UPDATE experience SET year_label = ?, title = ?, description = ?, sort_order = ? WHERE id = ?'
  ).run(
    String(body.year_label ?? existing.year_label),
    String(body.title ?? existing.title),
    String(body.description ?? existing.description),
    Number(body.sort_order ?? existing.sort_order),
    id
  );
  logActivity('Updated journey milestone', String(body.year_label ?? existing.year_label));
  res.json(getExperience());
});

app.delete('/api/admin/experience/:id', requireAdminAuth, (req, res) => {
  const id = Number(req.params.id);
  db.prepare('DELETE FROM experience WHERE id = ?').run(id);
  logActivity('Deleted journey milestone', `#${id}`);
  res.json(getExperience());
});

// Profile / About
app.put('/api/admin/profile', requireAdminAuth, (req, res) => {
  const body = req.body || {};
  const existing = getProfile();
  db.prepare(`
    UPDATE profile SET
      name = ?, title = ?, statement = ?, bio = ?, philosophy = ?, interests = ?, direction = ?,
      profile_image = ?, cv_url = ?, email = ?, location = ?, current_focus = ?, availability = ?,
      social_links_json = ?
    WHERE id = 1
  `).run(
    String(body.name ?? existing.name),
    String(body.title ?? existing.title),
    String(body.statement ?? existing.statement),
    String(body.bio ?? existing.bio),
    String(body.philosophy ?? existing.philosophy),
    String(body.interests ?? existing.interests),
    String(body.direction ?? existing.direction),
    body.profile_image !== undefined ? sanitizeUrl(body.profile_image) : existing.profile_image,
    body.cv_url !== undefined ? sanitizeUrl(body.cv_url) : existing.cv_url,
    String(body.email ?? existing.email),
    String(body.location ?? existing.location),
    String(body.current_focus ?? existing.current_focus),
    String(body.availability ?? existing.availability),
    JSON.stringify(body.social_links ?? existing.social_links)
  );
  logActivity('Updated profile & about', String(body.name ?? existing.name));
  res.json(getProfile());
});

// Now Page Entries
app.put('/api/admin/now', requireAdminAuth, (req, res) => {
  const entries = Array.isArray(req.body?.entries) ? req.body.entries : [];
  const update = db.prepare(
    "UPDATE now_entries SET title = ?, items_json = ?, updated_at = datetime('now') WHERE id = ?"
  );
  const tx = db.transaction(() => {
    for (const entry of entries) {
      update.run(
        String(entry.title || ''),
        JSON.stringify(Array.isArray(entry.items) ? entry.items.filter((i: string) => i.trim()) : []),
        Number(entry.id)
      );
    }
  });
  tx();
  logActivity('Updated Now snapshot', `${entries.length} sections`);
  res.json(getNowEntries());
});

// Homepage Control
app.put('/api/admin/homepage', requireAdminAuth, (req, res) => {
  const body = req.body || {};
  const existing = getHomepageSettings();
  db.prepare(`
    UPDATE homepage_settings SET
      hero_label = ?, hero_headline = ?, hero_highlight = ?, hero_subtext = ?,
      primary_cta_label = ?, secondary_cta_label = ?, hero_image = ?,
      demo_video_title = ?, demo_video_notes = ?,
      selected_work_title = ?, capabilities_headline = ?, lab_headline = ?,
      contact_cta_headline = ?, contact_cta_subtext = ?,
      section_order_json = ?, section_visibility_json = ?
    WHERE id = 1
  `).run(
    String(body.hero_label ?? existing.hero_label),
    String(body.hero_headline ?? existing.hero_headline),
    String(body.hero_highlight ?? existing.hero_highlight),
    String(body.hero_subtext ?? existing.hero_subtext),
    String(body.primary_cta_label ?? existing.primary_cta_label),
    String(body.secondary_cta_label ?? existing.secondary_cta_label),
    body.hero_image !== undefined ? sanitizeUrl(body.hero_image) : existing.hero_image,
    String(body.demo_video_title ?? existing.demo_video_title),
    String(body.demo_video_notes ?? existing.demo_video_notes),
    String(body.selected_work_title ?? existing.selected_work_title),
    String(body.capabilities_headline ?? existing.capabilities_headline),
    String(body.lab_headline ?? existing.lab_headline),
    String(body.contact_cta_headline ?? existing.contact_cta_headline),
    String(body.contact_cta_subtext ?? existing.contact_cta_subtext),
    JSON.stringify(body.section_order ?? existing.section_order),
    JSON.stringify(body.section_visibility ?? existing.section_visibility)
  );
  logActivity('Updated homepage layout', 'Hero & section order saved');
  res.json(getHomepageSettings());
});

// Navigation Settings
app.put('/api/admin/navigation', requireAdminAuth, (req, res) => {
  const items = Array.isArray(req.body?.items) ? req.body.items : [];
  const update = db.prepare(
    'UPDATE navigation_settings SET label = ?, path = ?, visible = ?, sort_order = ? WHERE id = ?'
  );
  const tx = db.transaction(() => {
    items.forEach((item: any, idx: number) => {
      update.run(
        String(item.label || ''),
        String(item.path || '/'),
        item.visible ? 1 : 0,
        idx + 1,
        Number(item.id)
      );
    });
  });
  tx();
  logActivity('Updated navigation links', `${items.length} routes`);
  res.json(getNavigationSettings(true));
});

// Site Settings & Appearance
app.put('/api/admin/site-settings', requireAdminAuth, (req, res) => {
  const body = req.body || {};
  const existing = getSiteSettings();
  db.prepare(`
    UPDATE site_settings SET
      site_name = ?, tagline = ?, default_theme = ?, accent_color = ?,
      seo_title = ?, seo_description = ?, footer_note = ?
    WHERE id = 1
  `).run(
    String(body.site_name ?? existing.site_name),
    String(body.tagline ?? existing.tagline),
    body.default_theme === 'obsidian' ? 'obsidian' : 'ivory',
    String(body.accent_color ?? existing.accent_color),
    String(body.seo_title ?? existing.seo_title),
    String(body.seo_description ?? existing.seo_description),
    String(body.footer_note ?? existing.footer_note)
  );
  logActivity('Updated site settings', String(body.site_name ?? existing.site_name));
  res.json(getSiteSettings());
});

// Messages Inbox
app.patch('/api/admin/messages/:id', requireAdminAuth, (req, res) => {
  const id = Number(req.params.id);
  const read = req.body?.read ? 1 : 0;
  db.prepare('UPDATE messages SET read = ? WHERE id = ?').run(read, id);
  res.json(getMessages());
});

app.delete('/api/admin/messages/:id', requireAdminAuth, (req, res) => {
  const id = Number(req.params.id);
  db.prepare('DELETE FROM messages WHERE id = ?').run(id);
  logActivity('Deleted message', `#${id}`);
  res.json(getMessages());
});

// ---------------- VITE / STATIC SERVING ----------------

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://localhost:${PORT}`);
  });
}

startServer();
