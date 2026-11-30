import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Search } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { filterProjects } from '../utils/portfolio';
import { SafeImage } from '../components/SafeImage';
import { SEOHead } from '../components/SEOHead';
import {
  MotionBlock,
  MotionStaggerGroup,
  MotionStaggerItem,
} from '../components/MotionPrimitives';

export const WorkPage: React.FC = () => {
  const { data } = usePortfolio();
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  const projects = data?.projects || [];

  const categories = useMemo(() => {
    const unique = Array.from(new Set(projects.map((p) => p.category)));
    return ['All', ...unique];
  }, [projects]);

  const filtered = useMemo(
    () => filterProjects(projects, selectedCategory, searchQuery),
    [projects, selectedCategory, searchQuery]
  );

  return (
    <>
      <SEOHead
        title="Work — Selected Projects | Abdulfatah Usman"
        description="Selected digital products, web platforms, e-commerce storefronts, and AI workflows designed and engineered by Abdulfatah Usman."
        path="/work"
      />
      <main className="min-h-screen bg-[#11110F] text-[#F4F1EA] py-14 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <MotionBlock className="space-y-4 max-w-2xl">
            <div className="flex items-center gap-3">
              <span className="h-px w-6 bg-[#B85C38]" aria-hidden="true" />
              <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#A8A298]">
                My Work
              </p>
            </div>
            <h1 className="font-editorial text-4xl sm:text-5xl font-semibold tracking-tight">
              Selected <span className="text-[#B85C38]">Projects.</span>
            </h1>
            <p className="text-base text-[#A8A298] leading-relaxed">
              A showcase of ideas turned into structured, working digital products — from initial concept to full-stack implementation.
            </p>
          </MotionBlock>

          {/* Filter Bar & Live Search */}
          <MotionBlock className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-[#F4F1EA]/10">
            <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter projects by category">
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
            </div>

            <div className="relative w-full md:w-72">
              <Search
                className="w-4 h-4 text-[#A8A298] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search projects or tech..."
                aria-label="Search projects"
                className="w-full min-h-[42px] pl-10 pr-4 rounded-full bg-[#181815] border border-[#F4F1EA]/15 text-sm text-[#F4F1EA] placeholder:text-[#A8A298]/60 focus:border-[#B85C38] outline-none"
              />
            </div>
          </MotionBlock>

          {filtered.length === 0 ? (
            <MotionBlock className="py-16 text-center rounded-2xl border border-[#F4F1EA]/10 bg-[#181815] space-y-3">
              <p className="font-editorial text-2xl">No matching projects</p>
              <p className="text-sm text-[#A8A298]">
                Try clearing your search filter or selecting a different category.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('All');
                  setSearchQuery('');
                }}
                className="min-h-[40px] px-5 py-2 rounded-full bg-[#B85C38] text-xs font-medium text-[#F4F1EA]"
              >
                Reset Filters
              </button>
            </MotionBlock>
          ) : (
            <MotionStaggerGroup className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {filtered.map((project) => (
                <MotionStaggerItem key={project.id} className="flex">
                  <Link
                    to={`/work/${project.slug}`}
                    className="group w-full rounded-2xl overflow-hidden bg-[#181815] border border-[#F4F1EA]/12 hover:border-[#B85C38]/60 transition-all flex flex-col"
                  >
                  <div className="aspect-[16/10] overflow-hidden bg-[#11110F]">
                    <SafeImage
                      src={project.cover_image}
                      alt={`${project.title} showcase`}
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                      containerClassName="w-full h-full"
                      fallbackTitle={project.title}
                    />
                  </div>
                  <div className="p-6 sm:p-7 flex-1 flex flex-col justify-between gap-5">
                    <div className="space-y-2.5">
                      <div className="flex items-center gap-2 text-xs text-[#A8A298]">
                        <span className="font-mono-ui text-[#B85C38]">{project.number}</span>
                        <span aria-hidden="true">·</span>
                        <span>{project.category}</span>
                        <span aria-hidden="true">·</span>
                        <span>{project.year}</span>
                        {project.featured && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-[#F4F1EA]">Featured</span>
                          </>
                        )}
                      </div>
                      <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#F4F1EA] group-hover:text-[#B85C38] transition-colors">
                        {project.title}
                      </h2>
                      <p className="text-sm text-[#A8A298] leading-relaxed">
                        {project.short_description}
                      </p>
                    </div>

                    <div className="pt-4 border-t border-[#F4F1EA]/10 flex items-center justify-between gap-4">
                      <span className="text-xs text-[#A8A298] truncate">
                        {project.technologies.slice(0, 4).join(' · ')}
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#F4F1EA] shrink-0">
                        <span>View Case Study</span>
                        <ArrowRight
                          className="w-3.5 h-3.5 text-[#B85C38] group-hover:translate-x-1 transition-transform"
                          aria-hidden="true"
                        />
                      </span>
                    </div>
                  </div>
                  </Link>
                </MotionStaggerItem>
              ))}
            </MotionStaggerGroup>
          )}
        </div>
      </main>
    </>
  );
};
