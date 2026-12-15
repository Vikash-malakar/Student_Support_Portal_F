import { useEffect } from 'react';
import { X } from 'lucide-react';

export default function Modal({
  isOpen = true,
  onClose,
  title,
  subtitle,
  children,
  wide = false,
  maxWidth,
}) {
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) onClose?.();
    };
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.body.style.overflow = 'unset';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const widthClass = maxWidth || (wide ? 'max-w-4xl' : 'max-w-xl');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto p-3 sm:p-6">
      <div
        className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      <div
        className={`relative z-10 my-4 w-full ${widthClass} overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl sm:my-8`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-100 bg-white px-5 py-4 sm:px-6">
          <div className="min-w-0 pr-3">
            <h3 className="truncate text-base font-bold tracking-tight text-slate-900 sm:text-lg">
              {title}
            </h3>
            {subtitle && (
              <p className="mt-0.5 truncate text-xs font-medium text-slate-500">
                {subtitle}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="flex min-h-[40px] min-w-[40px] shrink-0 cursor-pointer items-center justify-center rounded-xl p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="max-h-[82vh] overflow-y-auto p-4 sm:p-6">{children}</div>
      </div>
    </div>
  );
}
