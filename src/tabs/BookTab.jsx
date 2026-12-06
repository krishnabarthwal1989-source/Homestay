import { useState } from 'react';
import { MessageSquare, Copy, Check, Plus } from 'lucide-react';
import { useSite } from '../context/SiteContext.jsx';
import homestayConfig from '../data/homestayConfig.js';
import { getEffectiveRoomPrice, formatInr } from '../utils/pricingEngine.js';
import Card from '../components/Card.jsx';
import InlineEditField, { ItemActionButtons } from '../components/InlineEditField.jsx';
import EditableSectionWrapper from '../components/EditableSectionWrapper.jsx';
import CustomSectionsBlock from '../components/CustomSectionsBlock.jsx';
import VisualEditable from '../components/VisualEditable.jsx';
import EditableIcon from '../components/EditableIcon.jsx';
import SectionPhotosBlock from '../components/SectionPhotosBlock.jsx';

export default function BookTab() {
  const {
    content,
    quizAnswers,
    isEditingActive,
    updateDraft,
    updateUiCopy,
    moveSection,
    t,
  } = useSite();

  const ui = content.uiCopy || homestayConfig.uiCopy;

  const defaultRoomLabel =
    (quizAnswers?.travellers === 'Solo' || quizAnswers?.travellers === 'Couple') &&
    quizAnswers?.priority === 'Private Kitchen'
      ? content.rooms?.find((r) => r.type === 'single')?.label || content.rooms?.[0]?.label
      : content.rooms?.find((r) => r.type === 'double')?.label || content.rooms?.[0]?.label;

  const [selectedRoom, setSelectedRoom] = useState(defaultRoomLabel || '');
  const [nights, setNights] = useState(quizAnswers?.duration || '2–3 Nights');
  const [copied, setCopied] = useState(false);

  const inquiryMessage = [
    `Namaste ${content.host},`,
    `I would like to check room availability at ${content.name}.`,
    selectedRoom ? `Room: ${selectedRoom}` : null,
    quizAnswers?.travellers ? `Travellers: ${quizAnswers.travellers}` : null,
    nights ? `Duration: ${nights}` : null,
  ]
    .filter(Boolean)
    .join('\n');

  const whatsappDigits = (content.whatsapp || '').replace(/[^\d]/g, '');
  const whatsappUrl = whatsappDigits
    ? `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(inquiryMessage)}`
    : null;

  const handleCopyInquiry = async () => {
    try {
      await navigator.clipboard.writeText(inquiryMessage);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // Clipboard unavailable
    }
  };

  const handlePhoneEdit = (idx, val) => {
    updateDraft((draft) => {
      const list = [...(draft.phones || [])];
      list[idx] = val;
      return { ...draft, phones: list };
    });
  };

  const handleAddPhone = () => {
    updateDraft((draft) => ({
      ...draft,
      phones: [...(draft.phones || []), '+91 00000 00000'],
    }));
  };

  const handleDeletePhone = (idx) => {
    updateDraft((draft) => ({
      ...draft,
      phones: (draft.phones || []).filter((_, i) => i !== idx),
    }));
  };

  const order = Array.isArray(content.sectionOrder?.book)
    ? content.sectionOrder.book
    : homestayConfig.sectionOrder.book;

  const sections = {
    banner: {
      label: 'Advance Payment Banner',
      render: () => (
        <VisualEditable id="book-advance-banner" label="Advance Banner">
          <div className="rounded-2xl bg-[#1E4620] text-white px-5 py-4 text-center">
            <InlineEditField
              value={content.advanceBanner}
              multiline
              label="Edit advance payment banner"
              onSave={(val) => updateDraft((draft) => ({ ...draft, advanceBanner: val }))}
              className="w-full justify-center"
              buttonClassName="bg-white/15 border-white/30 text-white hover:bg-white hover:text-[#1E4620]"
            >
              <p className="text-sm sm:text-base font-bold leading-relaxed text-white">
                {content.advanceBanner}
              </p>
            </InlineEditField>
          </div>
        </VisualEditable>
      ),
    },

    contactGrid: {
      label: 'Host Details & WhatsApp Inquiry',
      render: () => (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
          {/* Direct Contact Details */}
          <VisualEditable id="book-host-card" label="Host Details Card">
            <Card className="space-y-4">
              <InlineEditField
                value={ui.hostDetailsHeading || 'Host Details'}
                label="Edit Host Details heading"
                onSave={(val) => updateUiCopy('hostDetailsHeading', val)}
              >
                <h2 className="text-xl font-semibold text-[#1F2937]">
                  {ui.hostDetailsHeading || 'Host Details'}
                </h2>
              </InlineEditField>

              <div className="space-y-3 text-sm">
                <div className="flex items-start gap-3">
                  <EditableIcon
                    id="book-host"
                    defaultIcon="User"
                    defaultSize={16}
                    defaultBoxWidth={30}
                    defaultBoxHeight={30}
                    defaultBg="#EDF3ED"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-[#52606D]">{t.labels.host}</p>
                    <InlineEditField
                      value={content.host}
                      label="Edit host name"
                      onSave={(val) => updateDraft((draft) => ({ ...draft, host: val }))}
                    >
                      <p className="font-medium text-[#1F2937]">{content.host}</p>
                    </InlineEditField>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <EditableIcon
                    id="book-address"
                    defaultIcon="MapPin"
                    defaultSize={16}
                    defaultBoxWidth={30}
                    defaultBoxHeight={30}
                    defaultBg="#EDF3ED"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-[#52606D]">{t.labels.address}</p>
                    <InlineEditField
                      value={content.address}
                      label="Edit address"
                      onSave={(val) => updateDraft((draft) => ({ ...draft, address: val }))}
                    >
                      <p className="font-medium text-[#1F2937]">{content.address}</p>
                    </InlineEditField>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <EditableIcon
                    id="book-phone"
                    defaultIcon="Phone"
                    defaultSize={16}
                    defaultBoxWidth={30}
                    defaultBoxHeight={30}
                    defaultBg="#EDF3ED"
                  />
                  <div className="space-y-1.5 flex-1 min-w-0">
                    <p className="text-xs text-[#52606D]">{t.labels.phones}</p>
                    {(content.phones || []).map((phone, idx) => (
                      <div key={`phone-${idx}`} className="flex items-center justify-between gap-2">
                        <InlineEditField
                          value={phone}
                          label={`Edit phone ${idx + 1}`}
                          onSave={(val) => handlePhoneEdit(idx, val)}
                          className="w-full"
                        >
                          <p className="font-medium text-[#1F2937] tabular-nums">{phone}</p>
                        </InlineEditField>
                        <ItemActionButtons onDelete={() => handleDeletePhone(idx)} />
                      </div>
                    ))}
                    {isEditingActive && (
                      <button
                        type="button"
                        onClick={handleAddPhone}
                        className="min-h-[30px] inline-flex items-center gap-1 rounded-lg border border-dashed border-[#1E4620]/40 px-2.5 py-1 text-xs font-medium text-[#1E4620] hover:bg-[#EDF3ED] cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        <span>Add Phone Number</span>
                      </button>
                    )}
                  </div>
                </div>

                {isEditingActive && (
                  <div className="pt-2 border-t border-[#E6E3DC]">
                    <p className="text-xs text-[#52606D] mb-1">
                      WhatsApp Number (digits with country code, e.g., 9198XXXXXXXX)
                    </p>
                    <InlineEditField
                      value={content.whatsapp || ''}
                      allowEmpty
                      label="Edit WhatsApp number"
                      onSave={(val) => updateDraft((draft) => ({ ...draft, whatsapp: val }))}
                    >
                      <p className="font-medium text-[#1F2937] tabular-nums">
                        {content.whatsapp || 'Not set (WhatsApp button hidden until set)'}
                      </p>
                    </InlineEditField>
                  </div>
                )}
              </div>

              <div className="pt-3 border-t border-[#E6E3DC]">
                <InlineEditField
                  value={content.tariffNote}
                  multiline
                  label="Edit tariff note"
                  onSave={(val) => updateDraft((draft) => ({ ...draft, tariffNote: val }))}
                  className="w-full"
                >
                  <p className="text-xs text-[#52606D] leading-relaxed">{content.tariffNote}</p>
                </InlineEditField>
              </div>
            </Card>
          </VisualEditable>

          {/* Direct WhatsApp Message Composer */}
          <VisualEditable id="book-whatsapp-card" label="WhatsApp Composer Card">
            <Card className="space-y-4">
              <InlineEditField
                value={ui.whatsappComposerHeading || 'Prepare WhatsApp Inquiry'}
                label="Edit WhatsApp Composer heading"
                onSave={(val) => updateUiCopy('whatsappComposerHeading', val)}
              >
                <h2 className="text-xl font-semibold text-[#1F2937]">
                  {ui.whatsappComposerHeading || 'Prepare WhatsApp Inquiry'}
                </h2>
              </InlineEditField>

              <div className="space-y-3">
                <div>
                  <label
                    htmlFor="book-room-select"
                    className="block text-sm font-medium text-[#1F2937] mb-1.5"
                  >
                    Preferred Room
                  </label>
                  <select
                    id="book-room-select"
                    value={selectedRoom}
                    onChange={(e) => setSelectedRoom(e.target.value)}
                    className="w-full min-h-[44px] rounded-xl border border-[#E6E3DC] bg-[#FAF9F6] px-3.5 py-2 text-sm text-[#1F2937] focus:border-[#1E4620] focus:bg-[#FFFFFF] focus:outline-none"
                  >
                    {(content.rooms || []).map((room, rIdx) => {
                      const rate = getEffectiveRoomPrice(room, content, {
                        travellers: quizAnswers?.travellers,
                        duration: nights,
                      });
                      return (
                        <option key={room.type || rIdx} value={room.label}>
                          {room.label} — ₹{formatInr(rate.effectivePrice)}/night
                        </option>
                      );
                    })}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="book-duration-select"
                    className="block text-sm font-medium text-[#1F2937] mb-1.5"
                  >
                    Stay Duration
                  </label>
                  <select
                    id="book-duration-select"
                    value={nights}
                    onChange={(e) => setNights(e.target.value)}
                    className="w-full min-h-[44px] rounded-xl border border-[#E6E3DC] bg-[#FAF9F6] px-3.5 py-2 text-sm text-[#1F2937] focus:border-[#1E4620] focus:bg-[#FFFFFF] focus:outline-none"
                  >
                    <option value="1 Night">1 Night</option>
                    <option value="2–3 Nights">2–3 Nights</option>
                    <option value="Long Stay">Long Stay</option>
                  </select>
                </div>

                <div className="rounded-xl bg-[#FAF9F6] border border-[#E6E3DC] p-3.5">
                  <pre className="text-xs sm:text-sm font-sans text-[#1F2937] whitespace-pre-wrap leading-relaxed">
                    {inquiryMessage}
                  </pre>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                {whatsappUrl && (
                  <VisualEditable id="book-whatsapp-btn" label="WhatsApp Button" inline>
                    <InlineEditField
                      value={ui.openWhatsappBtn || 'Open WhatsApp'}
                      label="Edit Open WhatsApp button text"
                      onSave={(val) => updateUiCopy('openWhatsappBtn', val)}
                    >
                      <a
                        href={whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="min-h-[46px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#1E4620] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#163618] transition-colors"
                      >
                        <MessageSquare className="h-4 w-4" />
                        <span>{ui.openWhatsappBtn || 'Open WhatsApp'}</span>
                      </a>
                    </InlineEditField>
                  </VisualEditable>
                )}

                <VisualEditable id="book-copy-btn" label="Copy Inquiry Button" inline>
                  <InlineEditField
                    value={ui.copyInquiryBtn || 'Copy Inquiry Message'}
                    label="Edit Copy Inquiry button text"
                    onSave={(val) => updateUiCopy('copyInquiryBtn', val)}
                  >
                    <button
                      type="button"
                      onClick={handleCopyInquiry}
                      className="min-h-[46px] inline-flex items-center justify-center gap-2 rounded-xl border border-[#1E4620]/30 bg-[#EDF3ED] px-4 py-2.5 text-sm font-medium text-[#1E4620] hover:bg-[#1E4620] hover:text-white transition-colors cursor-pointer"
                    >
                      {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                      <span>{copied ? 'Copied' : ui.copyInquiryBtn || 'Copy Inquiry Message'}</span>
                    </button>
                  </InlineEditField>
                </VisualEditable>
              </div>
            </Card>
          </VisualEditable>
        </div>
      ),
    },

    custom: {
      label: 'Custom Sections & Photos',
      render: () => (
        <div className="space-y-6">
          <SectionPhotosBlock tab="book" />
          <CustomSectionsBlock tab="book" />
        </div>
      ),
    },
  };

  return (
    <div className="space-y-6">
      <VisualEditable id="book-hero" label="Book Heading">
        <section className="space-y-1.5">
          <InlineEditField
            value={ui.bookHeading || t.tabHeadings.book}
            label="Edit Book heading"
            onSave={(val) => updateUiCopy('bookHeading', val)}
          >
            <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-[#1F2937]">
              {ui.bookHeading || t.tabHeadings.book}
            </h1>
          </InlineEditField>
          <p className="text-sm text-[#52606D]">
            {content.name} · {content.address}
          </p>
        </section>
      </VisualEditable>

      {order.map((secKey, idx) => {
        const entry = sections[secKey];
        if (!entry) return null;
        return (
          <EditableSectionWrapper
            key={secKey}
            label={entry.label}
            canMoveUp={idx > 0}
            canMoveDown={idx < order.length - 1}
            onMoveUp={() => moveSection('book', secKey, -1)}
            onMoveDown={() => moveSection('book', secKey, 1)}
          >
            {entry.render()}
          </EditableSectionWrapper>
        );
      })}
    </div>
  );
}
