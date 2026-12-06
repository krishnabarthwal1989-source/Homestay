import { Plus, Check } from 'lucide-react';
import { useSite } from '../context/SiteContext.jsx';
import { useAdmin } from '../context/AdminContext.jsx';
import homestayConfig from '../data/homestayConfig.js';
import { getEffectiveRoomPrice, formatInr } from '../utils/pricingEngine.js';
import Card from '../components/Card.jsx';
import InlineEditField, { ItemActionButtons } from '../components/InlineEditField.jsx';
import EditableSectionWrapper from '../components/EditableSectionWrapper.jsx';
import CustomSectionsBlock from '../components/CustomSectionsBlock.jsx';
import VisualEditable from '../components/VisualEditable.jsx';
import EditableIcon from '../components/EditableIcon.jsx';
import PhotoSlot from '../components/PhotoSlot.jsx';
import SectionPhotosBlock from '../components/SectionPhotosBlock.jsx';
import { FeatureChips } from '../components/AdminPanel.jsx';

const LAYOUT_DEFAULT_ICONS = ['Store', 'BedDouble', 'Home', 'DoorOpen'];
const HIGHLIGHT_DEFAULT_ICONS = [
  'Car',
  'ParkingSquare',
  'Footprints',
  'Wind',
  'VolumeX',
  'Sun',
  'BatteryCharging',
];

function reorderList(list, index, direction) {
  const target = index + direction;
  if (target < 0 || target >= list.length) return list;
  const copy = [...list];
  const temp = copy[index];
  copy[index] = copy[target];
  copy[target] = temp;
  return copy;
}

export default function ExploreTab() {
  const {
    content,
    quizAnswers,
    isEditingActive,
    updateDraft,
    updateUiCopy,
    moveSection,
    setActiveTab,
    t,
  } = useSite();
  const { openPanel } = useAdmin();

  const ui = content.uiCopy || homestayConfig.uiCopy;

  const preferSingleKitchen =
    (quizAnswers?.travellers === 'Solo' || quizAnswers?.travellers === 'Couple') &&
    quizAnswers?.priority === 'Private Kitchen';

  const doubleRoom =
    content.rooms?.find((room) => room.type === 'double') || content.rooms?.[0];
  const singleRoom =
    content.rooms?.find((room) => room.type === 'single') || content.rooms?.[1];

  const recommendedRoom = preferSingleKitchen ? singleRoom || doubleRoom : doubleRoom;
  const recommendedRate = recommendedRoom
    ? getEffectiveRoomPrice(recommendedRoom, content, quizAnswers)
    : null;

  const taglineParts = [
    content.highlights?.[0],
    content.address,
    content.guestCare?.[0],
  ].filter(Boolean);

  // Layout item CRUD
  const handleLayoutEdit = (idx, field, val) => {
    updateDraft((draft) => {
      const list = (draft.layout || []).map((item, i) => {
        if (i !== idx) return item;
        const base = typeof item === 'string' ? { id: `lay-${i}`, title: item, detail: item } : { ...item };
        base[field] = val;
        return base;
      });
      return { ...draft, layout: list };
    });
  };

  const handleLayoutAdd = () => {
    updateDraft((draft) => ({
      ...draft,
      layout: [
        ...(draft.layout || []),
        {
          id: `layout-${Date.now()}`,
          title: 'New Property Area',
          detail: 'Add area details here.',
        },
      ],
    }));
  };

  const handleLayoutMove = (idx, dir) => {
    updateDraft((draft) => ({ ...draft, layout: reorderList(draft.layout || [], idx, dir) }));
  };

  const handleLayoutDuplicate = (idx) => {
    updateDraft((draft) => {
      const list = [...(draft.layout || [])];
      const item = list[idx];
      if (!item) return draft;
      const copy =
        typeof item === 'string'
          ? `${item} (Copy)`
          : { ...item, id: `layout-${Date.now()}`, title: `${item.title} (Copy)` };
      list.splice(idx + 1, 0, copy);
      return { ...draft, layout: list };
    });
  };

  const handleLayoutDelete = (idx) => {
    updateDraft((draft) => ({
      ...draft,
      layout: (draft.layout || []).filter((_, i) => i !== idx),
    }));
  };

  // Highlight CRUD
  const handleHighlightEdit = (idx, val) => {
    updateDraft((draft) => {
      const list = [...(draft.highlights || [])];
      list[idx] = val;
      return { ...draft, highlights: list };
    });
  };

  const handleHighlightAdd = () => {
    updateDraft((draft) => ({
      ...draft,
      highlights: [...(draft.highlights || []), 'New property highlight'],
    }));
  };

  const handleHighlightMove = (idx, dir) => {
    updateDraft((draft) => ({
      ...draft,
      highlights: reorderList(draft.highlights || [], idx, dir),
    }));
  };

  const handleHighlightDuplicate = (idx) => {
    updateDraft((draft) => {
      const list = [...(draft.highlights || [])];
      list.splice(idx + 1, 0, `${list[idx]} (Copy)`);
      return { ...draft, highlights: list };
    });
  };

  const handleHighlightDelete = (idx) => {
    updateDraft((draft) => ({
      ...draft,
      highlights: (draft.highlights || []).filter((_, i) => i !== idx),
    }));
  };

  const rawOrder = Array.isArray(content.sectionOrder?.explore)
    ? content.sectionOrder.explore
    : homestayConfig.sectionOrder.explore;
  const order = rawOrder.filter((k) => k !== 'atmosphere');

  const sections = {
    recommended: {
      label: 'Recommended Room Card',
      render: () =>
        recommendedRoom ? (
          <VisualEditable id="explore-recommended" label="Recommended Card">
            <section aria-labelledby="recommended-room-heading">
              <Card className="border-[#1E4620]/30">
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                  <div className="space-y-2 flex-1 min-w-0">
                    <div className="text-xs font-semibold text-[#1E4620] tracking-normal flex flex-wrap items-center gap-1">
                      <InlineEditField
                        value={ui.recommendedKicker || 'Recommended for you'}
                        label="Edit recommended label"
                        onSave={(val) => updateUiCopy('recommendedKicker', val)}
                      >
                        <span>{ui.recommendedKicker || 'Recommended for you'}</span>
                      </InlineEditField>
                      {quizAnswers?.travellers && <span>· {quizAnswers.travellers}</span>}
                      {quizAnswers?.priority && <span>· {quizAnswers.priority}</span>}
                    </div>
                    <h2
                      id="recommended-room-heading"
                      className="text-xl sm:text-2xl font-semibold text-[#1F2937]"
                    >
                      {recommendedRoom.label}
                    </h2>
                    <ul className="space-y-1.5 pt-1">
                      {(recommendedRoom.features || []).slice(0, 2).map((feat, fIdx) => (
                        <li
                          key={`rec-feat-${fIdx}`}
                          className="flex items-start gap-2 text-sm text-[#52606D]"
                        >
                          <Check className="h-4 w-4 text-[#1E4620] shrink-0 mt-0.5" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="sm:text-right flex sm:flex-col items-baseline sm:items-end justify-between gap-2 pt-3 sm:pt-0 border-t sm:border-t-0 border-[#E6E3DC]">
                    <div>
                      {recommendedRate?.isAdjusted && (
                        <span className="text-xs text-[#52606D] line-through mr-1.5 tabular-nums">
                          ₹{formatInr(recommendedRate.basePrice)}
                        </span>
                      )}
                      <span className="text-2xl sm:text-3xl font-semibold text-[#1E4620] tabular-nums">
                        ₹{formatInr(recommendedRate?.effectivePrice ?? recommendedRoom.price)}
                      </span>
                      <span className="text-xs text-[#52606D] ml-1">{t.labels.perNight}</span>
                    </div>
                    <VisualEditable id="explore-rates-btn" label="Rates Button" inline>
                      <InlineEditField
                        value={ui.recommendedCta || t.tabs.rates}
                        label="Edit button text"
                        onSave={(val) => updateUiCopy('recommendedCta', val)}
                      >
                        <button
                          type="button"
                          onClick={() => setActiveTab('rates')}
                          className="min-h-[40px] px-4 py-2 rounded-xl bg-[#1E4620] text-white text-xs font-medium hover:bg-[#163618] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                        >
                          {ui.recommendedCta || t.tabs.rates}
                        </button>
                      </InlineEditField>
                    </VisualEditable>
                  </div>
                </div>
              </Card>
            </section>
          </VisualEditable>
        ) : null,
    },

    layout: {
      label: 'Property Layout',
      render: () => (
        <VisualEditable id="explore-layout" label="Property Layout Section">
          <section aria-labelledby="property-layout-heading" className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <InlineEditField
                value={ui.propertyLayoutHeading || 'Property Layout'}
                label="Edit Property Layout heading"
                onSave={(val) => updateUiCopy('propertyLayoutHeading', val)}
              >
                <h2
                  id="property-layout-heading"
                  className="text-xl sm:text-2xl font-semibold text-[#1F2937]"
                >
                  {ui.propertyLayoutHeading || 'Property Layout'}
                </h2>
              </InlineEditField>

              {isEditingActive && (
                <button
                  type="button"
                  onClick={handleLayoutAdd}
                  className="min-h-[38px] inline-flex items-center gap-1.5 rounded-xl border border-[#1E4620]/30 bg-[#EDF3ED] px-3 py-1.5 text-xs font-medium text-[#1E4620] hover:bg-[#1E4620] hover:text-white transition-colors cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add Layout Card</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {(content.layout || []).map((item, idx) => {
                const title = typeof item === 'string' ? item : item.title;
                const detail = typeof item === 'string' ? item : item.detail;
                const defaultIcon = LAYOUT_DEFAULT_ICONS[idx % LAYOUT_DEFAULT_ICONS.length];
                return (
                  <VisualEditable
                    key={item.id || idx}
                    id={`explore-layout-card-${idx}`}
                    label={`Layout Card ${idx + 1}`}
                  >
                    <Card className="flex items-start gap-4 h-full">
                      <div className="flex flex-col items-center gap-1.5 shrink-0">
                        <EditableIcon
                          id={`layout-${idx}`}
                          defaultIcon={defaultIcon}
                          defaultSize={20}
                          defaultBoxWidth={40}
                          defaultBoxHeight={40}
                        />
                        <span className="text-xs font-semibold text-[#1E4620] tabular-nums">
                          0{idx + 1}
                        </span>
                      </div>
                      <div className="flex-1 min-w-0 space-y-1.5">
                        <div className="flex items-start justify-between gap-2">
                          <InlineEditField
                            value={title}
                            label={`Edit layout title ${idx + 1}`}
                            onSave={(val) => handleLayoutEdit(idx, 'title', val)}
                            className="w-full"
                          >
                            <h3 className="text-base font-semibold text-[#1F2937] font-sans">
                              {title}
                            </h3>
                          </InlineEditField>
                          <ItemActionButtons
                            disableUp={idx === 0}
                            disableDown={idx === (content.layout || []).length - 1}
                            onMoveUp={() => handleLayoutMove(idx, -1)}
                            onMoveDown={() => handleLayoutMove(idx, 1)}
                            onDuplicate={() => handleLayoutDuplicate(idx)}
                            onDelete={() => handleLayoutDelete(idx)}
                          />
                        </div>
                        <InlineEditField
                          value={detail}
                          multiline
                          label={`Edit layout detail ${idx + 1}`}
                          onSave={(val) => handleLayoutEdit(idx, 'detail', val)}
                          className="w-full"
                        >
                          <p className="text-sm text-[#52606D] leading-relaxed">{detail}</p>
                        </InlineEditField>
                      </div>
                    </Card>
                  </VisualEditable>
                );
              })}
            </div>
          </section>
        </VisualEditable>
      ),
    },

    highlights: {
      label: 'Highlights & Features',
      render: () => (
        <VisualEditable id="explore-highlights" label="Highlights Section">
          <section aria-labelledby="highlights-heading" className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <InlineEditField
                value={ui.highlightsHeading || 'Highlights'}
                label="Edit Highlights heading"
                onSave={(val) => updateUiCopy('highlightsHeading', val)}
              >
                <h2
                  id="highlights-heading"
                  className="text-xl sm:text-2xl font-semibold text-[#1F2937]"
                >
                  {ui.highlightsHeading || 'Highlights'}
                </h2>
              </InlineEditField>

              {isEditingActive && (
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleHighlightAdd}
                    className="min-h-[38px] inline-flex items-center gap-1.5 rounded-xl border border-[#1E4620]/30 bg-[#EDF3ED] px-3 py-1.5 text-xs font-medium text-[#1E4620] hover:bg-[#1E4620] hover:text-white transition-colors cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add Highlight</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => openPanel('icons')}
                    className="min-h-[38px] inline-flex items-center gap-1.5 rounded-xl border border-[#1E4620]/30 bg-[#FFFFFF] px-3 py-1.5 text-xs font-medium text-[#1E4620] hover:bg-[#EDF3ED] transition-colors cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Icons &amp; Custom Features</span>
                  </button>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {(content.highlights || []).map((highlight, idx) => (
                <VisualEditable
                  key={`highlight-${idx}`}
                  id={`explore-highlight-${idx}`}
                  label={`Highlight ${idx + 1}`}
                >
                  <div className="rounded-2xl border border-[#FFFFFF]/75 ring-1 ring-[#E6E3DC]/80 bg-[#FFFFFF]/86 backdrop-blur-md shadow-[0_4px_20px_rgba(20,46,28,0.07)] p-4 flex items-center gap-3 h-full">
                    <EditableIcon
                      id={`highlight-${idx}`}
                      defaultIcon={HIGHLIGHT_DEFAULT_ICONS[idx % HIGHLIGHT_DEFAULT_ICONS.length]}
                      defaultSize={16}
                      defaultBoxWidth={36}
                      defaultBoxHeight={36}
                    />
                    <div className="flex-1 min-w-0">
                      <InlineEditField
                        value={highlight}
                        label={`Edit highlight ${idx + 1}`}
                        onSave={(val) => handleHighlightEdit(idx, val)}
                        className="w-full"
                      >
                        <span className="text-sm font-medium text-[#1F2937] leading-snug block">
                          {highlight}
                        </span>
                      </InlineEditField>
                    </div>
                    <ItemActionButtons
                      disableUp={idx === 0}
                      disableDown={idx === (content.highlights || []).length - 1}
                      onMoveUp={() => handleHighlightMove(idx, -1)}
                      onMoveDown={() => handleHighlightMove(idx, 1)}
                      onDuplicate={() => handleHighlightDuplicate(idx)}
                      onDelete={() => handleHighlightDelete(idx)}
                    />
                  </div>
                </VisualEditable>
              ))}
            </div>

            <FeatureChips />
          </section>
        </VisualEditable>
      ),
    },

    photos: {
      label: 'Owner Photo Slots & Gallery',
      render: () => (
        <VisualEditable id="explore-photos" label="Photos Section">
          <section aria-labelledby="photos-heading" className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <InlineEditField
                value={ui.photosHeading || t.labels.ownerPhotosHeading}
                label="Edit photos section heading"
                onSave={(val) => updateUiCopy('photosHeading', val)}
              >
                <h2
                  id="photos-heading"
                  className="text-xl sm:text-2xl font-semibold text-[#1F2937]"
                >
                  {ui.photosHeading || t.labels.ownerPhotosHeading}
                </h2>
              </InlineEditField>

              {isEditingActive && (
                <button
                  type="button"
                  onClick={() => openPanel('photos')}
                  className="min-h-[38px] inline-flex items-center gap-1.5 rounded-xl border border-[#1E4620]/30 bg-[#EDF3ED] px-3.5 py-1.5 text-xs font-medium text-[#1E4620] hover:bg-[#1E4620] hover:text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Plus className="h-4 w-4" />
                  <span>Manage &amp; Crop Photos</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {(content.photoPlaceholders || []).map((slot, sIdx) => (
                <VisualEditable
                  key={slot.key || sIdx}
                  id={`explore-photo-slot-${slot.key || sIdx}`}
                  label={String(slot.label || 'Photo').replace(/^\[Owner Photo:\s*|\]$/g, '')}
                >
                  <div className="space-y-1">
                    <PhotoSlot slot={slot.key} label={slot.label} />
                    {isEditingActive && (
                      <InlineEditField
                        value={slot.label}
                        label={`Edit placeholder label for ${slot.key}`}
                        onSave={(val) => {
                          updateDraft((draft) => {
                            const next = (draft.photoPlaceholders || []).map((p, i) =>
                              i === sIdx ? { ...p, label: val } : p
                            );
                            return { ...draft, photoPlaceholders: next };
                          });
                        }}
                      >
                        <span className="text-[11px] text-[#52606D] truncate block">
                          Slot label: {slot.label}
                        </span>
                      </InlineEditField>
                    )}
                  </div>
                </VisualEditable>
              ))}
            </div>

            <SectionPhotosBlock tab="explore" />
          </section>
        </VisualEditable>
      ),
    },

    custom: {
      label: 'Custom Sections',
      render: () => <CustomSectionsBlock tab="explore" />,
    },
  };

  return (
    <div className="space-y-8">
      {/* Hero Heading */}
      <VisualEditable id="explore-hero" label="Hero Heading">
        <section className="space-y-2.5">
          <InlineEditField
            value={content.name}
            label="Edit homestay name"
            onSave={(val) => updateDraft((draft) => ({ ...draft, name: val }))}
          >
            <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-[#1F2937]">
              {content.name}
            </h1>
          </InlineEditField>
          <p className="text-sm sm:text-base text-[#52606D] flex flex-wrap items-center gap-x-2 gap-y-1">
            {taglineParts.map((part, idx) => (
              <span key={`${part}-${idx}`} className="inline-flex items-center gap-2">
                {idx > 0 && <span aria-hidden="true">·</span>}
                <span>{part}</span>
              </span>
            ))}
          </p>
        </section>
      </VisualEditable>

      {order.map((secKey, idx) => {
        const entry = sections[secKey];
        if (!entry) return null;
        const rendered = entry.render();
        if (!rendered) return null;
        return (
          <EditableSectionWrapper
            key={secKey}
            label={entry.label}
            canMoveUp={idx > 0}
            canMoveDown={idx < order.length - 1}
            onMoveUp={() => moveSection('explore', secKey, -1)}
            onMoveDown={() => moveSection('explore', secKey, 1)}
          >
            {rendered}
          </EditableSectionWrapper>
        );
      })}
    </div>
  );
}
