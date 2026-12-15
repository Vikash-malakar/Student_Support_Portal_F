import { useState } from 'react';
import {
  Search,
  ArrowRight,
  ChevronRight,
  ChevronDown,
  LockKeyhole,
  Headphones,
} from 'lucide-react';
import { KNOWLEDGE_ARTICLES, FAQ_ITEMS } from './landingData.js';

export default function LandingSections({
  onSubmitQuery,
  onTrackQuery,
  onOpenTrackingPage,
}) {
  const [queryId, setQueryId] = useState('');
  const [openFaq, setOpenFaq] = useState(0);

  const handleQuickTrack = (e) => {
    e.preventDefault();
    const trimmed = queryId.trim();
    if (!trimmed) {
      onOpenTrackingPage();
      return;
    }
    onTrackQuery(trimmed);
  };

  return (
    <div className="relative z-10 mx-auto max-w-[1360px] space-y-8 px-3.5 pb-14 sm:space-y-10 sm:px-6 lg:px-8">
      {/* Quick Reference Track Card (preserves full existing quick-track functionality) */}
      <section className="liquid-glass rounded-[28px] p-5 sm:p-8 lg:p-10">
        <div className="grid items-center gap-7 md:grid-cols-[1.05fr_0.95fr] md:gap-10">
          <div>
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-white/80 bg-blue-500/12 text-blue-600 shadow-sm">
              <Search className="h-5 w-5" />
            </div>
            <h2 className="mt-4 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
              Already submitted a query?
            </h2>
            <p className="mt-2.5 text-sm leading-7 text-slate-600 sm:text-base">
              Enter your query reference number to open the live tracking page
              and inspect updates from the assigned department.
            </p>
            <div className="mt-4 flex items-center gap-2 text-xs font-medium text-slate-600 sm:text-sm">
              <LockKeyhole className="h-4 w-4 text-emerald-600" />
              <span>Keep your query reference ID handy for instant lookup.</span>
            </div>
          </div>

          <form
            onSubmit={handleQuickTrack}
            className="liquid-glass-strong rounded-2xl p-4 sm:p-5"
          >
            <label
              htmlFor="landing-query-reference"
              className="mb-2 block text-xs font-bold uppercase tracking-[0.12em] text-slate-600"
            >
              Query reference number
            </label>
            <div className="relative">
              <input
                id="landing-query-reference"
                type="text"
                value={queryId}
                onChange={(e) => setQueryId(e.target.value)}
                placeholder="e.g., CYB-2054"
                autoComplete="off"
                className="min-h-[48px] w-full rounded-xl border border-black/10 bg-white/90 px-4 pr-10 text-sm font-medium text-slate-900 outline-none transition-shadow placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
              />
              <Search className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            </div>

            <button
              type="submit"
              disabled={!queryId.trim()}
              className="liquid-blue-btn ios-press mt-3 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
            >
              <span>Track Query</span>
              <ArrowRight className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={onOpenTrackingPage}
              className="ios-press mt-2.5 flex min-h-[40px] w-full items-center justify-center gap-1 text-xs font-semibold text-slate-600 transition-colors hover:text-blue-600"
            >
              <span>Open full tracking page</span>
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>
      </section>

      {/* Knowledge Base Section */}
      <section
        id="knowledge-base"
        className="liquid-glass scroll-mt-28 rounded-[28px] p-5 sm:p-8"
      >
        <div className="mb-5">
          <span className="text-xs font-bold uppercase tracking-[0.14em] text-blue-600">
            Self-Service Guides
          </span>
          <h2 className="mt-1 text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
            Student Knowledge Base
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {KNOWLEDGE_ARTICLES.map((art) => (
            <article
              key={art.title}
              className="liquid-glass-strong ios-card-interactive rounded-2xl p-4 sm:p-5"
            >
              <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-blue-700">
                <span className="rounded-full bg-blue-50 px-2.5 py-0.5">
                  {art.category}
                </span>
                <span className="text-slate-500">{art.readTime}</span>
              </div>
              <h3 className="mt-2.5 text-sm font-bold text-slate-900 sm:text-[15px]">
                {art.title}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600 sm:text-[13px]">
                {art.summary}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* FAQs Section */}
      <section
        id="faqs"
        className="liquid-glass scroll-mt-28 rounded-[28px] p-5 sm:p-8"
      >
        <div className="mb-5">
          <span className="text-xs font-bold uppercase tracking-[0.14em] text-blue-600">
            Common Questions
          </span>
          <h2 className="mt-1 text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
            Frequently Asked Questions
          </h2>
        </div>

        <div className="space-y-2.5">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div
                key={item.q}
                className="liquid-glass-strong overflow-hidden rounded-2xl"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                  aria-expanded={isOpen}
                  className="ios-press flex min-h-[52px] w-full items-center justify-between gap-4 px-4 py-3.5 text-left text-sm font-bold text-slate-900 sm:px-5"
                >
                  <span>{item.q}</span>
                  <span
                    className={`shrink-0 transition-transform duration-300 ${
                      isOpen ? 'rotate-180 text-blue-600' : 'text-slate-500'
                    }`}
                  >
                    <ChevronDown className="h-4 w-4" />
                  </span>
                </button>
                {isOpen && (
                  <div className="ios-ticket-swap border-t border-black/5 px-4 py-3.5 text-xs leading-relaxed text-slate-600 sm:px-5 sm:text-sm">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Support Footer Strip */}
      <footer className="liquid-glass flex flex-col items-center justify-between gap-4 rounded-2xl px-5 py-5 text-center sm:flex-row sm:text-left">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-500/12 text-blue-600">
            <Headphones className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-bold text-slate-900">Need assistance?</p>
            <p className="text-xs text-slate-600">
              Submit your concern so it reaches the right Cybrom department right away.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onSubmitQuery}
          className="liquid-blue-btn ios-press inline-flex min-h-[44px] items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-semibold text-white"
        >
          <span>Get Started</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </footer>
    </div>
  );
}
