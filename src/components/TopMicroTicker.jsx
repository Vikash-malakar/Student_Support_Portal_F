export default function TopMicroTicker() {
  return (
    <div className="relative z-50 w-full border-b border-black/5 bg-white/55 backdrop-blur-xl">
      <div className="mx-auto flex max-w-[1360px] flex-wrap items-center justify-center gap-x-2.5 gap-y-1 px-3 py-2 text-center text-[10px] font-medium text-slate-600 sm:px-6 sm:text-xs">
        <span className="inline-flex items-center gap-1.5 font-bold tracking-[0.12em] text-blue-700">
          <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />
          CYBROM STUDENT SUPPORT
        </span>
        <span className="hidden text-slate-300 sm:inline">•</span>
        <span>Submit a query. Follow its progress. Reach the right department.</span>
      </div>
    </div>
  );
}
