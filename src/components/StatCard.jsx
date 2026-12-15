export default function StatCard({
  title,
  value,
  subtitle,
  description,
  icon: Icon,
  trend,
  color,
  accent,
}) {
  const tone = accent || color || 'blue';
  const subtext = description || subtitle;

  const toneMap = {
    blue: 'bg-blue-50 text-blue-600 border-blue-100',
    sky: 'bg-sky-50 text-sky-600 border-sky-100',
    amber: 'bg-amber-50 text-amber-600 border-amber-100',
    orange: 'bg-orange-50 text-orange-600 border-orange-100',
    green: 'bg-emerald-50 text-emerald-600 border-emerald-100',
    emerald: 'bg-emerald-50 text-emerald-600 border-emerald-100',
    red: 'bg-rose-50 text-rose-600 border-rose-100',
    rose: 'bg-rose-50 text-rose-600 border-rose-100',
    purple: 'bg-violet-50 text-violet-600 border-violet-100',
  };

  const badgeStyle = toneMap[tone] || toneMap.blue;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all hover:border-slate-300 hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
          {title}
        </p>
        {Icon && (
          <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${badgeStyle}`}>
            <Icon className="h-4 w-4" />
          </div>
        )}
      </div>

      <div className="mt-3 flex items-baseline gap-2">
        <span className="font-mono text-2xl font-extrabold tracking-tight text-slate-900 tabular-nums sm:text-3xl">
          {value ?? 0}
        </span>
        {trend && (
          <span className="text-xs font-medium text-slate-500">
            {trend}
          </span>
        )}
      </div>

      {subtext && <p className="mt-1.5 text-xs font-medium text-slate-500">{subtext}</p>}
    </div>
  );
}
