import React, { useState } from 'react';
import { ArrowDown, ArrowUp, Plus, Trash2, Upload, X } from 'lucide-react';
import { slugify } from '../../utils/portfolio';
import type {
  Project,
  ProjectBlockType,
  ProjectFeature,
  ProjectSectionBlock,
} from '../../types/portfolio';

interface ProjectEditorModalProps {
  project: Project | null; // null = creating new
  onClose: () => void;
  onSave: (payload: Partial<Project>, id?: number) => Promise<void>;
  onUploadFile: (file: File) => Promise<string>;
}

const BLOCK_TYPES: ProjectBlockType[] = [
  'TEXT',
  'IMAGE',
  'VIDEO',
  'IMAGE_TEXT',
  'FULL_WIDTH_IMAGE',
  'QUOTE',
  'FEATURE_GRID',
  'TECH_LIST',
  'CODE_SNIPPET',
  'EMBED',
];

export const ProjectEditorModal: React.FC<ProjectEditorModalProps> = ({
  project,
  onClose,
  onSave,
  onUploadFile,
}) => {
  const [title, setTitle] = useState(project?.title || '');
  const [slug, setSlug] = useState(project?.slug || '');
  const [slugTouched, setSlugTouched] = useState(Boolean(project));
  const [number, setNumber] = useState(project?.number || '05');
  const [category, setCategory] = useState(project?.category || 'Web Application');
  const [year, setYear] = useState(project?.year || '2026');
  const [duration, setDuration] = useState(project?.duration || '');
  const [status, setStatus] = useState<'published' | 'draft'>(project?.status || 'draft');
  const [featured, setFeatured] = useState(Boolean(project?.featured));
  const [shortDesc, setShortDesc] = useState(project?.short_description || '');
  const [longDesc, setLongDesc] = useState(project?.long_description || '');
  const [coverImage, setCoverImage] = useState(project?.cover_image || '');
  const [heroImage, setHeroImage] = useState(project?.hero_image || '');
  const [gallery, setGallery] = useState<string[]>(project?.gallery || []);
  const [techInput, setTechInput] = useState((project?.technologies || []).join(', '));
  const [liveUrl, setLiveUrl] = useState(project?.live_url || '');
  const [githubUrl, setGithubUrl] = useState(project?.github_url || '');
  const [demoUrl, setDemoUrl] = useState(project?.demo_url || '');
  const [problem, setProblem] = useState(project?.problem || '');
  const [objective, setObjective] = useState(project?.objective || '');
  const [solution, setSolution] = useState(project?.solution || '');
  const [features, setFeatures] = useState<ProjectFeature[]>(project?.features || []);
  const [designProcess, setDesignProcess] = useState(project?.design_process || '');
  const [devProcess, setDevProcess] = useState(project?.development_process || '');
  const [results, setResults] = useState(project?.results || '');
  const [lessons, setLessons] = useState(project?.lessons_learned || '');
  const [nextSteps, setNextSteps] = useState(project?.next_steps || '');
  const [seoTitle, setSeoTitle] = useState(project?.seo_title || '');
  const [seoDescription, setSeoDescription] = useState(project?.seo_description || '');
  const [sections, setSections] = useState<ProjectSectionBlock[]>(project?.sections || []);
  const [saving, setSaving] = useState(false);
  const [uploadingField, setUploadingField] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleTitleChange = (val: string) => {
    setTitle(val);
    if (!slugTouched) {
      setSlug(slugify(val));
    }
  };

  const handleFileUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    target: 'cover' | 'hero' | 'gallery' | number
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingField(String(target));
    try {
      const url = await onUploadFile(file);
      if (target === 'cover') setCoverImage(url);
      else if (target === 'hero') setHeroImage(url);
      else if (target === 'gallery') setGallery((prev) => [...prev, url]);
      else {
        setSections((prev) =>
          prev.map((s, idx) => (idx === target ? { ...s, media_url: url } : s))
        );
      }
    } catch (err: any) {
      setError(err?.message || 'Upload failed.');
    } finally {
      setUploadingField(null);
      e.target.value = '';
    }
  };

  const addSection = (blockType: ProjectBlockType) => {
    setSections((prev) => [
      ...prev,
      {
        id: Date.now(),
        project_id: project?.id || 0,
        block_type: blockType,
        heading: '',
        content: '',
        media_url: '',
        caption: '',
        data: blockType === 'FEATURE_GRID' ? { items: [{ title: '', description: '' }] } : {},
        sort_order: prev.length + 1,
      },
    ]);
  };

  const moveSection = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= sections.length) return;
    const copy = [...sections];
    const [item] = copy.splice(idx, 1);
    copy.splice(target, 0, item);
    setSections(copy.map((s, i) => ({ ...s, sort_order: i + 1 })));
  };

  const handleSave = async (targetStatus: 'published' | 'draft') => {
    if (!title.trim()) {
      setError('Project title is required.');
      return;
    }
    setError(null);
    setSaving(true);
    try {
      const technologies = techInput
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);

      await onSave(
        {
          title: title.trim(),
          slug: slugify(slug || title),
          number: number.trim() || '01',
          category: category.trim() || 'Web Application',
          year: year.trim() || '2026',
          duration: duration.trim(),
          status: targetStatus,
          featured,
          short_description: shortDesc,
          long_description: longDesc,
          cover_image: coverImage,
          hero_image: heroImage || coverImage,
          gallery,
          technologies,
          live_url: liveUrl,
          github_url: githubUrl,
          demo_url: demoUrl,
          problem,
          objective,
          solution,
          features: features.filter((f) => f.title.trim()),
          design_process: designProcess,
          development_process: devProcess,
          results,
          lessons_learned: lessons,
          next_steps: nextSteps,
          seo_title: seoTitle || `${title.trim()} | Abdulfatah Usman`,
          seo_description: seoDescription || shortDesc,
          sections,
        },
        project?.id
      );
      onClose();
    } catch (err: any) {
      setError(err?.message || 'Unable to save project.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-start justify-center overflow-y-auto p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-editor-heading"
    >
      <div className="w-full max-w-5xl rounded-2xl bg-[#181815] text-[#F4F1EA] border border-[#F4F1EA]/15 overflow-hidden my-4">
        {/* Sticky Editor Header */}
        <div className="px-6 py-4 bg-[#11110F] border-b border-[#F4F1EA]/10 flex flex-wrap items-center justify-between gap-4 sticky top-0 z-20">
          <div>
            <p className="text-[11px] uppercase tracking-[0.18em] text-[#B85C38]">
              {project ? 'Edit Case Study' : 'New Case Study'}
            </p>
            <h2 id="project-editor-heading" className="font-editorial text-2xl font-semibold">
              {title || 'Untitled Project'}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              disabled={saving}
              onClick={() => handleSave('draft')}
              className="min-h-[40px] px-4 py-2 rounded-lg border border-[#F4F1EA]/20 text-xs font-medium hover:border-[#B85C38]"
            >
              Save Draft
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => handleSave('published')}
              className="min-h-[40px] px-5 py-2 rounded-lg bg-[#B85C38] hover:bg-[#a04d2c] text-xs font-medium text-[#F4F1EA]"
            >
              {saving ? 'Saving...' : status === 'published' ? 'Update Published' : 'Publish Project'}
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close project editor"
              className="w-10 h-10 rounded-lg border border-[#F4F1EA]/15 flex items-center justify-center text-[#A8A298] hover:text-[#F4F1EA]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-6 space-y-8">
          {error && (
            <div className="p-3 rounded-xl bg-[#B85C38]/15 border border-[#B85C38] text-xs text-[#F4F1EA]">
              {error}
            </div>
          )}

          {/* Core Identity */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            <div className="md:col-span-5 space-y-1.5">
              <label htmlFor="proj-title" className="block text-xs text-[#A8A298]">
                Project Title
              </label>
              <input
                id="proj-title"
                type="text"
                value={title}
                onChange={(e) => handleTitleChange(e.target.value)}
                className="w-full min-h-[42px] px-3.5 rounded-lg bg-[#11110F] border border-[#F4F1EA]/15 text-sm"
              />
            </div>

            <div className="md:col-span-4 space-y-1.5">
              <label htmlFor="proj-slug" className="block text-xs text-[#A8A298]">
                URL Slug
              </label>
              <input
                id="proj-slug"
                type="text"
                value={slug}
                onChange={(e) => {
                  setSlugTouched(true);
                  setSlug(e.target.value);
                }}
                className="w-full min-h-[42px] px-3.5 rounded-lg bg-[#11110F] border border-[#F4F1EA]/15 text-sm font-mono-ui"
              />
            </div>

            <div className="md:col-span-3 space-y-1.5">
              <label htmlFor="proj-number" className="block text-xs text-[#A8A298]">
                Index Number
              </label>
              <input
                id="proj-number"
                type="text"
                value={number}
                onChange={(e) => setNumber(e.target.value)}
                className="w-full min-h-[42px] px-3.5 rounded-lg bg-[#11110F] border border-[#F4F1EA]/15 text-sm font-mono-ui"
              />
            </div>

            <div className="md:col-span-4 space-y-1.5">
              <label htmlFor="proj-cat" className="block text-xs text-[#A8A298]">
                Category
              </label>
              <input
                id="proj-cat"
                type="text"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full min-h-[42px] px-3.5 rounded-lg bg-[#11110F] border border-[#F4F1EA]/15 text-sm"
              />
            </div>

            <div className="md:col-span-3 space-y-1.5">
              <label htmlFor="proj-year" className="block text-xs text-[#A8A298]">
                Year
              </label>
              <input
                id="proj-year"
                type="text"
                value={year}
                onChange={(e) => setYear(e.target.value)}
                className="w-full min-h-[42px] px-3.5 rounded-lg bg-[#11110F] border border-[#F4F1EA]/15 text-sm"
              />
            </div>

            <div className="md:col-span-3 space-y-1.5">
              <label htmlFor="proj-duration" className="block text-xs text-[#A8A298]">
                Timeline / Duration
              </label>
              <input
                id="proj-duration"
                type="text"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                placeholder="e.g. 4 Weeks"
                className="w-full min-h-[42px] px-3.5 rounded-lg bg-[#11110F] border border-[#F4F1EA]/15 text-sm"
              />
            </div>

            <div className="md:col-span-2 flex items-end pb-2">
              <label className="inline-flex items-center gap-2 text-xs cursor-pointer">
                <input
                  type="checkbox"
                  checked={featured}
                  onChange={(e) => setFeatured(e.target.checked)}
                  className="accent-[#B85C38]"
                />
                <span>Featured</span>
              </label>
            </div>
          </div>

          {/* Descriptions & Tech */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="proj-short" className="block text-xs text-[#A8A298]">
                Short Description (Cards)
              </label>
              <textarea
                id="proj-short"
                rows={2}
                value={shortDesc}
                onChange={(e) => setShortDesc(e.target.value)}
                className="w-full p-3 rounded-lg bg-[#11110F] border border-[#F4F1EA]/15 text-sm"
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="proj-long" className="block text-xs text-[#A8A298]">
                Long Description (Hero)
              </label>
              <textarea
                id="proj-long"
                rows={2}
                value={longDesc}
                onChange={(e) => setLongDesc(e.target.value)}
                className="w-full p-3 rounded-lg bg-[#11110F] border border-[#F4F1EA]/15 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="md:col-span-2 space-y-1.5">
              <label htmlFor="proj-tech" className="block text-xs text-[#A8A298]">
                Technologies (comma-separated)
              </label>
              <input
                id="proj-tech"
                type="text"
                value={techInput}
                onChange={(e) => setTechInput(e.target.value)}
                placeholder="React, TypeScript, Node.js, PostgreSQL"
                className="w-full min-h-[42px] px-3.5 rounded-lg bg-[#11110F] border border-[#F4F1EA]/15 text-sm"
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="proj-live" className="block text-xs text-[#A8A298]">
                Live URL
              </label>
              <input
                id="proj-live"
                type="url"
                value={liveUrl}
                onChange={(e) => setLiveUrl(e.target.value)}
                placeholder="https://..."
                className="w-full min-h-[42px] px-3.5 rounded-lg bg-[#11110F] border border-[#F4F1EA]/15 text-sm"
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="proj-github" className="block text-xs text-[#A8A298]">
                GitHub URL
              </label>
              <input
                id="proj-github"
                type="url"
                value={githubUrl}
                onChange={(e) => setGithubUrl(e.target.value)}
                placeholder="https://github.com/..."
                className="w-full min-h-[42px] px-3.5 rounded-lg bg-[#11110F] border border-[#F4F1EA]/15 text-sm"
              />
            </div>
          </div>

          {/* Media Uploads */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-[#F4F1EA]/10">
            <div className="space-y-2">
              <label className="block text-xs text-[#A8A298]">Cover Image URL or Upload</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={coverImage}
                  onChange={(e) => setCoverImage(e.target.value)}
                  placeholder="/src/assets/images/..."
                  className="flex-1 min-h-[40px] px-3 rounded-lg bg-[#11110F] border border-[#F4F1EA]/15 text-xs"
                />
                <label className="min-h-[40px] px-3 rounded-lg border border-[#F4F1EA]/20 hover:border-[#B85C38] inline-flex items-center gap-1.5 text-xs cursor-pointer">
                  <Upload className="w-3.5 h-3.5 text-[#B85C38]" />
                  <span>{uploadingField === 'cover' ? '...' : 'Upload'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleFileUpload(e, 'cover')}
                  />
                </label>
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-xs text-[#A8A298]">Hero Image URL or Upload</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={heroImage}
                  onChange={(e) => setHeroImage(e.target.value)}
                  placeholder="/src/assets/images/..."
                  className="flex-1 min-h-[40px] px-3 rounded-lg bg-[#11110F] border border-[#F4F1EA]/15 text-xs"
                />
                <label className="min-h-[40px] px-3 rounded-lg border border-[#F4F1EA]/20 hover:border-[#B85C38] inline-flex items-center gap-1.5 text-xs cursor-pointer">
                  <Upload className="w-3.5 h-3.5 text-[#B85C38]" />
                  <span>{uploadingField === 'hero' ? '...' : 'Upload'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleFileUpload(e, 'hero')}
                  />
                </label>
              </div>
            </div>
          </div>

          {/* Case Study Narrative */}
          <div className="space-y-4 pt-4 border-t border-[#F4F1EA]/10">
            <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#B85C38]">
              Case Study Narrative
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <label className="block text-xs text-[#A8A298]">The Problem</label>
                <textarea
                  rows={3}
                  value={problem}
                  onChange={(e) => setProblem(e.target.value)}
                  className="w-full p-3 rounded-lg bg-[#11110F] border border-[#F4F1EA]/15 text-xs"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs text-[#A8A298]">The Objective</label>
                <textarea
                  rows={3}
                  value={objective}
                  onChange={(e) => setObjective(e.target.value)}
                  className="w-full p-3 rounded-lg bg-[#11110F] border border-[#F4F1EA]/15 text-xs"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs text-[#A8A298]">The Solution</label>
                <textarea
                  rows={3}
                  value={solution}
                  onChange={(e) => setSolution(e.target.value)}
                  className="w-full p-3 rounded-lg bg-[#11110F] border border-[#F4F1EA]/15 text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block text-xs text-[#A8A298]">Design Process</label>
                <textarea
                  rows={2}
                  value={designProcess}
                  onChange={(e) => setDesignProcess(e.target.value)}
                  className="w-full p-3 rounded-lg bg-[#11110F] border border-[#F4F1EA]/15 text-xs"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs text-[#A8A298]">Development Process</label>
                <textarea
                  rows={2}
                  value={devProcess}
                  onChange={(e) => setDevProcess(e.target.value)}
                  className="w-full p-3 rounded-lg bg-[#11110F] border border-[#F4F1EA]/15 text-xs"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs text-[#A8A298]">Results &amp; Outcome</label>
                <textarea
                  rows={2}
                  value={results}
                  onChange={(e) => setResults(e.target.value)}
                  className="w-full p-3 rounded-lg bg-[#11110F] border border-[#F4F1EA]/15 text-xs"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs text-[#A8A298]">Lessons Learned</label>
                <textarea
                  rows={2}
                  value={lessons}
                  onChange={(e) => setLessons(e.target.value)}
                  className="w-full p-3 rounded-lg bg-[#11110F] border border-[#F4F1EA]/15 text-xs"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs text-[#A8A298]">Next Steps</label>
              <input
                type="text"
                value={nextSteps}
                onChange={(e) => setNextSteps(e.target.value)}
                className="w-full min-h-[40px] px-3 rounded-lg bg-[#11110F] border border-[#F4F1EA]/15 text-xs"
              />
            </div>
          </div>

          {/* Key Features List */}
          <div className="space-y-3 pt-4 border-t border-[#F4F1EA]/10">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#B85C38]">
                Key Features
              </h3>
              <button
                type="button"
                onClick={() => setFeatures((prev) => [...prev, { title: '', description: '' }])}
                className="px-3 py-1.5 rounded-lg border border-[#F4F1EA]/15 text-xs inline-flex items-center gap-1 hover:border-[#B85C38]"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Feature</span>
              </button>
            </div>
            <div className="space-y-2">
              {features.map((f, idx) => (
                <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                  <input
                    type="text"
                    value={f.title}
                    onChange={(e) =>
                      setFeatures((prev) =>
                        prev.map((item, i) => (i === idx ? { ...item, title: e.target.value } : item))
                      )
                    }
                    placeholder="Feature title"
                    className="sm:col-span-4 min-h-[38px] px-3 rounded-lg bg-[#11110F] border border-[#F4F1EA]/15 text-xs"
                  />
                  <input
                    type="text"
                    value={f.description}
                    onChange={(e) =>
                      setFeatures((prev) =>
                        prev.map((item, i) =>
                          i === idx ? { ...item, description: e.target.value } : item
                        )
                      )
                    }
                    placeholder="Concise description"
                    className="sm:col-span-7 min-h-[38px] px-3 rounded-lg bg-[#11110F] border border-[#F4F1EA]/15 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => setFeatures((prev) => prev.filter((_, i) => i !== idx))}
                    aria-label="Remove feature"
                    className="sm:col-span-1 h-9 rounded-lg border border-[#F4F1EA]/15 flex items-center justify-center text-[#A8A298] hover:text-[#E57353]"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Dynamic Rich Content Blocks */}
          <div className="space-y-4 pt-4 border-t border-[#F4F1EA]/10">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#B85C38]">
                Rich Content Blocks
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {BLOCK_TYPES.map((bt) => (
                  <button
                    key={bt}
                    type="button"
                    onClick={() => addSection(bt)}
                    className="px-2.5 py-1 rounded-md bg-[#11110F] border border-[#F4F1EA]/15 hover:border-[#B85C38] text-[10px] font-medium"
                  >
                    + {bt}
                  </button>
                ))}
              </div>
            </div>

            {sections.length === 0 ? (
              <p className="text-xs text-[#A8A298]">
                No extra rich content blocks yet. Use the buttons above to add Text, Images, Quotes, Code Snippets, or Embeds.
              </p>
            ) : (
              <div className="space-y-3">
                {sections.map((sec, idx) => (
                  <div
                    key={sec.id}
                    className="p-4 rounded-xl bg-[#11110F] border border-[#F4F1EA]/12 space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono-ui text-[11px] text-[#B85C38]">
                        {idx + 1}. {sec.block_type}
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => moveSection(idx, -1)}
                          aria-label="Move block up"
                          className="p-1.5 rounded hover:bg-white/5"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveSection(idx, 1)}
                          aria-label="Move block down"
                          className="p-1.5 rounded hover:bg-white/5"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setSections((prev) => prev.filter((_, i) => i !== idx))}
                          aria-label="Delete block"
                          className="p-1.5 rounded hover:bg-white/5 text-[#E57353]"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <input
                      type="text"
                      value={sec.heading}
                      onChange={(e) =>
                        setSections((prev) =>
                          prev.map((s, i) => (i === idx ? { ...s, heading: e.target.value } : s))
                        )
                      }
                      placeholder="Block heading"
                      className="w-full min-h-[36px] px-3 rounded-lg bg-[#181815] border border-[#F4F1EA]/12 text-xs"
                    />

                    {(sec.block_type === 'IMAGE' ||
                      sec.block_type === 'FULL_WIDTH_IMAGE' ||
                      sec.block_type === 'IMAGE_TEXT' ||
                      sec.block_type === 'VIDEO' ||
                      sec.block_type === 'EMBED') && (
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={sec.media_url}
                          onChange={(e) =>
                            setSections((prev) =>
                              prev.map((s, i) =>
                                i === idx ? { ...s, media_url: e.target.value } : s
                              )
                            )
                          }
                          placeholder="Media or embed URL"
                          className="flex-1 min-h-[36px] px-3 rounded-lg bg-[#181815] border border-[#F4F1EA]/12 text-xs"
                        />
                        <label className="px-3 rounded-lg border border-[#F4F1EA]/15 inline-flex items-center gap-1 text-xs cursor-pointer">
                          <Upload className="w-3 h-3 text-[#B85C38]" />
                          <span>Upload</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => handleFileUpload(e, idx)}
                          />
                        </label>
                      </div>
                    )}

                    <textarea
                      rows={sec.block_type === 'CODE_SNIPPET' ? 4 : 2}
                      value={sec.content}
                      onChange={(e) =>
                        setSections((prev) =>
                          prev.map((s, i) => (i === idx ? { ...s, content: e.target.value } : s))
                        )
                      }
                      placeholder={
                        sec.block_type === 'CODE_SNIPPET' ? 'Paste code snippet...' : 'Block content...'
                      }
                      className="w-full p-3 rounded-lg bg-[#181815] border border-[#F4F1EA]/12 text-xs font-mono-ui"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* SEO Metadata */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-[#F4F1EA]/10">
            <div className="space-y-1.5">
              <label className="block text-xs text-[#A8A298]">SEO Title</label>
              <input
                type="text"
                value={seoTitle}
                onChange={(e) => setSeoTitle(e.target.value)}
                className="w-full min-h-[38px] px-3 rounded-lg bg-[#11110F] border border-[#F4F1EA]/15 text-xs"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs text-[#A8A298]">SEO Meta Description</label>
              <input
                type="text"
                value={seoDescription}
                onChange={(e) => setSeoDescription(e.target.value)}
                className="w-full min-h-[38px] px-3 rounded-lg bg-[#11110F] border border-[#F4F1EA]/15 text-xs"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
