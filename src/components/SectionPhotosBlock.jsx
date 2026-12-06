import { useState } from 'react';
import { Crop, Trash2, ArrowLeft, ArrowRight, GripVertical } from 'lucide-react';
import { useAdmin } from '../context/AdminContext.jsx';
import { useSite } from '../context/SiteContext.jsx';
import VisualEditable from './VisualEditable.jsx';
import { ASPECT_CLASSES } from './PhotoSlot.jsx';

/**
 * Renders owner-uploaded photos placed in a specific website tab/section.
 * Supports drag-and-drop gallery reordering, focal cropping, aspect ratio,
 * custom dimensions, captions, descriptions, and Visual Layout Editor repositioning.
 * Zero editing controls appear in Preview Mode or Visitor Mode.
 */
export default function SectionPhotosBlock({ tab, heading }) {
  const {
    isEditingActive,
    extra,
    removeExtra,
    reorderExtra,
    openPhotoCustomizer,
  } = useAdmin();
  const { content } = useSite();
  const [draggedId, setDraggedId] = useState(null);

  const allPhotos = extra.length > 0 ? extra : content.extraPhotos || [];
  const placed = allPhotos
    .map((photo, globalIndex) => ({ photo, globalIndex }))
    .filter(({ photo }) => (photo.placement || 'explore') === tab);

  if (placed.length === 0) return null;

  const handleDropOn = (targetGlobalIndex) => {
    if (!draggedId) return;
    const fromGlobalIndex = allPhotos.findIndex((p) => p.id === draggedId);
    if (fromGlobalIndex !== -1 && fromGlobalIndex !== targetGlobalIndex) {
      reorderExtra(fromGlobalIndex, targetGlobalIndex);
    }
    setDraggedId(null);
  };

  return (
    <section className="space-y-3">
      {heading && (
        <h2 className="text-lg sm:text-xl font-semibold text-[#1F2937]">{heading}</h2>
      )}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {placed.map(({ photo, globalIndex }, localIdx) => {
          const aspectClass = ASPECT_CLASSES[photo.aspectRatio || '4/3'] || 'aspect-[4/3]';
          const cropX = typeof photo.cropX === 'number' ? photo.cropX : 50;
          const cropY = typeof photo.cropY === 'number' ? photo.cropY : 50;
          const zoom = typeof photo.zoom === 'number' ? photo.zoom : 1;

          return (
            <VisualEditable
              key={photo.id}
              id={`photo-extra-${photo.id}`}
              label={photo.caption || 'Gallery Photo'}
            >
              <div
                draggable={isEditingActive}
                onDragStart={() => setDraggedId(photo.id)}
                onDragOver={(e) => {
                  if (isEditingActive) e.preventDefault();
                }}
                onDrop={() => handleDropOn(globalIndex)}
                className="space-y-1.5"
              >
                <div
                  className={`relative ${aspectClass} overflow-hidden rounded-xl border border-[#E6E3DC] bg-[#FFFFFF]`}
                >
                  <img
                    src={photo.src}
                    alt={photo.caption || 'Homestay photo'}
                    referrerPolicy="no-referrer"
                    style={{
                      objectPosition: `${cropX}% ${cropY}%`,
                      transform: zoom !== 1 ? `scale(${zoom})` : undefined,
                      transformOrigin: `${cropX}% ${cropY}%`,
                    }}
                    className="h-full w-full object-cover"
                  />

                  {isEditingActive && (
                    <div
                      onClick={(e) => e.stopPropagation()}
                      className="absolute top-2 left-2 right-2 flex items-center justify-between gap-1"
                    >
                      <span
                        title="Drag to reorder gallery"
                        className="inline-flex items-center gap-1 rounded-lg bg-[#FFFFFF]/90 border border-[#E6E3DC] px-2 py-1 text-[11px] font-medium text-[#1F2937] cursor-grab"
                      >
                        <GripVertical className="h-3.5 w-3.5 text-[#1E4620]" />
                      </span>

                      <div className="inline-flex items-center gap-1">
                        {localIdx > 0 && (
                          <button
                            type="button"
                            aria-label="Move photo earlier"
                            onClick={() =>
                              reorderExtra(globalIndex, placed[localIdx - 1].globalIndex)
                            }
                            className="min-h-[28px] min-w-[28px] inline-flex items-center justify-center rounded-lg bg-[#FFFFFF]/95 text-[#1F2937] shadow-xs hover:bg-[#EDF3ED] cursor-pointer"
                          >
                            <ArrowLeft className="h-3.5 w-3.5" />
                          </button>
                        )}
                        {localIdx < placed.length - 1 && (
                          <button
                            type="button"
                            aria-label="Move photo later"
                            onClick={() =>
                              reorderExtra(globalIndex, placed[localIdx + 1].globalIndex)
                            }
                            className="min-h-[28px] min-w-[28px] inline-flex items-center justify-center rounded-lg bg-[#FFFFFF]/95 text-[#1F2937] shadow-xs hover:bg-[#EDF3ED] cursor-pointer"
                          >
                            <ArrowRight className="h-3.5 w-3.5" />
                          </button>
                        )}
                        <button
                          type="button"
                          aria-label="Edit photo"
                          onClick={() => openPhotoCustomizer(`extra:${photo.id}`)}
                          className="min-h-[28px] min-w-[28px] inline-flex items-center justify-center rounded-lg bg-[#FFFFFF]/95 text-[#1E4620] shadow-xs hover:bg-[#EDF3ED] cursor-pointer"
                        >
                          <Crop className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          aria-label="Delete photo"
                          onClick={() => removeExtra(photo.id)}
                          className="min-h-[28px] min-w-[28px] inline-flex items-center justify-center rounded-lg bg-[#FFFFFF]/95 text-red-600 shadow-xs hover:bg-red-50 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {photo.caption && (
                  <p className="text-xs font-medium text-[#1F2937] leading-snug">{photo.caption}</p>
                )}
                {photo.description && (
                  <p className="text-xs text-[#52606D] leading-snug">{photo.description}</p>
                )}
              </div>
            </VisualEditable>
          );
        })}
      </div>
    </section>
  );
}
