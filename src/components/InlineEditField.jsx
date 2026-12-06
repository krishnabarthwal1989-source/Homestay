import { useState } from 'react';
import { Check, X, Trash2 } from 'lucide-react';
import { useSite } from '../context/SiteContext.jsx';

/**
 * Simple elderly-friendly inline editor (Royal Dark theme).
 * - Visitors (!isEditingActive): renders children cleanly with zero markup or outline.
 * - Edit mode ON: wraps text with a light gold dotted outline. Tap ANYWHERE on the text to type.
 * - Large (>= 48px) gold Save, gold-outlined Cancel, and optional Delete buttons; auto-saves to Firebase.
 */
export default function InlineEditField({
  value,
  onSave,
  onDelete,
  type = 'text',
  multiline = false,
  label = 'Edit text',
  children,
  className = '',
  allowEmpty = false,
}) {
  const { isEditingActive, language } = useSite();
  const [editing, setEditing] = useState(false);
  const [draftVal, setDraftVal] = useState(String(value ?? ''));

  if (!isEditingActive) {
    return <>{children}</>;
  }

  const isHi = language === 'hi';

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

  const handleDelete = (e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    if (onDelete) {
      onDelete();
    } else if (allowEmpty) {
      onSave('');
    }
    setEditing(false);
  };

  if (editing) {
    return (
      <div
        data-inline-editor-active="true"
        onClick={(e) => e.stopPropagation()}
        className={`w-full space-y-2.5 my-1 text-left ${className}`}
      >
        {multiline ? (
          <textarea
            rows={3}
            autoFocus
            aria-label={label}
            value={draftVal}
            onChange={(e) => setDraftVal(e.target.value)}
            className="w-full rounded-xl border-2 border-[#E3B65B] bg-[#1B120C] px-3.5 py-2.5 text-base text-[#F5EBDD] placeholder:text-[#D8C7B1]/55 focus:outline-none focus:ring-2 focus:ring-[#E3B65B]/45"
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
            className="w-full min-h-[48px] rounded-xl border-2 border-[#E3B65B] bg-[#1B120C] px-3.5 py-2 text-base text-[#F5EBDD] placeholder:text-[#D8C7B1]/55 focus:outline-none focus:ring-2 focus:ring-[#E3B65B]/45"
          />
        )}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleSave}
            className="min-h-[48px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#E3B65B] px-5 py-2 text-base font-semibold text-[#1B120C] hover:bg-[#F6DFA4] cursor-pointer"
          >
            <Check className="h-5 w-5" />
            <span>{isHi ? 'सहेजें' : 'Save'}</span>
          </button>
          <button
            type="button"
            onClick={handleCancel}
            className="min-h-[48px] inline-flex items-center justify-center gap-1.5 rounded-xl border border-[rgba(227,182,91,0.55)] bg-transparent px-5 py-2 text-base font-medium text-[#F6DFA4] hover:bg-[rgba(227,182,91,0.14)] cursor-pointer"
          >
            <X className="h-5 w-5" />
            <span>{isHi ? 'रद्द करें' : 'Cancel'}</span>
          </button>
          {onDelete && (
            <button
              type="button"
              onClick={handleDelete}
              className="min-h-[48px] inline-flex items-center justify-center gap-1.5 rounded-xl border border-red-400/50 bg-red-950/60 px-4 py-2 text-base font-medium text-red-200 hover:bg-red-700 hover:text-white cursor-pointer"
            >
              <Trash2 className="h-5 w-5" />
              <span>{isHi ? 'हटाएँ' : 'Delete'}</span>
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <span
      role="button"
      tabIndex={0}
      data-inline-edit="true"
      aria-label={label}
      title={isHi ? 'बदलने के लिए टैप करें' : 'Tap to edit text'}
      onClick={startEditing}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          startEditing(e);
        }
      }}
      className={`inline-block max-w-full rounded-lg border border-dotted border-[#E3B65B]/65 px-1.5 py-0.5 -mx-1.5 -my-0.5 hover:bg-[rgba(227,182,91,0.14)] transition-colors cursor-text ${className}`}
    >
      {children}
    </span>
  );
}

export function ItemActionButtons() {
  return null;
}
