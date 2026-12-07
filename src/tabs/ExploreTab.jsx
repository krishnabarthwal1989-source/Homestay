import { Check } from 'lucide-react';
import { useSite } from '../context/SiteContext.jsx';
import homestayConfig from '../data/homestayConfig.js';
import { getEffectiveRoomPrice, formatInr } from '../utils/pricingEngine.js';
import Card from '../components/Card.jsx';
import InlineEditField from '../components/InlineEditField.jsx';
import EditableSectionWrapper from '../components/EditableSectionWrapper.jsx';
import CustomSectionsBlock from '../components/CustomSectionsBlock.jsx';
import EditableIcon from '../components/EditableIcon.jsx';
import PhotoSlot from '../components/PhotoSlot.jsx';
import SectionPhotosBlock from '../components/SectionPhotosBlock.jsx';
import { EditableItemFrame } from '../components/SectionEditorControls.jsx';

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

export default function ExploreTab() {
  const {
    content,
    quizAnswers,
    updateDraft,
    updateLocalized,
    updateUiCopy,
    setActiveTab,
    t,
  } = useSite();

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

  const handleLayoutEdit = (idx, field, val) => {
    updateLocalized((target) => {
      const list = (target.layout || []).map((item, i) => {
        if (i !== idx) return item;
        const base =
          typeof item === 'string' ? { id: `lay-${i}`, title: item, detail: item } : { ...item };
        base[field] = val;
        return base;
      });
      return { ...target, layout: list };
    });
  };

  const handleLayoutDelete = (idx) => {
    updateDraft((draft) => ({
      ...draft,
      layout: (draft.layout || []).filter((_, i) => i !== idx),
    }));
  };

  const handleHighlightEdit = (idx, val) => {
    updateLocalized((target) => {
      const list = [...(target.highlights || [])];
      list[idx] = val;
      return { ...target, highlights: list };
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
  const order = rawOrder.filter((k) => k !== 'atmosphere' && k !== 'custom');

  const sections = {
    recommended: {
      render: () =>
        recommendedRoom ? (
          <section aria-labelledby="recommended-room-heading">
            <EditableItemFrame
              id="explore-recommended"
              kind="card"
              label={recommendedRoom.label}
              tab="explore"
              sectionKey="recommended"
              clipboardPayload={{
                kind: 'text',
                title: recommendedRoom.label,
                body: (recommendedRoom.features || []).slice(0, 2).join(' · '),
              }}
            >
              <Card className="border-[#D9BF93] h-full">
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                  <div className="space-y-2 flex-1 min-w-0">
                    <div className="text-xs font-semibold text-[#8B5E34] tracking-normal flex flex-wrap items-center gap-1">
                      <InlineEditField
                        value={ui.recommendedKicker || 'Recommended for you'}
                        label="Edit recommended label"
                        onSave={(val) => updateUiCopy('recommendedKicker', val)}
                      >
                        <span>{ui.recommendedKicker || 'Recommended for you'}</span>
                      </InlineEditField>
                    </div>
                    <h2
                      id="recommended-room-heading"
                      className="text-xl sm:text-2xl font-semibold text-[#3A2817]"
                    >
                      {recommendedRoom.label}
                    </h2>
                    <ul className="space-y-1.5 pt-1">
                      {(recommendedRoom.features || []).slice(0, 2).map((feat, fIdx) => (
                        <li
                          key={`rec-feat-${fIdx}`}
                          className="flex items-start gap-2 text-sm text-[#6B5136]"
                        >
                          <Check className="h-4 w-4 text-[#8B5E34] shrink-0 mt-0.5" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="sm:text-right flex sm:flex-col items-baseline sm:items-end justify-between gap-2 pt-3 sm:pt-0 border-t sm:border-t-0 border-[#D9BF93]/75">
                    <div>
                      {recommendedRate?.isAdjusted && (
                        <span className="text-xs text-[#6B5136] line-through mr-1.5 tabular-nums">
                          ₹{formatInr(recommendedRate.basePrice)}
                        </span>
                      )}
                      <span className="text-2xl sm:text-3xl font-semibold text-[#8B5E34] tabular-nums">
                        ₹{formatInr(recommendedRate?.effectivePrice ?? recommendedRoom.price)}
                      </span>
                      <span className="text-xs text-[#6B5136] ml-1">{t.labels.perNight}</span>
                    </div>
                    <InlineEditField
                      value={ui.recommendedCta || t.tabs.rates}
                      label="Edit button text"
                      onSave={(val) => updateUiCopy('recommendedCta', val)}
                    >
                      <button
                        type="button"
                        onClick={() => setActiveTab('rates')}
                        className="min-h-[44px] px-4 py-2 rounded-xl bg-[#8B5E34] text-[#FBF4E6] text-sm font-semibold hover:bg-[#734C28] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                      >
                        {ui.recommendedCta || t.tabs.rates}
                      </button>
                    </InlineEditField>
                  </div>
                </div>
              </Card>
            </EditableItemFrame>
          </section>
        ) : null,
    },

    layout: {
      render: () => (
        <section aria-labelledby="property-layout-heading" className="space-y-4">
          <InlineEditField
            value={ui.propertyLayoutHeading || 'Property Layout'}
            label="Edit Property Layout heading"
            onSave={(val) => updateUiCopy('propertyLayoutHeading', val)}
          >
            <h2
              id="property-layout-heading"
              className="hjh-sky-heading text-xl sm:text-2xl font-semibold text-[#2C241B]"
            >
              {ui.propertyLayoutHeading || 'Property Layout'}
            </h2>
          </InlineEditField>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {(content.layout || []).map((item, idx) => {
              const title = typeof item === 'string' ? item : item.title;
              const detail = typeof item === 'string' ? item : item.detail;
              const defaultIcon = LAYOUT_DEFAULT_ICONS[idx % LAYOUT_DEFAULT_ICONS.length];
              return (
                <EditableItemFrame
                  key={item.id || idx}
                  id={`explore-layout-card-${idx}`}
                  kind="iconCard"
                  label={title}
                  tab="explore"
                  sectionKey="layout"
                  clipboardPayload={{
                    kind: 'iconCard',
                    icon: defaultIcon,
                    title,
                    body: detail,
                  }}
                  onDelete={() => handleLayoutDelete(idx)}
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
                      <span className="text-xs font-semibold text-[#8B5E34] tabular-nums">
                        0{idx + 1}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0 space-y-1.5">
                      <InlineEditField
                        value={title}
                        label={`Edit layout title ${idx + 1}`}
                        onSave={(val) => handleLayoutEdit(idx, 'title', val)}
                        className="w-full"
                      >
                        <h3 className="text-base font-semibold text-[#3A2817] font-sans">
                          {title}
                        </h3>
                      </InlineEditField>
                      <InlineEditField
                        value={detail}
                        multiline
                        label={`Edit layout detail ${idx + 1}`}
                        onSave={(val) => handleLayoutEdit(idx, 'detail', val)}
                        className="w-full"
                      >
                        <p className="text-sm text-[#6B5136] leading-relaxed">{detail}</p>
                      </InlineEditField>
                    </div>
                  </Card>
                </EditableItemFrame>
              );
            })}
          </div>
        </section>
      ),
    },

    highlights: {
      render: () => (
        <section aria-labelledby="highlights-heading" className="space-y-4">
          <InlineEditField
            value={ui.highlightsHeading || 'Highlights'}
            label="Edit Highlights heading"
            onSave={(val) => updateUiCopy('highlightsHeading', val)}
          >
            <h2
              id="highlights-heading"
              className="hjh-sky-heading text-xl sm:text-2xl font-semibold text-[#2C241B]"
            >
              {ui.highlightsHeading || 'Highlights'}
            </h2>
          </InlineEditField>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {(content.highlights || []).map((highlight, idx) => {
              const iconName = HIGHLIGHT_DEFAULT_ICONS[idx % HIGHLIGHT_DEFAULT_ICONS.length];
              return (
                <EditableItemFrame
                  key={`highlight-${idx}`}
                  id={`explore-highlight-${idx}`}
                  kind="iconCard"
                  label={highlight}
                  tab="explore"
                  sectionKey="highlights"
                  clipboardPayload={{
                    kind: 'iconCard',
                    icon: iconName,
                    title: highlight,
                    body: '',
                  }}
                  onDelete={() => handleHighlightDelete(idx)}
                >
                  <div className="rounded-2xl border border-white/75 bg-[#FCFDF9]/80 backdrop-blur-md shadow-[0_6px_20px_rgba(32,54,44,0.08)] hover:border-[#B6D4BC] hover:bg-[#FCFDF9]/88 hover:shadow-[0_8px_24px_rgba(32,54,44,0.12)] transition-all p-4 flex items-center gap-3 h-full">
                    <EditableIcon
                      id={`highlight-${idx}`}
                      defaultIcon={iconName}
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
                        <span className="text-sm font-medium text-[#3A2817] leading-snug block">
                          {highlight}
                        </span>
                      </InlineEditField>
                    </div>
                  </div>
                </EditableItemFrame>
              );
            })}
          </div>
        </section>
      ),
    },

    photos: {
      render: () => (
        <section aria-labelledby="photos-heading" className="space-y-4">
          <InlineEditField
            value={ui.photosHeading || t.labels.ownerPhotosHeading}
            label="Edit photos section heading"
            onSave={(val) => updateUiCopy('photosHeading', val)}
          >
            <h2
              id="photos-heading"
              className="hjh-sky-heading text-xl sm:text-2xl font-semibold text-[#2C241B]"
            >
              {ui.photosHeading || t.labels.ownerPhotosHeading}
            </h2>
          </InlineEditField>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {(content.photoPlaceholders || []).map((slot, sIdx) => (
              <PhotoSlot
                key={slot.key || sIdx}
                slot={slot.key}
                label={slot.label}
                tab="explore"
                sectionKey="photos"
              />
            ))}
          </div>

          <SectionPhotosBlock tab="explore" />
          <CustomSectionsBlock tab="explore" />
        </section>
      ),
    },
  };

  return (
    <div className="space-y-8">
      {/* Hero Heading */}
      <section className="space-y-2.5">
        <InlineEditField
          value={content.name}
          label="Edit homestay name"
          onSave={(val) => updateLocalized((target) => ({ ...target, name: val }))}
        >
          <h1 className="hjh-sky-heading text-3xl sm:text-4xl font-semibold tracking-tight text-[#2C241B]">
            {content.name}
          </h1>
        </InlineEditField>

        <div className="hjh-sky-heading flex flex-wrap items-center gap-x-2 gap-y-1 text-sm sm:text-base font-semibold text-[#6F4824]">
          <span>{t.labels.hostedBy}</span>
          <InlineEditField
            value={content.host}
            label="Edit host name"
            onSave={(val) => updateLocalized((target) => ({ ...target, host: val }))}
          >
            <span>{content.host}</span>
          </InlineEditField>
        </div>

        <p className="hjh-sky-heading text-sm sm:text-base font-medium text-[#3A3026] flex flex-wrap items-center gap-x-2 gap-y-1">
          {taglineParts.map((part, idx) => (
            <span key={`${part}-${idx}`} className="inline-flex items-center gap-2">
              {idx > 0 && <span aria-hidden="true" className="text-[#8B5E34]/75">·</span>}
              <span>{part}</span>
            </span>
          ))}
        </p>
      </section>

      {order.map((secKey, idx) => {
        const entry = sections[secKey];
        if (!entry) return null;
        const rendered = entry.render();
        if (!rendered) return null;
        return (
          <EditableSectionWrapper
            key={secKey}
            tab="explore"
            sectionKey={secKey}
            showTopPaste={idx === 0}
          >
            {rendered}
          </EditableSectionWrapper>
        );
      })}
    </div>
  );
}
