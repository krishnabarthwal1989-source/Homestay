import { useRef, useState } from 'react';
import {
  Image as ImageIcon,
  Scissors,
  Copy,
  ClipboardPaste,
  Trash2,
  Undo2,
  X,
  Loader2,
  Mountain,
  Home,
  Utensils,
  Car,
  Sun,
  BedDouble,
  Heart,
  ShieldCheck,
} from 'lucide-react';
import { useAdmin } from '../context/AdminContext.jsx';
import { useSite } from '../context/SiteContext.jsx';

const ICON_CHOICES = [
  { name: 'Mountain', Icon: Mountain },
  { name: 'Home', Icon: Home },
  { name: 'Utensils', Icon: Utensils },
  { name: 'Car', Icon: Car },
  { name: 'Sun', Icon: Sun },
  { name: 'BedDouble', Icon: BedDouble },
  { name: 'Heart', Icon: Heart },
  { name: 'ShieldCheck', Icon: ShieldCheck },
];

/**
 * Simple elderly-friendly bottom sheet (Royal Dark gold & brown theme).
 * Every button is at least 48px high with large, clear labels.
 */
export default function OwnerActionSheet() {
  const {
    isEditingActive,
    activeSheetItem,
    closeActionSheet,
    clipboardItem,
    setClipboardItem,
  } = useAdmin();
  const {
    content,
    language,
    canUndo,
    undo,
    updateItemStyle,
    updateSectionBlock,
    addSectionBlock,
    showToast,
  } = useSite();

  const fileInputRef = useRef(null);
  const [busy, setBusy] = useState(false);
  const [pickingIcon, setPickingIcon] = useState(false);

  if (!isEditingActive || !activeSheetItem) return null;

  const isHi = language === 'hi';
  const isBlock = Boolean(activeSheetItem.blockId);

  const blockRecord = isBlock
    ? (content.sectionBlocks || []).find((b) => b.id === activeSheetItem.blockId)
    : null;

  const currentStyle = isBlock
    ? {
        size: blockRecord?.size || 'medium',
        shape: blockRecord?.shape || 'rounded',
      }
    : {
        size: content.itemStyles?.[activeSheetItem.id]?.size || 'medium',
        shape: content.itemStyles?.[activeSheetItem.id]?.shape || 'rounded',
      };

  const isPhotoItem = activeSheetItem.kind === 'photo' || activeSheetItem.kind === 'photoSlot';
  const isIconCardItem = activeSheetItem.kind === 'iconCard';

  const setSize = (size) => {
    if (isBlock) {
      updateSectionBlock(activeSheetItem.blockId, { size });
    } else {
      updateItemStyle(activeSheetItem.id, { size });
    }
  };

  const setShape = (shape) => {
    if (isBlock) {
      updateSectionBlock(activeSheetItem.blockId, { shape });
    } else {
      updateItemStyle(activeSheetItem.id, { shape });
    }
  };

  const handleReplaceClick = () => {
    if (isPhotoItem) {
      fileInputRef.current?.click();
      return;
    }
    if (isIconCardItem) {
      setPickingIcon((prev) => !prev);
      return;
    }
    if (activeSheetItem.onReplace) {
      activeSheetItem.onReplace();
      closeActionSheet();
      return;
    }
    closeActionSheet();
    showToast(isHi ? 'लिखने के लिए किसी भी टेक्स्ट पर टैप करें' : 'Tap any text inside to edit');
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !activeSheetItem.onReplaceFile) return;
    setBusy(true);
    try {
      await activeSheetItem.onReplaceFile(file);
      closeActionSheet();
    } finally {
      setBusy(false);
    }
  };

  const buildClipboardPayload = () => {
    const payload = activeSheetItem.clipboardPayload || {
      kind: isPhotoItem ? 'photo' : isIconCardItem ? 'iconCard' : 'text',
      title: activeSheetItem.label || '',
      body: '',
      src: '',
      caption: '',
      icon: 'Mountain',
    };
    return {
      ...payload,
      size: currentStyle.size,
      shape: currentStyle.shape,
      label: activeSheetItem.label || payload.title || (isPhotoItem ? 'Photo' : 'Card'),
    };
  };

  const handleCopy = () => {
    setClipboardItem(buildClipboardPayload());
    closeActionSheet();
    showToast(isHi ? 'कॉपी हो गया — "यहाँ पेस्ट करें" पर टैप करें' : 'Copied — tap "Paste here"');
  };

  const handleCut = () => {
    setClipboardItem(buildClipboardPayload());
    if (activeSheetItem.onDelete) {
      activeSheetItem.onDelete();
    } else {
      updateItemStyle(activeSheetItem.id, { hidden: true });
    }
    closeActionSheet();
    showToast(isHi ? 'कट हो गया — "यहाँ पेस्ट करें" पर टैप करें' : 'Cut — tap "Paste here"');
  };

  const handlePaste = () => {
    if (!clipboardItem) return;
    const targetTab = activeSheetItem.tab || 'explore';
    const targetPlacement =
      activeSheetItem.placementKey || `end:${activeSheetItem.sectionKey || 'custom'}`;
    addSectionBlock(targetTab, targetPlacement, {
      kind: clipboardItem.kind || 'text',
      src: clipboardItem.src || '',
      caption: clipboardItem.caption || '',
      title: clipboardItem.title || '',
      body: clipboardItem.body || '',
      icon: clipboardItem.icon || 'Mountain',
      size: clipboardItem.size || 'medium',
      shape: clipboardItem.shape || 'rounded',
      hi: clipboardItem.hi || {},
    });
    closeActionSheet();
  };

  const handleDelete = () => {
    if (activeSheetItem.onDelete) {
      activeSheetItem.onDelete();
    } else {
      updateItemStyle(activeSheetItem.id, { hidden: true });
    }
    closeActionSheet();
  };

  const handleUndo = () => {
    undo();
    closeActionSheet();
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-end justify-center bg-black/60 backdrop-blur-[2px]"
      onClick={() => {
        setPickingIcon(false);
        closeActionSheet();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={activeSheetItem.label || 'Edit item'}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg rounded-t-3xl bg-[#241810] border-t border-[rgba(227,182,91,0.45)] shadow-2xl px-4 pt-4 pb-6 space-y-4 max-h-[85dvh] overflow-y-auto text-[#F5EBDD]"
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3">
          <p className="text-lg font-semibold text-[#F6DFA4] truncate">
            {activeSheetItem.label || (isHi ? 'बदलाव करें' : 'Edit Item')}
          </p>
          <button
            type="button"
            onClick={() => {
              setPickingIcon(false);
              closeActionSheet();
            }}
            aria-label={isHi ? 'बंद करें' : 'Close'}
            className="min-h-[48px] min-w-[48px] rounded-xl border border-[rgba(227,182,91,0.45)] bg-transparent text-[#F6DFA4] flex items-center justify-center hover:bg-[rgba(227,182,91,0.14)] cursor-pointer shrink-0"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          hidden
          onChange={handleFileChange}
        />

        {/* Primary Action Buttons: Replace, Cut, Copy, Paste */}
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            disabled={busy}
            onClick={handleReplaceClick}
            className="min-h-[52px] rounded-xl bg-[#E3B65B] text-[#1B120C] px-4 py-2.5 text-base font-semibold inline-flex items-center justify-center gap-2 hover:bg-[#F6DFA4] disabled:opacity-60 cursor-pointer"
          >
            {busy ? <Loader2 className="h-5 w-5 animate-spin" /> : <ImageIcon className="h-5 w-5" />}
            <span>{isHi ? 'बदलें' : 'Replace'}</span>
          </button>

          <button
            type="button"
            onClick={handleCut}
            className="min-h-[52px] rounded-xl border border-[rgba(227,182,91,0.55)] bg-transparent text-[#F6DFA4] px-4 py-2.5 text-base font-medium inline-flex items-center justify-center gap-2 hover:bg-[rgba(227,182,91,0.14)] cursor-pointer"
          >
            <Scissors className="h-5 w-5 text-[#E3B65B]" />
            <span>{isHi ? 'कट' : 'Cut'}</span>
          </button>

          <button
            type="button"
            onClick={handleCopy}
            className="min-h-[52px] rounded-xl border border-[rgba(227,182,91,0.55)] bg-transparent text-[#F6DFA4] px-4 py-2.5 text-base font-medium inline-flex items-center justify-center gap-2 hover:bg-[rgba(227,182,91,0.14)] cursor-pointer"
          >
            <Copy className="h-5 w-5 text-[#E3B65B]" />
            <span>{isHi ? 'कॉपी' : 'Copy'}</span>
          </button>

          <button
            type="button"
            disabled={!clipboardItem}
            onClick={handlePaste}
            className="min-h-[52px] rounded-xl border border-[rgba(227,182,91,0.55)] bg-transparent text-[#F6DFA4] px-4 py-2.5 text-base font-medium inline-flex items-center justify-center gap-2 hover:bg-[rgba(227,182,91,0.14)] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            <ClipboardPaste className="h-5 w-5 text-[#E3B65B]" />
            <span>{isHi ? 'पेस्ट' : 'Paste'}</span>
          </button>
        </div>

        {/* Inline Icon Picker when Replace is tapped on an Icon Card */}
        {pickingIcon && isIconCardItem && (
          <div className="rounded-2xl bg-[#1B120C] border border-[rgba(227,182,91,0.35)] p-3 space-y-2">
            <p className="text-sm font-semibold text-[#F6DFA4]">
              {isHi ? 'आइकन चुनें' : 'Choose Icon'}
            </p>
            <div className="grid grid-cols-4 gap-2">
              {ICON_CHOICES.map(({ name, Icon }) => (
                <button
                  key={name}
                  type="button"
                  onClick={() => {
                    if (isBlock) {
                      updateSectionBlock(activeSheetItem.blockId, { icon: name });
                    } else if (activeSheetItem.onSelectIcon) {
                      activeSheetItem.onSelectIcon(name);
                    }
                    setPickingIcon(false);
                  }}
                  className="min-h-[48px] rounded-xl border border-[rgba(227,182,91,0.35)] bg-[#2B1C12] flex items-center justify-center text-[#F6DFA4] hover:bg-[#E3B65B] hover:text-[#1B120C] cursor-pointer"
                >
                  <Icon className="h-6 w-6" />
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Size: Small / Medium / Large */}
        <div className="space-y-2">
          <p className="text-sm font-semibold text-[#D8C7B1]">{isHi ? 'आकार' : 'Size'}</p>
          <div className="grid grid-cols-3 gap-2">
            {[
              { id: 'small', en: 'Small', hi: 'छोटा' },
              { id: 'medium', en: 'Medium', hi: 'मध्यम' },
              { id: 'large', en: 'Large', hi: 'बड़ा' },
            ].map((opt) => {
              const active = currentStyle.size === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setSize(opt.id)}
                  className={`min-h-[48px] rounded-xl border px-3 py-2 text-base font-medium transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#E3B65B] text-[#1B120C] border-[#E3B65B] font-semibold'
                      : 'bg-transparent text-[#F5EBDD] border-[rgba(227,182,91,0.45)] hover:bg-[rgba(227,182,91,0.14)]'
                  }`}
                >
                  {isHi ? opt.hi : opt.en}
                </button>
              );
            })}
          </div>
        </div>

        {/* Shape: Square / Rounded / Circle */}
        <div className="space-y-2">
          <p className="text-sm font-semibold text-[#D8C7B1]">{isHi ? 'आकृति' : 'Shape'}</p>
          <div className="grid grid-cols-3 gap-2">
            {[
              { id: 'square', en: 'Square', hi: 'चौकोर' },
              { id: 'rounded', en: 'Rounded', hi: 'गोल कोने' },
              { id: 'circle', en: 'Circle', hi: 'गोल' },
            ].map((opt) => {
              const active = currentStyle.shape === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setShape(opt.id)}
                  className={`min-h-[48px] rounded-xl border px-3 py-2 text-base font-medium transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#E3B65B] text-[#1B120C] border-[#E3B65B] font-semibold'
                      : 'bg-transparent text-[#F5EBDD] border-[rgba(227,182,91,0.45)] hover:bg-[rgba(227,182,91,0.14)]'
                  }`}
                >
                  {isHi ? opt.hi : opt.en}
                </button>
              );
            })}
          </div>
        </div>

        {/* Bottom Row: Delete + Max 1 Undo button */}
        <div className={`grid gap-2.5 pt-1 ${canUndo ? 'grid-cols-2' : 'grid-cols-1'}`}>
          <button
            type="button"
            onClick={handleDelete}
            className="min-h-[52px] rounded-xl border border-red-400/50 bg-red-950/65 text-red-200 px-4 py-2.5 text-base font-semibold inline-flex items-center justify-center gap-2 hover:bg-red-700 hover:text-white transition-colors cursor-pointer"
          >
            <Trash2 className="h-5 w-5" />
            <span>{isHi ? 'हटाएँ' : 'Delete'}</span>
          </button>

          {canUndo && (
            <button
              type="button"
              onClick={handleUndo}
              className="min-h-[52px] rounded-xl border border-[rgba(227,182,91,0.6)] bg-[rgba(227,182,91,0.14)] text-[#F6DFA4] px-4 py-2.5 text-base font-semibold inline-flex items-center justify-center gap-2 hover:bg-[#E3B65B] hover:text-[#1B120C] transition-colors cursor-pointer"
            >
              <Undo2 className="h-5 w-5" />
              <span>{isHi ? 'वापस करें' : 'Undo'}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
