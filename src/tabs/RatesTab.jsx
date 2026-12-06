import { Check, Plus, Tag, SlidersHorizontal, RefreshCw, Loader2 } from 'lucide-react';
import { useSite } from '../context/SiteContext.jsx';
import { useAdmin } from '../context/AdminContext.jsx';
import homestayConfig from '../data/homestayConfig.js';
import {
  formatInr,
  getEffectiveRoomPrice,
  getEffectiveMealPrice,
  getActivePublicOffers,
} from '../utils/pricingEngine.js';
import Card from '../components/Card.jsx';
import InlineEditField, { ItemActionButtons } from '../components/InlineEditField.jsx';
import EditableSectionWrapper from '../components/EditableSectionWrapper.jsx';
import CustomSectionsBlock from '../components/CustomSectionsBlock.jsx';
import VisualEditable from '../components/VisualEditable.jsx';
import EditableIcon from '../components/EditableIcon.jsx';
import SectionPhotosBlock from '../components/SectionPhotosBlock.jsx';

function reorderList(list, index, direction) {
  const target = index + direction;
  if (target < 0 || target >= list.length) return list;
  const copy = [...list];
  const temp = copy[index];
  copy[index] = copy[target];
  copy[target] = temp;
  return copy;
}

export default function RatesTab() {
  const {
    content,
    quizAnswers,
    isEditingActive,
    updateDraft,
    updateUiCopy,
    moveSection,
    loading,
    error,
    retrySync,
    t,
  } = useSite();
  const { openPanel } = useAdmin();

  const safeContent = content || homestayConfig;
  const ui = safeContent.uiCopy || homestayConfig.uiCopy;
  const rooms = Array.isArray(safeContent.rooms) && safeContent.rooms.length > 0
    ? safeContent.rooms
    : homestayConfig.rooms;
  const mealPricing = getEffectiveMealPrice(safeContent);
  const activeOffers = getActivePublicOffers(safeContent);

  const updateRoom = (roomIndex, updater) => {
    updateDraft((draft) => {
      const rooms = Array.isArray(draft.rooms) ? draft.rooms.map((r) => ({ ...r })) : [];
      if (rooms[roomIndex]) {
        rooms[roomIndex] = updater(rooms[roomIndex]);
      }
      return { ...draft, rooms };
    });
  };

  const handleAddRoom = () => {
    updateDraft((draft) => ({
      ...draft,
      rooms: [
        ...(draft.rooms || []),
        {
          type: `room-${Date.now()}`,
          label: 'New Room Option',
          count: 1,
          price: 1500,
          description: 'Add room description here.',
          features: ['Room feature'],
        },
      ],
    }));
  };

  const handleDuplicateRoom = (idx) => {
    updateDraft((draft) => {
      const rooms = [...(draft.rooms || [])];
      const src = rooms[idx];
      if (!src) return draft;
      rooms.splice(idx + 1, 0, {
        ...src,
        type: `${src.type || 'room'}-${Date.now()}`,
        label: `${src.label} (Copy)`,
        features: [...(src.features || [])],
      });
      return { ...draft, rooms };
    });
  };

  const handleDeleteRoom = (idx) => {
    updateDraft((draft) => ({
      ...draft,
      rooms: (draft.rooms || []).filter((_, i) => i !== idx),
    }));
  };

  const handleMoveRoom = (idx, dir) => {
    updateDraft((draft) => ({
      ...draft,
      rooms: reorderList(draft.rooms || [], idx, dir),
    }));
  };

  const order =
    Array.isArray(safeContent.sectionOrder?.rates) && safeContent.sectionOrder.rates.length > 0
      ? safeContent.sectionOrder.rates
      : homestayConfig.sectionOrder.rates;

  const sections = {
    rooms: {
      label: 'Room Tariff Cards',
      render: () => (
        <section aria-label="Room tariff cards" className="space-y-4">
          {isEditingActive && (
            <div className="flex flex-wrap items-center justify-end gap-2">
              <button
                type="button"
                onClick={handleAddRoom}
                className="min-h-[38px] inline-flex items-center gap-1.5 rounded-xl border border-[#1E4620]/30 bg-[#EDF3ED] px-3 py-1.5 text-xs font-medium text-[#1E4620] hover:bg-[#1E4620] hover:text-white transition-colors cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Room Card</span>
              </button>
              <button
                type="button"
                onClick={() => openPanel('pricing')}
                className="min-h-[38px] inline-flex items-center gap-1.5 rounded-xl bg-[#1E4620] px-3.5 py-1.5 text-xs font-medium text-white hover:bg-[#163618] transition-colors cursor-pointer"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                <span>Manage Dynamic Pricing</span>
              </button>
            </div>
          )}

          {/* Active seasonal / weekend / group / multi-day offers notice for visitors */}
          {activeOffers.length > 0 && (
            <Card tint className="space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#1E4620]">
                <Tag className="h-3.5 w-3.5 shrink-0" />
                <span>Currently Active Pricing &amp; Discounts</span>
              </div>
              <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#1F2937]">
                {activeOffers.map((offer, oIdx) => (
                  <span key={`${offer.title}-${oIdx}`}>
                    <strong>{offer.title}:</strong> {offer.detail}
                  </span>
                ))}
              </div>
            </Card>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {rooms.map((room, idx) => {
              if (!room || typeof room !== 'object') return null;
              const rate = getEffectiveRoomPrice(room, safeContent, quizAnswers);
              const safeLabel = room.label || `Room ${idx + 1}`;
              const safeCount = Number.isFinite(Number(room.count)) ? Number(room.count) : 1;
              const safeFeatures = Array.isArray(room.features) ? room.features : [];
              return (
                <VisualEditable
                  key={room.type || `room-${idx}`}
                  id={`rates-room-card-${room.type || idx}`}
                  label={safeLabel}
                >
                  <Card className="flex flex-col justify-between gap-5 h-full">
                    <div className="space-y-4">
                      <div className="flex items-start justify-between gap-2">
                        <div className="space-y-1 flex-1 min-w-0">
                          <InlineEditField
                            value={safeCount}
                            type="number"
                            label={`Edit room count for ${safeLabel}`}
                            onSave={(val) => updateRoom(idx, (r) => ({ ...r, count: Number(val) }))}
                          >
                            <p className="text-xs font-medium text-[#52606D] tabular-nums">
                              {safeCount} {t?.labels?.roomsAvailable || 'rooms'}
                            </p>
                          </InlineEditField>
                          <InlineEditField
                            value={safeLabel}
                            label={`Edit room name ${idx + 1}`}
                            onSave={(val) => updateRoom(idx, (r) => ({ ...r, label: val }))}
                            className="w-full"
                          >
                            <h2 className="text-xl font-semibold text-[#1F2937]">{safeLabel}</h2>
                          </InlineEditField>
                        </div>

                        <ItemActionButtons
                          disableUp={idx === 0}
                          disableDown={idx === rooms.length - 1}
                          onMoveUp={() => handleMoveRoom(idx, -1)}
                          onMoveDown={() => handleMoveRoom(idx, 1)}
                          onDuplicate={() => handleDuplicateRoom(idx)}
                          onDelete={() => handleDeleteRoom(idx)}
                        />
                      </div>

                      {/* Large Pine Green Dynamic Price with Base Price Inline Edit */}
                      <div className="space-y-1">
                        <div className="flex items-baseline gap-1.5 flex-wrap">
                          {rate.isAdjusted && (
                            <span className="text-base text-[#52606D] line-through tabular-nums">
                              ₹{formatInr(rate.basePrice)}
                            </span>
                          )}
                          <InlineEditField
                            value={room.price ?? 0}
                            type="number"
                            label={`Edit base rate for ${safeLabel}`}
                            onSave={(val) =>
                              updateRoom(idx, (r) => ({ ...r, price: Number(val) }))
                            }
                          >
                            <span className="text-3xl sm:text-4xl font-semibold text-[#1E4620] tabular-nums">
                              ₹{formatInr(rate.effectivePrice)}
                            </span>
                          </InlineEditField>
                          <span className="text-sm text-[#52606D]">
                            {t?.labels?.perNight || '/ night'}
                          </span>
                        </div>
                        {Array.isArray(rate.appliedLabels) && rate.appliedLabels.length > 0 && (
                          <p className="text-xs font-medium text-[#1E4620]">
                            Applied: {rate.appliedLabels.join(' · ')}
                          </p>
                        )}
                      </div>

                      {/* Room Description */}
                      <div className="text-sm text-[#52606D] leading-relaxed">
                        <InlineEditField
                          value={room.description || ''}
                          multiline
                          allowEmpty
                          label={`Edit description for ${safeLabel}`}
                          onSave={(val) => updateRoom(idx, (r) => ({ ...r, description: val }))}
                          className="w-full"
                        >
                          <p>{room.description || ''}</p>
                        </InlineEditField>
                      </div>

                      {/* Room Features List */}
                      <ul className="space-y-2 pt-2 border-t border-[#E6E3DC]">
                        {safeFeatures.map((feature, fIdx) => (
                          <li
                            key={`room-${idx}-feat-${fIdx}`}
                            className="flex items-start justify-between gap-2 text-sm text-[#1F2937]"
                          >
                            <div className="flex items-start gap-2.5 flex-1 min-w-0">
                              <Check className="h-4 w-4 text-[#1E4620] shrink-0 mt-0.5" />
                              <InlineEditField
                                value={feature}
                                label={`Edit room feature ${fIdx + 1}`}
                                onSave={(val) =>
                                  updateRoom(idx, (r) => {
                                    const feats = [...(r.features || [])];
                                    feats[fIdx] = val;
                                    return { ...r, features: feats };
                                  })
                                }
                                className="w-full"
                              >
                                <span>{feature}</span>
                              </InlineEditField>
                            </div>
                            <ItemActionButtons
                              disableUp={fIdx === 0}
                              disableDown={fIdx === safeFeatures.length - 1}
                              onMoveUp={() =>
                                updateRoom(idx, (r) => ({
                                  ...r,
                                  features: reorderList(r.features || [], fIdx, -1),
                                }))
                              }
                              onMoveDown={() =>
                                updateRoom(idx, (r) => ({
                                  ...r,
                                  features: reorderList(r.features || [], fIdx, 1),
                                }))
                              }
                              onDelete={() =>
                                updateRoom(idx, (r) => ({
                                  ...r,
                                  features: (r.features || []).filter((_, i) => i !== fIdx),
                                }))
                              }
                            />
                          </li>
                        ))}
                      </ul>

                      {isEditingActive && (
                        <button
                          type="button"
                          onClick={() =>
                            updateRoom(idx, (r) => ({
                              ...r,
                              features: [...(r.features || []), 'New room feature'],
                            }))
                          }
                          className="min-h-[32px] inline-flex items-center gap-1 rounded-lg border border-dashed border-[#1E4620]/40 px-2.5 py-1 text-xs font-medium text-[#1E4620] hover:bg-[#EDF3ED] cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          <span>Add Room Feature</span>
                        </button>
                      )}
                    </div>

                    <div className="pt-3 border-t border-[#E6E3DC]/70">
                      <InlineEditField
                        value={ui.mealsBilledNote || 'Meals & shop billed separately'}
                        label="Edit meals note"
                        onSave={(val) => updateUiCopy('mealsBilledNote', val)}
                      >
                        <p className="text-xs text-[#52606D]">
                          {ui.mealsBilledNote || 'Meals & shop billed separately'}
                        </p>
                      </InlineEditField>
                    </div>
                  </Card>
                </VisualEditable>
              );
            })}
          </div>
        </section>
      ),
    },

    tariffNote: {
      label: 'Tariff Note',
      render: () => (
        <VisualEditable id="rates-tariff-note" label="Tariff Note Card">
          <section aria-label="Tariff note">
            <Card tint className="flex items-start gap-3">
              <EditableIcon
                id="rates-info"
                defaultIcon="Info"
                defaultSize={18}
                defaultBoxWidth={34}
                defaultBoxHeight={34}
                defaultBg="transparent"
              />
              <div className="flex-1 min-w-0">
                <InlineEditField
                  value={safeContent.tariffNote || ''}
                  multiline
                  label="Edit tariff note"
                  onSave={(val) => updateDraft((draft) => ({ ...draft, tariffNote: val }))}
                  className="w-full"
                >
                  <p className="text-sm sm:text-[15px] font-medium text-[#1E4620] leading-relaxed">
                    {safeContent.tariffNote}
                  </p>
                </InlineEditField>
              </div>
            </Card>
          </section>
        </VisualEditable>
      ),
    },

    foodShop: {
      label: 'Food & Shop',
      render: () => (
        <VisualEditable id="rates-food-shop" label="Food & Shop Section">
          <section aria-labelledby="food-shop-heading" className="space-y-4">
            <InlineEditField
              value={ui.foodShopHeading || 'Food & Shop'}
              label="Edit Food & Shop heading"
              onSave={(val) => updateUiCopy('foodShopHeading', val)}
            >
              <h2 id="food-shop-heading" className="text-xl sm:text-2xl font-semibold text-[#1F2937]">
                {ui.foodShopHeading || 'Food & Shop'}
              </h2>
            </InlineEditField>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <VisualEditable id="rates-kitchen-card" label="Home Kitchen Card">
                <Card className="space-y-2.5 h-full">
                  <div className="flex items-center gap-2.5">
                    <EditableIcon
                      id="rates-kitchen"
                      defaultIcon="Utensils"
                      defaultSize={16}
                      defaultBoxWidth={36}
                      defaultBoxHeight={36}
                    />
                    <InlineEditField
                      value={ui.homeKitchenTitle || 'Home Kitchen'}
                      label="Edit Home Kitchen heading"
                      onSave={(val) => updateUiCopy('homeKitchenTitle', val)}
                    >
                      <h3 className="text-base font-semibold text-[#1F2937] font-sans">
                        {ui.homeKitchenTitle || 'Home Kitchen'}
                      </h3>
                    </InlineEditField>
                  </div>
                  <div className="text-sm text-[#52606D] leading-relaxed tabular-nums space-y-1">
                    <div className="flex flex-wrap items-center gap-1">
                      <span>{safeContent.meals?.veg ? '100% pure-vegetarian, home-cooked, ' : ''}from</span>
                      {mealPricing.isAdjusted && (
                        <span className="line-through text-xs">₹{formatInr(mealPricing.basePrice)}</span>
                      )}
                      <InlineEditField
                        value={safeContent.meals?.fromPrice ?? 0}
                        type="number"
                        label="Edit base meal price"
                        onSave={(val) =>
                          updateDraft((draft) => ({
                            ...draft,
                            meals: { ...(draft.meals || {}), fromPrice: Number(val) },
                          }))
                        }
                      >
                        <strong className="text-[#1E4620]">
                          ₹{formatInr(mealPricing.effectivePrice)}/plate
                        </strong>
                      </InlineEditField>
                    </div>
                    <InlineEditField
                      value={safeContent.meals?.note || ''}
                      label="Edit meal note"
                      onSave={(val) =>
                        updateDraft((draft) => ({
                          ...draft,
                          meals: { ...(draft.meals || {}), note: val },
                        }))
                      }
                      className="w-full"
                    >
                      <p>{safeContent.meals?.note}</p>
                    </InlineEditField>
                  </div>
                </Card>
              </VisualEditable>

              <VisualEditable id="rates-shop-card" label="Upstairs Shop Card">
                <Card className="space-y-2.5 h-full">
                  <div className="flex items-center gap-2.5">
                    <EditableIcon
                      id="rates-shop"
                      defaultIcon="Store"
                      defaultSize={16}
                      defaultBoxWidth={36}
                      defaultBoxHeight={36}
                    />
                    <InlineEditField
                      value={ui.upstairsShopTitle || 'Upstairs Shop'}
                      label="Edit Upstairs Shop heading"
                      onSave={(val) => updateUiCopy('upstairsShopTitle', val)}
                    >
                      <h3 className="text-base font-semibold text-[#1F2937] font-sans">
                        {ui.upstairsShopTitle || 'Upstairs Shop'}
                      </h3>
                    </InlineEditField>
                  </div>
                  <InlineEditField
                    value={safeContent.meals?.shopNote || ''}
                    multiline
                    label="Edit shop note"
                    onSave={(val) =>
                      updateDraft((draft) => ({
                        ...draft,
                        meals: { ...(draft.meals || {}), shopNote: val },
                      }))
                    }
                    className="w-full"
                  >
                    <p className="text-sm text-[#52606D] leading-relaxed">
                      {safeContent.meals?.shopNote}
                    </p>
                  </InlineEditField>
                </Card>
              </VisualEditable>
            </div>
          </section>
        </VisualEditable>
      ),
    },

    advanceBanner: {
      label: 'Advance Payment Banner',
      render: () => (
        <VisualEditable id="rates-advance-banner" label="Advance Banner">
          <section aria-label="Advance payment notice">
            <div className="rounded-2xl bg-[#1E4620] text-white px-5 py-5 sm:px-7 sm:py-6 text-center">
              <InlineEditField
                value={safeContent.advanceBanner || ''}
                multiline
                label="Edit advance payment banner"
                onSave={(val) => updateDraft((draft) => ({ ...draft, advanceBanner: val }))}
                className="w-full justify-center"
                buttonClassName="bg-white/15 border-white/30 text-white hover:bg-white hover:text-[#1E4620]"
              >
                <p className="text-sm sm:text-base font-bold leading-relaxed text-white">
                  {safeContent.advanceBanner}
                </p>
              </InlineEditField>
            </div>
          </section>
        </VisualEditable>
      ),
    },

    custom: {
      label: 'Custom Sections & Photos',
      render: () => (
        <div className="space-y-6">
          <SectionPhotosBlock tab="rates" />
          <CustomSectionsBlock tab="rates" />
        </div>
      ),
    },
  };

  return (
    <div className="space-y-8">
      <VisualEditable id="rates-hero" label="Rates Heading">
        <section className="space-y-1.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <InlineEditField
              value={ui.ratesHeading || t?.tabHeadings?.rates || 'Direct Owner Tariff'}
              label="Edit Rates heading"
              onSave={(val) => updateUiCopy('ratesHeading', val)}
            >
              <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-[#1F2937]">
                {ui.ratesHeading || t?.tabHeadings?.rates || 'Direct Owner Tariff'}
              </h1>
            </InlineEditField>

            {loading && (
              <span className="inline-flex items-center gap-1.5 text-xs text-[#52606D]">
                <Loader2 className="h-3.5 w-3.5 animate-spin text-[#1E4620]" />
                <span>Syncing live rates...</span>
              </span>
            )}
          </div>
          <p className="text-sm text-[#52606D]">
            {safeContent.name} · {safeContent.host}
          </p>
        </section>
      </VisualEditable>

      {error && (
        <Card tint className="flex flex-wrap items-center justify-between gap-3 py-3.5">
          <p className="text-xs sm:text-sm text-[#1E4620]">
            Showing saved homestay rates while live updates reconnect.
          </p>
          <button
            type="button"
            onClick={retrySync}
            className="min-h-[36px] inline-flex items-center gap-1.5 rounded-xl bg-[#1E4620] px-3.5 py-1.5 text-xs font-medium text-white hover:bg-[#163618] cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Retry</span>
          </button>
        </Card>
      )}

      {order.map((secKey, idx) => {
        const entry = sections[secKey];
        if (!entry) return null;
        return (
          <EditableSectionWrapper
            key={secKey}
            label={entry.label}
            canMoveUp={idx > 0}
            canMoveDown={idx < order.length - 1}
            onMoveUp={() => moveSection('rates', secKey, -1)}
            onMoveDown={() => moveSection('rates', secKey, 1)}
          >
            {entry.render()}
          </EditableSectionWrapper>
        );
      })}
    </div>
  );
}
