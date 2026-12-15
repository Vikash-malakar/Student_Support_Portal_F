/**
 * Helper formatters and utilities
 */

export function formatDate(dateString) {
  if (!dateString) return '—';
  try {
    const d = new Date(dateString);
    if (Number.isNaN(d.getTime())) return dateString;
    return d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return dateString;
  }
}

export function formatFileSize(size) {
  if (size === null || size === undefined || size === '') return '';
  if (typeof size === 'string') {
    const trimmed = size.trim();
    if (!/^\d+$/.test(trimmed)) return trimmed;
    size = Number(trimmed);
  }
  if (typeof size !== 'number' || Number.isNaN(size) || size <= 0) return '';
  if (size >= 1024 * 1024) return `${(size / (1024 * 1024)).toFixed(2)} MB`;
  if (size >= 1024) return `${(size / 1024).toFixed(1)} KB`;
  return `${size} B`;
}

export function formatRelativeTime(dateString) {
  if (!dateString) return '';
  const now = new Date();
  const past = new Date(dateString);
  if (Number.isNaN(past.getTime())) return '';
  const diffMs = now - past;
  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHour = Math.floor(diffMin / 60);
  const diffDay = Math.floor(diffHour / 24);

  if (diffDay > 30) return formatDate(dateString);
  if (diffDay > 0) return `${diffDay}d ago`;
  if (diffHour > 0) return `${diffHour}h ago`;
  if (diffMin > 0) return `${diffMin}m ago`;
  return 'just now';
}

export function calculateSlaRemaining(deadlineString) {
  if (!deadlineString) return { text: 'N/A', isOverdue: false, hoursLeft: 0 };
  const now = new Date();
  const deadline = new Date(deadlineString);
  if (Number.isNaN(deadline.getTime())) {
    return { text: 'N/A', isOverdue: false, hoursLeft: 0 };
  }
  const diffMs = deadline - now;
  const diffHours = Math.round(diffMs / (1000 * 60 * 60));

  if (diffHours < 0) {
    return {
      text: `${Math.abs(diffHours)}h overdue`,
      isOverdue: true,
      hoursLeft: diffHours,
    };
  }
  if (diffHours === 0) {
    const diffMins = Math.round(diffMs / (1000 * 60));
    return {
      text: `${Math.max(1, diffMins)}m remaining`,
      isOverdue: false,
      hoursLeft: 0,
    };
  }
  return {
    text: `${diffHours}h remaining`,
    isOverdue: false,
    hoursLeft: diffHours,
  };
}
