import { CheckCircle2, Clock3, FileText, ShieldCheck } from 'lucide-react';

const stages = [
  { title: 'Query submitted', detail: 'Your concern is recorded.', icon: FileText, state: 'complete' },
  { title: 'Department review', detail: 'The relevant team reviews the details.', icon: Clock3, state: 'active' },
  { title: 'Resolution update', detail: 'Progress is shared through the portal.', icon: CheckCircle2, state: 'upcoming' },
];

export default function StatusPreviewCard() {
  return (
    <div className="ios-enter-card ios-stagger-3 relative flex flex-col justify-center lg:pl-2">
      <div className="liquid-glass relative overflow-hidden rounded-[28px] p-4 sm:p-6">
        <div aria-hidden="true" className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-blue-300/20 blur-3xl" />
        <div className="relative flex items-start justify-between gap-3">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-blue-600">A clearer support journey</span>
            <h2 className="mt-1 text-lg font-bold tracking-tight text-slate-900 sm:text-xl">From query to resolution</h2>
            <p className="mt-1.5 max-w-sm text-xs leading-6 text-slate-600 sm:text-sm">Know what happens after you submit a concern.</p>
          </div>
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-blue-500/10 text-blue-700"><ShieldCheck className="h-5 w-5" /></span>
        </div>

        <div className="liquid-glass-strong relative mt-5 rounded-2xl p-4 sm:p-5">
          <div className="flex items-center justify-between gap-3 border-b border-black/5 pb-3">
            <div className="text-xs font-bold text-slate-900 sm:text-sm">Your query journey</div>
            <span className="rounded-full bg-blue-50 px-2.5 py-1 text-[10px] font-bold text-blue-700">3 simple stages</span>
          </div>
          <div className="mt-4 space-y-4">
            {stages.map((stage, index) => {
              const Icon = stage.icon;
              return (
                <div className="relative flex items-start gap-3" key={stage.title}>
                  {index < stages.length - 1 && <span className="absolute left-[17px] top-9 h-7 w-px bg-blue-100" />}
                  <span className={`relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${stage.state === 'complete' ? 'bg-emerald-500 text-white' : stage.state === 'active' ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-500'}`}><Icon className="h-4 w-4" /></span>
                  <span className="min-w-0 flex-1 pt-0.5">
                    <span className="block text-sm font-bold text-slate-900">{stage.title}</span>
                    <span className="mt-0.5 block text-xs leading-5 text-slate-500">{stage.detail}</span>
                  </span>
                  {stage.state === 'complete' && <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-emerald-600" />}
                  {stage.state === 'active' && <span className="mt-1 shrink-0 rounded-full bg-blue-50 px-2 py-1 text-[10px] font-bold text-blue-700">In review</span>}
                </div>
              );
            })}
          </div>
        </div>

        <div className="relative mt-4 flex items-center gap-3 rounded-2xl border border-white/80 bg-white/55 px-4 py-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-700"><ShieldCheck className="h-4 w-4" /></span>
          <p className="text-xs leading-5 text-slate-600">Your query is routed to the relevant department for review.</p>
        </div>
      </div>
    </div>
  );
}
