import { useState } from 'react';
import { AdminProvider } from './context/AdminContext.jsx';
import { SiteProvider, useSite } from './context/SiteContext.jsx';
import ErrorBoundary from './components/ErrorBoundary.jsx';
import TabErrorBoundary from './components/TabErrorBoundary.jsx';
import WelcomeQuiz from './components/WelcomeQuiz.jsx';
import Navbar from './components/Navbar.jsx';
import MascotGuide from './components/MascotGuide.jsx';
import OwnerEditFab from './components/OwnerEditFab.jsx';
import OwnerActionSheet from './components/OwnerActionSheet.jsx';
import EmergencyShutdownMonitor from './components/EmergencyShutdownMonitor.jsx';
import HimalayanBackdrop from './components/HimalayanBackdrop.jsx';
import ExploreTab from './tabs/ExploreTab.jsx';
import QuestionsTab from './tabs/QuestionsTab.jsx';
import RatesTab from './tabs/RatesTab.jsx';
import BookTab from './tabs/BookTab.jsx';
import CareTab from './tabs/CareTab.jsx';
import InlineEditField from './components/InlineEditField.jsx';

function readHasSeenQuiz() {
  try {
    return window.localStorage.getItem('hasSeenQuiz') === 'true';
  } catch {
    return false;
  }
}

function HomestayShell() {
  const {
    content,
    activeTab,
    setActiveTab,
    toast,
    clearQuizSeen,
    retrySync,
    updateLocalized,
    t,
  } = useSite();
  const [hasSeenQuiz, setHasSeenQuiz] = useState(() => readHasSeenQuiz());

  if (!hasSeenQuiz) {
    return (
      <div className="relative min-h-dvh text-[#3A2817]">
        <HimalayanBackdrop />
        <WelcomeQuiz onComplete={() => setHasSeenQuiz(true)} />
        {toast && (
          <div
            role="status"
            aria-live="polite"
            className="fixed top-4 right-4 z-[80] rounded-xl bg-[#8B5E34] text-[#FBF4E6] px-4 py-2.5 text-sm font-semibold shadow-lg border border-[#E2B84D]/60"
          >
            {toast}
          </div>
        )}
      </div>
    );
  }

  const handleRetakeQuiz = () => {
    clearQuizSeen();
    setHasSeenQuiz(false);
  };

  const renderActiveTab = () => {
    switch (activeTab) {
      case 'questions':
        return <QuestionsTab />;
      case 'rates':
        return <RatesTab />;
      case 'book':
        return <BookTab />;
      case 'care':
        return <CareTab />;
      case 'explore':
      default:
        return <ExploreTab />;
    }
  };

  const memorialText = typeof content?.memorialFooter === 'string' ? content.memorialFooter.trim() : '';

  return (
    <div className="relative min-h-dvh bg-transparent text-[#3A2817]">
      <HimalayanBackdrop />
      <Navbar activeTab={activeTab} onTabChange={setActiveTab} />

      <main className="relative z-10 mx-auto max-w-5xl px-4 sm:px-6 pt-5 md:pt-24 pb-28 md:pb-16">
        <MascotGuide onRetakeQuiz={handleRetakeQuiz} />
        <TabErrorBoundary
          resetKey={activeTab}
          tabName={t?.tabs?.[activeTab] || activeTab}
          onRetry={retrySync}
        >
          {renderActiveTab()}
        </TabErrorBoundary>

        {memorialText && (
          <footer className="mt-10 pt-5 border-t border-[#D9BF93] text-center">
            <InlineEditField
              value={content.memorialFooter}
              allowEmpty
              label="Edit footer note"
              onSave={(val) => updateLocalized((target) => ({ ...target, memorialFooter: val }))}
              onDelete={() => updateLocalized((target) => ({ ...target, memorialFooter: '' }))}
              className="justify-center"
            >
              <p className="text-xs sm:text-sm text-[#6B5136] tracking-wide">
                {content.memorialFooter}
              </p>
            </InlineEditField>
          </footer>
        )}
      </main>

      <OwnerEditFab />
      <OwnerActionSheet />
      <EmergencyShutdownMonitor />

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-16 md:top-20 right-4 z-[80] rounded-xl bg-[#8B5E34] text-[#FBF4E6] px-4 py-2.5 text-sm font-semibold shadow-lg border border-[#E2B84D]/60"
        >
          {toast}
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AdminProvider>
        <SiteProvider>
          <HomestayShell />
        </SiteProvider>
      </AdminProvider>
    </ErrorBoundary>
  );
}
