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
      className="fixed inset-0 z-[70] flex items-end justify-center bg-[#3A2817]/35 backdrop-blur-[2px]"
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
        className="w-full max-w-lg rounded-t-3xl bg-[#FBF4E6] border-t border-[#D9BF93] shadow-[0_-10px_30px_rgba(58,40,23,0.14)] px-4 pt-4 pb-6 space-y-4 max-h-[85dvh] overflow-y-auto text-[#3A2817]"
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3">
          <p className="text-lg font-semibold text-[#3A2817] truncate">
            {activeSheetItem.label || (isHi ? 'बदलाव करें' : 'Edit Item')}
          </p>
          <button
            type="button"
            onClick={() => {
              setPickingIcon(false);
              closeActionSheet();
            }}
            aria-label={isHi ? 'बंद करें' : 'Close'}
            className="min-h-[48px] min-w-[48px] rounded-xl border border-[#D9BF93] bg-[#F5E9D4] text-[#3A2817] flex items-center justify-center hover:bg-[#E2B84D]/35 cursor-pointer shrink-0"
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
            className="min-h-[52px] rounded-xl bg-[#8B5E34] text-[#FBF4E6] px-4 py-2.5 text-base font-semibold inline-flex items-center justify-center gap-2 hover:bg-[#734C28] disabled:opacity-60 cursor-pointer"
          >
            {busy ? <Loader2 className="h-5 w-5 animate-spin" /> : <ImageIcon className="h-5 w-5" />}
            <span>{isHi ? 'बदलें' : 'Replace'}</span>
          </button>

          <button
            type="button"
            onClick={handleCut}
            className="min-h-[52px] rounded-xl border border-[#D9BF93] bg-[#F5E9D4] text-[#3A2817] px-4 py-2.5 text-base font-medium inline-flex items-center justify-center gap-2 hover:bg-[#EFE0C4] cursor-pointer"
          >
            <Scissors className="h-5 w-5 text-[#8B5E34]" />
            <span>{isHi ? 'कट' : 'Cut'}</span>
          </button>

          <button
            type="button"
            onClick={handleCopy}
            className="min-h-[52px] rounded-xl border border-[#D9BF93] bg-[#F5E9D4] text-[#3A2817] px-4 py-2.5 text-base font-medium inline-flex items-center justify-center gap-2 hover:bg-[#EFE0C4] cursor-pointer"
          >
            <Copy className="h-5 w-5 text-[#8B5E34]" />
            <span>{isHi ? 'कॉपी' : 'Copy'}</span>
          </button>

          <button
            type="button"
            disabled={!clipboardItem}
            onClick={handlePaste}
            className="min-h-[52px] rounded-xl border border-[#D9BF93] bg-[#F5E9D4] text-[#3A2817] px-4 py-2.5 text-base font-medium inline-flex items-center justify-center gap-2 hover:bg-[#EFE0C4] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
          >
            <ClipboardPaste className="h-5 w-5 text-[#8B5E34]" />
            <span>{isHi ? 'पेस्ट' : 'Paste'}</span>
          </button>
        </div>

        {/* Inline Icon Picker when Replace is tapped on an Icon Card */}
        {pickingIcon && isIconCardItem && (
          <div className="rounded-2xl bg-[#F1E4CD] border border-[#D9BF93] p-3 space-y-2">
            <p className="text-sm font-semibold text-[#3A2817]">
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
                  className="min-h-[48px] rounded-xl border border-[#D9BF93] bg-[#FBF4E6] flex items-center justify-center text-[#8B5E34] hover:bg-[#8B5E34] hover:text-[#FBF4E6] cursor-pointer"
                >
                  <Icon className="h-6 w-6" />
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Size: Small / Medium / Large */}
        <div className="space-y-2">
          <p className="text-sm font-semibold text-[#6B5136]">{isHi ? 'आकार' : 'Size'}</p>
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
                      ? 'bg-[#8B5E34] text-[#FBF4E6] border-[#8B5E34] font-semibold'
                      : 'bg-[#F5E9D4] text-[#3A2817] border-[#D9BF93] hover:bg-[#EFE0C4]'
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
          <p className="text-sm font-semibold text-[#6B5136]">{isHi ? 'आकृति' : 'Shape'}</p>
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
                      ? 'bg-[#8B5E34] text-[#FBF4E6] border-[#8B5E34] font-semibold'
                      : 'bg-[#F5E9D4] text-[#3A2817] border-[#D9BF93] hover:bg-[#EFE0C4]'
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
            className="min-h-[52px] rounded-xl border border-red-300 bg-red-50 text-red-800 px-4 py-2.5 text-base font-semibold inline-flex items-center justify-center gap-2 hover:bg-red-700 hover:text-white transition-colors cursor-pointer"
          >
            <Trash2 className="h-5 w-5" />
            <span>{isHi ? 'हटाएँ' : 'Delete'}</span>
          </button>

          {canUndo && (
            <button
              type="button"
              onClick={handleUndo}
              className="min-h-[52px] rounded-xl border border-[#D9BF93] bg-[#E2B84D]/35 text-[#3A2817] px-4 py-2.5 text-base font-semibold inline-flex items-center justify-center gap-2 hover:bg-[#E2B84D] transition-colors cursor-pointer"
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
