import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Download, MapPin } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { SafeImage } from '../components/SafeImage';
import { SEOHead } from '../components/SEOHead';
import { MotionBlock, MotionSection } from '../components/MotionPrimitives';
import { sanitizeUrl } from '../utils/portfolio';

export const AboutPage: React.FC = () => {
  const { data } = usePortfolio();
  const profile = data?.profile;
  const experience = data?.experience || [];

  if (!profile) return null;

  const cvHref = sanitizeUrl(profile.cv_url);

  return (
    <>
      <SEOHead
        title={`About — ${profile.name} | Product Engineer`}
        description={profile.statement}
        path="/about"
        image={profile.profile_image}
      />

      <main className="min-h-screen bg-[#11110F] text-[#F4F1EA]">
        {/* Editorial Statement + Portrait + Journey Timeline */}
        <MotionSection className="py-14 lg:py-20 border-b border-[#F4F1EA]/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
              {/* Left Column: Statement & Intro */}
              <MotionBlock className="lg:col-span-5 space-y-6">
                <div className="flex items-center gap-3">
                  <span className="h-px w-6 bg-[#B85C38]" aria-hidden="true" />
                  <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#A8A298]">
                    About Me
                  </p>
                </div>

                <h1
                  className="font-editorial text-3xl sm:text-4xl lg:text-[2.75rem] font-semibold tracking-tight leading-[1.1]"
                  style={{ textWrap: 'balance' }}
                >
                  {profile.statement.includes('engineering meets good design') ? (
                    <>
                      {profile.statement.split('engineering meets good design')[0]}
                      <span className="text-[#B85C38]">engineering meets good design</span>
                      {profile.statement.split('engineering meets good design')[1]}
                    </>
                  ) : (
                    profile.statement
                  )}
                </h1>

                <p className="text-base text-[#A8A298] leading-relaxed">{profile.bio}</p>

                <div className="flex flex-wrap items-center gap-4 pt-2">
                  {cvHref ? (
                    <a
                      href={cvHref}
                      download
                      className="min-h-[44px] px-5 py-2.5 rounded-full bg-[#B85C38] hover:bg-[#a04d2c] text-[#F4F1EA] text-xs font-medium inline-flex items-center gap-2 transition-colors"
                    >
                      <Download className="w-4 h-4" aria-hidden="true" />
                      <span>Download CV</span>
                    </a>
                  ) : (
                    <Link
                      to="/contact"
                      className="min-h-[44px] px-5 py-2.5 rounded-full border border-[#F4F1EA]/20 hover:border-[#B85C38] text-xs font-medium inline-flex items-center gap-2 transition-colors"
                    >
                      <span>Request CV / Connect</span>
                      <ArrowRight className="w-3.5 h-3.5 text-[#B85C38]" aria-hidden="true" />
                    </Link>
                  )}

                  {profile.location && (
                    <span className="inline-flex items-center gap-1.5 text-xs text-[#A8A298]">
                      <MapPin className="w-3.5 h-3.5 text-[#B85C38]" aria-hidden="true" />
                      <span>{profile.location}</span>
                    </span>
                  )}
                </div>
              </MotionBlock>

              {/* Center Column: Studio Portrait */}
              <MotionBlock className="lg:col-span-3">
                <div className="rounded-2xl overflow-hidden border border-[#F4F1EA]/12 aspect-[3/4] bg-[#181815]">
                  <SafeImage
                    src={profile.profile_image}
                    alt={`${profile.name} studio portrait`}
                    loading="eager"
                    containerClassName="w-full h-full"
                    fallbackTitle={profile.name}
                  />
                </div>
              </MotionBlock>

              {/* Right Column: Visual Journey Timeline */}
              <MotionBlock className="lg:col-span-4 space-y-6">
                <h2 className="font-editorial text-2xl font-semibold">My Journey</h2>
                <div className="relative pl-6 space-y-7 border-l border-[#F4F1EA]/15">
                  {experience.map((item) => (
                    <div key={item.id} className="relative space-y-1">
                      <span
                        className="absolute -left-[29px] top-1.5 w-2.5 h-2.5 rounded-full bg-[#11110F] border-2 border-[#B85C38]"
                        aria-hidden="true"
                      />
                      <p className="font-mono-ui text-xs font-semibold text-[#B85C38]">
                        {item.year_label}
                      </p>
                      <h3 className="text-sm font-semibold text-[#F4F1EA]">{item.title}</h3>
                      <p className="text-xs text-[#A8A298] leading-relaxed">{item.description}</p>
                    </div>
                  ))}
                </div>
              </MotionBlock>
            </div>
          </div>
        </MotionSection>

        {/* Warm Ivory Contrast Section: Philosophy, Interests & Direction */}
        <MotionSection className="bg-[#F4F1EA] dark:bg-[#181815] text-[#11110F] dark:text-[#F4F1EA] py-16 lg:py-24">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
              <MotionBlock className="space-y-3">
                <p className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#B85C38]">
                  Engineering Philosophy
                </p>
                <h2 className="font-editorial text-2xl font-semibold">How I think about software</h2>
                <p className="text-sm text-[#5C5850] dark:text-[#A8A298] leading-relaxed">
                  {profile.philosophy}
                </p>
              </MotionBlock>

              <MotionBlock className="space-y-3">
                <p className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#B85C38]">
                  Core Interests
                </p>
                <h2 className="font-editorial text-2xl font-semibold">Across the stack</h2>
                <p className="text-sm text-[#5C5850] dark:text-[#A8A298] leading-relaxed">
                  {profile.interests}
                </p>
              </MotionBlock>

              <MotionBlock className="space-y-3">
                <p className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#B85C38]">
                  Current Direction
                </p>
                <h2 className="font-editorial text-2xl font-semibold">Where I’m heading</h2>
                <p className="text-sm text-[#5C5850] dark:text-[#A8A298] leading-relaxed">
                  {profile.direction}
                </p>
                <div className="pt-2">
                  <Link
                    to="/now"
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#B85C38] hover:underline"
                  >
                    <span>See the living /now snapshot</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </MotionBlock>
            </div>
          </div>
        </MotionSection>
      </main>
    </>
  );
};
