import { ArrowUp, ArrowDown } from 'lucide-react';
import { useSite } from '../context/SiteContext.jsx';

/**
 * Wraps a content section with subtle Move Up / Move Down rearrangement controls
 * ONLY when isAdmin is true. Visitors see zero extra markup or visual chrome.
 */
export default function EditableSectionWrapper({
  label,
  canMoveUp,
  canMoveDown,
  onMoveUp,
  onMoveDown,
  children,
}) {
  const { isEditingActive } = useSite();

  if (!isEditingActive) {
    return <>{children}</>;
  }

  return (
    <div className="relative rounded-2xl border border-dashed border-[#1E4620]/25 p-3 -mx-3 transition-colors">
      <div className="mb-2 flex items-center justify-between gap-2 text-xs text-[#1E4620]">
        <span className="font-medium opacity-80">{label}</span>
        <div className="inline-flex items-center gap-1">
          <button
            type="button"
            disabled={!canMoveUp}
            onClick={onMoveUp}
            aria-label={`Move ${label} up`}
            title="Move section up"
            className="min-h-[28px] inline-flex items-center gap-1 rounded-lg border border-[#1E4620]/25 bg-[#EDF3ED] px-2 py-1 text-[11px] font-medium text-[#1E4620] hover:bg-[#1E4620] hover:text-white disabled:opacity-35 cursor-pointer"
          >
            <ArrowUp className="h-3 w-3" />
            <span>Up</span>
          </button>
          <button
            type="button"
            disabled={!canMoveDown}
            onClick={onMoveDown}
            aria-label={`Move ${label} down`}
            title="Move section down"
            className="min-h-[28px] inline-flex items-center gap-1 rounded-lg border border-[#1E4620]/25 bg-[#EDF3ED] px-2 py-1 text-[11px] font-medium text-[#1E4620] hover:bg-[#1E4620] hover:text-white disabled:opacity-35 cursor-pointer"
          >
            <ArrowDown className="h-3 w-3" />
            <span>Down</span>
          </button>
        </div>
      </div>
      {children}
    </div>
  );
}
