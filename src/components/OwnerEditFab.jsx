import { Pencil, Check } from 'lucide-react';
import { useAdmin } from '../context/AdminContext.jsx';
import { useSite } from '../context/SiteContext.jsx';
import useKeyboardOpen from '../hooks/useKeyboardOpen.js';

/**
 * Simple elderly-friendly Owner toggle button in the bottom-right above the bottom nav.
 * Royal gold (#E3B65B) with deep brown (#1B120C) icon/text.
 * Automatically hides while a mobile keyboard is open.
 */
export default function OwnerEditFab() {
  const { isAdmin, isEditingActive, toggleEditMode } = useAdmin();
  const { language } = useSite();
  const keyboardOpen = useKeyboardOpen();

  if (!isAdmin || keyboardOpen) return null;

  if (isEditingActive) {
    return (
      <button
        type="button"
        onClick={toggleEditMode}
        aria-label={language === 'hi' ? 'संपादन बंद करें' : 'Done editing'}
        className="fixed bottom-20 md:bottom-6 right-4 z-50 min-h-[52px] px-7 py-3 rounded-full bg-[#E3B65B] text-[#1B120C] text-base font-semibold shadow-[0_8px_24px_rgba(227,182,91,0.38)] border-2 border-[#F6DFA4] inline-flex items-center gap-2 hover:bg-[#F6DFA4] active:scale-95 transition cursor-pointer"
      >
        <Check className="h-5 w-5 shrink-0" />
        <span>{language === 'hi' ? 'हो गया' : 'Done'}</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={toggleEditMode}
      aria-label={language === 'hi' ? 'संपादन शुरू करें' : 'Edit page'}
      title={language === 'hi' ? 'संपादन शुरू करें' : 'Edit page'}
      className="fixed bottom-20 md:bottom-6 right-4 z-50 h-14 w-14 rounded-full bg-[#E3B65B] text-[#1B120C] shadow-[0_8px_24px_rgba(227,182,91,0.38)] border-2 border-[#F6DFA4] flex items-center justify-center hover:bg-[#F6DFA4] active:scale-95 transition cursor-pointer"
    >
      <Pencil className="h-6 w-6" />
    </button>
  );
}
