import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { formatShortDate } from '../utils/portfolio';
import { SEOHead } from '../components/SEOHead';
import {
  MotionBlock,
  MotionSection,
  MotionStaggerGroup,
} from '../components/MotionPrimitives';

export const NowPage: React.FC = () => {
  const { data } = usePortfolio();
  const entries = data?.nowEntries || [];
  const profile = data?.profile;

  const latestUpdate = entries.reduce<string>((latest, cur) => {
    return cur.updated_at > latest ? cur.updated_at : latest;
  }, '');

  return (
    <>
      <SEOHead
        title="Now — Living Snapshot | Abdulfatah Usman"
        description="What Abdulfatah Usman is currently building, learning, exploring, reading, and focusing on right now."
        path="/now"
      />

      <main className="min-h-screen bg-[#F4F1EA] dark:bg-[#11110F] text-[#11110F] dark:text-[#F4F1EA] py-14 lg:py-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <MotionBlock className="space-y-4 border-b border-[var(--border-hairline)] pb-8">
            <div className="flex items-center gap-3">
              <span className="h-px w-6 bg-[#B85C38]" aria-hidden="true" />
              <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#5C5850] dark:text-[#A8A298]">
                Living Snapshot
              </p>
            </div>
            <h1 className="font-editorial text-4xl sm:text-5xl font-semibold tracking-tight">
              What I’m doing <span className="text-[#B85C38]">now.</span>
            </h1>
            <div className="flex flex-wrap items-center gap-4 text-xs text-[#5C5850] dark:text-[#A8A298]">
              {profile?.location && <span>{profile.location}</span>}
              {latestUpdate && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>Updated {formatShortDate(latestUpdate)}</span>
                </>
              )}
              {profile?.availability && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#B85C38] font-medium">{profile.availability}</span>
                </>
              )}
            </div>
          </MotionBlock>

          <MotionStaggerGroup className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {entries.map((entry, idx) => (
              <MotionSection
                key={entry.id}
                className="p-6 sm:p-7 rounded-2xl border border-[var(--border-hairline)] bg-white/55 dark:bg-[#181815] space-y-4"
              >
                <div className="flex items-center justify-between">
                  <h2 className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#B85C38]">
                    {entry.title}
                  </h2>
                  <span className="font-mono-ui text-xs text-[#5C5850] dark:text-[#A8A298]">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                </div>
                <ul className="space-y-3">
                  {entry.items.map((item, itemIdx) => (
                    <li
                      key={itemIdx}
                      className="text-sm text-[#11110F]/90 dark:text-[#F4F1EA]/90 leading-relaxed pl-4 relative before:content-[''] before:w-1.5 before:h-1.5 before:rounded-full before:bg-[#B85C38] before:absolute before:left-0 before:top-2"
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              </MotionSection>
            ))}
          </MotionStaggerGroup>

          <MotionBlock className="rounded-2xl bg-[#11110F] text-[#F4F1EA] p-7 sm:p-9 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div className="space-y-1.5">
              <p className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#B85C38]">
                Want to collaborate?
              </p>
              <p className="font-editorial text-2xl font-semibold">
                If any of these directions align with what you’re building, reach out.
              </p>
            </div>
            <Link
              to="/contact"
              className="min-h-[44px] px-6 py-2.5 rounded-full bg-[#B85C38] hover:bg-[#a04d2c] text-[#F4F1EA] text-xs font-medium inline-flex items-center gap-2 whitespace-nowrap transition-colors"
            >
              <span>Get in Touch</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </MotionBlock>
        </div>
      </main>
    </>
  );
};
