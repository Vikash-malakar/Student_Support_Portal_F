import HeroLeftSection from '../../components/landing/HeroLeftSection.jsx';
import StatusPreviewCard from '../../components/landing/StatusPreviewCard.jsx';
import LandingSections from '../../components/landing/LandingSections.jsx';

export default function LandingPage({ setView, onTrackQuery }) {
  const goToQueryForm = () => {
    setView?.('student-wizard');
  };

  const goToTracking = () => {
    setView?.('student-track');
  };

  const handleTrackById = (queryId) => {
    if (onTrackQuery) {
      onTrackQuery(queryId);
    } else {
      goToTracking();
    }
  };

  const handleCategorySelect = () => {
    goToQueryForm();
  };

  return (
    <div className="cybrom-canvas ios-scroll relative min-h-screen w-full overflow-x-clip text-slate-900 selection:bg-blue-200 selection:text-slate-950">
      <div aria-hidden="true" className="cybrom-coord-grid pointer-events-none fixed inset-0 z-0" />
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="animate-drift-slow absolute -left-24 top-12 h-[420px] w-[420px] rounded-full bg-blue-400/15 blur-[90px]" />
        <div className="animate-drift-reverse absolute right-[-6%] top-20 h-[460px] w-[460px] rounded-full bg-violet-300/15 blur-[100px]" />
        <div className="animate-drift-slow absolute bottom-[-8%] left-[35%] h-[380px] w-[380px] rounded-full bg-sky-300/15 blur-[95px]" />
      </div>

      <section className="relative z-10 mx-auto max-w-[1360px] px-3.5 pb-10 pt-5 sm:px-6 sm:pt-8 lg:px-8 lg:py-10">
        <div className="grid grid-cols-1 items-center gap-7 sm:gap-8 lg:grid-cols-[52fr_48fr] lg:gap-10 xl:gap-12">
          <HeroLeftSection
            onSubmitQuery={goToQueryForm}
            onTrackQuery={goToTracking}
            onCategorySelect={handleCategorySelect}
          />
          <StatusPreviewCard />
        </div>
      </section>

      <LandingSections
        onSubmitQuery={goToQueryForm}
        onTrackQuery={handleTrackById}
        onOpenTrackingPage={goToTracking}
      />
    </div>
  );
}
