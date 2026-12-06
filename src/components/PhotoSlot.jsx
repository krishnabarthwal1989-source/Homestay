import { Image as ImageIcon, Loader2 } from 'lucide-react';
import { useAdmin } from '../context/AdminContext.jsx';
import { useSite } from '../context/SiteContext.jsx';
import { getShapeRadiusClass, getSizeWrapperClass } from './SectionEditorControls.jsx';
import InlineEditField from './InlineEditField.jsx';

export const ASPECT_CLASSES = {
  '4/3': 'aspect-[4/3]',
  '16/9': 'aspect-video',
  '1/1': 'aspect-square',
  '3/4': 'aspect-[3/4]',
  '3/2': 'aspect-[3/2]',
  auto: 'aspect-[4/3]',
};

export default function PhotoSlot({ slot, label, tab = 'explore', sectionKey = 'photos' }) {
  const { isEditingActive, photos, setPhoto, removePhoto, photoBusySlot, openActionSheet } =
    useAdmin();
  const { content, language, updatePhotoMeta, updateItemStyle } = useSite();

  const itemId = `photo-slot-${slot}`;
  const itemStyle = content.itemStyles?.[itemId] || {};
  if (itemStyle.hidden) return null;

  const raw = photos[slot] || content.photos?.[slot];
  const src = typeof raw === 'string' ? raw : raw?.url;
  const meta = content.photoMeta?.[slot] || {};
  const isBusy = photoBusySlot === slot;
  const isHi = language === 'hi';

  const shape = itemStyle.shape || 'rounded';
  const size = itemStyle.size || 'medium';
  const shapeClass = getShapeRadiusClass(shape, true);
  const sizeClass = getSizeWrapperClass(size, true);

  const placeholderText = label?.startsWith('[')
    ? label
    : `[${isHi ? 'मालिक की तस्वीर' : 'Owner Photo'}: ${label}]`;

  const handleTapPhoto = (e) => {
    if (!isEditingActive) return;
    const interactive = e.target.closest('input, textarea, [data-inline-edit="true"], [data-inline-editor-active="true"]');
    if (interactive) return;
    e.preventDefault();
    e.stopPropagation();

    openActionSheet({
      id: itemId,
      kind: 'photoSlot',
      label: meta.caption || String(label || 'Photo').replace(/^\[.*?:\s*|\]$/g, ''),
      tab,
      sectionKey,
      placementKey: `end:${sectionKey}`,
      clipboardPayload: {
        kind: 'photo',
        src: src || '',
        caption: meta.caption || '',
      },
      onReplaceFile: async (file) => {
        await setPhoto(slot, file);
      },
      onDelete: () => {
        if (src) {
          removePhoto(slot);
        } else {
          updateItemStyle(itemId, { hidden: true });
        }
      },
    });
  };

  return (
    <div
      onClick={handleTapPhoto}
      className={`space-y-1.5 ${sizeClass} ${
        isEditingActive
          ? 'border-2 border-dotted border-[#E3B65B]/60 rounded-2xl p-1.5 hover:border-[#F6DFA4] transition-colors cursor-pointer'
          : ''
      }`}
    >
      <div
        className={`relative overflow-hidden border ${
          shape === 'circle' ? 'aspect-square rounded-full' : `aspect-[4/3] ${shapeClass}`
        } ${
          src
            ? 'border-[rgba(227,182,91,0.35)]'
            : 'border-dashed border-[rgba(227,182,91,0.4)]'
        } bg-[rgba(43,28,18,0.72)]`}
      >
        {src ? (
          <img
            src={src}
            alt={meta.caption || label}
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-2 p-3 text-center text-sm text-[#D8C7B1]">
            <ImageIcon className="h-5 w-5 text-[#E3B65B]/75" />
            <span>{placeholderText}</span>
          </div>
        )}

        {isBusy && (
          <div className="absolute inset-0 flex items-center justify-center bg-[#1B120C]/80">
            <Loader2 className="h-5 w-5 animate-spin text-[#E3B65B]" />
          </div>
        )}
      </div>

      {(meta.caption || isEditingActive) && (
        <InlineEditField
          value={meta.caption || ''}
          allowEmpty
          label="Edit photo caption"
          onSave={(val) => updatePhotoMeta(slot, { caption: val })}
        >
          <p className="text-xs font-medium text-[#F5EBDD] leading-snug">
            {meta.caption || (isHi ? 'कैप्शन लिखें' : 'Add caption')}
          </p>
        </InlineEditField>
      )}
    </div>
  );
}
