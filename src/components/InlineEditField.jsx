import { useState } from 'react';
import { Pencil, Check, X, ArrowUp, ArrowDown, Copy, Trash2 } from 'lucide-react';
import { useSite } from '../context/SiteContext.jsx';

/**
 * Owner-only inline editor trigger & mini form.
 * Renders ONLY children when isAdmin is false (visitors never see edit icons).
 */
export default function InlineEditField({
  value,
  onSave,
  type = 'text',
  multiline = false,
  label = 'Edit field',
  children,
  className = '',
  buttonClassName = '',
  allowEmpty = false,
}) {
  const { isEditingActive } = useSite();
  const [editing, setEditing] = useState(false);
  const [draftVal, setDraftVal] = useState(String(value ?? ''));

  if (!isEditingActive) {
    return <>{children}</>;
  }

  const startEditing = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDraftVal(String(value ?? ''));
    setEditing(true);
  };

  const handleSave = (e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    if (type === 'number') {
      const numeric = Number(draftVal);
      if (!Number.isNaN(numeric) && numeric >= 0) {
        onSave(numeric);
      }
    } else {
      const trimmed = draftVal.trim();
      if (allowEmpty || trimmed.length > 0) {
        onSave(trimmed);
      }
    }
    setEditing(false);
  };

  const handleCancel = (e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    setDraftVal(String(value ?? ''));
    setEditing(false);
  };

  if (editing) {
    return (
      <div
        onClick={(e) => e.stopPropagation()}
        className={`w-full space-y-2 ${className}`}
      >
        {multiline ? (
          <textarea
            rows={3}
            autoFocus
            aria-label={label}
            value={draftVal}
            onChange={(e) => setDraftVal(e.target.value)}
            className="w-full rounded-xl border border-[#1E4620] bg-[#FFFFFF] px-3 py-2 text-sm text-[#1F2937] focus:outline-none"
          />
        ) : (
          <input
            type={type}
            autoFocus
            aria-label={label}
            value={draftVal}
            onChange={(e) => setDraftVal(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleSave();
              } else if (e.key === 'Escape') {
                e.preventDefault();
                handleCancel();
              }
            }}
            className="w-full min-h-[38px] rounded-xl border border-[#1E4620] bg-[#FFFFFF] px-3 py-1.5 text-sm text-[#1F2937] focus:outline-none"
          />
        )}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleSave}
            className="min-h-[34px] inline-flex items-center gap-1 rounded-lg bg-[#1E4620] px-3 py-1 text-xs font-medium text-white hover:bg-[#163618] cursor-pointer"
          >
            <Check className="h-3.5 w-3.5" />
            <span>Apply</span>
          </button>
          <button
            type="button"
            onClick={handleCancel}
            className="min-h-[34px] inline-flex items-center gap-1 rounded-lg border border-[#E6E3DC] bg-[#FFFFFF] px-3 py-1 text-xs font-medium text-[#52606D] hover:text-[#1F2937] cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
            <span>Cancel</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <span className={`inline-flex items-center gap-1.5 max-w-full ${className}`}>
      <span className="min-w-0 flex-1">{children}</span>
      <button
        type="button"
        onClick={startEditing}
        aria-label={label}
        title={label}
        className={`min-h-[28px] min-w-[28px] inline-flex items-center justify-center rounded-lg border border-[#1E4620]/25 bg-[#EDF3ED] text-[#1E4620] hover:bg-[#1E4620] hover:text-white transition-colors shrink-0 cursor-pointer ${buttonClassName}`}
      >
        <Pencil className="h-3.5 w-3.5" />
      </button>
    </span>
  );
}

/**
 * Compact owner-only Move Up / Move Down / Duplicate / Delete buttons for list items.
 * Completely hidden when isAdmin is false.
 */
export function ItemActionButtons({
  onMoveUp,
  onMoveDown,
  onDuplicate,
  onDelete,
  disableUp = false,
  disableDown = false,
}) {
  const { isEditingActive } = useSite();
  if (!isEditingActive) return null;

  return (
    <div className="inline-flex items-center gap-1 shrink-0">
      {onMoveUp && (
        <button
          type="button"
          disabled={disableUp}
          onClick={onMoveUp}
          aria-label="Move up"
          title="Move up"
          className="min-h-[28px] min-w-[28px] inline-flex items-center justify-center rounded-lg border border-[#E6E3DC] bg-[#FAF9F6] text-[#52606D] hover:border-[#1E4620]/40 hover:text-[#1E4620] disabled:opacity-35 cursor-pointer"
        >
          <ArrowUp className="h-3.5 w-3.5" />
        </button>
      )}
      {onMoveDown && (
        <button
          type="button"
          disabled={disableDown}
          onClick={onMoveDown}
          aria-label="Move down"
          title="Move down"
          className="min-h-[28px] min-w-[28px] inline-flex items-center justify-center rounded-lg border border-[#E6E3DC] bg-[#FAF9F6] text-[#52606D] hover:border-[#1E4620]/40 hover:text-[#1E4620] disabled:opacity-35 cursor-pointer"
        >
          <ArrowDown className="h-3.5 w-3.5" />
        </button>
      )}
      {onDuplicate && (
        <button
          type="button"
          onClick={onDuplicate}
          aria-label="Duplicate"
          title="Duplicate"
          className="min-h-[28px] min-w-[28px] inline-flex items-center justify-center rounded-lg border border-[#E6E3DC] bg-[#FAF9F6] text-[#52606D] hover:border-[#1E4620]/40 hover:text-[#1E4620] cursor-pointer"
        >
          <Copy className="h-3.5 w-3.5" />
        </button>
      )}
      {onDelete && (
        <button
          type="button"
          onClick={onDelete}
          aria-label="Delete"
          title="Delete"
          className="min-h-[28px] min-w-[28px] inline-flex items-center justify-center rounded-lg border border-red-200 bg-red-50 text-red-700 hover:bg-red-600 hover:text-white cursor-pointer"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
}
