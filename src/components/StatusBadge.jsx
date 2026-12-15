import { STATUS_CONFIG, QUERY_TYPES } from '../utils/constants.js';
import { ShieldAlert, Globe } from 'lucide-react';

export function StatusBadge({ status, size = 'default' }) {
  const normalized = String(status || 'PENDING').toUpperCase().replaceAll(' ', '_');
  const config = STATUS_CONFIG[normalized] || STATUS_CONFIG.PENDING;
  const isSmall = size === 'small';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-semibold transition-colors ${
        config.bgColor
      } ${config.borderColor} ${config.textColor} ${
        isSmall ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-1 text-[11px]'
      }`}
    >
      <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${config.dotColor}`} />
      <span className="uppercase tracking-wide tabular-nums">{config.label}</span>
    </span>
  );
}

export function QueryTypeBadge({ type, size = 'default' }) {
  const isDirector = type === QUERY_TYPES.DIRECTOR;
  const isSmall = size === 'small';

  if (isDirector) {
    return (
      <span
        className={`inline-flex items-center gap-1 rounded-md border border-rose-200 bg-rose-50 font-bold text-rose-700 ${
          isSmall ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-1 text-xs'
        }`}
        title="Direct to Directorate (Private & Confidential)"
      >
        <ShieldAlert className="h-3 w-3 shrink-0 text-rose-600" />
        <span>DIRECTOR (CONFIDENTIAL)</span>
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md border border-blue-200 bg-blue-50 font-semibold text-blue-700 ${
        isSmall ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-1 text-xs'
      }`}
    >
      <Globe className="h-3 w-3 shrink-0 text-blue-600" />
      <span>DEPARTMENT QUERY</span>
    </span>
  );
}
