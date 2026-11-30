import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { SafeImage } from './SafeImage';

export const DemoModal: React.FC = () => {
  const { demoOpen, closeDemo, demoContextTitle, data } = usePortfolio();
  const [slideIdx, setSlideIdx] = useState(0);

  const projects = data?.projects || [];

  useEffect(() => {
    if (!demoOpen) return;
    const idx = demoContextTitle
      ? projects.findIndex((p) => p.title.toLowerCase() === demoContextTitle.toLowerCase())
      : 0;
    setSlideIdx(idx >= 0 ? idx : 0);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeDemo();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [demoOpen, demoContextTitle, projects, closeDemo]);

  if (!demoOpen) return null;

  const activeProject = projects[slideIdx] || null;
  const homepage = data?.homepage;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="studio-demo-title"
    >
      <div className="w-full max-w-4xl bg-[#11110F] text-[#F4F1EA] border border-[#F4F1EA]/15 rounded-2xl overflow-hidden shadow-2xl">
        <div className="px-6 py-4 border-b border-[#F4F1EA]/10 flex items-center justify-between gap-4">
          <div>
            <p className="text-[11px] font-medium tracking-[0.18em] uppercase text-[#B85C38]">
              Studio Product Walkthrough
            </p>
            <h2 id="studio-demo-title" className="font-editorial text-xl font-semibold">
              {demoContextTitle || homepage?.demo_video_title || 'Selected Builds Walkthrough'}
            </h2>
          </div>
          <button
            type="button"
            onClick={closeDemo}
            aria-label="Close walkthrough modal"
            className="w-10 h-10 rounded-full border border-[#F4F1EA]/15 flex items-center justify-center text-[#A8A298] hover:text-[#F4F1EA] hover:border-[#B85C38] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {activeProject ? (
          <div className="grid grid-cols-1 md:grid-cols-12">
            <div className="md:col-span-7 bg-[#181815] aspect-[4/3] relative">
              <SafeImage
                src={activeProject.hero_image || activeProject.cover_image}
                alt={`${activeProject.title} walkthrough preview`}
                containerClassName="w-full h-full"
                fallbackTitle={activeProject.title}
              />
            </div>
            <div className="md:col-span-5 p-6 flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between text-xs text-[#A8A298]">
                  <span className="font-mono-ui">{activeProject.number}</span>
                  <span>{activeProject.category}</span>
                </div>
                <h3 className="font-editorial text-2xl font-semibold text-[#F4F1EA]">
                  {activeProject.title}
                </h3>
                <p className="text-sm text-[#A8A298] leading-relaxed">
                  {activeProject.solution || activeProject.short_description}
                </p>
                <div className="pt-2 border-t border-[#F4F1EA]/10">
                  <p className="text-[11px] uppercase tracking-[0.16em] text-[#A8A298] mb-2">
                    Architecture Stack
                  </p>
                  <p className="text-xs text-[#F4F1EA]/85">
                    {activeProject.technologies.join(' · ')}
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <Link
                  to={`/work/${activeProject.slug}`}
                  onClick={closeDemo}
                  className="w-full min-h-[44px] px-5 py-2.5 rounded-full bg-[#B85C38] hover:bg-[#a04d2c] text-[#F4F1EA] text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <span>Open Full Case Study</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>

                {projects.length > 1 && (
                  <div className="flex items-center justify-between pt-2 border-t border-[#F4F1EA]/10">
                    <button
                      type="button"
                      onClick={() =>
                        setSlideIdx((i) => (i - 1 + projects.length) % projects.length)
                      }
                      aria-label="Previous project preview"
                      className="min-h-[40px] px-3 rounded-full border border-[#F4F1EA]/15 text-xs inline-flex items-center gap-1.5 hover:border-[#B85C38]"
                    >
                      <ChevronLeft className="w-4 h-4" />
                      <span>Prev</span>
                    </button>
                    <span className="text-xs font-mono-ui text-[#A8A298]">
                      {slideIdx + 1} / {projects.length}
                    </span>
                    <button
                      type="button"
                      onClick={() => setSlideIdx((i) => (i + 1) % projects.length)}
                      aria-label="Next project preview"
                      className="min-h-[40px] px-3 rounded-full border border-[#F4F1EA]/15 text-xs inline-flex items-center gap-1.5 hover:border-[#B85C38]"
                    >
                      <span>Next</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="p-8 text-center text-sm text-[#A8A298]">
            {homepage?.demo_video_notes || 'No project previews available yet.'}
          </div>
        )}
      </div>
    </div>
  );
};
