import { Mountain, HelpCircle, IndianRupee, CalendarCheck, ShieldCheck } from 'lucide-react';
import { useSite } from '../context/SiteContext.jsx';
import { LanguageSwitcher } from './MascotGuide.jsx';
import useKeyboardOpen from '../hooks/useKeyboardOpen.js';

const NAV_ITEMS = [
  { id: 'explore', icon: Mountain },
  { id: 'questions', icon: HelpCircle },
  { id: 'rates', icon: IndianRupee },
  { id: 'book', icon: CalendarCheck },
  { id: 'care', icon: ShieldCheck },
];

export default function Navbar({ activeTab, onTabChange }) {
  const { content, t } = useSite();
  const keyboardOpen = useKeyboardOpen();

  return (
    <>
      {/* Mobile Slim Top Header with small language switch */}
      <header className="md:hidden sticky top-0 left-0 right-0 z-40 bg-[rgba(27,18,12,0.88)] backdrop-blur-[12px] border-b border-[rgba(227,182,91,0.3)] shadow-[0_2px_16px_rgba(0,0,0,0.4)]">
        <div className="px-4 h-14 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onTabChange('explore')}
            className="font-display text-base font-semibold tracking-tight text-[#F6DFA4] truncate cursor-pointer"
          >
            {content.name}
          </button>
          <LanguageSwitcher compact />
        </div>
      </header>

      {/* Desktop Top Header with small language switch */}
      <header className="hidden md:block fixed top-0 left-0 right-0 z-40 bg-[rgba(27,18,12,0.86)] backdrop-blur-[12px] border-b border-[rgba(227,182,91,0.3)] shadow-[0_4px_20px_rgba(0,0,0,0.45)]">
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => onTabChange('explore')}
            className="font-display text-lg font-semibold tracking-tight text-[#F6DFA4] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E3B65B]"
          >
            {content.name}
          </button>

          <nav aria-label="Primary navigation" className="flex items-center gap-1.5">
            {NAV_ITEMS.map(({ id, icon: Icon }) => {
              const isActive = activeTab === id;
              const label = t.tabs[id];
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onTabChange(id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`min-h-[40px] inline-flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E3B65B] ${
                    isActive
                      ? 'bg-[#E3B65B] text-[#1B120C] font-semibold'
                      : 'text-[#D8C7B1] hover:text-[#F6DFA4] hover:bg-[rgba(227,182,91,0.12)]'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{label}</span>
                </button>
              );
            })}
          </nav>

          <LanguageSwitcher compact />
        </div>
      </header>

      {/* Mobile Fixed Bottom Navigation Bar (hidden while keyboard is open) */}
      {!keyboardOpen && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[rgba(27,18,12,0.92)] backdrop-blur-[12px] border-t border-[rgba(227,182,91,0.3)] pb-safe"
        >
          <div className="grid grid-cols-5 h-16 px-1">
            {NAV_ITEMS.map(({ id, icon: Icon }) => {
              const isActive = activeTab === id;
              const label = t.tabs[id];
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onTabChange(id)}
                  aria-current={isActive ? 'page' : undefined}
                  className="min-h-[48px] flex flex-col items-center justify-center gap-0.5 px-1 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#E3B65B]"
                >
                  <span
                    className={`flex items-center justify-center rounded-xl px-3 py-1 transition-colors ${
                      isActive ? 'bg-[#E3B65B] text-[#1B120C]' : 'text-[#D8C7B1]'
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                  </span>
                  <span
                    className={`text-[11px] font-medium leading-tight whitespace-nowrap truncate max-w-full ${
                      isActive ? 'text-[#F6DFA4]' : 'text-[#D8C7B1]'
                    }`}
                  >
                    {label}
                  </span>
                </button>
              );
            })}
          </div>
        </nav>
      )}
    </>
  );
}
