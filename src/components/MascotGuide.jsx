import { useState } from 'react';
import { Globe, MessageCircle, ChevronDown, ChevronUp, PawPrint, RotateCcw } from 'lucide-react';
import { useSite } from '../context/SiteContext.jsx';
import { LANGUAGES } from '../data/translations.js';

const MASCOT_IMAGE = '/src/assets/images/pahadi_dog_mascot_1796551134732.jpg';

export function MascotAvatar({ size = 'md' }) {
  const [imgFailed, setImgFailed] = useState(false);

  const dims =
    size === 'lg'
      ? 'h-20 w-20 sm:h-24 sm:w-24'
      : size === 'sm'
      ? 'h-11 w-11'
      : 'h-14 w-14 sm:h-16 sm:w-16';

  if (imgFailed) {
    return (
      <div
        className={`${dims} shrink-0 rounded-2xl bg-[#EDF3ED] border border-[#1E4620]/20 flex items-center justify-center text-[#1E4620]`}
        aria-hidden="true"
      >
        <PawPrint className="h-6 w-6" />
      </div>
    );
  }

  return (
    <div
      className={`${dims} shrink-0 overflow-hidden rounded-2xl border border-[#E6E3DC] bg-[#FAF9F6]`}
    >
      <img
        src={MASCOT_IMAGE}
        alt="Sheru, the Pahadi mountain dog guide of Harish Ji Homestay"
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className="h-full w-full object-cover"
      />
    </div>
  );
}

export function LanguageSwitcher({ compact = false }) {
  const { language, setLanguage } = useSite();

  return (
    <div
      className="inline-flex items-center gap-1 rounded-xl bg-[#FAF9F6] border border-[#E6E3DC] p-1"
      role="group"
      aria-label="Choose language"
    >
      <Globe className="h-3.5 w-3.5 text-[#52606D] ml-1.5 mr-0.5 shrink-0 hidden sm:block" />
      {LANGUAGES.map((lang) => {
        const isActive = language === lang.code;
        return (
          <button
            key={lang.code}
            type="button"
            onClick={() => setLanguage(lang.code)}
            aria-pressed={isActive}
            className={`min-h-[34px] px-2.5 py-1 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#1E4620] ${
              isActive
                ? 'bg-[#1E4620] text-white'
                : 'text-[#52606D] hover:text-[#1F2937] hover:bg-[#FFFFFF]'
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
 * Sheru — Always-present mountain dog narrator for the homestay theme.
 * Speaks contextual guidance in English, Hinglish, Hindi, or Punjabi using live config data.
 */
export default function MascotGuide({ onRetakeQuiz }) {
  const { activeTab, content, quizAnswers, t } = useSite();
  const [minimized, setMinimized] = useState(false);

  const lineBuilder = t.mascotLines[activeTab] || t.mascotLines.explore;
  const spokenText = lineBuilder(content, quizAnswers);

  return (
    <section
      aria-label={`${t.mascotName} — ${t.mascotRole}`}
      className="mb-6 rounded-2xl border border-[#FFFFFF]/75 ring-1 ring-[#E6E3DC]/80 bg-[#FFFFFF]/86 backdrop-blur-md shadow-[0_6px_24px_rgba(20,46,28,0.08)] p-4 sm:p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 mb-3 border-b border-[#E6E3DC]/70">
        <div className="flex items-center gap-2 text-xs text-[#52606D]">
          <PawPrint className="h-4 w-4 text-[#1E4620] shrink-0" />
          <span className="font-semibold text-[#1F2937]">{t.mascotName}</span>
          <span aria-hidden="true">·</span>
          <span>{t.mascotRole}</span>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <LanguageSwitcher compact />
          {onRetakeQuiz && (
            <button
              type="button"
              onClick={onRetakeQuiz}
              title={t.retakeQuiz}
              className="min-h-[36px] inline-flex items-center gap-1.5 rounded-lg border border-[#E6E3DC] bg-[#FAF9F6] px-2.5 py-1 text-xs font-medium text-[#52606D] hover:text-[#1E4620] hover:border-[#1E4620]/30 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{t.retakeQuiz}</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setMinimized((prev) => !prev)}
            aria-expanded={!minimized}
            aria-label={minimized ? t.labels.showGuide : t.labels.hideGuide}
            className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg border border-[#E6E3DC] bg-[#FAF9F6] text-[#52606D] hover:text-[#1E4620] transition-colors cursor-pointer"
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
          <MascotAvatar size="sm" />
          <p className="text-sm text-[#52606D] group-hover:text-[#1F2937] line-clamp-1">
            {spokenText}
          </p>
        </button>
      ) : (
        <div className="flex items-start gap-3.5 sm:gap-4">
          <MascotAvatar size="md" />
          <div className="flex-1 min-w-0">
            <div className="relative rounded-2xl bg-[#FAF9F6] border border-[#E6E3DC] px-4 py-3">
              <div className="flex items-start gap-2">
                <MessageCircle className="h-4 w-4 text-[#1E4620] shrink-0 mt-0.5" />
                <p className="text-sm sm:text-[15px] leading-relaxed text-[#1F2937]">
                  {spokenText}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
