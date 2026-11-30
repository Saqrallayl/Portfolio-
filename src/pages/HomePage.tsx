import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Play } from 'lucide-react';
import { motion } from 'motion/react';
import { usePortfolio } from '../context/PortfolioContext';
import { SafeImage } from '../components/SafeImage';
import { LabVisual } from '../components/LabVisual';
import { SEOHead } from '../components/SEOHead';
import { MotionSection } from '../components/MotionPrimitives';
import { STAGGER_ITEM_VARIANTS } from '../utils/motion';
import type { HomepageSectionId, SkillCategory } from '../types/portfolio';

const SKILL_CATEGORIES: Array<{ key: SkillCategory; label: string }> = [
  { key: 'INTERFACE', label: 'Interface' },
  { key: 'BACKEND', label: 'Backend' },
  { key: 'DATA', label: 'Data' },
  { key: 'INFRASTRUCTURE', label: 'Infrastructure' },
  { key: 'AI & EXPLORATION', label: 'AI & Exploration' },
  { key: 'DESIGN', label: 'Design' },
];

function renderHighlightedText(text: string, highlightWord: string) {
  if (!highlightWord) return text;
  const idx = text.toLowerCase().indexOf(highlightWord.toLowerCase());
  if (idx === -1) return text;
  const before = text.slice(0, idx);
  const match = text.slice(idx, idx + highlightWord.length);
  const after = text.slice(idx + highlightWord.length);
  return (
    <>
      {before}
      <span className="text-[#B85C38]">{match}</span>
      {after}
    </>
  );
}

export const HomePage: React.FC = () => {
  const { data, loading, error, openDemo } = usePortfolio();
  const [activeCarouselIdx, setActiveCarouselIdx] = useState(0);
  const carouselRef = useRef<HTMLDivElement | null>(null);

  if (loading && !data) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 space-y-8">
        <div className="h-12 w-2/3 bg-black/5 dark:bg-white/5 rounded-lg animate-pulse" />
        <div className="h-80 w-full bg-black/5 dark:bg-white/5 rounded-2xl animate-pulse" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center space-y-4">
        <h1 className="font-editorial text-3xl">Unable to load studio data</h1>
        <p className="text-sm text-[var(--text-secondary)]">{error || 'Please try refreshing.'}</p>
      </div>
    );
  }

  const { homepage, projects, experiments, skills, profile, nowEntries, siteSettings } = data;
  const featuredProjects = projects.filter((p) => p.featured).slice(0, 4);
  const displayProjects = featuredProjects.length > 0 ? featuredProjects : projects.slice(0, 4);
  const featuredLab = experiments.filter((e) => e.featured).slice(0, 3);
  const displayLab = featuredLab.length > 0 ? featuredLab : experiments.slice(0, 3);

  const handleCarouselScroll = () => {
    const el = carouselRef.current;
    if (!el) return;
    const itemWidth = el.clientWidth * 0.85;
    if (itemWidth > 0) {
      const idx = Math.round(el.scrollLeft / itemWidth);
      setActiveCarouselIdx(Math.min(Math.max(idx, 0), Math.max(displayProjects.length - 1, 0)));
    }
  };

  const renderSection = (sectionId: HomepageSectionId) => {
    if (!homepage.section_visibility?.[sectionId]) return null;

    switch (sectionId) {
      case 'hero':
        return (
          <MotionSection
            key="hero"
            className="relative overflow-hidden bg-[#F4F1EA] dark:bg-[#11110F] text-[#11110F] dark:text-[#F4F1EA] pt-10 pb-14 lg:py-20"
          >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
                {/* Left Column: Editorial Typographic Anchor */}
                <motion.div
                  variants={STAGGER_ITEM_VARIANTS}
                  className="lg:col-span-6 space-y-6"
                >
                  <div className="flex items-center gap-3">
                    <span className="h-px w-8 bg-[#B85C38]" aria-hidden="true" />
                    <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#5C5850] dark:text-[#A8A298]">
                      {homepage.hero_label}
                    </p>
                  </div>

                  <h1
                    className="font-editorial font-semibold tracking-tight leading-[1.03] text-[#11110F] dark:text-[#F4F1EA]"
                    style={{
                      fontSize: 'clamp(2.75rem, 5.2vw, 4.75rem)',
                      textWrap: 'balance',
                    }}
                  >
                    {renderHighlightedText(homepage.hero_headline, homepage.hero_highlight)}
                  </h1>

                  <p className="text-base sm:text-lg text-[#5C5850] dark:text-[#A8A298] max-w-xl leading-relaxed">
                    {homepage.hero_subtext}
                  </p>

                  <div className="flex flex-wrap items-center gap-4 pt-2">
                    <Link
                      to="/work"
                      className="min-h-[46px] px-6 py-3 rounded-full bg-[#11110F] text-[#F4F1EA] dark:bg-[#B85C38] dark:text-[#F4F1EA] hover:bg-[#B85C38] dark:hover:bg-[#a04d2c] text-sm font-medium inline-flex items-center gap-2.5 transition-colors duration-150 whitespace-nowrap"
                    >
                      <span>{homepage.primary_cta_label}</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </Link>

                    <button
                      type="button"
                      onClick={() => openDemo()}
                      className="min-h-[46px] px-5 py-3 rounded-full border border-[#11110F]/20 dark:border-[#F4F1EA]/20 hover:border-[#B85C38] text-sm font-medium inline-flex items-center gap-2.5 transition-colors duration-150 whitespace-nowrap"
                    >
                      <span className="w-6 h-6 rounded-full border border-current flex items-center justify-center">
                        <Play className="w-3 h-3 fill-current" aria-hidden="true" />
                      </span>
                      <span>{homepage.secondary_cta_label}</span>
                    </button>
                  </div>

                  <div className="hidden lg:flex items-center gap-3 pt-8 text-[11px] tracking-[0.2em] uppercase text-[#5C5850] dark:text-[#A8A298]">
                    <span className="h-px w-6 bg-[#11110F]/25 dark:bg-[#F4F1EA]/25" aria-hidden="true" />
                    <span>Scroll to explore</span>
                  </div>
                </motion.div>

                {/* Right Column: Architectural Studio Photography */}
                <motion.div
                  variants={STAGGER_ITEM_VARIANTS}
                  className="lg:col-span-6"
                >
                  <div className="relative rounded-2xl overflow-hidden border border-[#11110F]/10 dark:border-[#F4F1EA]/12 aspect-[16/10] bg-[#11110F]">
                    <SafeImage
                      src={homepage.hero_image}
                      alt="Architectural studio pavilion at twilight"
                      loading="eager"
                      containerClassName="w-full h-full"
                      fallbackTitle="Studio Architecture"
                    />
                    <div
                      className="absolute inset-0 pointer-events-none bg-gradient-to-t from-black/50 via-transparent to-transparent"
                      aria-hidden="true"
                    />
                    <div className="hidden sm:flex absolute bottom-4 left-5 right-5 items-center justify-between text-[11px] tracking-[0.16em] uppercase text-[#F4F1EA]/85">
                      <span>Build · Interfaces · Systems</span>
                      <span>{profile.location}</span>
                    </div>
                  </div>
                </motion.div>
              </div>
            </div>
          </MotionSection>
        );

      case 'selected_work':
        return (
          <MotionSection
            key="selected_work"
            className="bg-[#11110F] text-[#F4F1EA] py-16 lg:py-24 border-y border-[#F4F1EA]/10"
          >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
              <div className="flex items-end justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-3">
                    <span className="h-px w-6 bg-[#B85C38]" aria-hidden="true" />
                    <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#A8A298]">
                      Selected Work
                    </p>
                  </div>
                  <h2 className="font-editorial text-3xl sm:text-4xl font-semibold tracking-tight">
                    {homepage.selected_work_title}
                  </h2>
                </div>

                <Link
                  to="/work"
                  className="min-h-[44px] inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-[#F4F1EA] hover:text-[#B85C38] transition-colors whitespace-nowrap"
                >
                  <span>View All Projects</span>
                  <span className="w-8 h-8 rounded-full border border-[#F4F1EA]/20 flex items-center justify-center">
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </span>
                </Link>
              </div>

              {/* Desktop 4-panel Editorial Grid */}
              <div className="hidden md:grid grid-cols-2 lg:grid-cols-4 gap-5">
                {displayProjects.map((project) => (
                  <Link
                    key={project.id}
                    to={`/work/${project.slug}`}
                    className="group relative rounded-2xl overflow-hidden bg-[#181815] border border-[#F4F1EA]/12 hover:border-[#B85C38]/60 transition-all duration-200 flex flex-col justify-between"
                  >
                    <div className="aspect-[4/3] overflow-hidden bg-[#181815]">
                      <SafeImage
                        src={project.cover_image}
                        alt={`${project.title} preview`}
                        className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                        containerClassName="w-full h-full"
                        fallbackTitle={project.title}
                      />
                    </div>
                    <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs text-[#A8A298]">
                          <span className="font-mono-ui">{project.number}</span>
                          <span>{project.category}</span>
                        </div>
                        <h3 className="font-editorial text-2xl font-semibold text-[#F4F1EA] group-hover:text-[#B85C38] transition-colors">
                          {project.title}
                        </h3>
                        <p className="text-xs text-[#A8A298] line-clamp-2 leading-relaxed">
                          {project.short_description}
                        </p>
                      </div>
                      <div className="pt-3 border-t border-[#F4F1EA]/10 flex items-center justify-between text-xs font-medium text-[#F4F1EA]">
                        <span>View Case Study</span>
                        <ArrowRight
                          className="w-3.5 h-3.5 text-[#B85C38] group-hover:translate-x-1 transition-transform"
                          aria-hidden="true"
                        />
                      </div>
                    </div>
                  </Link>
                ))}
              </div>

              {/* Mobile Horizontal Snap Carousel */}
              <div className="md:hidden space-y-4">
                <div
                  ref={carouselRef}
                  onScroll={handleCarouselScroll}
                  className="flex gap-4 overflow-x-auto snap-x snap-mandatory no-scrollbar pb-2"
                >
                  {displayProjects.map((project) => (
                    <Link
                      key={project.id}
                      to={`/work/${project.slug}`}
                      className="snap-start shrink-0 w-[85%] rounded-2xl overflow-hidden bg-[#181815] border border-[#F4F1EA]/12 flex flex-col"
                    >
                      <div className="aspect-[4/3] overflow-hidden">
                        <SafeImage
                          src={project.cover_image}
                          alt={`${project.title} preview`}
                          containerClassName="w-full h-full"
                          fallbackTitle={project.title}
                        />
                      </div>
                      <div className="p-5 space-y-3">
                        <div className="flex items-center justify-between text-xs text-[#A8A298]">
                          <span className="font-mono-ui">{project.number}</span>
                          <span>{project.category}</span>
                        </div>
                        <h3 className="font-editorial text-2xl font-semibold text-[#F4F1EA]">
                          {project.title}
                        </h3>
                        <p className="text-xs text-[#A8A298] leading-relaxed">
                          {project.short_description}
                        </p>
                        <div className="pt-2 inline-flex items-center gap-2 text-xs font-medium text-[#B85C38]">
                          <span>View Case Study</span>
                          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
                <div className="flex items-center justify-center gap-2" aria-hidden="true">
                  {displayProjects.map((p, idx) => (
                    <span
                      key={p.id}
                      className={`h-1.5 rounded-full transition-all ${
                        idx === activeCarouselIdx ? 'w-6 bg-[#B85C38]' : 'w-1.5 bg-[#F4F1EA]/25'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </MotionSection>
        );

      case 'how_i_build':
        return (
          <MotionSection
            key="how_i_build"
            className="bg-[#F4F1EA] dark:bg-[#11110F] text-[#11110F] dark:text-[#F4F1EA] py-16 lg:py-24"
          >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
                <div className="lg:col-span-8 space-y-8">
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <span className="h-px w-6 bg-[#B85C38]" aria-hidden="true" />
                      <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#5C5850] dark:text-[#A8A298]">
                        How I Build
                      </p>
                    </div>
                    <h2
                      className="font-editorial text-3xl sm:text-4xl font-semibold tracking-tight"
                      style={{ textWrap: 'balance' }}
                    >
                      {renderHighlightedText(homepage.capabilities_headline, 'engineering')}
                    </h2>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-6 gap-y-8 pt-2 border-t border-[var(--border-hairline)]">
                    {SKILL_CATEGORIES.map((cat) => {
                      const items = skills.filter((s) => s.category === cat.key);
                      if (items.length === 0) return null;
                      return (
                        <div key={cat.key} className="space-y-2.5">
                          <h3 className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#B85C38]">
                            {cat.label}
                          </h3>
                          <ul className="space-y-1.5 text-sm text-[#11110F] dark:text-[#F4F1EA]/90">
                            {items.map((item) => (
                              <li key={item.id}>{item.name}</li>
                            ))}
                          </ul>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Right Obsidian Contrast Panel: Currently Snapshot */}
                <div className="lg:col-span-4">
                  <div className="rounded-2xl bg-[#11110F] dark:bg-[#181815] text-[#F4F1EA] p-7 border border-[#F4F1EA]/12 space-y-6">
                    <div className="space-y-2">
                      <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#B85C38]">
                        Currently
                      </p>
                      <h3 className="font-editorial text-2xl font-semibold">
                        {profile.current_focus}
                      </h3>
                    </div>

                    {nowEntries[0]?.items?.[0] && (
                      <p className="text-sm text-[#A8A298] leading-relaxed border-t border-[#F4F1EA]/10 pt-4">
                        {nowEntries[0].items[0]}
                      </p>
                    )}

                    <Link
                      to="/now"
                      className="inline-flex items-center gap-2 text-xs font-medium text-[#F4F1EA] hover:text-[#B85C38] transition-colors"
                    >
                      <span>View Living Now Page</span>
                      <ArrowUpRight className="w-3.5 h-3.5 text-[#B85C38]" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </MotionSection>
        );

      case 'lab':
        return (
          <MotionSection
            key="lab"
            className="bg-[#11110F] text-[#F4F1EA] py-16 lg:py-24 border-y border-[#F4F1EA]/10"
          >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-3">
                    <span className="h-px w-6 bg-[#B85C38]" aria-hidden="true" />
                    <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#A8A298]">
                      Lab
                    </p>
                  </div>
                  <h2 className="font-editorial text-3xl sm:text-4xl font-semibold tracking-tight">
                    {renderHighlightedText(homepage.lab_headline, "What’s next.")}
                  </h2>
                  <p className="text-sm text-[#A8A298]">
                    These are things I’m currently exploring — interfaces, systems, and small prototypes.
                  </p>
                </div>

                <Link
                  to="/lab"
                  className="min-h-[44px] px-5 py-2.5 rounded-full border border-[#F4F1EA]/20 hover:border-[#B85C38] text-xs font-medium inline-flex items-center gap-2 self-start sm:self-auto transition-colors whitespace-nowrap"
                >
                  <span>Explore Lab</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#B85C38]" aria-hidden="true" />
                </Link>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {displayLab.map((exp) => (
                  <Link
                    key={exp.id}
                    to="/lab"
                    className="group rounded-2xl overflow-hidden bg-[#181815] border border-[#F4F1EA]/12 hover:border-[#B85C38]/60 transition-all flex flex-col"
                  >
                    <div className="aspect-[16/10] border-b border-[#F4F1EA]/10">
                      <LabVisual
                        visualType={exp.visual_type}
                        imageUrl={exp.image_url}
                        title={exp.title}
                        interactive
                      />
                    </div>
                    <div className="p-6 space-y-3 flex-1 flex flex-col justify-between">
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-xs text-[#A8A298]">
                          <span className="font-mono-ui text-[#B85C38]">{exp.code}</span>
                          <span>
                            {exp.category} · {exp.status}
                          </span>
                        </div>
                        <h3 className="font-editorial text-xl font-semibold group-hover:text-[#B85C38] transition-colors">
                          {exp.title}
                        </h3>
                        <p className="text-xs text-[#A8A298] leading-relaxed">{exp.description}</p>
                      </div>
                      <span className="text-xs font-medium text-[#F4F1EA] inline-flex items-center gap-1.5 pt-2">
                        <span>Inspect Experiment</span>
                        <ArrowRight className="w-3.5 h-3.5 text-[#B85C38]" aria-hidden="true" />
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </MotionSection>
        );

      case 'about':
        return (
          <MotionSection
            key="about"
            className="bg-[#F4F1EA] dark:bg-[#11110F] text-[#11110F] dark:text-[#F4F1EA] py-16 lg:py-24"
          >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
                <div className="lg:col-span-5">
                  <div className="rounded-2xl overflow-hidden aspect-[4/5] bg-[#11110F] border border-[var(--border-hairline)]">
                    <SafeImage
                      src={profile.profile_image}
                      alt={profile.name}
                      containerClassName="w-full h-full"
                      fallbackTitle={profile.name}
                    />
                  </div>
                </div>
                <div className="lg:col-span-7 space-y-6">
                  <div className="flex items-center gap-3">
                    <span className="h-px w-6 bg-[#B85C38]" aria-hidden="true" />
                    <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#5C5850] dark:text-[#A8A298]">
                      About
                    </p>
                  </div>
                  <h2
                    className="font-editorial text-3xl sm:text-4xl font-semibold tracking-tight leading-tight"
                    style={{ textWrap: 'balance' }}
                  >
                    {renderHighlightedText(profile.statement, 'engineering meets good design.')}
                  </h2>
                  <p className="text-base text-[#5C5850] dark:text-[#A8A298] leading-relaxed">
                    {profile.bio}
                  </p>
                  <div className="pt-2">
                    <Link
                      to="/about"
                      className="min-h-[44px] px-6 py-2.5 rounded-full border border-[#11110F]/20 dark:border-[#F4F1EA]/20 hover:border-[#B85C38] text-sm font-medium inline-flex items-center gap-2 transition-colors"
                    >
                      <span>Read Full Story &amp; Timeline</span>
                      <ArrowRight className="w-4 h-4 text-[#B85C38]" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </MotionSection>
        );

      case 'now':
        return (
          <MotionSection
            key="now"
            className="bg-[#EBE6DC] dark:bg-[#181815] text-[#11110F] dark:text-[#F4F1EA] py-14 border-t border-[var(--border-hairline)]"
          >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
              <div className="space-y-2 max-w-2xl">
                <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#B85C38]">
                  Living Snapshot · /now
                </p>
                <h2 className="font-editorial text-2xl sm:text-3xl font-semibold">
                  {profile.current_focus}
                </h2>
                <p className="text-sm text-[#5C5850] dark:text-[#A8A298]">
                  {profile.direction}
                </p>
              </div>
              <Link
                to="/now"
                className="min-h-[44px] px-5 py-2.5 rounded-full bg-[#11110F] text-[#F4F1EA] dark:bg-[#F4F1EA] dark:text-[#11110F] hover:bg-[#B85C38] dark:hover:bg-[#B85C38] dark:hover:text-[#F4F1EA] text-xs font-medium inline-flex items-center gap-2 transition-colors whitespace-nowrap"
              >
                <span>See What I’m Doing Now</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            </div>
          </MotionSection>
        );

      case 'contact':
        return (
          <MotionSection
            key="contact"
            className="bg-[#F4F1EA] dark:bg-[#11110F] text-[#11110F] dark:text-[#F4F1EA] py-20 lg:py-28 border-t border-[var(--border-hairline)]"
          >
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
              <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#B85C38]">
                Start A Conversation
              </p>
              <h2
                className="font-editorial text-4xl sm:text-5xl font-semibold tracking-tight"
                style={{ textWrap: 'balance' }}
              >
                {homepage.contact_cta_headline}
              </h2>
              <p className="text-base text-[#5C5850] dark:text-[#A8A298] max-w-xl mx-auto leading-relaxed">
                {homepage.contact_cta_subtext}
              </p>
              <div className="pt-3 flex flex-wrap items-center justify-center gap-4">
                <Link
                  to="/contact"
                  className="min-h-[48px] px-7 py-3 rounded-full bg-[#B85C38] hover:bg-[#a04d2c] text-[#F4F1EA] text-sm font-medium inline-flex items-center gap-2 transition-colors"
                >
                  <span>Build Something Together</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </MotionSection>
        );

      default:
        return null;
    }
  };

  return (
    <>
      <SEOHead
        title={siteSettings.seo_title}
        description={siteSettings.seo_description}
        path="/"
        image={homepage.hero_image}
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'Person',
          name: profile.name,
          jobTitle: profile.title,
          description: siteSettings.seo_description,
          email: profile.email,
        }}
      />
      <main>{homepage.section_order.map((sectionId) => renderSection(sectionId))}</main>
    </>
  );
};
