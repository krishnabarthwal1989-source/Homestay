import { useState } from 'react';
import { AdminProvider, useAdmin } from './context/AdminContext.jsx';
import { SiteProvider, useSite } from './context/SiteContext.jsx';
import ErrorBoundary from './components/ErrorBoundary.jsx';
import TabErrorBoundary from './components/TabErrorBoundary.jsx';
import WelcomeQuiz from './components/WelcomeQuiz.jsx';
import Navbar from './components/Navbar.jsx';
import MascotGuide from './components/MascotGuide.jsx';
import AdminBar from './components/AdminBar.jsx';
import AdminPanel from './components/AdminPanel.jsx';
import LayoutInspector from './components/LayoutInspector.jsx';
import EmergencyShutdownMonitor from './components/EmergencyShutdownMonitor.jsx';
import HimalayanBackdrop from './components/HimalayanBackdrop.jsx';
import ExploreTab from './tabs/ExploreTab.jsx';
import QuestionsTab from './tabs/QuestionsTab.jsx';
import RatesTab from './tabs/RatesTab.jsx';
import BookTab from './tabs/BookTab.jsx';
import CareTab from './tabs/CareTab.jsx';

function readHasSeenQuiz() {
  try {
    return window.localStorage.getItem('hasSeenQuiz') === 'true';
  } catch {
    return false;
  }
}

function HomestayShell() {
  const { activeTab, setActiveTab, isAdmin, editorMode, toast, clearQuizSeen, retrySync, t } =
    useSite();
  const { previewDevice, layoutEditMode, setSelectedElementId } = useAdmin();
  const [hasSeenQuiz, setHasSeenQuiz] = useState(() => readHasSeenQuiz());

  if (!hasSeenQuiz) {
    return (
      <div className="relative min-h-dvh text-[#1F2937]">
        <HimalayanBackdrop />
        <WelcomeQuiz onComplete={() => setHasSeenQuiz(true)} />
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

  const isMobilePreviewFrame = isAdmin && previewDevice === 'mobile';

  return (
    <div
      onClick={() => {
        if (layoutEditMode) setSelectedElementId(null);
      }}
      className="relative min-h-dvh bg-transparent text-[#1F2937]"
    >
      <HimalayanBackdrop />
      <Navbar activeTab={activeTab} onTabChange={setActiveTab} />

      {/* Owner-only Preview Mode subtle indicator banner */}
      {isAdmin && editorMode === 'preview' && (
        <div className="relative z-20 bg-[#EDF3ED]/90 backdrop-blur-md border-b border-[#1E4620]/20 text-[#1E4620] text-xs font-medium text-center py-1.5 md:mt-16">
          Preview Mode ({previewDevice === 'mobile' ? 'Mobile' : 'Desktop'}) — Showing exact visitor view with zero editing controls
        </div>
      )}

      <main
        className={`relative z-10 mx-auto px-4 sm:px-6 pt-5 ${
          isAdmin && editorMode === 'preview' ? 'md:pt-6' : 'md:pt-24'
        } ${isAdmin ? 'pb-40 md:pb-28' : 'pb-24 md:pb-14'} ${
          isMobilePreviewFrame
            ? 'max-w-[420px] my-4 rounded-3xl border-2 border-[#1E4620]/25 bg-[#FAF9F6]/65 backdrop-blur-xs shadow-xl'
            : 'max-w-5xl'
        }`}
      >
        <MascotGuide onRetakeQuiz={handleRetakeQuiz} />
        <TabErrorBoundary
          resetKey={activeTab}
          tabName={t?.tabs?.[activeTab] || activeTab}
          onRetry={retrySync}
        >
          {renderActiveTab()}
        </TabErrorBoundary>
      </main>

      <LayoutInspector />
      <AdminBar />
      <AdminPanel />
      <EmergencyShutdownMonitor />

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-4 md:top-20 right-4 z-[60] rounded-xl bg-[#1E4620] text-white px-4 py-2.5 text-sm font-medium shadow-lg"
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
