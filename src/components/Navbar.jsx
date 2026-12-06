import { Mountain, HelpCircle, IndianRupee, CalendarCheck, ShieldCheck } from 'lucide-react';
import { useSite } from '../context/SiteContext.jsx';

const NAV_ITEMS = [
  { id: 'explore', icon: Mountain },
  { id: 'questions', icon: HelpCircle },
  { id: 'rates', icon: IndianRupee },
  { id: 'book', icon: CalendarCheck },
  { id: 'care', icon: ShieldCheck },
];

export default function Navbar({ activeTab, onTabChange }) {
  const { content, t } = useSite();

  return (
    <>
      {/* Desktop Top Header */}
      <header className="hidden md:block fixed top-0 left-0 right-0 z-40 bg-[#FFFFFF]/82 backdrop-blur-md border-b border-[#E6E3DC]/80 shadow-[0_2px_16px_rgba(20,46,28,0.05)]">
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => onTabChange('explore')}
            className="font-display text-lg font-semibold tracking-tight text-[#1E4620] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E4620]"
          >
            {content.name}
          </button>

          <nav aria-label="Primary navigation" className="flex items-center gap-2">
            {NAV_ITEMS.map(({ id, icon: Icon }) => {
              const isActive = activeTab === id;
              const label = t.tabs[id];
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onTabChange(id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`min-h-[40px] inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E4620] ${
                    isActive
                      ? 'bg-[#EDF3ED] text-[#1E4620]'
                      : 'text-[#52606D] hover:text-[#1F2937] hover:bg-[#FAF9F6]'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Mobile Fixed Bottom Navigation Bar */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#FFFFFF]/86 backdrop-blur-md border-t border-[#E6E3DC]/80 pb-safe"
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
                className="min-h-[48px] flex flex-col items-center justify-center gap-0.5 px-1 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#1E4620]"
              >
                <span
                  className={`flex items-center justify-center rounded-xl px-3 py-1 transition-colors ${
                    isActive ? 'bg-[#EDF3ED] text-[#1E4620]' : 'text-[#52606D]'
                  }`}
                >
                  <Icon className="h-5 w-5" />
                </span>
                <span
                  className={`text-[11px] font-medium leading-tight whitespace-nowrap truncate max-w-full ${
                    isActive ? 'text-[#1E4620]' : 'text-[#52606D]'
                  }`}
                >
                  {label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
