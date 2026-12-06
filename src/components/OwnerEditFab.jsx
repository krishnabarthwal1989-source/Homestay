import { Pencil, Check } from 'lucide-react';
import { useAdmin } from '../context/AdminContext.jsx';
import { useSite } from '../context/SiteContext.jsx';
import useKeyboardOpen from '../hooks/useKeyboardOpen.js';

/**
 * Simple elderly-friendly Owner toggle button in the bottom-right above the bottom nav.
 * Brown (#8B5E34) and light gold (#E2B84D) on light cream (#FBF4E6).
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
        className="fixed bottom-20 md:bottom-6 right-4 z-50 min-h-[52px] px-7 py-3 rounded-full bg-[#8B5E34] text-[#FBF4E6] text-base font-semibold shadow-[0_6px_20px_rgba(58,40,23,0.2)] border-2 border-[#E2B84D] inline-flex items-center gap-2 hover:bg-[#734C28] active:scale-95 transition cursor-pointer"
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
      className="fixed bottom-20 md:bottom-6 right-4 z-50 h-14 w-14 rounded-full bg-[#FBF4E6] text-[#8B5E34] shadow-[0_6px_20px_rgba(58,40,23,0.16)] border-2 border-[#E2B84D] flex items-center justify-center hover:bg-[#E2B84D] hover:text-[#3A2817] active:scale-95 transition cursor-pointer"
    >
      <Pencil className="h-6 w-6" />
    </button>
  );
}
