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
  Globe,
} from 'lucide-react';
import { useSite } from '../context/SiteContext.jsx';
import { LANGUAGES } from '../data/translations.js';
import AssistantAvatar from './AssistantAvatar.jsx';
import InlineEditField from './InlineEditField.jsx';
import OwnerEditFab from './OwnerEditFab.jsx';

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
  const { setQuizAnswers, content, t, language, setLanguage, updateQuizCopy, isEditingActive } =
    useSite();
  const [stepIndex, setStepIndex] = useState(0);
  const [draft, setDraft] = useState({});
  const [direction, setDirection] = useState(1);

  const quizCopy = content.quizCopy || {};

  // Step 0 is ALWAYS "Choose your language": English / हिन्दी
  const totalSteps = 1 + t.quiz.steps.length;
  const isLanguageStep = stepIndex === 0;
  const currentStep = isLanguageStep ? t.quiz.languageStep : t.quiz.steps[stepIndex - 1];
  const selectedValue = isLanguageStep ? language : draft[currentStep.key];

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

  const handleChooseLanguage = (langCode) => {
    setLanguage(langCode);
    if (!isEditingActive) {
      setDirection(1);
      setStepIndex(1);
    }
  };

  const handleSelectOption = (value) => {
    if (isEditingActive) return;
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

  const stepKey = currentStep.key;
  const displayedAssistantLine = quizCopy[`${stepKey}_assistant`] || currentStep.assistantLine;
  const displayedQuestion = quizCopy[`${stepKey}_question`] || currentStep.question;
  const assistantTitle = content.assistantCopy?.name || t.assistantName;

  return (
    <div className="relative z-10 min-h-dvh bg-transparent text-[#F5EBDD] flex flex-col">
      {/* Top Bar: Homestay name + Skip button */}
      <div className="w-full max-w-2xl mx-auto px-4 sm:px-6 pt-5 pb-3 flex items-center justify-between gap-3">
        <span className="font-display text-base font-semibold text-[#F6DFA4]">{content.name}</span>
        <button
          type="button"
          onClick={handleSkip}
          className="min-h-[48px] px-4 py-2 rounded-xl text-sm font-medium text-[#F6DFA4] border border-[rgba(227,182,91,0.45)] hover:bg-[rgba(227,182,91,0.14)] transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          {t.skip}
        </button>
      </div>

      {/* Main Centered Quiz Canvas */}
      <main className="flex-1 flex flex-col justify-center w-full max-w-xl mx-auto px-4 sm:px-6 py-6">
        {/* Progress Indicator */}
        <div className="mb-5 flex items-center justify-between gap-4">
          <p className="text-xs font-medium text-[#D8C7B1] tabular-nums">
            {t.stepLabel(stepIndex + 1, totalSteps)}
          </p>
          <div className="flex items-center gap-1.5" aria-hidden="true">
            {Array.from({ length: totalSteps }).map((_, idx) => (
              <span
                key={`step-dot-${idx}`}
                className={`h-1.5 rounded-full transition-all duration-200 ${
                  idx <= stepIndex ? 'w-8 bg-[#E3B65B]' : 'w-4 bg-[rgba(227,182,91,0.28)]'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Animated Royal Dark Glass Quiz Card */}
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={stepKey}
            initial={{ opacity: 0, x: direction > 0 ? 20 : -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: direction > 0 ? -20 : 20 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="rounded-2xl border border-[rgba(227,182,91,0.35)] bg-[rgba(43,28,18,0.78)] backdrop-blur-[12px] shadow-[0_14px_40px_rgba(0,0,0,0.45)] p-5 sm:p-7"
          >
            {/* Your Assistant with hand-drawn gold & brown butler SVG in round frame */}
            <div className="flex items-center gap-3.5 mb-6 pb-5 border-b border-[rgba(227,182,91,0.25)]">
              <AssistantAvatar size="md" />
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-[#F6DFA4] mb-1">{assistantTitle}</p>
                <InlineEditField
                  value={displayedAssistantLine}
                  multiline
                  label="Edit assistant greeting"
                  onSave={(val) => updateQuizCopy(`${stepKey}_assistant`, val)}
                  className="w-full"
                >
                  <p className="text-sm sm:text-[15px] text-[#F5EBDD] leading-relaxed">
                    {displayedAssistantLine}
                  </p>
                </InlineEditField>
              </div>
            </div>

            <div className="mb-5">
              <InlineEditField
                value={displayedQuestion}
                label="Edit question"
                onSave={(val) => updateQuizCopy(`${stepKey}_question`, val)}
              >
                <h1 className="text-2xl sm:text-3xl font-semibold text-[#F5EBDD]">
                  {displayedQuestion}
                </h1>
              </InlineEditField>
              {isLanguageStep && currentStep.subtitle && (
                <p className="text-sm text-[#D8C7B1] mt-1">{currentStep.subtitle}</p>
              )}
            </div>

            {isLanguageStep ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {LANGUAGES.map((lang) => {
                  const isSelected = language === lang.code;
                  return (
                    <button
                      key={lang.code}
                      type="button"
                      onClick={() => handleChooseLanguage(lang.code)}
                      className={`min-h-[64px] w-full flex items-center justify-between gap-3 rounded-xl border px-5 py-4 text-left transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E3B65B] ${
                        isSelected
                          ? 'border-[#E3B65B] bg-[#E3B65B] text-[#1B120C] shadow-[0_0_20px_rgba(227,182,91,0.28)]'
                          : 'border-[rgba(227,182,91,0.4)] bg-[rgba(27,18,12,0.55)] text-[#F5EBDD] hover:border-[#F6DFA4] hover:bg-[rgba(227,182,91,0.12)]'
                      }`}
                    >
                      <span className="flex items-center gap-3 min-w-0">
                        <span
                          className={`h-10 w-10 rounded-full flex items-center justify-center shrink-0 ${
                            isSelected
                              ? 'bg-[#1B120C] text-[#F6DFA4]'
                              : 'bg-[rgba(227,182,91,0.15)] border border-[rgba(227,182,91,0.4)] text-[#F6DFA4]'
                          }`}
                        >
                          <Globe className="h-5 w-5" />
                        </span>
                        <span className="font-semibold text-lg">{lang.label}</span>
                      </span>
                      {isSelected && <Check className="h-5 w-5 text-[#1B120C] shrink-0" />}
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {currentStep.options.map((option) => {
                  const Icon = OPTION_ICONS[option.value] || Mountain;
                  const isSelected = selectedValue === option.value;
                  const optKey = `${stepKey}_opt_${option.value}`;
                  const optLabel = quizCopy[optKey] || option.label;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => handleSelectOption(option.value)}
                      className={`min-h-[58px] w-full flex items-center justify-between gap-3 rounded-xl border px-4 py-3.5 text-left transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E3B65B] ${
                        isSelected
                          ? 'border-[#E3B65B] bg-[#E3B65B] text-[#1B120C] shadow-[0_0_18px_rgba(227,182,91,0.25)]'
                          : 'border-[rgba(227,182,91,0.38)] bg-[rgba(27,18,12,0.55)] text-[#F5EBDD] hover:border-[#F6DFA4] hover:bg-[rgba(227,182,91,0.12)]'
                      }`}
                    >
                      <span className="flex items-center gap-3 min-w-0">
                        <span
                          className={`h-9 w-9 rounded-lg flex items-center justify-center shrink-0 ${
                            isSelected
                              ? 'bg-[#1B120C] text-[#F6DFA4]'
                              : 'bg-[rgba(227,182,91,0.15)] border border-[rgba(227,182,91,0.35)] text-[#F6DFA4]'
                          }`}
                        >
                          <Icon className="h-4 w-4" />
                        </span>
                        <InlineEditField
                          value={optLabel}
                          label={`Edit option ${optLabel}`}
                          onSave={(val) => updateQuizCopy(optKey, val)}
                        >
                          <span className="font-medium text-base">{optLabel}</span>
                        </InlineEditField>
                      </span>
                      {isSelected && <Check className="h-4 w-4 text-[#1B120C] shrink-0" />}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Footer Navigation */}
            <div className="mt-6 pt-4 border-t border-[rgba(227,182,91,0.22)] flex items-center justify-between gap-3">
              {stepIndex > 0 ? (
                <button
                  type="button"
                  onClick={handleBack}
                  className="min-h-[48px] inline-flex items-center gap-2 rounded-xl border border-[rgba(227,182,91,0.55)] bg-transparent px-4 py-2 text-base font-medium text-[#F6DFA4] hover:bg-[rgba(227,182,91,0.14)] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <ArrowLeft className="h-4 w-4" />
                  <span>{t.back}</span>
                </button>
              ) : (
                <div />
              )}

              {(selectedValue || isEditingActive) && (
                <button
                  type="button"
                  onClick={handleContinue}
                  className="min-h-[48px] inline-flex items-center gap-2 rounded-xl bg-[#E3B65B] px-5 py-2 text-base font-semibold text-[#1B120C] hover:bg-[#F6DFA4] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <span>{stepIndex === totalSteps - 1 ? t.finish : t.next}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              )}
            </div>
          </motion.div>
        </AnimatePresence>
      </main>

      <OwnerEditFab />
    </div>
  );
}
