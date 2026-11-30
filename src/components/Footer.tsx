import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { BrandMark } from './BrandMark';
import { sanitizeUrl } from '../utils/portfolio';

export const Footer: React.FC = () => {
  const { data } = usePortfolio();
  const location = useLocation();

  if (location.pathname.startsWith('/admin')) {
    return null;
  }

  const profile = data?.profile;
  const siteSettings = data?.siteSettings;
  const socials = profile?.social_links || {};

  return (
    <footer className="bg-[#11110F] text-[#F4F1EA] border-t border-[#F4F1EA]/10 pb-20 md:pb-0">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-[#F4F1EA]/10">
          <div className="md:col-span-5 space-y-4">
            <div className="flex items-center gap-3">
              <BrandMark className="text-3xl text-[#F4F1EA]" />
              <span className="text-xs font-semibold tracking-[0.2em] uppercase text-[#F4F1EA]/80">
                {profile?.name || 'Abdulfatah Usman'}
              </span>
            </div>
            <p className="text-sm text-[#A8A298] max-w-sm leading-relaxed">
              {siteSettings?.tagline ||
                'Digital products, interfaces and systems — from the first interaction to the final deployment.'}
            </p>
            {profile?.availability && (
              <p className="text-xs text-[#B85C38] font-medium">
                {profile.availability}
              </p>
            )}
          </div>

          <div className="md:col-span-3 space-y-3">
            <p className="text-xs font-semibold tracking-[0.16em] uppercase text-[#A8A298]">
              Directory
            </p>
            <ul className="space-y-2 text-sm">
              {[
                { label: 'Home', to: '/' },
                { label: 'Selected Work', to: '/work' },
                { label: 'Lab Experiments', to: '/lab' },
                { label: 'About', to: '/about' },
                { label: 'Now', to: '/now' },
                { label: 'Contact', to: '/contact' },
              ].map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="text-[#F4F1EA]/80 hover:text-[#B85C38] transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-4 space-y-3">
            <p className="text-xs font-semibold tracking-[0.16em] uppercase text-[#A8A298]">
              Connect
            </p>
            <div className="space-y-2 text-sm">
              {profile?.email && (
                <div>
                  <a
                    href={`mailto:${profile.email}`}
                    className="inline-flex items-center gap-1.5 text-[#F4F1EA] hover:text-[#B85C38] transition-colors"
                  >
                    <span>{profile.email}</span>
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                </div>
              )}
              <div className="flex flex-wrap gap-4 pt-2">
                {sanitizeUrl(socials.github) && (
                  <a
                    href={sanitizeUrl(socials.github)}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs text-[#A8A298] hover:text-[#F4F1EA] transition-colors"
                  >
                    GitHub
                  </a>
                )}
                {sanitizeUrl(socials.linkedin) && (
                  <a
                    href={sanitizeUrl(socials.linkedin)}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs text-[#A8A298] hover:text-[#F4F1EA] transition-colors"
                  >
                    LinkedIn
                  </a>
                )}
                {sanitizeUrl(socials.x) && (
                  <a
                    href={sanitizeUrl(socials.x)}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs text-[#A8A298] hover:text-[#F4F1EA] transition-colors"
                  >
                    X / Twitter
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#A8A298]">
          <p>
            © {new Date().getFullYear()} {profile?.name || 'Abdulfatah Usman'}. All rights reserved.
          </p>
          <div className="flex items-center gap-6">
            <span>{siteSettings?.footer_note || 'Built as a full-stack digital studio.'}</span>
            <Link to="/admin" className="hover:text-[#F4F1EA] transition-colors">
              CMS
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
