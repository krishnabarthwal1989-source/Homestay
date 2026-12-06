import { Image as ImageIcon, Loader2, Crop } from 'lucide-react';
import { useAdmin } from '../context/AdminContext.jsx';
import { useSite } from '../context/SiteContext.jsx';

export const ASPECT_CLASSES = {
  '4/3': 'aspect-[4/3]',
  '16/9': 'aspect-video',
  '1/1': 'aspect-square',
  '3/4': 'aspect-[3/4]',
  '3/2': 'aspect-[3/2]',
  auto: 'aspect-[4/3]',
};

export default function PhotoSlot({ slot, label }) {
  const {
    isEditingActive,
    photos,
    setPhoto,
    removePhoto,
    photoBusySlot,
    openPhotoCustomizer,
  } = useAdmin();
  const { content } = useSite();

  const raw = photos[slot] || content.photos?.[slot];
  const src = typeof raw === 'string' ? raw : raw?.url;
  const meta = content.photoMeta?.[slot] || {};
  const isBusy = photoBusySlot === slot;

  const aspectKey = meta.aspectRatio || '4/3';
  const aspectClass = ASPECT_CLASSES[aspectKey] || 'aspect-[4/3]';
  const cropX = typeof meta.cropX === 'number' ? meta.cropX : 50;
  const cropY = typeof meta.cropY === 'number' ? meta.cropY : 50;
  const zoom = typeof meta.zoom === 'number' ? meta.zoom : 1;

  const placeholderText = label?.startsWith('[Owner Photo:')
    ? label
    : `[Owner Photo: ${label}]`;

  const boxStyle = {};
  if (meta.width) {
    boxStyle.width = `${Number(meta.width)}px`;
    boxStyle.maxWidth = '100%';
  }
  if (meta.height) {
    boxStyle.height = `${Number(meta.height)}px`;
  }

  return (
    <div className="space-y-1.5">
      <div
        style={boxStyle}
        className={`relative ${meta.height ? '' : aspectClass} overflow-hidden rounded-xl border ${
          src ? 'border-[#E6E3DC]' : 'border-dashed border-[#1E4620]/40'
        } bg-[#FFFFFF]`}
      >
        {src ? (
          <img
            src={src}
            alt={meta.caption || label}
            referrerPolicy="no-referrer"
            style={{
              objectPosition: `${cropX}% ${cropY}%`,
              transform: zoom !== 1 ? `scale(${zoom})` : undefined,
              transformOrigin: `${cropX}% ${cropY}%`,
            }}
            className="h-full w-full object-cover transition-transform"
          />
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-2 p-3 text-center text-sm text-[#1F2937]/60">
            <ImageIcon className="h-5 w-5 text-[#1E4620]/45" />
            <span>{placeholderText}</span>
          </div>
        )}

        {isBusy && (
          <div className="absolute inset-0 flex items-center justify-center bg-[#FFFFFF]/85">
            <Loader2 className="h-5 w-5 animate-spin text-[#1E4620]" />
          </div>
        )}

        {isEditingActive && (
          <div
            onClick={(e) => e.stopPropagation()}
            className="absolute bottom-2 left-2 right-2 flex flex-wrap gap-1.5"
          >
            <label className="min-h-[32px] inline-flex items-center cursor-pointer rounded-lg bg-[#1E4620] px-2.5 py-1 text-xs font-medium text-white hover:bg-[#163618] transition-colors">
              {src ? 'Replace' : '+ Upload'}
              <input
                type="file"
                accept="image/*"
                hidden
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  e.target.value = '';
                  if (file) setPhoto(slot, file);
                }}
              />
            </label>
            {src && (
              <>
                <button
                  type="button"
                  onClick={() => openPhotoCustomizer(`slot:${slot}`)}
                  className="min-h-[32px] inline-flex items-center gap-1 rounded-lg bg-[#FFFFFF]/95 border border-[#1E4620]/30 px-2.5 py-1 text-xs font-medium text-[#1E4620] hover:bg-[#EDF3ED] transition-colors cursor-pointer"
                >
                  <Crop className="h-3.5 w-3.5" />
                  <span>Crop / Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() => removePhoto(slot)}
                  className="min-h-[32px] rounded-lg bg-[#FFFFFF]/95 border border-red-200 px-2.5 py-1 text-xs font-medium text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                >
                  Delete
                </button>
              </>
            )}
          </div>
        )}
      </div>

      {meta.caption && (
        <p className="text-xs font-medium text-[#1F2937] leading-snug">{meta.caption}</p>
      )}
      {meta.description && (
        <p className="text-xs text-[#52606D] leading-snug">{meta.description}</p>
      )}
    </div>
  );
}
