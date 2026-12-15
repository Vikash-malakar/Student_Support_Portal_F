import { PRIORITIES } from '../utils/constants.js';
import { Clock, AlertTriangle, Flame } from 'lucide-react';

export function PriorityBadge({ priority, size = 'default' }) {
  const isSmall = size === 'small';

  if (priority === PRIORITIES.URGENT) {
    return (
      <span
        className={`inline-flex items-center gap-1 rounded-md border border-rose-200 bg-rose-50 font-semibold text-rose-700 ${
          isSmall ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-1 text-xs'
        }`}
      >
        <Flame className="h-3 w-3 text-rose-600" />
        <span>Urgent (12h SLA)</span>
      </span>
    );
  }

  if (priority === PRIORITIES.HIGH) {
    return (
      <span
        className={`inline-flex items-center gap-1 rounded-md border border-amber-200 bg-amber-50 font-semibold text-amber-700 ${
          isSmall ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-1 text-xs'
        }`}
      >
        <AlertTriangle className="h-3 w-3 text-amber-600" />
        <span>High (24h SLA)</span>
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-100 font-medium text-slate-600 ${
        isSmall ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-1 text-xs'
      }`}
    >
      <Clock className="h-3 w-3 text-slate-500" />
      <span>Normal (48h SLA)</span>
    </span>
  );
}
