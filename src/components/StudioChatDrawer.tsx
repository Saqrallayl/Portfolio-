import React, { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUp, MessageSquare, RotateCcw, X, AlertCircle } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import type { ChatTurnInput } from '../utils/portfolio';

type ChatMode = 'standard' | 'fast';

interface ChatMessage extends ChatTurnInput {
  id: string;
  model?: string;
}

const STARTER_PROMPTS = [
  'Tell me about Al-Hujjah',
  'What is Abdulfatah building now?',
  'Walk me through his stack',
];

export const StudioChatDrawer: React.FC = () => {
  const { pathname } = useLocation();
  const { data } = usePortfolio();
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<ChatMode>('standard');
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const scrollRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);

  const isAdminRoute = pathname.startsWith('/admin');

  useEffect(() => {
    if (!open) return;
    const timer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 120);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading, errorMsg, open]);

  if (isAdminRoute) {
    return null;
  }

  const sendMessage = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed || loading) return;

    const historyPayload: ChatTurnInput[] = messages.map((m) => ({
      role: m.role,
      text: m.text,
    }));

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setErrorMsg(null);
    setLoading(true);

    try {
      const res = await fetch('/api/public/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          history: historyPayload,
          mode,
        }),
      });
      const payload = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(payload?.error || 'Unable to get a response right now.');
      }

      const modelMsg: ChatMessage = {
        id: `m-${Date.now()}`,
        role: 'model',
        text: String(payload.reply || ''),
        model: typeof payload.model === 'string' ? payload.model : undefined,
      };
      setMessages((prev) => [...prev, modelMsg]);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Unable to reach the Studio Guide.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      void sendMessage(input);
    }
  };

  const handleReset = () => {
    setMessages([]);
    setErrorMsg(null);
    inputRef.current?.focus();
  };

  const ownerName = data?.profile?.name || 'Abdulfatah Usman';

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.section
            key="studio-chat-panel"
            role="dialog"
            aria-modal="false"
            aria-label="Studio Guide Chat"
            initial={{ opacity: 0, y: 14, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="fixed bottom-36 md:bottom-22 right-4 md:right-6 z-40 w-[calc(100vw-2rem)] sm:w-[400px] max-h-[min(560px,calc(100vh-11rem))] flex flex-col rounded-2xl border border-[#F4F1EA]/14 bg-[#11110F] text-[#F4F1EA] shadow-2xl overflow-hidden"
          >
            {/* Header */}
            <div className="px-4 py-3.5 border-b border-[#F4F1EA]/12 flex items-center justify-between gap-3 bg-[#181815]">
              <div className="min-w-0">
                <p className="text-[10px] font-mono-ui uppercase tracking-[0.18em] text-[#B85C38]">
                  Studio Guide
                </p>
                <h2 className="font-editorial text-base font-medium text-[#F4F1EA] truncate">
                  Ask about {ownerName.split(' ')[0]}&apos;s work
                </h2>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                {messages.length > 0 && (
                  <button
                    type="button"
                    onClick={handleReset}
                    aria-label="Clear conversation"
                    title="Clear conversation"
                    className="w-8 h-8 rounded-full border border-[#F4F1EA]/14 flex items-center justify-center text-[#A8A298] hover:text-[#F4F1EA] hover:border-[#B85C38] transition-colors"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close Studio Guide chat"
                  className="w-8 h-8 rounded-full border border-[#F4F1EA]/14 flex items-center justify-center text-[#A8A298] hover:text-[#F4F1EA] hover:border-[#B85C38] transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Mode Switcher */}
            <div className="px-4 py-2 border-b border-[#F4F1EA]/10 flex items-center justify-between gap-2 bg-[#141412]">
              <span className="text-[11px] font-mono-ui uppercase tracking-[0.14em] text-[#A8A298]">
                Response Mode
              </span>
              <div
                className="inline-flex p-0.5 rounded-full border border-[#F4F1EA]/12 bg-[#11110F]"
                role="group"
                aria-label="Response speed mode"
              >
                <button
                  type="button"
                  onClick={() => setMode('standard')}
                  aria-pressed={mode === 'standard'}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-medium transition-colors ${
                    mode === 'standard'
                      ? 'bg-[#B85C38] text-[#F4F1EA]'
                      : 'text-[#A8A298] hover:text-[#F4F1EA]'
                  }`}
                >
                  Standard
                </button>
                <button
                  type="button"
                  onClick={() => setMode('fast')}
                  aria-pressed={mode === 'fast'}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-medium transition-colors ${
                    mode === 'fast'
                      ? 'bg-[#B85C38] text-[#F4F1EA]'
                      : 'text-[#A8A298] hover:text-[#F4F1EA]'
                  }`}
                >
                  Fast
                </button>
              </div>
            </div>

            {/* Scrollable Thread */}
            <div
              ref={scrollRef}
              data-testid="studio-chat-thread"
              className="flex-1 overflow-y-auto px-4 py-4 space-y-3 min-h-[240px]"
            >
              {messages.length === 0 ? (
                <div className="space-y-4 py-2">
                  <p className="text-xs leading-relaxed text-[#A8A298]">
                    Ask about selected case studies, architecture decisions, Lab experiments, or
                    how to collaborate.
                  </p>
                  <div className="space-y-2">
                    <p className="text-[10px] font-mono-ui uppercase tracking-[0.16em] text-[#A8A298]">
                      Suggested Prompts
                    </p>
                    <div className="flex flex-col gap-1.5">
                      {STARTER_PROMPTS.map((prompt) => (
                        <button
                          key={prompt}
                          type="button"
                          onClick={() => void sendMessage(prompt)}
                          className="text-left px-3.5 py-2.5 rounded-xl border border-[#F4F1EA]/12 bg-[#181815] hover:border-[#B85C38] text-xs text-[#F4F1EA] transition-colors"
                        >
                          {prompt}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${
                      msg.role === 'user' ? 'items-end' : 'items-start'
                    }`}
                  >
                    <span className="text-[10px] font-mono-ui uppercase tracking-[0.14em] text-[#A8A298] mb-1 px-1">
                      {msg.role === 'user' ? 'You' : 'Studio Guide'}
                    </span>
                    <div
                      className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-wrap ${
                        msg.role === 'user'
                          ? 'bg-[#B85C38] text-[#F4F1EA] rounded-br-sm'
                          : 'bg-[#181815] border border-[#F4F1EA]/12 text-[#F4F1EA] rounded-bl-sm'
                      }`}
                    >
                      {msg.text}
                    </div>
                  </div>
                ))
              )}

              {loading && (
                <div className="flex flex-col items-start">
                  <span className="text-[10px] font-mono-ui uppercase tracking-[0.14em] text-[#A8A298] mb-1 px-1">
                    Studio Guide
                  </span>
                  <div className="rounded-2xl rounded-bl-sm px-3.5 py-2.5 bg-[#181815] border border-[#F4F1EA]/12 text-xs text-[#A8A298]">
                    Thinking…
                  </div>
                </div>
              )}

              {errorMsg && (
                <div
                  role="alert"
                  className="rounded-xl border border-[#B85C38]/50 bg-[#B85C38]/12 px-3.5 py-2.5 text-xs text-[#F4F1EA] flex items-start gap-2.5"
                >
                  <AlertCircle className="w-4 h-4 text-[#B85C38] shrink-0 mt-0.5" />
                  <p className="leading-relaxed">{errorMsg}</p>
                </div>
              )}
            </div>

            {/* Composer */}
            <form
              onSubmit={handleSubmit}
              className="p-3 border-t border-[#F4F1EA]/12 bg-[#181815] flex items-end gap-2"
            >
              <label htmlFor="studio-chat-input" className="sr-only">
                Ask the Studio Guide a question
              </label>
              <textarea
                id="studio-chat-input"
                ref={inputRef}
                rows={1}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask about a project, stack, or focus…"
                disabled={loading}
                className="flex-1 resize-none rounded-xl border border-[#F4F1EA]/14 bg-[#11110F] px-3 py-2.5 text-xs text-[#F4F1EA] placeholder:text-[#A8A298]/70 focus:outline-none focus-visible:outline-none focus:border-[#B85C38] max-h-24"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                aria-label="Send message"
                className="w-9 h-9 rounded-full bg-[#B85C38] hover:bg-[#a04d2c] disabled:opacity-40 disabled:pointer-events-none text-[#F4F1EA] flex items-center justify-center shrink-0 transition-colors"
              >
                <ArrowUp className="w-4 h-4" />
              </button>
            </form>
          </motion.section>
        )}
      </AnimatePresence>

      {/* Floating Launcher */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-label={open ? 'Close Studio Guide chat' : 'Open Studio Guide chat'}
        className="fixed bottom-20 md:bottom-6 right-4 md:right-6 z-40 h-11 px-4 rounded-full border border-[#F4F1EA]/18 bg-[#11110F] text-[#F4F1EA] hover:border-[#B85C38] shadow-xl inline-flex items-center gap-2 text-xs font-medium tracking-wide transition-colors"
      >
        <MessageSquare className="w-3.5 h-3.5 text-[#B85C38]" />
        <span>{open ? 'Close Guide' : 'Studio Guide'}</span>
      </button>
    </>
  );
};
