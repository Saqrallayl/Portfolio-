import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Eye,
  EyeOff,
  GripVertical,
  Plus,
  Trash2,
  Upload,
} from 'lucide-react';
import type {
  ContactMessage,
  ExperienceItem,
  HomepageSectionId,
  HomepageSettings,
  LabExperiment,
  LabVisualType,
  NavigationItem,
  NowEntry,
  ProfileData,
  SiteSettings,
  SkillCategory,
  SkillItem,
} from '../../types/portfolio';
import { formatShortDate } from '../../utils/portfolio';

const SKILL_CATEGORIES: SkillCategory[] = [
  'INTERFACE',
  'BACKEND',
  'DATA',
  'INFRASTRUCTURE',
  'AI & EXPLORATION',
  'DESIGN',
];

const SECTION_LABELS: Record<HomepageSectionId, string> = {
  hero: 'Hero',
  selected_work: 'Selected Work',
  how_i_build: 'How I Build',
  lab: 'Lab',
  about: 'About',
  now: 'Now',
  contact: 'Contact',
};

// ---------------- LAB MANAGER ----------------
export const LabManager: React.FC<{
  experiments: LabExperiment[];
  onRefresh: () => Promise<void>;
  apiFetch: (url: string, opts?: RequestInit) => Promise<any>;
  onUpload: (file: File) => Promise<string>;
}> = ({ experiments, onRefresh, apiFetch, onUpload }) => {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('UI Experiments');
  const [status, setStatus] = useState<'Active' | 'Exploring' | 'Archived'>('Exploring');
  const [description, setDescription] = useState('');
  const [visualType, setVisualType] = useState<LabVisualType>('magnetic');
  const [imageUrl, setImageUrl] = useState('');
  const [techs, setTechs] = useState('React, TypeScript');
  const [saving, setSaving] = useState(false);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setSaving(true);
    try {
      await apiFetch('/api/admin/experiments', {
        method: 'POST',
        body: JSON.stringify({
          title,
          category,
          status,
          description,
          visual_type: visualType,
          image_url: imageUrl,
          technologies: techs
            .split(',')
            .map((t) => t.trim())
            .filter(Boolean),
          published: true,
          featured: true,
        }),
      });
      setTitle('');
      setDescription('');
      setImageUrl('');
      await onRefresh();
    } finally {
      setSaving(false);
    }
  };

  const togglePublish = async (exp: LabExperiment) => {
    await apiFetch(`/api/admin/experiments/${exp.id}`, {
      method: 'PUT',
      body: JSON.stringify({ published: !exp.published }),
    });
    await onRefresh();
  };

  const toggleFeatured = async (exp: LabExperiment) => {
    await apiFetch(`/api/admin/experiments/${exp.id}`, {
      method: 'PUT',
      body: JSON.stringify({ featured: !exp.featured }),
    });
    await onRefresh();
  };

  const remove = async (id: number) => {
    await apiFetch(`/api/admin/experiments/${id}`, { method: 'DELETE' });
    await onRefresh();
  };

  return (
    <div className="space-y-8">
      <form
        onSubmit={handleCreate}
        className="p-6 rounded-2xl bg-[#181815] border border-[#F4F1EA]/12 space-y-4"
      >
        <h2 className="font-editorial text-xl font-semibold">Add Lab Experiment</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Experiment title"
            className="min-h-[40px] px-3.5 rounded-lg bg-[#11110F] border border-[#F4F1EA]/15 text-sm"
          />
          <input
            type="text"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            placeholder="Category (e.g. AI, UI Experiments, Tools)"
            className="min-h-[40px] px-3.5 rounded-lg bg-[#11110F] border border-[#F4F1EA]/15 text-sm"
          />
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as any)}
            className="min-h-[40px] px-3.5 rounded-lg bg-[#11110F] border border-[#F4F1EA]/15 text-sm"
          >
            <option value="Exploring">Exploring</option>
            <option value="Active">Active</option>
            <option value="Archived">Archived</option>
          </select>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <select
            value={visualType}
            onChange={(e) => setVisualType(e.target.value as LabVisualType)}
            className="min-h-[40px] px-3.5 rounded-lg bg-[#11110F] border border-[#F4F1EA]/15 text-sm"
          >
            <option value="magnetic">Visual: Magnetic Field</option>
            <option value="ai-wave">Visual: AI Wave</option>
            <option value="cube-3d">Visual: 3D Cube</option>
            <option value="auth-shield">Visual: Auth Shield</option>
            <option value="image">Visual: Custom Uploaded Image</option>
          </select>
          <input
            type="text"
            value={techs}
            onChange={(e) => setTechs(e.target.value)}
            placeholder="Technologies (comma-separated)"
            className="min-h-[40px] px-3.5 rounded-lg bg-[#11110F] border border-[#F4F1EA]/15 text-sm"
          />
          <label className="min-h-[40px] px-3.5 rounded-lg border border-[#F4F1EA]/15 inline-flex items-center justify-center gap-2 text-xs cursor-pointer hover:border-[#B85C38]">
            <Upload className="w-3.5 h-3.5 text-[#B85C38]" />
            <span>{imageUrl ? 'Image Attached' : 'Upload Preview Image'}</span>
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={async (e) => {
                const f = e.target.files?.[0];
                if (f) {
                  const url = await onUpload(f);
                  setImageUrl(url);
                  setVisualType('image');
                }
              }}
            />
          </label>
        </div>

        <textarea
          rows={2}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="What are you exploring in this experiment?"
          className="w-full p-3 rounded-lg bg-[#11110F] border border-[#F4F1EA]/15 text-sm"
        />

        <button
          type="submit"
          disabled={saving}
          className="min-h-[40px] px-5 py-2 rounded-lg bg-[#B85C38] hover:bg-[#a04d2c] text-xs font-medium text-[#F4F1EA] inline-flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          <span>{saving ? 'Adding...' : 'Create Experiment'}</span>
        </button>
      </form>

      <div className="space-y-3">
        {experiments.map((exp) => (
          <div
            key={exp.id}
            className="p-4 rounded-xl bg-[#181815] border border-[#F4F1EA]/12 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs text-[#A8A298]">
                <span className="font-mono-ui text-[#B85C38]">{exp.code}</span>
                <span>·</span>
                <span>{exp.category}</span>
                <span>·</span>
                <span>{exp.published ? 'Published' : 'Hidden'}</span>
              </div>
              <h3 className="font-semibold text-sm">{exp.title}</h3>
              <p className="text-xs text-[#A8A298]">{exp.description}</p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => toggleFeatured(exp)}
                className={`px-3 py-1.5 rounded-lg text-xs border ${
                  exp.featured
                    ? 'border-[#B85C38] text-[#B85C38]'
                    : 'border-[#F4F1EA]/15 text-[#A8A298]'
                }`}
              >
                {exp.featured ? 'Featured' : 'Feature'}
              </button>
              <button
                type="button"
                onClick={() => togglePublish(exp)}
                className="px-3 py-1.5 rounded-lg text-xs border border-[#F4F1EA]/15 hover:border-[#B85C38]"
              >
                {exp.published ? 'Unpublish' : 'Publish'}
              </button>
              <button
                type="button"
                onClick={() => remove(exp.id)}
                aria-label={`Delete ${exp.title}`}
                className="p-2 rounded-lg border border-[#F4F1EA]/15 text-[#E57353] hover:bg-white/5"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// ---------------- SKILLS MANAGER (No fake percentages!) ----------------
export const SkillsManager: React.FC<{
  skills: SkillItem[];
  onRefresh: () => Promise<void>;
  apiFetch: (url: string, opts?: RequestInit) => Promise<any>;
}> = ({ skills, onRefresh, apiFetch }) => {
  const [name, setName] = useState('');
  const [category, setCategory] = useState<SkillCategory>('INTERFACE');
  const [description, setDescription] = useState('');

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    await apiFetch('/api/admin/skills', {
      method: 'POST',
      body: JSON.stringify({ name, category, description, visible: true }),
    });
    setName('');
    setDescription('');
    await onRefresh();
  };

  const toggleVisible = async (s: SkillItem) => {
    await apiFetch(`/api/admin/skills/${s.id}`, {
      method: 'PUT',
      body: JSON.stringify({ visible: !s.visible }),
    });
    await onRefresh();
  };

  const remove = async (id: number) => {
    await apiFetch(`/api/admin/skills/${id}`, { method: 'DELETE' });
    await onRefresh();
  };

  return (
    <div className="space-y-8">
      <form
        onSubmit={handleAdd}
        className="p-6 rounded-2xl bg-[#181815] border border-[#F4F1EA]/12 space-y-4"
      >
        <div className="flex items-center justify-between">
          <h2 className="font-editorial text-xl font-semibold">Add Capability / Skill</h2>
          <span className="text-xs text-[#A8A298]">Displayed cleanly without fake percentages</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Skill name (e.g. TypeScript)"
            className="min-h-[40px] px-3.5 rounded-lg bg-[#11110F] border border-[#F4F1EA]/15 text-sm"
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as SkillCategory)}
            className="min-h-[40px] px-3.5 rounded-lg bg-[#11110F] border border-[#F4F1EA]/15 text-sm"
          >
            {SKILL_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Short role description"
            className="min-h-[40px] px-3.5 rounded-lg bg-[#11110F] border border-[#F4F1EA]/15 text-sm"
          />
        </div>
        <button
          type="submit"
          className="min-h-[40px] px-5 py-2 rounded-lg bg-[#B85C38] hover:bg-[#a04d2c] text-xs font-medium text-[#F4F1EA] inline-flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          <span>Add Skill</span>
        </button>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {skills.map((s) => (
          <div
            key={s.id}
            className="p-4 rounded-xl bg-[#181815] border border-[#F4F1EA]/12 flex items-center justify-between gap-4"
          >
            <div>
              <p className="text-[11px] uppercase tracking-[0.16em] text-[#B85C38]">{s.category}</p>
              <p className="text-sm font-semibold">{s.name}</p>
              {s.description && <p className="text-xs text-[#A8A298]">{s.description}</p>}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => toggleVisible(s)}
                aria-label={s.visible ? `Hide ${s.name}` : `Show ${s.name}`}
                className="p-2 rounded-lg border border-[#F4F1EA]/15 text-[#A8A298] hover:text-[#F4F1EA]"
              >
                {s.visible ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
              </button>
              <button
                type="button"
                onClick={() => remove(s.id)}
                aria-label={`Delete ${s.name}`}
                className="p-2 rounded-lg border border-[#F4F1EA]/15 text-[#E57353]"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// ---------------- EXPERIENCE TIMELINE MANAGER ----------------
export const ExperienceManager: React.FC<{
  experience: ExperienceItem[];
  onRefresh: () => Promise<void>;
  apiFetch: (url: string, opts?: RequestInit) => Promise<any>;
}> = ({ experience, onRefresh, apiFetch }) => {
  const [year, setYear] = useState('2026');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!year.trim() || !title.trim()) return;
    await apiFetch('/api/admin/experience', {
      method: 'POST',
      body: JSON.stringify({ year_label: year, title, description }),
    });
    setTitle('');
    setDescription('');
    await onRefresh();
  };

  const remove = async (id: number) => {
    await apiFetch(`/api/admin/experience/${id}`, { method: 'DELETE' });
    await onRefresh();
  };

  return (
    <div className="space-y-8">
      <form
        onSubmit={handleAdd}
        className="p-6 rounded-2xl bg-[#181815] border border-[#F4F1EA]/12 space-y-4"
      >
        <h2 className="font-editorial text-xl font-semibold">Add Journey Milestone</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <input
            type="text"
            value={year}
            onChange={(e) => setYear(e.target.value)}
            placeholder="Year (e.g. 2026 or NOW)"
            className="min-h-[40px] px-3.5 rounded-lg bg-[#11110F] border border-[#F4F1EA]/15 text-sm font-mono-ui"
          />
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Milestone headline"
            className="md:col-span-2 min-h-[40px] px-3.5 rounded-lg bg-[#11110F] border border-[#F4F1EA]/15 text-sm"
          />
        </div>
        <textarea
          rows={2}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Concise description..."
          className="w-full p-3 rounded-lg bg-[#11110F] border border-[#F4F1EA]/15 text-sm"
        />
        <button
          type="submit"
          className="min-h-[40px] px-5 py-2 rounded-lg bg-[#B85C38] text-xs font-medium text-[#F4F1EA] inline-flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          <span>Add Milestone</span>
        </button>
      </form>

      <div className="space-y-3">
        {experience.map((item) => (
          <div
            key={item.id}
            className="p-4 rounded-xl bg-[#181815] border border-[#F4F1EA]/12 flex items-start justify-between gap-4"
          >
            <div>
              <p className="font-mono-ui text-xs text-[#B85C38]">{item.year_label}</p>
              <p className="text-sm font-semibold">{item.title}</p>
              <p className="text-xs text-[#A8A298] mt-1">{item.description}</p>
            </div>
            <button
              type="button"
              onClick={() => remove(item.id)}
              aria-label={`Delete ${item.title}`}
              className="p-2 rounded-lg border border-[#F4F1EA]/15 text-[#E57353]"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

// ---------------- ABOUT / PROFILE MANAGER ----------------
export const AboutManager: React.FC<{
  profile: ProfileData;
  onRefresh: () => Promise<void>;
  apiFetch: (url: string, opts?: RequestInit) => Promise<any>;
  onUpload: (file: File) => Promise<string>;
}> = ({ profile, onRefresh, apiFetch, onUpload }) => {
  const [form, setForm] = useState<ProfileData>(profile);
  const [saved, setSaved] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiFetch('/api/admin/profile', {
      method: 'PUT',
      body: JSON.stringify(form),
    });
    setSaved(true);
    await onRefresh();
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <form
      onSubmit={handleSave}
      className="p-6 rounded-2xl bg-[#181815] border border-[#F4F1EA]/12 space-y-5"
    >
      <div className="flex items-center justify-between">
        <h2 className="font-editorial text-xl font-semibold">Profile &amp; About Content</h2>
        {saved && (
          <span className="text-xs text-[#B85C38] inline-flex items-center gap-1">
            <Check className="w-3.5 h-3.5" /> Saved
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label className="block text-xs text-[#A8A298]">Name</label>
          <input
            type="text"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full min-h-[40px] px-3.5 rounded-lg bg-[#11110F] border border-[#F4F1EA]/15 text-sm"
          />
        </div>
        <div className="space-y-1.5">
          <label className="block text-xs text-[#A8A298]">Professional Title</label>
          <input
            type="text"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="w-full min-h-[40px] px-3.5 rounded-lg bg-[#11110F] border border-[#F4F1EA]/15 text-sm"
          />
        </div>
        <div className="space-y-1.5">
          <label className="block text-xs text-[#A8A298]">Email</label>
          <input
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="w-full min-h-[40px] px-3.5 rounded-lg bg-[#11110F] border border-[#F4F1EA]/15 text-sm"
          />
        </div>
        <div className="space-y-1.5">
          <label className="block text-xs text-[#A8A298]">Location</label>
          <input
            type="text"
            value={form.location}
            onChange={(e) => setForm({ ...form, location: e.target.value })}
            className="w-full min-h-[40px] px-3.5 rounded-lg bg-[#11110F] border border-[#F4F1EA]/15 text-sm"
          />
        </div>
        <div className="space-y-1.5">
          <label className="block text-xs text-[#A8A298]">Current Focus</label>
          <input
            type="text"
            value={form.current_focus}
            onChange={(e) => setForm({ ...form, current_focus: e.target.value })}
            className="w-full min-h-[40px] px-3.5 rounded-lg bg-[#11110F] border border-[#F4F1EA]/15 text-sm"
          />
        </div>
        <div className="space-y-1.5">
          <label className="block text-xs text-[#A8A298]">Availability</label>
          <input
            type="text"
            value={form.availability}
            onChange={(e) => setForm({ ...form, availability: e.target.value })}
            className="w-full min-h-[40px] px-3.5 rounded-lg bg-[#11110F] border border-[#F4F1EA]/15 text-sm"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="block text-xs text-[#A8A298]">Editorial Statement</label>
        <input
          type="text"
          value={form.statement}
          onChange={(e) => setForm({ ...form, statement: e.target.value })}
          className="w-full min-h-[40px] px-3.5 rounded-lg bg-[#11110F] border border-[#F4F1EA]/15 text-sm"
        />
      </div>

      <div className="space-y-1.5">
        <label className="block text-xs text-[#A8A298]">Biography</label>
        <textarea
          rows={3}
          value={form.bio}
          onChange={(e) => setForm({ ...form, bio: e.target.value })}
          className="w-full p-3 rounded-lg bg-[#11110F] border border-[#F4F1EA]/15 text-sm"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="space-y-1.5">
          <label className="block text-xs text-[#A8A298]">Philosophy</label>
          <textarea
            rows={3}
            value={form.philosophy}
            onChange={(e) => setForm({ ...form, philosophy: e.target.value })}
            className="w-full p-3 rounded-lg bg-[#11110F] border border-[#F4F1EA]/15 text-xs"
          />
        </div>
        <div className="space-y-1.5">
          <label className="block text-xs text-[#A8A298]">Interests</label>
          <textarea
            rows={3}
            value={form.interests}
            onChange={(e) => setForm({ ...form, interests: e.target.value })}
            className="w-full p-3 rounded-lg bg-[#11110F] border border-[#F4F1EA]/15 text-xs"
          />
        </div>
        <div className="space-y-1.5">
          <label className="block text-xs text-[#A8A298]">Current Direction</label>
          <textarea
            rows={3}
            value={form.direction}
            onChange={(e) => setForm({ ...form, direction: e.target.value })}
            className="w-full p-3 rounded-lg bg-[#11110F] border border-[#F4F1EA]/15 text-xs"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-[#F4F1EA]/10">
        <div className="space-y-1.5">
          <label className="block text-xs text-[#A8A298]">Profile Image</label>
          <div className="flex gap-2">
            <input
              type="text"
              value={form.profile_image}
              onChange={(e) => setForm({ ...form, profile_image: e.target.value })}
              className="flex-1 min-h-[38px] px-3 rounded-lg bg-[#11110F] border border-[#F4F1EA]/15 text-xs"
            />
            <label className="px-3 rounded-lg border border-[#F4F1EA]/15 inline-flex items-center gap-1.5 text-xs cursor-pointer hover:border-[#B85C38]">
              <Upload className="w-3.5 h-3.5 text-[#B85C38]" />
              <span>Upload</span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={async (e) => {
                  const f = e.target.files?.[0];
                  if (f) {
                    const url = await onUpload(f);
                    setForm((prev) => ({ ...prev, profile_image: url }));
                  }
                }}
              />
            </label>
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs text-[#A8A298]">CV / Resume (PDF Upload or URL)</label>
          <div className="flex gap-2">
            <input
              type="text"
              value={form.cv_url}
              onChange={(e) => setForm({ ...form, cv_url: e.target.value })}
              placeholder="Upload a PDF CV..."
              className="flex-1 min-h-[38px] px-3 rounded-lg bg-[#11110F] border border-[#F4F1EA]/15 text-xs"
            />
            <label className="px-3 rounded-lg border border-[#F4F1EA]/15 inline-flex items-center gap-1.5 text-xs cursor-pointer hover:border-[#B85C38]">
              <Upload className="w-3.5 h-3.5 text-[#B85C38]" />
              <span>Upload CV</span>
              <input
                type="file"
                accept="application/pdf,image/*"
                className="hidden"
                onChange={async (e) => {
                  const f = e.target.files?.[0];
                  if (f) {
                    const url = await onUpload(f);
                    setForm((prev) => ({ ...prev, cv_url: url }));
                  }
                }}
              />
            </label>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <input
          type="url"
          value={form.social_links?.github || ''}
          onChange={(e) =>
            setForm({ ...form, social_links: { ...form.social_links, github: e.target.value } })
          }
          placeholder="GitHub URL"
          className="min-h-[38px] px-3 rounded-lg bg-[#11110F] border border-[#F4F1EA]/15 text-xs"
        />
        <input
          type="url"
          value={form.social_links?.linkedin || ''}
          onChange={(e) =>
            setForm({ ...form, social_links: { ...form.social_links, linkedin: e.target.value } })
          }
          placeholder="LinkedIn URL"
          className="min-h-[38px] px-3 rounded-lg bg-[#11110F] border border-[#F4F1EA]/15 text-xs"
        />
        <input
          type="url"
          value={form.social_links?.x || ''}
          onChange={(e) =>
            setForm({ ...form, social_links: { ...form.social_links, x: e.target.value } })
          }
          placeholder="X / Twitter URL"
          className="min-h-[38px] px-3 rounded-lg bg-[#11110F] border border-[#F4F1EA]/15 text-xs"
        />
      </div>

      <button
        type="submit"
        className="min-h-[42px] px-6 py-2 rounded-lg bg-[#B85C38] hover:bg-[#a04d2c] text-xs font-medium text-[#F4F1EA]"
      >
        Save Profile &amp; About
      </button>
    </form>
  );
};

// ---------------- NOW PAGE MANAGER ----------------
export const NowManager: React.FC<{
  entries: NowEntry[];
  onRefresh: () => Promise<void>;
  apiFetch: (url: string, opts?: RequestInit) => Promise<any>;
}> = ({ entries, onRefresh, apiFetch }) => {
  const [drafts, setDrafts] = useState<NowEntry[]>(entries);
  const [saved, setSaved] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiFetch('/api/admin/now', {
      method: 'PUT',
      body: JSON.stringify({ entries: drafts }),
    });
    setSaved(true);
    await onRefresh();
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="font-editorial text-xl font-semibold">Edit Living /now Snapshot</h2>
        <div className="flex items-center gap-3">
          {saved && <span className="text-xs text-[#B85C38]">Saved</span>}
          <button
            type="submit"
            className="min-h-[40px] px-5 py-2 rounded-lg bg-[#B85C38] text-xs font-medium text-[#F4F1EA]"
          >
            Save Now Page
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {drafts.map((entry, idx) => (
          <div
            key={entry.id}
            className="p-5 rounded-2xl bg-[#181815] border border-[#F4F1EA]/12 space-y-3"
          >
            <input
              type="text"
              value={entry.title}
              onChange={(e) =>
                setDrafts((prev) =>
                  prev.map((item, i) => (i === idx ? { ...item, title: e.target.value } : item))
                )
              }
              className="w-full min-h-[36px] px-3 rounded-lg bg-[#11110F] border border-[#F4F1EA]/15 text-xs font-semibold tracking-wider text-[#B85C38]"
            />
            <textarea
              rows={4}
              value={entry.items.join('\n')}
              onChange={(e) =>
                setDrafts((prev) =>
                  prev.map((item, i) =>
                    i === idx ? { ...item, items: e.target.value.split('\n') } : item
                  )
                )
              }
              placeholder="One bullet per line..."
              className="w-full p-3 rounded-lg bg-[#11110F] border border-[#F4F1EA]/15 text-xs leading-relaxed"
            />
          </div>
        ))}
      </div>
    </form>
  );
};

// ---------------- MESSAGES INBOX ----------------
export const MessagesInbox: React.FC<{
  messages: ContactMessage[];
  onRefresh: () => Promise<void>;
  apiFetch: (url: string, opts?: RequestInit) => Promise<any>;
}> = ({ messages, onRefresh, apiFetch }) => {
  const toggleRead = async (m: ContactMessage) => {
    await apiFetch(`/api/admin/messages/${m.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ read: !m.read }),
    });
    await onRefresh();
  };

  const remove = async (id: number) => {
    await apiFetch(`/api/admin/messages/${id}`, { method: 'DELETE' });
    await onRefresh();
  };

  if (messages.length === 0) {
    return (
      <div className="p-12 rounded-2xl bg-[#181815] border border-[#F4F1EA]/12 text-center space-y-2">
        <p className="font-editorial text-2xl">Inbox is clear</p>
        <p className="text-xs text-[#A8A298]">
          Messages submitted through the /contact page will appear here.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {messages.map((m) => (
        <div
          key={m.id}
          className={`p-5 rounded-2xl border space-y-3 ${
            m.read
              ? 'bg-[#181815] border-[#F4F1EA]/10'
              : 'bg-[#181815] border-[#B85C38]/50'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-0.5">
              <div className="flex items-center gap-2 text-xs">
                <span className="font-semibold text-[#F4F1EA]">{m.name}</span>
                <span className="text-[#A8A298]">({m.email})</span>
                <span className="text-[#B85C38]">· {m.reason}</span>
                {!m.read && <span className="text-[#B85C38] font-medium">· Unread</span>}
              </div>
              <p className="text-[11px] text-[#A8A298]">{formatShortDate(m.created_at)}</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => toggleRead(m)}
                className="px-3 py-1.5 rounded-lg border border-[#F4F1EA]/15 text-xs hover:border-[#B85C38]"
              >
                {m.read ? 'Mark Unread' : 'Mark Read'}
              </button>
              <button
                type="button"
                onClick={() => remove(m.id)}
                aria-label={`Delete message from ${m.name}`}
                className="p-2 rounded-lg border border-[#F4F1EA]/15 text-[#E57353]"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
          <p className="text-sm text-[#F4F1EA]/90 leading-relaxed whitespace-pre-line">
            {m.message}
          </p>
        </div>
      ))}
    </div>
  );
};

// ---------------- HOMEPAGE CONTROL ----------------
export const HomepageControl: React.FC<{
  homepage: HomepageSettings;
  onRefresh: () => Promise<void>;
  apiFetch: (url: string, opts?: RequestInit) => Promise<any>;
  onUpload: (file: File) => Promise<string>;
}> = ({ homepage, onRefresh, apiFetch, onUpload }) => {
  const [form, setForm] = useState<HomepageSettings>(homepage);
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const [saved, setSaved] = useState(false);

  const moveSection = (from: number, to: number) => {
    if (to < 0 || to >= form.section_order.length) return;
    const next = [...form.section_order];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    setForm({ ...form, section_order: next });
  };

  const toggleVis = (id: HomepageSectionId) => {
    setForm({
      ...form,
      section_visibility: {
        ...form.section_visibility,
        [id]: !form.section_visibility[id],
      },
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiFetch('/api/admin/homepage', {
      method: 'PUT',
      body: JSON.stringify(form),
    });
    setSaved(true);
    await onRefresh();
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="p-6 rounded-2xl bg-[#181815] border border-[#F4F1EA]/12 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-editorial text-xl font-semibold">Hero &amp; Headlines</h2>
          {saved && <span className="text-xs text-[#B85C38]">Saved</span>}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-1.5">
            <label className="block text-xs text-[#A8A298]">Hero Label</label>
            <input
              type="text"
              value={form.hero_label}
              onChange={(e) => setForm({ ...form, hero_label: e.target.value })}
              className="w-full min-h-[40px] px-3 rounded-lg bg-[#11110F] border border-[#F4F1EA]/15 text-xs"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-xs text-[#A8A298]">Hero Headline</label>
            <input
              type="text"
              value={form.hero_headline}
              onChange={(e) => setForm({ ...form, hero_headline: e.target.value })}
              className="w-full min-h-[40px] px-3 rounded-lg bg-[#11110F] border border-[#F4F1EA]/15 text-xs"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-xs text-[#A8A298]">Copper Highlight Word</label>
            <input
              type="text"
              value={form.hero_highlight}
              onChange={(e) => setForm({ ...form, hero_highlight: e.target.value })}
              className="w-full min-h-[40px] px-3 rounded-lg bg-[#11110F] border border-[#F4F1EA]/15 text-xs"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs text-[#A8A298]">Hero Subtext</label>
          <input
            type="text"
            value={form.hero_subtext}
            onChange={(e) => setForm({ ...form, hero_subtext: e.target.value })}
            className="w-full min-h-[40px] px-3 rounded-lg bg-[#11110F] border border-[#F4F1EA]/15 text-xs"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <input
            type="text"
            value={form.selected_work_title}
            onChange={(e) => setForm({ ...form, selected_work_title: e.target.value })}
            placeholder="Selected Work Title"
            className="min-h-[40px] px-3 rounded-lg bg-[#11110F] border border-[#F4F1EA]/15 text-xs"
          />
          <input
            type="text"
            value={form.capabilities_headline}
            onChange={(e) => setForm({ ...form, capabilities_headline: e.target.value })}
            placeholder="Capabilities Headline"
            className="min-h-[40px] px-3 rounded-lg bg-[#11110F] border border-[#F4F1EA]/15 text-xs"
          />
          <input
            type="text"
            value={form.lab_headline}
            onChange={(e) => setForm({ ...form, lab_headline: e.target.value })}
            placeholder="Lab Headline"
            className="min-h-[40px] px-3 rounded-lg bg-[#11110F] border border-[#F4F1EA]/15 text-xs"
          />
        </div>

        <div className="flex gap-2">
          <input
            type="text"
            value={form.hero_image}
            onChange={(e) => setForm({ ...form, hero_image: e.target.value })}
            placeholder="Hero image URL"
            className="flex-1 min-h-[40px] px-3 rounded-lg bg-[#11110F] border border-[#F4F1EA]/15 text-xs"
          />
          <label className="px-4 rounded-lg border border-[#F4F1EA]/15 inline-flex items-center gap-1.5 text-xs cursor-pointer hover:border-[#B85C38]">
            <Upload className="w-3.5 h-3.5 text-[#B85C38]" />
            <span>Upload Hero Visual</span>
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={async (e) => {
                const f = e.target.files?.[0];
                if (f) {
                  const url = await onUpload(f);
                  setForm((prev) => ({ ...prev, hero_image: url }));
                }
              }}
            />
          </label>
        </div>
      </div>

      {/* Drag & Drop + Button Reordering of Sections */}
      <div className="p-6 rounded-2xl bg-[#181815] border border-[#F4F1EA]/12 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-editorial text-xl font-semibold">Section Order &amp; Visibility</h2>
            <p className="text-xs text-[#A8A298]">
              Drag rows or use the arrows to reorder homepage sections.
            </p>
          </div>
          <button
            type="submit"
            className="min-h-[40px] px-5 py-2 rounded-lg bg-[#B85C38] hover:bg-[#a04d2c] text-xs font-medium text-[#F4F1EA]"
          >
            Save Homepage
          </button>
        </div>

        <div className="space-y-2">
          {form.section_order.map((secId, idx) => (
            <div
              key={secId}
              draggable
              onDragStart={() => setDragIdx(idx)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => {
                if (dragIdx !== null && dragIdx !== idx) {
                  moveSection(dragIdx, idx);
                }
                setDragIdx(null);
              }}
              className="p-3.5 rounded-xl bg-[#11110F] border border-[#F4F1EA]/12 flex items-center justify-between gap-4 cursor-grab"
            >
              <div className="flex items-center gap-3">
                <GripVertical className="w-4 h-4 text-[#A8A298]" aria-hidden="true" />
                <span className="font-mono-ui text-xs text-[#B85C38]">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <span className="text-sm font-medium">{SECTION_LABELS[secId] || secId}</span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => toggleVis(secId)}
                  className={`px-3 py-1 rounded-lg text-xs border ${
                    form.section_visibility[secId]
                      ? 'border-[#B85C38]/50 text-[#F4F1EA]'
                      : 'border-[#F4F1EA]/15 text-[#A8A298]'
                  }`}
                >
                  {form.section_visibility[secId] ? 'Visible' : 'Hidden'}
                </button>
                <button
                  type="button"
                  onClick={() => moveSection(idx, idx - 1)}
                  aria-label={`Move ${SECTION_LABELS[secId]} up`}
                  className="p-1.5 rounded-lg border border-[#F4F1EA]/12 hover:border-[#B85C38]"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => moveSection(idx, idx + 1)}
                  aria-label={`Move ${SECTION_LABELS[secId]} down`}
                  className="p-1.5 rounded-lg border border-[#F4F1EA]/12 hover:border-[#B85C38]"
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </form>
  );
};

// ---------------- NAVIGATION, APPEARANCE & SETTINGS ----------------
export const NavigationSettingsPanel: React.FC<{
  navigation: NavigationItem[];
  onRefresh: () => Promise<void>;
  apiFetch: (url: string, opts?: RequestInit) => Promise<any>;
}> = ({ navigation, onRefresh, apiFetch }) => {
  const [items, setItems] = useState<NavigationItem[]>(navigation);
  const [saved, setSaved] = useState(false);

  const move = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= items.length) return;
    const next = [...items];
    const [m] = next.splice(idx, 1);
    next.splice(target, 0, m);
    setItems(next);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiFetch('/api/admin/navigation', {
      method: 'PUT',
      body: JSON.stringify({ items }),
    });
    setSaved(true);
    await onRefresh();
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <form
      onSubmit={handleSave}
      className="p-6 rounded-2xl bg-[#181815] border border-[#F4F1EA]/12 space-y-5"
    >
      <div className="flex items-center justify-between">
        <h2 className="font-editorial text-xl font-semibold">Navigation Links</h2>
        <button
          type="submit"
          className="min-h-[40px] px-5 py-2 rounded-lg bg-[#B85C38] text-xs font-medium text-[#F4F1EA]"
        >
          {saved ? 'Saved' : 'Save Navigation'}
        </button>
      </div>
      <div className="space-y-2.5">
        {items.map((item, idx) => (
          <div
            key={item.id}
            className="p-3.5 rounded-xl bg-[#11110F] border border-[#F4F1EA]/12 flex flex-wrap items-center justify-between gap-3"
          >
            <div className="flex items-center gap-3 flex-1 min-w-[200px]">
              <input
                type="text"
                value={item.label}
                onChange={(e) =>
                  setItems((prev) =>
                    prev.map((it, i) => (i === idx ? { ...it, label: e.target.value } : it))
                  )
                }
                className="min-h-[36px] px-3 rounded-lg bg-[#181815] border border-[#F4F1EA]/15 text-xs w-36"
              />
              <span className="font-mono-ui text-xs text-[#A8A298]">{item.path}</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  setItems((prev) =>
                    prev.map((it, i) => (i === idx ? { ...it, visible: !it.visible } : it))
                  )
                }
                className="px-3 py-1 rounded-lg border border-[#F4F1EA]/15 text-xs"
              >
                {item.visible ? 'Visible' : 'Hidden'}
              </button>
              <button
                type="button"
                onClick={() => move(idx, -1)}
                aria-label={`Move ${item.label} up`}
                className="p-1.5 rounded-lg border border-[#F4F1EA]/15"
              >
                <ArrowUp className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => move(idx, 1)}
                aria-label={`Move ${item.label} down`}
                className="p-1.5 rounded-lg border border-[#F4F1EA]/15"
              >
                <ArrowDown className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </form>
  );
};

export const SiteSettingsPanel: React.FC<{
  siteSettings: SiteSettings;
  mode: 'appearance' | 'settings';
  onRefresh: () => Promise<void>;
  apiFetch: (url: string, opts?: RequestInit) => Promise<any>;
}> = ({ siteSettings, mode, onRefresh, apiFetch }) => {
  const [form, setForm] = useState<SiteSettings>(siteSettings);
  const [saved, setSaved] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [passMsg, setPassMsg] = useState<string | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiFetch('/api/admin/site-settings', {
      method: 'PUT',
      body: JSON.stringify(form),
    });
    setSaved(true);
    await onRefresh();
    setTimeout(() => setSaved(false), 2500);
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setPassMsg(null);
    try {
      await apiFetch('/api/auth/change-password', {
        method: 'POST',
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      setCurrentPassword('');
      setNewPassword('');
      setPassMsg('Password updated.');
    } catch (err: any) {
      setPassMsg(err?.message || 'Unable to update password.');
    }
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleSave}
        className="p-6 rounded-2xl bg-[#181815] border border-[#F4F1EA]/12 space-y-5"
      >
        <div className="flex items-center justify-between">
          <h2 className="font-editorial text-xl font-semibold">
            {mode === 'appearance' ? 'Appearance & Theme' : 'Site & SEO Settings'}
          </h2>
          {saved && <span className="text-xs text-[#B85C38]">Saved</span>}
        </div>

        {mode === 'appearance' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs text-[#A8A298]">Default Surface Theme</label>
              <select
                value={form.default_theme}
                onChange={(e) =>
                  setForm({ ...form, default_theme: e.target.value as 'ivory' | 'obsidian' })
                }
                className="w-full min-h-[40px] px-3 rounded-lg bg-[#11110F] border border-[#F4F1EA]/15 text-sm"
              >
                <option value="ivory">Warm Ivory (#F4F1EA) + Obsidian Contrast</option>
                <option value="obsidian">Obsidian (#11110F) Primary</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs text-[#A8A298]">Signature Copper Accent</label>
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={form.accent_color}
                  onChange={(e) => setForm({ ...form, accent_color: e.target.value })}
                  className="h-10 w-14 rounded bg-[#11110F] border border-[#F4F1EA]/15"
                />
                <span className="font-mono-ui text-xs">{form.accent_color}</span>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block text-xs text-[#A8A298]">Brand Name</label>
                <input
                  type="text"
                  value={form.site_name}
                  onChange={(e) => setForm({ ...form, site_name: e.target.value })}
                  className="w-full min-h-[40px] px-3 rounded-lg bg-[#11110F] border border-[#F4F1EA]/15 text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs text-[#A8A298]">SEO Title</label>
                <input
                  type="text"
                  value={form.seo_title}
                  onChange={(e) => setForm({ ...form, seo_title: e.target.value })}
                  className="w-full min-h-[40px] px-3 rounded-lg bg-[#11110F] border border-[#F4F1EA]/15 text-sm"
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs text-[#A8A298]">SEO Meta Description</label>
              <textarea
                rows={2}
                value={form.seo_description}
                onChange={(e) => setForm({ ...form, seo_description: e.target.value })}
                className="w-full p-3 rounded-lg bg-[#11110F] border border-[#F4F1EA]/15 text-xs"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs text-[#A8A298]">Footer Note</label>
              <input
                type="text"
                value={form.footer_note}
                onChange={(e) => setForm({ ...form, footer_note: e.target.value })}
                className="w-full min-h-[40px] px-3 rounded-lg bg-[#11110F] border border-[#F4F1EA]/15 text-xs"
              />
            </div>
          </div>
        )}

        <button
          type="submit"
          className="min-h-[40px] px-5 py-2 rounded-lg bg-[#B85C38] text-xs font-medium text-[#F4F1EA]"
        >
          Save Changes
        </button>
      </form>

      {mode === 'settings' && (
        <form
          onSubmit={handlePasswordChange}
          className="p-6 rounded-2xl bg-[#181815] border border-[#F4F1EA]/12 space-y-4"
        >
          <h3 className="font-editorial text-lg font-semibold">Admin Password</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="Current password"
              className="min-h-[40px] px-3 rounded-lg bg-[#11110F] border border-[#F4F1EA]/15 text-xs"
            />
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="New password (min 8 chars)"
              className="min-h-[40px] px-3 rounded-lg bg-[#11110F] border border-[#F4F1EA]/15 text-xs"
            />
          </div>
          {passMsg && <p className="text-xs text-[#B85C38]">{passMsg}</p>}
          <button
            type="submit"
            className="min-h-[38px] px-4 py-2 rounded-lg border border-[#F4F1EA]/20 hover:border-[#B85C38] text-xs font-medium"
          >
            Update Password
          </button>
        </form>
      )}
    </div>
  );
};
