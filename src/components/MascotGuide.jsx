import { useState } from 'react';
import { ChevronDown, ChevronUp, RotateCcw } from 'lucide-react';
import { useSite } from '../context/SiteContext.jsx';
import { LANGUAGES } from '../data/translations.js';
import AssistantAvatar from './AssistantAvatar.jsx';
import InlineEditField from './InlineEditField.jsx';

export function LanguageSwitcher({ compact = false }) {
  const { language, setLanguage } = useSite();

  return (
    <div
      className="inline-flex items-center gap-1 rounded-xl bg-[#F1E4CD] border border-[#D9BF93] p-0.5"
      role="group"
      aria-label="Choose language"
    >
      {LANGUAGES.map((lang) => {
        const isActive = language === lang.code;
        return (
          <button
            key={lang.code}
            type="button"
            onClick={() => setLanguage(lang.code)}
            aria-pressed={isActive}
            className={`min-h-[34px] px-2.5 py-1 rounded-lg text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#8B5E34] ${
              isActive
                ? 'bg-[#8B5E34] text-[#FBF4E6] font-semibold'
                : 'text-[#6B5136] hover:text-[#3A2817] hover:bg-[#FBF4E6]'
            }`}
          >
            {compact ? lang.shortLabel : lang.label}
          </button>
        );
      })}
    </div>
  );
}

/**
 * Your Assistant — Friendly butler guide in light cream card with brown & gold SVG avatar.
 * Speaks short, warm, polite sentences in English or Hindi. Owner can edit messages inline.
 */
export default function MascotGuide({ onRetakeQuiz }) {
  const { activeTab, content, quizAnswers, t, updateAssistantCopy } = useSite();
  const [minimized, setMinimized] = useState(false);

  const lineBuilder = t.assistantLines[activeTab] || t.assistantLines.explore;
  const defaultSpokenText = lineBuilder(content, quizAnswers);
  const customLine = content.assistantCopy?.[activeTab];
  const spokenText = customLine && customLine.trim() ? customLine : defaultSpokenText;

  const assistantTitle =
    content.assistantCopy?.name && content.assistantCopy.name.trim()
      ? content.assistantCopy.name
      : t.assistantName;

  return (
    <section
      aria-label={assistantTitle}
      className="mb-6 rounded-2xl border border-[#D9BF93] bg-[#FBF4E6] shadow-[0_4px_18px_rgba(58,40,23,0.06)] transition-[border-color,box-shadow] duration-200 hover:border-[#C5A26E] p-4 sm:p-5"
    >
      <div className="flex items-center justify-between gap-3 pb-3 mb-3 border-b border-[#D9BF93]/75">
        <div className="flex items-center gap-2 min-w-0">
          <InlineEditField
            value={assistantTitle}
            label="Edit assistant name"
            onSave={(val) => updateAssistantCopy('name', val)}
          >
            <span className="text-sm font-semibold text-[#8B5E34]">{assistantTitle}</span>
          </InlineEditField>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {onRetakeQuiz && (
            <button
              type="button"
              onClick={onRetakeQuiz}
              title={t.retakeQuiz}
              className="min-h-[36px] inline-flex items-center gap-1.5 rounded-lg border border-[#D9BF93] bg-[#FBF4E6] px-3 py-1 text-xs font-medium text-[#3A2817] hover:bg-[#F1E4CD] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5 text-[#8B5E34]" />
              <span>{t.retakeQuiz}</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setMinimized((prev) => !prev)}
            aria-expanded={!minimized}
            aria-label={minimized ? t.labels.showAssistant : t.labels.hideAssistant}
            className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg border border-[#D9BF93] bg-[#FBF4E6] text-[#3A2817] hover:bg-[#F1E4CD] transition-colors cursor-pointer"
          >
            {minimized ? <ChevronDown className="h-4 w-4" /> : <ChevronUp className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {minimized ? (
        <button
          type="button"
          onClick={() => setMinimized(false)}
          className="w-full flex items-center gap-3 text-left group cursor-pointer"
        >
          <AssistantAvatar size="sm" />
          <p className="text-sm text-[#6B5136] group-hover:text-[#3A2817] line-clamp-1">
            {spokenText}
          </p>
        </button>
      ) : (
        <div className="flex items-center gap-3.5 sm:gap-4">
          <AssistantAvatar size="md" />
          <div className="flex-1 min-w-0">
            <div className="rounded-xl bg-[#F5E9D4] border border-[#D9BF93]/80 px-4 py-3">
              <InlineEditField
                value={spokenText}
                multiline
                label="Edit assistant message"
                onSave={(val) => updateAssistantCopy(activeTab, val)}
                className="w-full"
              >
                <p className="text-sm sm:text-[15px] leading-relaxed text-[#3A2817]">
                  {spokenText}
                </p>
              </InlineEditField>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
