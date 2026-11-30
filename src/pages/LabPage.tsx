import React, { useMemo, useState } from 'react';
import { ArrowRight, ExternalLink, X } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { filterExperiments, sanitizeUrl } from '../utils/portfolio';
import { LabVisual } from '../components/LabVisual';
import { SEOHead } from '../components/SEOHead';
import {
  MotionBlock,
  MotionStaggerGroup,
  MotionStaggerItem,
} from '../components/MotionPrimitives';
import type { LabExperiment } from '../types/portfolio';

export const LabPage: React.FC = () => {
  const { data } = usePortfolio();
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [activeExperiment, setActiveExperiment] = useState<LabExperiment | null>(null);

  const experiments = data?.experiments || [];
  const categories = useMemo(() => {
    const unique = Array.from(new Set(experiments.map((e) => e.category)));
    return ['All', ...unique];
  }, [experiments]);

  const filtered = useMemo(
    () => filterExperiments(experiments, selectedCategory),
    [experiments, selectedCategory]
  );

  return (
    <>
      <SEOHead
        title="Lab — Experiments & Prototypes | Abdulfatah Usman"
        description="Unfinished ideas, UI prototypes, 3D studies, and AI interface experiments currently being explored by Abdulfatah Usman."
        path="/lab"
      />

      <main className="min-h-screen bg-[#11110F] text-[#F4F1EA] py-14 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <MotionBlock className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <div className="flex items-center gap-3">
                <span className="h-px w-6 bg-[#B85C38]" aria-hidden="true" />
                <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#A8A298]">
                  Lab
                </p>
              </div>
              <h1 className="font-editorial text-4xl sm:text-5xl font-semibold tracking-tight leading-tight">
                Experiments. Ideas. <span className="text-[#B85C38]">What’s next.</span>
              </h1>
              <p className="text-base text-[#A8A298] max-w-xl leading-relaxed">
                These are things I’m currently exploring — unfinished prototypes, interaction studies, and technical sketches built to test ideas quickly.
              </p>
            </div>

            <div className="lg:col-span-5 h-52 rounded-2xl border border-[#F4F1EA]/12 overflow-hidden">
              <LabVisual visualType="cube-3d" title="Interactive 3D Lab Study" interactive />
            </div>
          </MotionBlock>

          {/* Category Filter */}
          <MotionBlock className="flex flex-wrap items-center gap-2 pb-6 border-b border-[#F4F1EA]/10" role="group" aria-label="Filter experiments">
            {categories.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`min-h-[40px] px-4 py-1.5 rounded-full text-xs font-medium transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-[#B85C38] text-[#F4F1EA]'
                      : 'bg-[#181815] text-[#A8A298] border border-[#F4F1EA]/12 hover:text-[#F4F1EA]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </MotionBlock>

          {filtered.length === 0 ? (
            <MotionBlock className="py-16 text-center rounded-2xl border border-[#F4F1EA]/10 bg-[#181815] space-y-3">
              <p className="font-editorial text-2xl">No experiments in this category yet</p>
              <button
                type="button"
                onClick={() => setSelectedCategory('All')}
                className="min-h-[40px] px-5 py-2 rounded-full bg-[#B85C38] text-xs font-medium text-[#F4F1EA]"
              >
                Show All Experiments
              </button>
            </MotionBlock>
          ) : (
            <MotionStaggerGroup className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((exp) => (
                <MotionStaggerItem key={exp.id} className="flex">
                  <article className="w-full rounded-2xl overflow-hidden bg-[#181815] border border-[#F4F1EA]/12 hover:border-[#B85C38]/60 transition-all flex flex-col">
                  <div className="aspect-[16/10] border-b border-[#F4F1EA]/10">
                    <LabVisual
                      visualType={exp.visual_type}
                      imageUrl={exp.image_url}
                      title={exp.title}
                      interactive
                    />
                  </div>
                  <div className="p-6 flex-1 flex flex-col justify-between gap-5">
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between text-xs text-[#A8A298]">
                        <span className="font-mono-ui text-[#B85C38]">{exp.code}</span>
                        <span>
                          {exp.category} · {exp.status} · {exp.date_label}
                        </span>
                      </div>
                      <h2 className="font-editorial text-2xl font-semibold text-[#F4F1EA]">
                        {exp.title}
                      </h2>
                      <p className="text-sm text-[#A8A298] leading-relaxed">
                        {exp.description}
                      </p>
                      {exp.technologies.length > 0 && (
                        <p className="text-xs text-[#F4F1EA]/70 pt-1">
                          {exp.technologies.join(' · ')}
                        </p>
                      )}
                    </div>

                    <div className="pt-4 border-t border-[#F4F1EA]/10 flex items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => setActiveExperiment(exp)}
                        className="min-h-[40px] px-4 py-2 rounded-full bg-[#11110F] border border-[#F4F1EA]/15 hover:border-[#B85C38] text-xs font-medium inline-flex items-center gap-2 transition-colors"
                      >
                        <span>Open Sandbox</span>
                        <ArrowRight className="w-3.5 h-3.5 text-[#B85C38]" aria-hidden="true" />
                      </button>

                      {sanitizeUrl(exp.demo_url) && (
                        <a
                          href={sanitizeUrl(exp.demo_url)}
                          target="_blank"
                          rel="noreferrer"
                          className="text-xs text-[#A8A298] hover:text-[#F4F1EA] inline-flex items-center gap-1"
                        >
                          <span>External Demo</span>
                          <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                        </a>
                      )}
                    </div>
                  </div>
                  </article>
                </MotionStaggerItem>
              ))}
            </MotionStaggerGroup>
          )}
        </div>

        {/* Interactive Lab Sandbox Modal */}
        {activeExperiment && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="lab-sandbox-title"
          >
            <div className="w-full max-w-3xl rounded-2xl bg-[#11110F] border border-[#F4F1EA]/15 overflow-hidden shadow-2xl">
              <div className="px-6 py-4 border-b border-[#F4F1EA]/10 flex items-center justify-between gap-4">
                <div>
                  <p className="font-mono-ui text-xs text-[#B85C38]">{activeExperiment.code}</p>
                  <h2 id="lab-sandbox-title" className="font-editorial text-2xl font-semibold">
                    {activeExperiment.title}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveExperiment(null)}
                  aria-label="Close experiment sandbox"
                  className="w-10 h-10 rounded-full border border-[#F4F1EA]/15 flex items-center justify-center text-[#A8A298] hover:text-[#F4F1EA]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="h-72 border-b border-[#F4F1EA]/10">
                <LabVisual
                  visualType={activeExperiment.visual_type}
                  imageUrl={activeExperiment.image_url}
                  title={activeExperiment.title}
                  interactive
                />
              </div>
              <div className="p-6 space-y-4">
                <p className="text-sm text-[#A8A298] leading-relaxed">
                  {activeExperiment.description}
                </p>
                <div className="flex flex-wrap items-center justify-between gap-4 text-xs text-[#A8A298] pt-2 border-t border-[#F4F1EA]/10">
                  <span>Move your pointer across the canvas above to test the interactive study.</span>
                  <span className="text-[#F4F1EA]">
                    {activeExperiment.technologies.join(' · ')}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </>
  );
};
