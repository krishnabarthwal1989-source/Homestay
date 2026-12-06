import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  User,
  Users,
  Heart,
  UsersRound,
  Mountain,
  Utensils,
  CookingPot,
  Car,
  Moon,
  CalendarDays,
  CalendarRange,
  Check,
} from 'lucide-react';
import { useSite } from '../context/SiteContext.jsx';
import { LanguageSwitcher, MascotAvatar } from './MascotGuide.jsx';

const OPTION_ICONS = {
  Solo: User,
  Couple: Heart,
  Family: Users,
  Group: UsersRound,
  'Silence & Views': Mountain,
  'Home Food': Utensils,
  'Private Kitchen': CookingPot,
  'Road Access': Car,
  '1 Night': Moon,
  '2–3 Nights': CalendarDays,
  'Long Stay': CalendarRange,
};

export default function WelcomeQuiz({ onComplete }) {
  const { setQuizAnswers, content, t } = useSite();
  const [stepIndex, setStepIndex] = useState(0);
  const [draft, setDraft] = useState({});
  const [direction, setDirection] = useState(1);

  const steps = t.quiz.steps;
  const currentStep = steps[stepIndex];
  const totalSteps = steps.length;
  const selectedValue = draft[currentStep.key];

  const markQuizSeen = () => {
    try {
      window.localStorage.setItem('hasSeenQuiz', 'true');
    } catch {
      // Ignore storage errors
    }
  };

  const handleSkip = () => {
    setQuizAnswers({});
    markQuizSeen();
    onComplete();
  };

  const handleSelectOption = (value) => {
    const nextDraft = { ...draft, [currentStep.key]: value };
    setDraft(nextDraft);

    if (stepIndex < totalSteps - 1) {
      setDirection(1);
      setStepIndex((prev) => prev + 1);
    } else {
      setQuizAnswers(nextDraft);
      markQuizSeen();
      onComplete();
    }
  };

  const handleBack = () => {
    if (stepIndex > 0) {
      setDirection(-1);
      setStepIndex((prev) => prev - 1);
    }
  };

  const handleContinue = () => {
    if (stepIndex < totalSteps - 1) {
      setDirection(1);
      setStepIndex((prev) => prev + 1);
    } else {
      setQuizAnswers(draft);
      markQuizSeen();
      onComplete();
    }
  };

  return (
    <div className="relative z-10 min-h-dvh bg-transparent text-[#1F2937] flex flex-col">
      {/* Top Bar: Language Switcher left, Skip button fixed top-right */}
      <div className="w-full max-w-2xl mx-auto px-4 sm:px-6 pt-5 pb-3 flex items-center justify-between gap-3">
        <LanguageSwitcher compact />
        <button
          type="button"
          onClick={handleSkip}
          className="fixed top-4 right-4 sm:static z-30 min-h-[44px] px-4 py-2 rounded-xl text-sm font-medium text-[#52606D] hover:text-[#1E4620] hover:bg-[#FFFFFF] border border-transparent hover:border-[#E6E3DC] transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          {t.skip}
        </button>
      </div>

      {/* Main Centered Quiz Canvas */}
      <main className="flex-1 flex flex-col justify-center w-full max-w-xl mx-auto px-4 sm:px-6 py-6">
        {/* Progress & Homestay Title */}
        <div className="mb-6 flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-[#52606D]">{content.name}</p>
            <p className="text-xs text-[#52606D] mt-0.5 tabular-nums">
              {t.stepLabel(stepIndex + 1, totalSteps)}
            </p>
          </div>
          <div className="flex items-center gap-1.5" aria-hidden="true">
            {steps.map((step, idx) => (
              <span
                key={step.key}
                className={`h-1.5 rounded-full transition-all duration-200 ${
                  idx <= stepIndex ? 'w-8 bg-[#1E4620]' : 'w-4 bg-[#E6E3DC]'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Animated Full-Screen Step */}
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={currentStep.key}
            initial={{ opacity: 0, x: direction > 0 ? 24 : -24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: direction > 0 ? -24 : 24 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="rounded-2xl border border-[#FFFFFF]/80 ring-1 ring-[#E6E3DC]/80 bg-[#FFFFFF]/88 backdrop-blur-md shadow-[0_12px_36px_rgba(20,46,28,0.12)] p-5 sm:p-7"
          >
            {/* Sheru Mountain Dog Narrator */}
            <div className="flex items-start gap-3.5 mb-6 pb-5 border-b border-[#E6E3DC]/70">
              <MascotAvatar size="md" />
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-[#1E4620] mb-1">
                  {t.mascotName} · {t.mascotRole}
                </p>
                <p className="text-sm text-[#52606D] leading-relaxed">
                  {currentStep.mascotLine}
                </p>
              </div>
            </div>

            <h1 className="text-2xl sm:text-3xl font-semibold text-[#1F2937] mb-5">
              {currentStep.question}
            </h1>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {currentStep.options.map((option) => {
                const Icon = OPTION_ICONS[option.value] || Mountain;
                const isSelected = selectedValue === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => handleSelectOption(option.value)}
                    className={`min-h-[56px] w-full flex items-center justify-between gap-3 rounded-xl border px-4 py-3.5 text-left transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E4620] ${
                      isSelected
                        ? 'border-[#1E4620] bg-[#EDF3ED] text-[#1E4620]'
                        : 'border-[#E6E3DC] bg-[#FAF9F6]/60 text-[#1F2937] hover:border-[#1E4620]/50 hover:bg-[#FFFFFF]'
                    }`}
                  >
                    <span className="flex items-center gap-3 min-w-0">
                      <span
                        className={`h-9 w-9 rounded-lg flex items-center justify-center shrink-0 ${
                          isSelected
                            ? 'bg-[#1E4620] text-white'
                            : 'bg-[#FFFFFF] border border-[#E6E3DC] text-[#1E4620]'
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                      </span>
                      <span className="font-medium text-sm sm:text-[15px]">
                        {option.label}
                      </span>
                    </span>
                    {isSelected && <Check className="h-4 w-4 text-[#1E4620] shrink-0" />}
                  </button>
                );
              })}
            </div>

            {/* Footer Navigation: Back button after step 1 + Optional Next/Finish */}
            <div className="mt-6 pt-4 border-t border-[#E6E3DC]/70 flex items-center justify-between gap-3">
              {stepIndex > 0 ? (
                <button
                  type="button"
                  onClick={handleBack}
                  className="min-h-[44px] inline-flex items-center gap-2 rounded-xl border border-[#E6E3DC] bg-[#FFFFFF] px-4 py-2 text-sm font-medium text-[#1F2937] hover:border-[#1E4620]/40 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <ArrowLeft className="h-4 w-4" />
                  <span>{t.back}</span>
                </button>
              ) : (
                <div />
              )}

              {selectedValue && (
                <button
                  type="button"
                  onClick={handleContinue}
                  className="min-h-[44px] inline-flex items-center gap-2 rounded-xl bg-[#1E4620] px-5 py-2 text-sm font-medium text-white hover:bg-[#163618] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <span>{stepIndex === totalSteps - 1 ? t.finish : t.next}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              )}
            </div>
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}
