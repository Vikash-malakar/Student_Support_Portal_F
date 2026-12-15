import { Zap, ArrowRight, Search, ShieldCheck, ClipboardCheck, Route } from 'lucide-react';
import { QUICK_CATEGORIES } from './landingData.js';

export default function HeroLeftSection({
  onSubmitQuery,
  onTrackQuery,
  onCategorySelect,
}) {
  return (
    <div className="flex flex-col justify-center">
      {/* Upper Pill Badge */}
      <div className="ios-enter ios-stagger-1 mb-5 flex justify-start">
        <span className="liquid-glass-pill inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[11px] font-semibold text-slate-800 sm:text-[13px]">
          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-600/12 text-blue-600">
            <Zap className="h-3.5 w-3.5 fill-blue-600/20" />
          </span>
          <span>Real-Time Student Grievance &amp; Resolution Hub</span>
        </span>
      </div>

      {/* Main Headline */}
      <h1 className="ios-enter ios-stagger-2 text-[2.2rem] font-extrabold leading-[1.06] tracking-[-0.04em] text-[#0F172A] min-[375px]:text-[2.5rem] sm:text-5xl lg:text-[3.35rem] xl:text-[3.85rem]">
        <span className="block">Your Voice.</span>
        <span className="headline-sheen mt-1 block pb-1">
          Resolved with Speed.
        </span>
      </h1>

      {/* Subtitle */}
      <p className="ios-enter ios-stagger-3 mt-4 max-w-[560px] text-[14.5px] leading-[1.72] text-[#334155] sm:mt-5 sm:text-[16.5px]">
        Transparent, accountable, and student-first support at Cybrom. Got an
        issue with academics, hostel, fees, or exams? Raise a query, track its
        progress live, and connect instantly with the right department.
      </p>

      {/* CTA Button Pair */}
      <div className="ios-enter ios-stagger-4 mt-6 flex flex-col gap-3 sm:mt-7 sm:flex-row sm:items-center sm:gap-3.5">
        <button
          type="button"
          onClick={onSubmitQuery}
          className="liquid-blue-btn ios-press group inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-2xl px-6 py-3.5 text-[15px] font-semibold text-white hover:-translate-y-0.5"
        >
          <span>Submit a Query</span>
          <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
        </button>

        <button
          type="button"
          onClick={onTrackQuery}
          className="liquid-glass-pill ios-press group inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-2xl border border-slate-300/60 px-6 py-3.5 text-[15px] font-semibold text-slate-800 hover:-translate-y-0.5 hover:text-blue-700"
        >
          <span>Track Existing Query</span>
          <Search className="h-4 w-4 text-slate-500 transition-colors group-hover:text-blue-600" />
        </button>
      </div>

      {/* Quick Category Tags */}
      <div className="ios-enter ios-stagger-5 mt-6">
        <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">
          Quick Raise by Category
        </p>
        <div className="flex flex-wrap gap-2">
          {QUICK_CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onCategorySelect(cat)}
                className="liquid-glass-pill ios-press inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold text-slate-700 hover:-translate-y-0.5 hover:text-blue-700 sm:min-h-[36px] sm:py-1.5"
              >
                <Icon className="h-3.5 w-3.5 shrink-0 text-blue-600/80" />
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Trust and process strip */}
      <div className="ios-enter ios-stagger-6 liquid-glass mt-7 rounded-2xl px-4 py-3.5 sm:mt-8 sm:px-5">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-500/12 text-emerald-700"><ShieldCheck className="h-4 w-4" /></span>
            <span className="text-xs font-semibold text-slate-700">Private &amp; secure</span>
          </div>
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-500/12 text-blue-700"><ClipboardCheck className="h-4 w-4" /></span>
            <span className="text-xs font-semibold text-slate-700">Guided submission</span>
          </div>
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-violet-500/12 text-violet-700"><Route className="h-4 w-4" /></span>
            <span className="text-xs font-semibold text-slate-700">Track every update</span>
          </div>
        </div>
      </div>
    </div>
  );
}
