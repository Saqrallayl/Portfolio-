import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, Mail, MapPin } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { validateContactInput } from '../utils/portfolio';
import { SEOHead } from '../components/SEOHead';
import { MotionBlock } from '../components/MotionPrimitives';

const CONTACT_REASONS = [
  {
    id: 'Build Something',
    title: 'Build Something',
    subtitle: 'A web application, digital storefront, or product prototype.',
  },
  {
    id: 'Collaborate',
    title: 'Collaborate',
    subtitle: 'Join forces on an engineering build, design system, or research idea.',
  },
  {
    id: 'Say Hello',
    title: 'Say Hello',
    subtitle: 'Share feedback, discuss engineering craft, or ask a question.',
  },
] as const;

export const ContactPage: React.FC = () => {
  const { data } = usePortfolio();
  const profile = data?.profile;

  const [reason, setReason] = useState<string>('Build Something');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    const check = validateContactInput({ name, email, reason, message });
    if (!check.valid) {
      setErrors(check.errors);
      return;
    }
    setErrors({});
    setSubmitting(true);

    try {
      const res = await fetch('/api/public/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, reason, message }),
      });
      const json = await res.json();
      if (!res.ok) {
        if (json.errors) setErrors(json.errors);
        throw new Error(json.error || 'Could not send message.');
      }
      setSent(true);
      setName('');
      setEmail('');
      setMessage('');
    } catch (err: any) {
      setSubmitError(err?.message || 'Unable to send message right now.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <SEOHead
        title="Contact — Start a Conversation | Abdulfatah Usman"
        description="Reach out to Abdulfatah Usman to build a digital product, collaborate on engineering work, or start a conversation."
        path="/contact"
      />

      <main className="min-h-screen bg-[#F4F1EA] dark:bg-[#11110F] text-[#11110F] dark:text-[#F4F1EA] py-14 lg:py-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            {/* Left Info & Intention Column */}
            <MotionBlock className="lg:col-span-5 space-y-8">
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <span className="h-px w-6 bg-[#B85C38]" aria-hidden="true" />
                  <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#5C5850] dark:text-[#A8A298]">
                    Contact
                  </p>
                </div>
                <h1 className="font-editorial text-4xl sm:text-5xl font-semibold tracking-tight leading-tight">
                  Let’s build something <span className="text-[#B85C38]">worthwhile.</span>
                </h1>
                <p className="text-base text-[#5C5850] dark:text-[#A8A298] leading-relaxed">
                  Choose what brings you here and send a note directly to my studio inbox.
                </p>
              </div>

              <div className="space-y-4 pt-4 border-t border-[var(--border-hairline)] text-sm">
                {profile?.email && (
                  <div className="flex items-center gap-3">
                    <Mail className="w-4 h-4 text-[#B85C38] shrink-0" aria-hidden="true" />
                    <a
                      href={`mailto:${profile.email}`}
                      className="hover:text-[#B85C38] transition-colors"
                    >
                      {profile.email}
                    </a>
                  </div>
                )}
                {profile?.location && (
                  <div className="flex items-center gap-3 text-[#5C5850] dark:text-[#A8A298]">
                    <MapPin className="w-4 h-4 text-[#B85C38] shrink-0" aria-hidden="true" />
                    <span>{profile.location}</span>
                  </div>
                )}
                {profile?.availability && (
                  <p className="text-xs text-[#B85C38] font-medium pt-1">
                    {profile.availability}
                  </p>
                )}
              </div>
            </MotionBlock>

            {/* Right Interactive Contact Studio Form */}
            <MotionBlock className="lg:col-span-7">
              <div className="rounded-2xl bg-[#11110F] text-[#F4F1EA] p-6 sm:p-9 border border-[#F4F1EA]/12">
                {sent ? (
                  <div className="py-12 text-center space-y-5">
                    <CheckCircle2 className="w-12 h-12 text-[#B85C38] mx-auto" aria-hidden="true" />
                    <h2 className="font-editorial text-3xl font-semibold">Message Received</h2>
                    <p className="text-sm text-[#A8A298] max-w-md mx-auto leading-relaxed">
                      Thank you for reaching out. Your note has been stored in the studio inbox and I’ll respond directly via email.
                    </p>
                    <button
                      type="button"
                      onClick={() => setSent(false)}
                      className="min-h-[44px] px-6 py-2.5 rounded-full border border-[#F4F1EA]/20 hover:border-[#B85C38] text-xs font-medium"
                    >
                      Send Another Message
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} noValidate className="space-y-6">
                    <div className="space-y-3">
                      <span className="block text-[11px] font-semibold tracking-[0.18em] uppercase text-[#A8A298]">
                        Select Intention
                      </span>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        {CONTACT_REASONS.map((item) => {
                          const active = reason === item.id;
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => setReason(item.id)}
                              className={`text-left p-4 rounded-xl border transition-all ${
                                active
                                  ? 'bg-[#B85C38]/15 border-[#B85C38] text-[#F4F1EA]'
                                  : 'bg-[#181815] border-[#F4F1EA]/12 text-[#A8A298] hover:border-[#F4F1EA]/30'
                              }`}
                            >
                              <span className="block text-sm font-semibold text-[#F4F1EA]">
                                {item.title}
                              </span>
                              <span className="block text-[11px] mt-1 leading-snug">
                                {item.subtitle}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                      {errors.reason && <p className="text-xs text-[#E57353]">{errors.reason}</p>}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div className="space-y-1.5">
                        <label htmlFor="contact-name" className="block text-xs font-medium text-[#A8A298]">
                          Your Name
                        </label>
                        <input
                          id="contact-name"
                          type="text"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="e.g. Zayd Ahmad"
                          className="w-full min-h-[44px] px-4 rounded-xl bg-[#181815] border border-[#F4F1EA]/15 text-sm text-[#F4F1EA] placeholder:text-[#A8A298]/50 focus:border-[#B85C38] outline-none"
                        />
                        {errors.name && <p className="text-xs text-[#E57353]">{errors.name}</p>}
                      </div>

                      <div className="space-y-1.5">
                        <label htmlFor="contact-email" className="block text-xs font-medium text-[#A8A298]">
                          Email Address
                        </label>
                        <input
                          id="contact-email"
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="you@domain.com"
                          className="w-full min-h-[44px] px-4 rounded-xl bg-[#181815] border border-[#F4F1EA]/15 text-sm text-[#F4F1EA] placeholder:text-[#A8A298]/50 focus:border-[#B85C38] outline-none"
                        />
                        {errors.email && <p className="text-xs text-[#E57353]">{errors.email}</p>}
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label htmlFor="contact-message" className="block text-xs font-medium text-[#A8A298]">
                        Message
                      </label>
                      <textarea
                        id="contact-message"
                        rows={5}
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="Tell me about what you're building, timeline, or how we can collaborate..."
                        className="w-full p-4 rounded-xl bg-[#181815] border border-[#F4F1EA]/15 text-sm text-[#F4F1EA] placeholder:text-[#A8A298]/50 focus:border-[#B85C38] outline-none resize-y"
                      />
                      {errors.message && <p className="text-xs text-[#E57353]">{errors.message}</p>}
                    </div>

                    {submitError && (
                      <p className="text-xs text-[#E57353]" role="alert">
                        {submitError}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full sm:w-auto min-h-[48px] px-7 py-3 rounded-full bg-[#B85C38] hover:bg-[#a04d2c] disabled:opacity-60 text-[#F4F1EA] text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors"
                    >
                      <span>{submitting ? 'Sending...' : 'Send Message'}</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </form>
                )}
              </div>
            </MotionBlock>
          </div>
        </div>
      </main>
    </>
  );
};
