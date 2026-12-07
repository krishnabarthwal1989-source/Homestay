import { Check, Tag, RefreshCw, Loader2 } from 'lucide-react';
import { useSite } from '../context/SiteContext.jsx';
import homestayConfig from '../data/homestayConfig.js';
import {
  formatInr,
  getEffectiveRoomPrice,
  getEffectiveMealPrice,
  getActivePublicOffers,
} from '../utils/pricingEngine.js';
import Card from '../components/Card.jsx';
import InlineEditField from '../components/InlineEditField.jsx';
import EditableSectionWrapper from '../components/EditableSectionWrapper.jsx';
import CustomSectionsBlock from '../components/CustomSectionsBlock.jsx';
import EditableIcon from '../components/EditableIcon.jsx';
import SectionPhotosBlock from '../components/SectionPhotosBlock.jsx';
import { EditableItemFrame } from '../components/SectionEditorControls.jsx';

export default function RatesTab() {
  const {
    content,
    quizAnswers,
    updateDraft,
    updateLocalized,
    updateUiCopy,
    loading,
    error,
    retrySync,
    language,
    t,
  } = useSite();

  const safeContent = content || homestayConfig;
  const ui = safeContent.uiCopy || homestayConfig.uiCopy;
  const rooms =
    Array.isArray(safeContent.rooms) && safeContent.rooms.length > 0
      ? safeContent.rooms
      : homestayConfig.rooms;
  const mealPricing = getEffectiveMealPrice(safeContent);
  const activeOffers = getActivePublicOffers(safeContent);
  const isHi = language === 'hi';

  const updateRoomNumeric = (roomIndex, updater) => {
    updateDraft((draft) => {
      const nextRooms = Array.isArray(draft.rooms) ? draft.rooms.map((r) => ({ ...r })) : [];
      if (nextRooms[roomIndex]) {
        nextRooms[roomIndex] = updater(nextRooms[roomIndex]);
      }
      return { ...draft, rooms: nextRooms };
    });
  };

  const updateRoomText = (roomIndex, updater) => {
    updateLocalized((target) => {
      const nextRooms = Array.isArray(target.rooms) ? target.rooms.map((r) => ({ ...r })) : [];
      if (nextRooms[roomIndex]) {
        nextRooms[roomIndex] = updater(nextRooms[roomIndex]);
      }
      return { ...target, rooms: nextRooms };
    });
  };

  const handleDeleteRoom = (idx) => {
    updateDraft((draft) => ({
      ...draft,
      rooms: (draft.rooms || []).filter((_, i) => i !== idx),
    }));
  };

  const rawOrder =
    Array.isArray(safeContent.sectionOrder?.rates) && safeContent.sectionOrder.rates.length > 0
      ? safeContent.sectionOrder.rates
      : homestayConfig.sectionOrder.rates;
  const order = rawOrder.filter((k) => k !== 'custom');

  const sections = {
    rooms: {
      render: () => (
        <section aria-label="Room tariff cards" className="space-y-4">
          {activeOffers.length > 0 && (
            <Card tint className="space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#8B5E34]">
                <Tag className="h-3.5 w-3.5 shrink-0" />
                <span>{isHi ? 'वर्तमान विशेष दरें' : 'Currently Active Pricing & Discounts'}</span>
              </div>
              <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#3A2817]">
                {activeOffers.map((offer, oIdx) => (
                  <span key={`${offer.title}-${oIdx}`}>
                    <strong className="text-[#8B5E34]">{offer.title}:</strong> {offer.detail}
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
                <EditableItemFrame
                  key={room.type || `room-${idx}`}
                  id={`rates-room-card-${room.type || idx}`}
                  kind="card"
                  label={safeLabel}
                  tab="rates"
                  sectionKey="rooms"
                  clipboardPayload={{
                    kind: 'text',
                    title: `${safeLabel} — ₹${formatInr(rate.effectivePrice)}`,
                    body: room.description || '',
                  }}
                  onDelete={() => handleDeleteRoom(idx)}
                >
                  <Card className="flex flex-col justify-between gap-5 h-full">
                    <div className="space-y-4">
                      <div className="space-y-1">
                        <InlineEditField
                          value={safeCount}
                          type="number"
                          label={`Edit room count for ${safeLabel}`}
                          onSave={(val) =>
                            updateRoomNumeric(idx, (r) => ({ ...r, count: Number(val) }))
                          }
                        >
                          <p className="text-xs font-medium text-[#6B5136] tabular-nums">
                            {safeCount} {t?.labels?.roomsAvailable || 'rooms'}
                          </p>
                        </InlineEditField>
                        <InlineEditField
                          value={safeLabel}
                          label={`Edit room name ${idx + 1}`}
                          onSave={(val) => updateRoomText(idx, (r) => ({ ...r, label: val }))}
                          className="w-full"
                        >
                          <h2 className="text-xl font-semibold text-[#3A2817]">{safeLabel}</h2>
                        </InlineEditField>
                      </div>

                      <div className="space-y-1">
                        <div className="flex items-baseline gap-1.5 flex-wrap">
                          {rate.isAdjusted && (
                            <span className="text-base text-[#6B5136] line-through tabular-nums">
                              ₹{formatInr(rate.basePrice)}
                            </span>
                          )}
                          <InlineEditField
                            value={room.price ?? 0}
                            type="number"
                            label={`Edit base rate for ${safeLabel}`}
                            onSave={(val) =>
                              updateRoomNumeric(idx, (r) => ({ ...r, price: Number(val) }))
                            }
                          >
                            <span className="text-3xl sm:text-4xl font-semibold text-[#8B5E34] tabular-nums">
                              ₹{formatInr(rate.effectivePrice)}
                            </span>
                          </InlineEditField>
                          <span className="text-sm text-[#6B5136]">
                            {t?.labels?.perNight || '/ night'}
                          </span>
                        </div>
                        {Array.isArray(rate.appliedLabels) && rate.appliedLabels.length > 0 && (
                          <p className="text-xs font-medium text-[#8B5E34]">
                            {rate.appliedLabels.join(' · ')}
                          </p>
                        )}
                      </div>

                      <div className="text-sm text-[#6B5136] leading-relaxed">
                        <InlineEditField
                          value={room.description || ''}
                          multiline
                          allowEmpty
                          label={`Edit description for ${safeLabel}`}
                          onSave={(val) =>
                            updateRoomText(idx, (r) => ({ ...r, description: val }))
                          }
                          className="w-full"
                        >
                          <p>{room.description || ''}</p>
                        </InlineEditField>
                      </div>

                      <ul className="space-y-2 pt-2 border-t border-[#D9BF93]/75">
                        {safeFeatures.map((feature, fIdx) => (
                          <li
                            key={`room-${idx}-feat-${fIdx}`}
                            className="flex items-start gap-2.5 text-sm text-[#3A2817]"
                          >
                            <Check className="h-4 w-4 text-[#8B5E34] shrink-0 mt-0.5" />
                            <InlineEditField
                              value={feature}
                              label={`Edit room feature ${fIdx + 1}`}
                              onSave={(val) =>
                                updateRoomText(idx, (r) => {
                                  const feats = [...(r.features || [])];
                                  feats[fIdx] = val;
                                  return { ...r, features: feats };
                                })
                              }
                              className="w-full"
                            >
                              <span>{feature}</span>
                            </InlineEditField>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="pt-3 border-t border-[#D9BF93]/75">
                      <InlineEditField
                        value={ui.mealsBilledNote || 'Meals & shop billed separately'}
                        label="Edit meals note"
                        onSave={(val) => updateUiCopy('mealsBilledNote', val)}
                      >
                        <p className="text-xs text-[#6B5136]">
                          {ui.mealsBilledNote || 'Meals & shop billed separately'}
                        </p>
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

    tariffNote: {
      render: () => (
        <section aria-label="Tariff note">
          <EditableItemFrame
            id="rates-tariff-note"
            kind="card"
            label={isHi ? 'दर सूचना' : 'Tariff Note'}
            tab="rates"
            sectionKey="tariffNote"
            clipboardPayload={{
              kind: 'text',
              title: '',
              body: safeContent.tariffNote || '',
            }}
          >
            <Card tint className="flex items-start gap-3">
              <EditableIcon
                id="rates-info"
                defaultIcon="Info"
                defaultSize={18}
                defaultBoxWidth={34}
                defaultBoxHeight={34}
              />
              <div className="flex-1 min-w-0">
                <InlineEditField
                  value={safeContent.tariffNote || ''}
                  multiline
                  label="Edit tariff note"
                  onSave={(val) =>
                    updateLocalized((target) => ({ ...target, tariffNote: val }))
                  }
                  className="w-full"
                >
                  <p className="text-sm sm:text-[15px] font-medium text-[#3A2817] leading-relaxed">
                    {safeContent.tariffNote}
                  </p>
                </InlineEditField>
              </div>
            </Card>
          </EditableItemFrame>
        </section>
      ),
    },

    foodShop: {
      render: () => (
        <section aria-labelledby="food-shop-heading" className="space-y-4">
          <InlineEditField
            value={ui.foodShopHeading || 'Food & Shop'}
            label="Edit Food & Shop heading"
            onSave={(val) => updateUiCopy('foodShopHeading', val)}
          >
            <h2 id="food-shop-heading" className="hjh-sky-heading text-xl sm:text-2xl font-semibold text-[#2C241B]">
              {ui.foodShopHeading || 'Food & Shop'}
            </h2>
          </InlineEditField>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <EditableItemFrame
              id="rates-kitchen-card"
              kind="iconCard"
              label={ui.homeKitchenTitle || 'Home Kitchen'}
              tab="rates"
              sectionKey="foodShop"
              clipboardPayload={{
                kind: 'iconCard',
                icon: 'Utensils',
                title: ui.homeKitchenTitle || 'Home Kitchen',
                body: safeContent.meals?.note || '',
              }}
            >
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
                    <h3 className="text-base font-semibold text-[#3A2817] font-sans">
                      {ui.homeKitchenTitle || 'Home Kitchen'}
                    </h3>
                  </InlineEditField>
                </div>
                <div className="text-sm text-[#6B5136] leading-relaxed tabular-nums space-y-1">
                  <div className="flex flex-wrap items-center gap-1">
                    <span>{t?.labels?.mealsFrom || '100% pure-vegetarian, home-cooked, from'}</span>
                    {mealPricing.isAdjusted && (
                      <span className="line-through text-xs text-[#6B5136]">
                        ₹{formatInr(mealPricing.basePrice)}
                      </span>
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
                      <strong className="text-[#8B5E34]">
                        ₹{formatInr(mealPricing.effectivePrice)}
                        {t?.labels?.perPlate || '/plate'}
                      </strong>
                    </InlineEditField>
                  </div>
                  <InlineEditField
                    value={safeContent.meals?.note || ''}
                    label="Edit meal note"
                    onSave={(val) =>
                      updateLocalized((target) => ({
                        ...target,
                        meals: { ...(target.meals || {}), note: val },
                      }))
                    }
                    className="w-full"
                  >
                    <p>{safeContent.meals?.note}</p>
                  </InlineEditField>
                </div>
              </Card>
            </EditableItemFrame>

            <EditableItemFrame
              id="rates-shop-card"
              kind="iconCard"
              label={ui.upstairsShopTitle || 'Upstairs Shop'}
              tab="rates"
              sectionKey="foodShop"
              clipboardPayload={{
                kind: 'iconCard',
                icon: 'Home',
                title: ui.upstairsShopTitle || 'Upstairs Shop',
                body: safeContent.meals?.shopNote || '',
              }}
            >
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
                    <h3 className="text-base font-semibold text-[#3A2817] font-sans">
                      {ui.upstairsShopTitle || 'Upstairs Shop'}
                    </h3>
                  </InlineEditField>
                </div>
                <InlineEditField
                  value={safeContent.meals?.shopNote || ''}
                  multiline
                  label="Edit shop note"
                  onSave={(val) =>
                    updateLocalized((target) => ({
                      ...target,
                      meals: { ...(target.meals || {}), shopNote: val },
                    }))
                  }
                  className="w-full"
                >
                  <p className="text-sm text-[#6B5136] leading-relaxed">
                    {safeContent.meals?.shopNote}
                  </p>
                </InlineEditField>
              </Card>
            </EditableItemFrame>
          </div>
        </section>
      ),
    },

    advanceBanner: {
      render: () => (
        <section aria-label="Advance payment notice" className="space-y-6">
          <EditableItemFrame
            id="rates-advance-banner"
            kind="card"
            label={isHi ? 'अग्रिम भुगतान सूचना' : 'Advance Banner'}
            tab="rates"
            sectionKey="advanceBanner"
            clipboardPayload={{
              kind: 'text',
              title: '',
              body: safeContent.advanceBanner || '',
            }}
          >
            <div className="rounded-2xl border border-[#8B5E34] bg-[#8B5E34] text-[#FBF4E6] px-5 py-5 sm:px-7 sm:py-6 text-center shadow-[0_6px_20px_rgba(139,94,52,0.16)]">
              <InlineEditField
                value={safeContent.advanceBanner || ''}
                multiline
                label="Edit advance payment banner"
                onSave={(val) =>
                  updateLocalized((target) => ({ ...target, advanceBanner: val }))
                }
                className="w-full justify-center"
              >
                <p className="text-sm sm:text-base font-bold leading-relaxed text-[#FBF4E6]">
                  {safeContent.advanceBanner}
                </p>
              </InlineEditField>
            </div>
          </EditableItemFrame>

          <SectionPhotosBlock tab="rates" />
          <CustomSectionsBlock tab="rates" />
        </section>
      ),
    },
  };

  return (
    <div className="space-y-8">
      <section className="space-y-1.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <InlineEditField
            value={ui.ratesHeading || t?.tabHeadings?.rates || 'Direct Owner Tariff'}
            label="Edit Rates heading"
            onSave={(val) => updateUiCopy('ratesHeading', val)}
          >
            <h1 className="hjh-sky-heading text-3xl sm:text-4xl font-semibold tracking-tight text-[#2C241B]">
              {ui.ratesHeading || t?.tabHeadings?.rates || 'Direct Owner Tariff'}
            </h1>
          </InlineEditField>

          {loading && (
            <span className="hjh-sky-heading inline-flex items-center gap-1.5 text-xs font-medium text-[#3A3026]">
              <Loader2 className="h-3.5 w-3.5 animate-spin text-[#8B5E34]" />
              <span>{isHi ? 'दरें लोड हो रही हैं...' : 'Syncing live rates...'}</span>
            </span>
          )}
        </div>
        <p className="hjh-sky-heading text-sm font-medium text-[#3A3026]">
          {safeContent.name} · {t?.labels?.hostedBy || 'Hosted by'} {safeContent.host}
        </p>
      </section>

      {error && (
        <Card tint className="flex flex-wrap items-center justify-between gap-3 py-3.5">
          <p className="text-xs sm:text-sm text-[#3A2817]">
            {isHi
              ? 'सहेजी गई दरें दिखाई जा रही हैं।'
              : 'Showing saved homestay rates while live updates reconnect.'}
          </p>
          <button
            type="button"
            onClick={retrySync}
            className="min-h-[48px] inline-flex items-center gap-1.5 rounded-xl bg-[#8B5E34] px-4 py-2 text-sm font-semibold text-[#FBF4E6] hover:bg-[#734C28] cursor-pointer"
          >
            <RefreshCw className="h-4 w-4" />
            <span>{isHi ? 'पुनः प्रयास करें' : 'Retry'}</span>
          </button>
        </Card>
      )}

      {order.map((secKey, idx) => {
        const entry = sections[secKey];
        if (!entry) return null;
        return (
          <EditableSectionWrapper
            key={secKey}
            tab="rates"
            sectionKey={secKey}
            showTopPaste={idx === 0}
          >
            {entry.render()}
          </EditableSectionWrapper>
        );
      })}
    </div>
  );
}
