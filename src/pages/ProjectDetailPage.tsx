import React, { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  ExternalLink,
  Github,
  Play,
} from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { getAdjacentProjects, sanitizeUrl } from '../utils/portfolio';
import { SafeImage } from '../components/SafeImage';
import { SEOHead } from '../components/SEOHead';
import { MotionBlock, MotionSection } from '../components/MotionPrimitives';
import { ReadingProgressBar } from '../components/ReadingProgressBar';
import type { Project, ProjectSectionBlock } from '../types/portfolio';

export const ProjectDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { data, openDemo } = usePortfolio();
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const articleRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    let active = true;
    const fromBootstrap = data?.projects?.find((p) => p.slug === slug);
    if (fromBootstrap) {
      setProject(fromBootstrap);
      setLoading(false);
    }
    fetch(`/api/public/projects/${encodeURIComponent(slug || '')}`)
      .then((res) => {
        const contentType = res.headers.get('content-type') || '';
        return res.ok && contentType.includes('application/json') ? res.json() : null;
      })
      .then((json) => {
        if (!active) return;
        if (json) setProject(json);
        setLoading(false);
      })
      .catch(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug, data?.projects]);

  if (loading && !project) {
    return (
      <main className="min-h-screen bg-[#11110F] text-[#F4F1EA] py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="h-8 w-40 bg-white/10 rounded animate-pulse" />
          <div className="h-16 w-2/3 bg-white/10 rounded animate-pulse" />
          <div className="h-96 w-full bg-white/5 rounded-2xl animate-pulse" />
        </div>
      </main>
    );
  }

  if (!project) {
    return (
      <main className="min-h-screen bg-[#11110F] text-[#F4F1EA] py-24 px-4 text-center space-y-5">
        <h1 className="font-editorial text-4xl">Case Study Not Found</h1>
        <p className="text-sm text-[#A8A298]">
          This project may have been moved or is currently saved as a draft.
        </p>
        <Link
          to="/work"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#B85C38] text-sm font-medium text-[#F4F1EA]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Projects</span>
        </Link>
      </main>
    );
  }

  const allProjects = data?.projects || [];
  const { previous, next } = getAdjacentProjects(allProjects, project.slug);
  const liveHref = sanitizeUrl(project.live_url);
  const githubHref = sanitizeUrl(project.github_url);

  const renderRichBlock = (block: ProjectSectionBlock) => {
    switch (block.block_type) {
      case 'TEXT':
        return (
          <div key={block.id} className="max-w-3xl space-y-3">
            {block.heading && (
              <h3 className="font-editorial text-2xl font-semibold text-[#11110F] dark:text-[#F4F1EA]">
                {block.heading}
              </h3>
            )}
            <p className="text-base text-[#5C5850] dark:text-[#A8A298] leading-relaxed whitespace-pre-line">
              {block.content}
            </p>
          </div>
        );

      case 'IMAGE':
      case 'FULL_WIDTH_IMAGE':
        return (
          <figure
            key={block.id}
            className={block.block_type === 'FULL_WIDTH_IMAGE' ? 'w-full space-y-3' : 'max-w-4xl space-y-3'}
          >
            {block.heading && (
              <h3 className="font-editorial text-2xl font-semibold">{block.heading}</h3>
            )}
            <div className="rounded-2xl overflow-hidden border border-[var(--border-hairline)] aspect-[16/9] bg-[#181815]">
              <SafeImage
                src={block.media_url}
                alt={block.caption || block.heading || project.title}
                containerClassName="w-full h-full"
              />
            </div>
            {block.caption && (
              <figcaption className="text-xs text-[#5C5850] dark:text-[#A8A298]">
                {block.caption}
              </figcaption>
            )}
          </figure>
        );

      case 'IMAGE_TEXT':
        return (
          <div key={block.id} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-6 rounded-2xl overflow-hidden border border-[var(--border-hairline)] aspect-[4/3] bg-[#181815]">
              <SafeImage
                src={block.media_url}
                alt={block.heading || project.title}
                containerClassName="w-full h-full"
              />
            </div>
            <div className="lg:col-span-6 space-y-3">
              {block.heading && (
                <h3 className="font-editorial text-2xl font-semibold">{block.heading}</h3>
              )}
              <p className="text-base text-[#5C5850] dark:text-[#A8A298] leading-relaxed whitespace-pre-line">
                {block.content}
              </p>
            </div>
          </div>
        );

      case 'VIDEO':
        return (
          <div key={block.id} className="space-y-3">
            {block.heading && <h3 className="font-editorial text-2xl font-semibold">{block.heading}</h3>}
            {sanitizeUrl(block.media_url) ? (
              <video
                controls
                className="w-full rounded-2xl border border-[var(--border-hairline)] bg-black"
                src={sanitizeUrl(block.media_url)}
              />
            ) : (
              <p className="text-sm text-[#5C5850] dark:text-[#A8A298]">{block.caption || 'Video preview configured in CMS.'}</p>
            )}
          </div>
        );

      case 'QUOTE':
        return (
          <blockquote
            key={block.id}
            className="p-8 rounded-2xl border border-[var(--border-hairline)] bg-[#EBE6DC]/60 dark:bg-[#181815] space-y-3"
          >
            {block.heading && (
              <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#B85C38]">
                {block.heading}
              </p>
            )}
            <p className="font-editorial text-2xl sm:text-3xl leading-snug">
              “{block.content}”
            </p>
            {block.data?.author && (
              <footer className="text-xs text-[#5C5850] dark:text-[#A8A298]">
                — {block.data.author}
              </footer>
            )}
          </blockquote>
        );

      case 'FEATURE_GRID':
        return (
          <div key={block.id} className="space-y-4">
            {block.heading && <h3 className="font-editorial text-2xl font-semibold">{block.heading}</h3>}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {(block.data?.items || []).map((item, idx) => (
                <div
                  key={idx}
                  className="p-5 rounded-xl border border-[var(--border-hairline)] bg-white/40 dark:bg-[#181815] space-y-2"
                >
                  <h4 className="font-semibold text-sm">{item.title}</h4>
                  <p className="text-xs text-[#5C5850] dark:text-[#A8A298] leading-relaxed">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        );

      case 'TECH_LIST':
        return (
          <div key={block.id} className="space-y-3">
            {block.heading && <h3 className="font-editorial text-2xl font-semibold">{block.heading}</h3>}
            <p className="text-sm text-[#5C5850] dark:text-[#A8A298]">
              {block.content}
            </p>
          </div>
        );

      case 'CODE_SNIPPET':
        return (
          <div key={block.id} className="space-y-3">
            {block.heading && <h3 className="font-editorial text-xl font-semibold">{block.heading}</h3>}
            <pre className="p-5 rounded-xl bg-[#11110F] text-[#F4F1EA] border border-[#F4F1EA]/12 overflow-x-auto font-mono-ui text-xs leading-relaxed">
              <code>{block.content}</code>
            </pre>
            {block.caption && (
              <p className="text-xs text-[#5C5850] dark:text-[#A8A298]">{block.caption}</p>
            )}
          </div>
        );

      case 'EMBED':
        return (
          <div key={block.id} className="space-y-3">
            {block.heading && <h3 className="font-editorial text-2xl font-semibold">{block.heading}</h3>}
            {sanitizeUrl(block.media_url) && (
              <div className="rounded-2xl overflow-hidden border border-[var(--border-hairline)] aspect-video bg-[#181815]">
                <iframe
                  title={block.heading || project.title}
                  src={sanitizeUrl(block.media_url)}
                  className="w-full h-full"
                  sandbox="allow-scripts allow-same-origin"
                />
              </div>
            )}
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <>
      <SEOHead
        title={project.seo_title || `${project.title} — Case Study | Abdulfatah Usman`}
        description={project.seo_description || project.short_description}
        path={`/work/${project.slug}`}
        image={project.hero_image || project.cover_image}
        type="article"
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'CreativeWork',
          name: project.title,
          description: project.short_description,
          datePublished: project.year,
          author: {
            '@type': 'Person',
            name: data?.profile?.name || 'Abdulfatah Usman',
          },
        }}
      />

      <ReadingProgressBar targetRef={articleRef} />

      <main ref={articleRef} className="min-h-screen">
        {/* Top Case Study Hero (Obsidian architectural backdrop) */}
        <MotionSection className="bg-[#11110F] text-[#F4F1EA] pt-10 pb-16 lg:py-20 border-b border-[#F4F1EA]/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
            <Link
              to="/work"
              className="inline-flex items-center gap-2 text-xs font-medium text-[#A8A298] hover:text-[#F4F1EA] transition-colors"
            >
              <ArrowLeft className="w-4 h-4 text-[#B85C38]" aria-hidden="true" />
              <span>Back to Projects</span>
            </Link>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
              <MotionBlock className="lg:col-span-6 space-y-6">
                <div className="flex items-center gap-2 text-xs text-[#A8A298]">
                  <span className="font-mono-ui text-[#B85C38]">{project.number}</span>
                  {project.featured && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#F4F1EA]">Featured Project</span>
                    </>
                  )}
                  <span aria-hidden="true">·</span>
                  <span>{project.year}</span>
                </div>

                <div className="space-y-2">
                  <h1
                    className="font-editorial font-semibold tracking-tight leading-[1.04]"
                    style={{ fontSize: 'clamp(2.5rem, 4.8vw, 4.25rem)', textWrap: 'balance' }}
                  >
                    {project.title}
                  </h1>
                  <p className="font-editorial text-xl sm:text-2xl text-[#B85C38]">
                    {project.category}
                  </p>
                </div>

                <p className="text-base text-[#A8A298] leading-relaxed max-w-xl">
                  {project.long_description || project.short_description}
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  {liveHref && (
                    <a
                      href={liveHref}
                      target="_blank"
                      rel="noreferrer"
                      className="min-h-[44px] px-5 py-2.5 rounded-full bg-[#B85C38] hover:bg-[#a04d2c] text-[#F4F1EA] text-xs font-medium inline-flex items-center gap-2 transition-colors"
                    >
                      <span>Visit Live Site</span>
                      <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                  )}
                  {githubHref && (
                    <a
                      href={githubHref}
                      target="_blank"
                      rel="noreferrer"
                      className="min-h-[44px] px-5 py-2.5 rounded-full border border-[#F4F1EA]/20 hover:border-[#B85C38] text-xs font-medium inline-flex items-center gap-2 transition-colors"
                    >
                      <Github className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>View GitHub</span>
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => openDemo(project.title)}
                    className={`min-h-[44px] px-5 py-2.5 rounded-full text-xs font-medium inline-flex items-center gap-2 transition-colors ${
                      !liveHref
                        ? 'bg-[#B85C38] hover:bg-[#a04d2c] text-[#F4F1EA]'
                        : 'border border-[#F4F1EA]/20 hover:border-[#B85C38]'
                    }`}
                  >
                    <Play className={`w-3.5 h-3.5 ${!liveHref ? 'fill-current' : 'text-[#B85C38]'}`} aria-hidden="true" />
                    <span>Watch Demo</span>
                  </button>
                </div>
              </MotionBlock>

              {/* Desktop + Mobile Device Composition */}
              <MotionBlock className="lg:col-span-6 relative">
                <div className="rounded-2xl overflow-hidden border border-[#F4F1EA]/15 bg-[#181815] aspect-[4/3]">
                  <SafeImage
                    src={project.hero_image || project.cover_image}
                    alt={`${project.title} desktop presentation`}
                    loading="eager"
                    containerClassName="w-full h-full"
                    fallbackTitle={project.title}
                  />
                </div>
                {/* Mobile Device Inset Preview on Desktop */}
                <div className="hidden sm:flex flex-col absolute -bottom-5 -right-3 w-40 rounded-2xl border-2 border-[#2A2925] bg-[#F4F1EA] text-[#11110F] shadow-2xl overflow-hidden">
                  <div className="h-3.5 bg-[#11110F] flex items-center justify-center shrink-0">
                    <span className="w-8 h-1 rounded-full bg-[#3A3832]" />
                  </div>
                  <div className="p-3 space-y-1.5">
                    <p className="text-[8px] font-semibold tracking-[0.14em] uppercase text-[#B85C38]">
                      {project.number} · Mobile
                    </p>
                    <p className="font-editorial text-sm font-semibold leading-tight truncate">
                      {project.title}
                    </p>
                    <p className="text-[9px] text-[#5C5850] leading-snug line-clamp-2">
                      {project.category}
                    </p>
                    <span className="inline-block px-2 py-0.5 rounded-full bg-[#11110F] text-[#F4F1EA] text-[8px] font-medium">
                      Explore
                    </span>
                  </div>
                  <div className="aspect-[16/10] w-full overflow-hidden border-t border-black/10">
                    <SafeImage
                      src={project.cover_image}
                      alt={`${project.title} mobile layout`}
                      containerClassName="w-full h-full"
                    />
                  </div>
                </div>
              </MotionBlock>
            </div>
          </div>
        </MotionSection>

        {/* Case Study Editorial Narrative & Overview */}
        <MotionSection className="bg-[#F4F1EA] dark:bg-[#11110F] text-[#11110F] dark:text-[#F4F1EA] py-16 lg:py-24">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
              {/* Main Narrative Columns */}
              <MotionBlock className="lg:col-span-8 space-y-14">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                  {project.problem && (
                    <div className="space-y-3">
                      <div className="flex items-center gap-2.5">
                        <span className="h-px w-5 bg-[#B85C38]" aria-hidden="true" />
                        <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#5C5850] dark:text-[#A8A298]">
                          The Problem
                        </p>
                      </div>
                      <p className="text-base text-[#11110F]/90 dark:text-[#F4F1EA]/90 leading-relaxed">
                        {project.problem}
                      </p>
                    </div>
                  )}

                  {project.objective && (
                    <div className="space-y-3">
                      <div className="flex items-center gap-2.5">
                        <span className="h-px w-5 bg-[#B85C38]" aria-hidden="true" />
                        <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#5C5850] dark:text-[#A8A298]">
                          The Objective
                        </p>
                      </div>
                      <p className="text-base text-[#11110F]/90 dark:text-[#F4F1EA]/90 leading-relaxed">
                        {project.objective}
                      </p>
                    </div>
                  )}
                </div>

                {project.solution && (
                  <div className="space-y-4 pt-8 border-t border-[var(--border-hairline)]">
                    <div className="flex items-center gap-2.5">
                      <span className="h-px w-5 bg-[#B85C38]" aria-hidden="true" />
                      <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#5C5850] dark:text-[#A8A298]">
                        The Solution
                      </p>
                    </div>
                    <h2 className="font-editorial text-2xl sm:text-3xl font-semibold">
                      Designed for clarity and built to scale.
                    </h2>
                    <p className="text-base text-[#5C5850] dark:text-[#A8A298] leading-relaxed">
                      {project.solution}
                    </p>
                  </div>
                )}

                {project.features && project.features.length > 0 && (
                  <div className="space-y-5 pt-8 border-t border-[var(--border-hairline)]">
                    <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#B85C38]">
                      Key Features
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      {project.features.map((feat, idx) => (
                        <div
                          key={idx}
                          className="p-5 rounded-xl border border-[var(--border-hairline)] bg-white/50 dark:bg-[#181815] space-y-1.5"
                        >
                          <h3 className="font-semibold text-sm">{feat.title}</h3>
                          <p className="text-xs text-[#5C5850] dark:text-[#A8A298] leading-relaxed">
                            {feat.description}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Design & Development Process */}
                {(project.design_process || project.development_process) && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-10 pt-8 border-t border-[var(--border-hairline)]">
                    {project.design_process && (
                      <div className="space-y-2.5">
                        <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#B85C38]">
                          Design Process
                        </p>
                        <p className="text-sm text-[#5C5850] dark:text-[#A8A298] leading-relaxed">
                          {project.design_process}
                        </p>
                      </div>
                    )}
                    {project.development_process && (
                      <div className="space-y-2.5">
                        <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#B85C38]">
                          Development
                        </p>
                        <p className="text-sm text-[#5C5850] dark:text-[#A8A298] leading-relaxed">
                          {project.development_process}
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </MotionBlock>

              {/* Right Sidebar: Project Overview + Honest Results */}
              <MotionBlock className="lg:col-span-4 space-y-6">
                <div className="rounded-2xl bg-[#11110F] dark:bg-[#181815] text-[#F4F1EA] p-6 border border-[#F4F1EA]/12 space-y-5">
                  <h2 className="font-editorial text-xl font-semibold border-b border-[#F4F1EA]/10 pb-3">
                    Project Overview
                  </h2>
                  <dl className="space-y-4 text-sm">
                    <div className="flex items-start justify-between gap-4">
                      <dt className="text-[#A8A298]">Category</dt>
                      <dd className="text-right font-medium">{project.category}</dd>
                    </div>
                    <div className="flex items-start justify-between gap-4">
                      <dt className="text-[#A8A298]">Year</dt>
                      <dd className="text-right font-mono-ui">{project.year}</dd>
                    </div>
                    {project.duration && (
                      <div className="flex items-start justify-between gap-4">
                        <dt className="text-[#A8A298]">Timeline</dt>
                        <dd className="text-right font-medium">{project.duration}</dd>
                      </div>
                    )}
                    <div className="flex items-start justify-between gap-4">
                      <dt className="text-[#A8A298]">Technologies</dt>
                      <dd className="text-right text-xs text-[#F4F1EA]/90 max-w-[60%]">
                        {project.technologies.join(' · ')}
                      </dd>
                    </div>
                    <div className="flex items-start justify-between gap-4">
                      <dt className="text-[#A8A298]">Status</dt>
                      <dd className="text-right text-[#B85C38] capitalize">{project.status}</dd>
                    </div>
                  </dl>
                </div>

                {(project.results || project.lessons_learned || project.next_steps) && (
                  <div className="rounded-2xl border border-[var(--border-hairline)] bg-white/50 dark:bg-[#181815] p-6 space-y-5">
                    {project.results && (
                      <div className="space-y-1.5">
                        <h3 className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#B85C38]">
                          Results &amp; Outcome
                        </h3>
                        <p className="text-xs text-[#5C5850] dark:text-[#A8A298] leading-relaxed">
                          {project.results}
                        </p>
                      </div>
                    )}
                    {project.lessons_learned && (
                      <div className="space-y-1.5 pt-4 border-t border-[var(--border-hairline)]">
                        <h3 className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#B85C38]">
                          Lessons Learned
                        </h3>
                        <p className="text-xs text-[#5C5850] dark:text-[#A8A298] leading-relaxed">
                          {project.lessons_learned}
                        </p>
                      </div>
                    )}
                    {project.next_steps && (
                      <div className="space-y-1.5 pt-4 border-t border-[var(--border-hairline)]">
                        <h3 className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#B85C38]">
                          Next Steps
                        </h3>
                        <p className="text-xs text-[#5C5850] dark:text-[#A8A298] leading-relaxed">
                          {project.next_steps}
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </MotionBlock>
            </div>

            {/* Dynamic Rich Content Blocks */}
            {project.sections && project.sections.length > 0 && (
              <div className="space-y-12 pt-12 border-t border-[var(--border-hairline)]">
                {project.sections.map((sec) => renderRichBlock(sec))}
              </div>
            )}

            {/* Gallery if extra images added */}
            {project.gallery && project.gallery.length > 1 && (
              <div className="space-y-5 pt-12 border-t border-[var(--border-hairline)]">
                <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#B85C38]">
                  Visual Gallery
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {project.gallery.map((imgUrl, idx) => (
                    <div
                      key={idx}
                      className="rounded-2xl overflow-hidden border border-[var(--border-hairline)] aspect-[16/10] bg-[#181815]"
                    >
                      <SafeImage
                        src={imgUrl}
                        alt={`${project.title} gallery view ${idx + 1}`}
                        containerClassName="w-full h-full"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </MotionSection>

        {/* Previous / Next Case Study Footer Bar */}
        {(previous || next) && (
          <MotionSection className="bg-[#11110F] text-[#F4F1EA] border-t border-[#F4F1EA]/10 py-10">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
              {previous ? (
                <Link
                  to={`/work/${previous.slug}`}
                  className="group inline-flex items-center gap-3 text-left"
                >
                  <span className="w-10 h-10 rounded-full border border-[#F4F1EA]/20 group-hover:border-[#B85C38] flex items-center justify-center transition-colors">
                    <ArrowLeft className="w-4 h-4 text-[#B85C38]" aria-hidden="true" />
                  </span>
                  <div>
                    <span className="block text-[11px] text-[#A8A298] uppercase tracking-wider">
                      Previous Project
                    </span>
                    <span className="font-editorial text-lg font-semibold group-hover:text-[#B85C38] transition-colors">
                      {previous.title}
                    </span>
                  </div>
                </Link>
              ) : (
                <span />
              )}

              {next ? (
                <Link
                  to={`/work/${next.slug}`}
                  className="group inline-flex items-center gap-3 text-right"
                >
                  <div>
                    <span className="block text-[11px] text-[#A8A298] uppercase tracking-wider">
                      Next Project
                    </span>
                    <span className="font-editorial text-lg font-semibold group-hover:text-[#B85C38] transition-colors">
                      {next.title}
                    </span>
                  </div>
                  <span className="w-10 h-10 rounded-full border border-[#F4F1EA]/20 group-hover:border-[#B85C38] flex items-center justify-center transition-colors">
                    <ArrowRight className="w-4 h-4 text-[#B85C38]" aria-hidden="true" />
                  </span>
                </Link>
              ) : (
                <span />
              )}
            </div>
          </MotionSection>
        )}
      </main>
    </>
  );
};
