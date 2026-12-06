import { useAdmin } from '../context/AdminContext.jsx';
import { useSite } from '../context/SiteContext.jsx';
import { getShapeRadiusClass, getSizeWrapperClass } from './SectionEditorControls.jsx';
import InlineEditField from './InlineEditField.jsx';

/**
 * Renders owner-uploaded gallery photos placed on a specific tab.
 * In Edit mode, tapping any photo opens the single simple OwnerActionSheet.
 */
export default function SectionPhotosBlock({ tab, heading }) {
  const {
    isEditingActive,
    extra,
    removeExtra,
    replaceExtraFile,
    updateExtra,
    openActionSheet,
  } = useAdmin();
  const { content } = useSite();

  const allPhotos = extra.length > 0 ? extra : content.extraPhotos || [];
  const placed = allPhotos.filter((photo) => (photo.placement || 'explore') === tab);

  if (placed.length === 0) return null;

  return (
    <section className="space-y-3">
      {heading && (
        <h2 className="text-lg sm:text-xl font-semibold text-[#F5EBDD]">{heading}</h2>
      )}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {placed.map((photo) => {
          const itemId = `extra-photo-${photo.id}`;
          const style = content.itemStyles?.[itemId] || {};
          if (style.hidden) return null;

          const shape = style.shape || 'rounded';
          const size = style.size || 'medium';
          const shapeClass = getShapeRadiusClass(shape, true);
          const sizeClass = getSizeWrapperClass(size, true);

          return (
            <div
              key={photo.id}
              onClick={(e) => {
                if (!isEditingActive) return;
                const interactive = e.target.closest(
                  'input, textarea, [data-inline-edit="true"], [data-inline-editor-active="true"]'
                );
                if (interactive) return;
                e.preventDefault();
                e.stopPropagation();
                openActionSheet({
                  id: itemId,
                  kind: 'photo',
                  label: photo.caption || 'Photo',
                  tab,
                  sectionKey: 'photos',
                  placementKey: 'end:photos',
                  clipboardPayload: {
                    kind: 'photo',
                    src: photo.src,
                    caption: photo.caption || '',
                  },
                  onReplaceFile: async (file) => {
                    await replaceExtraFile(photo.id, file);
                  },
                  onDelete: () => removeExtra(photo.id),
                });
              }}
              className={`space-y-1.5 ${sizeClass} ${
                isEditingActive
                  ? 'border-2 border-dotted border-[#E3B65B]/60 rounded-2xl p-1.5 hover:border-[#F6DFA4] cursor-pointer'
                  : ''
              }`}
            >
              <div
                className={`relative overflow-hidden border border-[rgba(227,182,91,0.35)] bg-[#241810] ${
                  shape === 'circle' ? 'aspect-square rounded-full' : `aspect-[4/3] ${shapeClass}`
                }`}
              >
                <img
                  src={photo.src}
                  alt={photo.caption || 'Homestay photo'}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              </div>

              {(photo.caption || isEditingActive) && (
                <InlineEditField
                  value={photo.caption || ''}
                  allowEmpty
                  label="Edit caption"
                  onSave={(val) => updateExtra(photo.id, { caption: val })}
                >
                  <p className="text-xs font-medium text-[#F5EBDD] leading-snug">
                    {photo.caption || 'Add caption'}
                  </p>
                </InlineEditField>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
