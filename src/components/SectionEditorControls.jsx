import { useRef, useState } from 'react';
import {
  Plus,
  Image as ImageIcon,
  Type,
  Sparkles,
  ClipboardPaste,
  Loader2,
  X,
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
import Card from './Card.jsx';
import InlineEditField from './InlineEditField.jsx';

const BLOCK_ICONS = {
  Mountain,
  Home,
  Utensils,
  Car,
  Sun,
  BedDouble,
  Heart,
  ShieldCheck,
};

export function getShapeRadiusClass(shape, isPhoto = false) {
  if (shape === 'square') return 'rounded-none';
  if (shape === 'circle') return isPhoto ? 'rounded-full aspect-square' : 'rounded-[36px]';
  return 'rounded-2xl';
}

export function getSizeWrapperClass(size, isPhoto = false) {
  if (size === 'small') return isPhoto ? 'max-w-[200px]' : 'max-w-sm';
  if (size === 'large') return 'w-full sm:col-span-2';
  return 'w-full';
}

export function getCardSizePaddingClass(size) {
  if (size === 'small') return 'p-3.5';
  if (size === 'large') return 'p-6 sm:p-7';
  return '';
}

/**
 * Wraps any built-in card or photo so that:
 * - In Edit mode: shows a light dotted outline, and tapping opens the single OwnerActionSheet.
 * - Size (Small / Medium / Large) and Shape (Square / Rounded / Circle) apply visibly for both owners and visitors.
 * - Visitors see zero edit outlines or handlers.
 */
export function EditableItemFrame({
  id,
  kind = 'card',
  label = 'Card',
  tab = 'explore',
  sectionKey = 'custom',
  clipboardPayload = null,
  onDelete,
  onReplaceFile,
  onReplace,
  onSelectIcon,
  className = '',
  children,
}) {
  const { isEditingActive, openActionSheet } = useAdmin();
  const { content } = useSite();

  const style = content.itemStyles?.[id] || {};
  if (style.hidden) return null;

  const isPhoto = kind === 'photo' || kind === 'photoSlot';
  const sizeClass = getSizeWrapperClass(style.size || 'medium', isPhoto);
  const shapeClass = getShapeRadiusClass(style.shape || 'rounded', isPhoto);

  const handleTap = (e) => {
    if (!isEditingActive) return;
    // Let direct taps on interactive inputs/inline text edits work naturally
    const interactive = e.target.closest(
      'input, textarea, select, [data-inline-edit="true"], [data-inline-editor-active="true"]'
    );
    if (interactive) return;
    e.preventDefault();
    e.stopPropagation();
    openActionSheet({
      id,
      kind,
      label,
      tab,
      sectionKey,
      placementKey: `end:${sectionKey}`,
      clipboardPayload,
      onDelete,
      onReplaceFile,
      onReplace,
      onSelectIcon,
    });
  };

  return (
    <div
      onClick={handleTap}
      className={`relative ${sizeClass} ${shapeClass} ${
        style.shape === 'circle' && !isPhoto ? 'text-center' : ''
      } ${
        isEditingActive
          ? 'border-2 border-dotted border-[#E3B65B]/60 p-1 -m-1 hover:border-[#F6DFA4] transition-colors cursor-pointer'
          : ''
      } ${className}`}
    >
      <div
        className={`h-full w-full overflow-hidden ${shapeClass} ${
          !isPhoto ? getCardSizePaddingClass(style.size) : ''
        }`}
      >
        {children}
      </div>
    </div>
  );
}

/**
 * Shown between sections ONLY when Edit mode is ON and clipboard has a cut/copied item.
 */
export function PasteHereSpot({ tab, placementKey }) {
  const { isEditingActive, clipboardItem } = useAdmin();
  const { addSectionBlock, language } = useSite();

  if (!isEditingActive || !clipboardItem) return null;

  const isHi = language === 'hi';

  const handlePaste = () => {
    addSectionBlock(tab, placementKey, {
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
  };

  return (
    <div className="py-1">
      <button
        type="button"
        onClick={handlePaste}
        className="w-full min-h-[48px] rounded-2xl border-2 border-dashed border-[#E3B65B]/65 bg-[rgba(43,28,18,0.85)] px-4 py-2.5 text-base font-semibold text-[#F6DFA4] inline-flex items-center justify-center gap-2 hover:bg-[#E3B65B] hover:text-[#1B120C] transition-colors cursor-pointer"
      >
        <ClipboardPaste className="h-5 w-5 shrink-0" />
        <span>
          {isHi ? 'यहाँ पेस्ट करें' : 'Paste here'}
          {clipboardItem.label ? ` (${clipboardItem.label})` : ''}
        </span>
      </button>
    </div>
  );
}

/**
 * Renders owner-added or pasted Photo / Text / Icon Card blocks for a specific placementKey.
 */
export function PlacedBlocksList({ tab, placementKey }) {
  const { isEditingActive, openActionSheet, processFileToUrl } = useAdmin();
  const { content, language, updateSectionBlock, deleteSectionBlock } = useSite();

  const blocks = (content.sectionBlocks || []).filter(
    (b) => b.tab === tab && b.placementKey === placementKey
  );

  if (blocks.length === 0) return null;

  const isHi = language === 'hi';

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
      {blocks.map((block) => {
        const isPhoto = block.kind === 'photo';
        const shapeClass = getShapeRadiusClass(block.shape, isPhoto);
        const sizeClass = getSizeWrapperClass(block.size, isPhoto);
        const IconComp = BLOCK_ICONS[block.icon] || Mountain;

        const openSheetForBlock = (e) => {
          if (!isEditingActive) return;
          const interactive = e.target.closest(
            'input, textarea, select, [data-inline-edit="true"], [data-inline-editor-active="true"]'
          );
          if (interactive) return;
          e.preventDefault();
          e.stopPropagation();
          openActionSheet({
            id: block.id,
            blockId: block.id,
            kind: block.kind,
            label:
              block.title ||
              block.caption ||
              (block.kind === 'photo'
                ? isHi
                  ? 'तस्वीर'
                  : 'Photo'
                : block.kind === 'iconCard'
                ? isHi
                  ? 'आइकन कार्ड'
                  : 'Icon card'
                : isHi
                ? 'टेक्स्ट कार्ड'
                : 'Text'),
            tab,
            placementKey,
            clipboardPayload: {
              kind: block.kind,
              src: block.src,
              caption: block.caption,
              title: block.title,
              body: block.body,
              icon: block.icon,
              hi: block.hi || {},
            },
            onDelete: () => deleteSectionBlock(block.id),
            onReplaceFile: async (file) => {
              const res = await processFileToUrl(`block-${block.id}`, file);
              updateSectionBlock(block.id, { src: res.url });
            },
          });
        };

        if (block.kind === 'photo') {
          return (
            <div
              key={block.id}
              onClick={openSheetForBlock}
              className={`${sizeClass} ${
                isEditingActive
                  ? 'border-2 border-dotted border-[#E3B65B]/60 rounded-2xl p-1.5 hover:border-[#F6DFA4] cursor-pointer'
                  : ''
              }`}
            >
              <div className="space-y-2">
                <div
                  className={`relative overflow-hidden border border-[rgba(227,182,91,0.35)] bg-[#241810] ${
                    block.shape === 'circle' ? 'aspect-square rounded-full' : `aspect-[4/3] ${shapeClass}`
                  }`}
                >
                  {block.src ? (
                    <img
                      src={block.src}
                      alt={block.caption || 'Homestay photo'}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="h-full w-full flex flex-col items-center justify-center gap-2 p-4 text-sm text-[#D8C7B1]">
                      <ImageIcon className="h-6 w-6 text-[#E3B65B]/70" />
                      <span>{isHi ? 'तस्वीर जोड़ने के लिए टैप करें' : 'Tap to choose photo'}</span>
                    </div>
                  )}
                </div>
                {(block.caption || isEditingActive) && (
                  <InlineEditField
                    value={block.caption || ''}
                    allowEmpty
                    label="Edit caption"
                    onSave={(val) => updateSectionBlock(block.id, { caption: val }, true)}
                  >
                    <p className="text-sm font-medium text-[#F5EBDD] text-center">
                      {block.caption || (isHi ? 'कैप्शन लिखें' : 'Add caption')}
                    </p>
                  </InlineEditField>
                )}
              </div>
            </div>
          );
        }

        if (block.kind === 'iconCard') {
          return (
            <div
              key={block.id}
              onClick={openSheetForBlock}
              className={`${sizeClass} ${
                isEditingActive
                  ? 'border-2 border-dotted border-[#E3B65B]/60 rounded-2xl p-1 hover:border-[#F6DFA4] cursor-pointer'
                  : ''
              }`}
            >
              <Card
                className={`h-full flex items-start gap-3.5 ${shapeClass} ${getCardSizePaddingClass(
                  block.size
                )} ${block.shape === 'circle' ? 'flex-col items-center text-center' : ''}`}
              >
                <span className="h-11 w-11 rounded-xl bg-[rgba(227,182,91,0.14)] border border-[rgba(227,182,91,0.3)] text-[#F6DFA4] flex items-center justify-center shrink-0">
                  <IconComp className="h-5 w-5" />
                </span>
                <div className="flex-1 min-w-0 space-y-1">
                  <InlineEditField
                    value={block.title || ''}
                    label="Edit title"
                    onSave={(val) => updateSectionBlock(block.id, { title: val }, true)}
                  >
                    <h3 className="text-base font-semibold text-[#F5EBDD] font-sans">
                      {block.title || (isHi ? 'शीर्षक' : 'Heading')}
                    </h3>
                  </InlineEditField>
                  <InlineEditField
                    value={block.body || ''}
                    multiline
                    allowEmpty
                    label="Edit details"
                    onSave={(val) => updateSectionBlock(block.id, { body: val }, true)}
                  >
                    <p className="text-sm text-[#D8C7B1] leading-relaxed">
                      {block.body || (isHi ? 'विवरण लिखने के लिए टैप करें' : 'Tap to write details')}
                    </p>
                  </InlineEditField>
                </div>
              </Card>
            </div>
          );
        }

        // Default: Text block
        return (
          <div
            key={block.id}
            onClick={openSheetForBlock}
            className={`${sizeClass} ${
              isEditingActive
                ? 'border-2 border-dotted border-[#E3B65B]/60 rounded-2xl p-1 hover:border-[#F6DFA4] cursor-pointer'
                : ''
            }`}
          >
            <Card
              className={`h-full space-y-2 ${shapeClass} ${getCardSizePaddingClass(block.size)} ${
                block.shape === 'circle' ? 'text-center' : ''
              }`}
            >
              {(block.title || isEditingActive) && (
                <InlineEditField
                  value={block.title || ''}
                  allowEmpty
                  label="Edit title"
                  onSave={(val) => updateSectionBlock(block.id, { title: val }, true)}
                >
                  <h3 className="text-lg font-semibold text-[#F5EBDD]">
                    {block.title || (isHi ? 'शीर्षक लिखें' : 'Add title')}
                  </h3>
                </InlineEditField>
              )}
              <InlineEditField
                value={block.body || ''}
                multiline
                allowEmpty
                label="Edit text"
                onSave={(val) => updateSectionBlock(block.id, { body: val }, true)}
              >
                <p className="text-sm sm:text-base text-[#D8C7B1] leading-relaxed whitespace-pre-line">
                  {block.body || (isHi ? 'लिखने के लिए टैप करें' : 'Tap to type text')}
                </p>
              </InlineEditField>
            </Card>
          </div>
        );
      })}
    </div>
  );
}

/**
 * Shown at the end of EVERY section in Edit mode:
 * One large "+ Add" button -> reveals Photo, Text, Icon card (each >= 48px high, large text).
 */
export function SectionEndControls({ tab, sectionKey }) {
  const { isEditingActive, processFileToUrl } = useAdmin();
  const { addSectionBlock, language } = useSite();
  const [open, setOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef(null);

  const placementKey = `end:${sectionKey}`;
  const isHi = language === 'hi';

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploading(true);
    try {
      const res = await processFileToUrl(`add-${tab}-${sectionKey}`, file);
      addSectionBlock(tab, placementKey, {
        kind: 'photo',
        src: res.url,
        caption: '',
        size: 'medium',
        shape: 'rounded',
      });
      setOpen(false);
    } finally {
      setUploading(false);
    }
  };

  const handleAddText = () => {
    addSectionBlock(tab, placementKey, {
      kind: 'text',
      title: isHi ? 'नई जानकारी' : 'New Note',
      body: isHi ? 'लिखने के लिए टैप करें' : 'Tap to type here',
      size: 'medium',
      shape: 'rounded',
    });
    setOpen(false);
  };

  const handleAddIconCard = () => {
    addSectionBlock(tab, placementKey, {
      kind: 'iconCard',
      icon: 'Mountain',
      title: isHi ? 'नई सुविधा' : 'New Feature',
      body: isHi ? 'लिखने के लिए टैप करें' : 'Tap to write details',
      size: 'medium',
      shape: 'rounded',
    });
    setOpen(false);
  };

  return (
    <div className="space-y-3">
      <PlacedBlocksList tab={tab} placementKey={placementKey} />

      {isEditingActive && (
        <div className="pt-1">
          <input ref={fileRef} type="file" accept="image/*" hidden onChange={handlePhotoUpload} />

          {!open ? (
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="min-h-[48px] inline-flex items-center gap-2 rounded-xl border-2 border-dotted border-[#E3B65B]/60 bg-[rgba(43,28,18,0.8)] px-5 py-2.5 text-base font-semibold text-[#F6DFA4] hover:bg-[rgba(227,182,91,0.18)] transition-colors cursor-pointer"
            >
              <Plus className="h-5 w-5" />
              <span>{isHi ? '+ जोड़ें' : '+ Add'}</span>
            </button>
          ) : (
            <div className="rounded-2xl border border-[rgba(227,182,91,0.45)] bg-[#241810] p-3 shadow-lg space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-[#F6DFA4]">
                  {isHi ? 'क्या जोड़ना है?' : 'Add to this section'}
                </span>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close"
                  className="min-h-[48px] min-w-[48px] rounded-xl text-[#D8C7B1] hover:bg-[rgba(227,182,91,0.12)] flex items-center justify-center cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <button
                  type="button"
                  disabled={uploading}
                  onClick={() => fileRef.current?.click()}
                  className="min-h-[52px] rounded-xl bg-[rgba(227,182,91,0.12)] border border-[rgba(227,182,91,0.45)] px-4 py-2.5 text-base font-semibold text-[#F6DFA4] inline-flex items-center justify-center gap-2 hover:bg-[#E3B65B] hover:text-[#1B120C] transition-colors cursor-pointer"
                >
                  {uploading ? (
                    <Loader2 className="h-5 w-5 animate-spin" />
                  ) : (
                    <ImageIcon className="h-5 w-5" />
                  )}
                  <span>{isHi ? 'तस्वीर' : 'Photo'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleAddText}
                  className="min-h-[52px] rounded-xl bg-[rgba(227,182,91,0.12)] border border-[rgba(227,182,91,0.45)] px-4 py-2.5 text-base font-semibold text-[#F6DFA4] inline-flex items-center justify-center gap-2 hover:bg-[#E3B65B] hover:text-[#1B120C] transition-colors cursor-pointer"
                >
                  <Type className="h-5 w-5" />
                  <span>{isHi ? 'टेक्स्ट' : 'Text'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleAddIconCard}
                  className="min-h-[52px] rounded-xl bg-[rgba(227,182,91,0.12)] border border-[rgba(227,182,91,0.45)] px-4 py-2.5 text-base font-semibold text-[#F6DFA4] inline-flex items-center justify-center gap-2 hover:bg-[#E3B65B] hover:text-[#1B120C] transition-colors cursor-pointer"
                >
                  <Sparkles className="h-5 w-5" />
                  <span>{isHi ? 'आइकन कार्ड' : 'Icon card'}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
