import { useState } from 'react';
import { MessageSquare, Copy, Check } from 'lucide-react';
import { useSite } from '../context/SiteContext.jsx';
import homestayConfig from '../data/homestayConfig.js';
import { getEffectiveRoomPrice, formatInr } from '../utils/pricingEngine.js';
import Card from '../components/Card.jsx';
import InlineEditField from '../components/InlineEditField.jsx';
import EditableSectionWrapper from '../components/EditableSectionWrapper.jsx';
import CustomSectionsBlock from '../components/CustomSectionsBlock.jsx';
import EditableIcon from '../components/EditableIcon.jsx';
import SectionPhotosBlock from '../components/SectionPhotosBlock.jsx';
import { EditableItemFrame } from '../components/SectionEditorControls.jsx';

export default function BookTab() {
  const {
    content,
    quizAnswers,
    isEditingActive,
    updateDraft,
    updateLocalized,
    updateUiCopy,
    language,
    t,
  } = useSite();

  const ui = content.uiCopy || homestayConfig.uiCopy;
  const isHi = language === 'hi';

  const defaultRoomLabel =
    (quizAnswers?.travellers === 'Solo' || quizAnswers?.travellers === 'Couple') &&
    quizAnswers?.priority === 'Private Kitchen'
      ? content.rooms?.find((r) => r.type === 'single')?.label || content.rooms?.[0]?.label
      : content.rooms?.find((r) => r.type === 'double')?.label || content.rooms?.[0]?.label;

  const [selectedRoom, setSelectedRoom] = useState(defaultRoomLabel || '');
  const [nights, setNights] = useState(quizAnswers?.duration || '2–3 Nights');
  const [copied, setCopied] = useState(false);

  const greetingHost = /anup|अनूप/i.test(content.host || '')
    ? 'Anup Ji'
    : content.host || 'Anup Ji';

  const inquiryMessage = [
    `Namaste ${greetingHost},`,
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

  const rawOrder = Array.isArray(content.sectionOrder?.book)
    ? content.sectionOrder.book
    : homestayConfig.sectionOrder.book;
  const order = rawOrder.filter((k) => k !== 'custom');

  const sections = {
    banner: {
      render: () => (
        <EditableItemFrame
          id="book-advance-banner"
          kind="card"
          label={isHi ? 'अग्रिम सूचना' : 'Advance Banner'}
          tab="book"
          sectionKey="banner"
          clipboardPayload={{
            kind: 'text',
            title: '',
            body: content.advanceBanner,
          }}
        >
          <div className="rounded-2xl border border-[rgba(227,182,91,0.55)] bg-[rgba(227,182,91,0.16)] backdrop-blur-[12px] text-[#F6DFA4] px-5 py-4 text-center shadow-[0_8px_28px_rgba(227,182,91,0.12)]">
            <InlineEditField
              value={content.advanceBanner}
              multiline
              label="Edit advance payment banner"
              onSave={(val) =>
                updateLocalized((target) => ({ ...target, advanceBanner: val }))
              }
              className="w-full justify-center"
            >
              <p className="text-sm sm:text-base font-bold leading-relaxed text-[#F6DFA4]">
                {content.advanceBanner}
              </p>
            </InlineEditField>
          </div>
        </EditableItemFrame>
      ),
    },

    contactGrid: {
      render: () => (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
            {/* Direct Contact Details */}
            <EditableItemFrame
              id="book-host-card"
              kind="card"
              label={ui.hostDetailsHeading || 'Host Details'}
              tab="book"
              sectionKey="contactGrid"
              clipboardPayload={{
                kind: 'text',
                title: ui.hostDetailsHeading || 'Host Details',
                body: `${content.host} · ${content.address}`,
              }}
            >
              <Card className="space-y-4">
                <InlineEditField
                  value={ui.hostDetailsHeading || 'Host Details'}
                  label="Edit Host Details heading"
                  onSave={(val) => updateUiCopy('hostDetailsHeading', val)}
                >
                  <h2 className="text-xl font-semibold text-[#F5EBDD]">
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
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-[#D8C7B1]">{t.labels.host}</p>
                      <InlineEditField
                        value={content.host}
                        label="Edit host name"
                        onSave={(val) =>
                          updateLocalized((target) => ({ ...target, host: val }))
                        }
                      >
                        <p className="font-medium text-[#F5EBDD]">{content.host}</p>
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
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-[#D8C7B1]">{t.labels.address}</p>
                      <InlineEditField
                        value={content.address}
                        label="Edit address"
                        onSave={(val) =>
                          updateLocalized((target) => ({ ...target, address: val }))
                        }
                      >
                        <p className="font-medium text-[#F5EBDD]">{content.address}</p>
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
                    />
                    <div className="space-y-1.5 flex-1 min-w-0">
                      <p className="text-xs text-[#D8C7B1]">{t.labels.phones}</p>
                      {(content.phones || []).map((phone, idx) => (
                        <div key={`phone-${idx}`}>
                          <InlineEditField
                            value={phone}
                            label={`Edit phone ${idx + 1}`}
                            onSave={(val) => handlePhoneEdit(idx, val)}
                            className="w-full"
                          >
                            <p className="font-medium text-[#F5EBDD] tabular-nums">{phone}</p>
                          </InlineEditField>
                        </div>
                      ))}
                    </div>
                  </div>

                  {isEditingActive && (
                    <div className="pt-2 border-t border-[rgba(227,182,91,0.22)]">
                      <p className="text-xs text-[#D8C7B1] mb-1">
                        {isHi ? 'व्हाट्सएप नंबर (जैसे 9198XXXXXXXX)' : 'WhatsApp Number (e.g. 9198XXXXXXXX)'}
                      </p>
                      <InlineEditField
                        value={content.whatsapp || ''}
                        allowEmpty
                        label="Edit WhatsApp number"
                        onSave={(val) => updateDraft((draft) => ({ ...draft, whatsapp: val }))}
                      >
                        <p className="font-medium text-[#F5EBDD] tabular-nums">
                          {content.whatsapp || (isHi ? 'नंबर लिखने के लिए टैप करें' : 'Tap to set WhatsApp number')}
                        </p>
                      </InlineEditField>
                    </div>
                  )}
                </div>

                <div className="pt-3 border-t border-[rgba(227,182,91,0.22)]">
                  <InlineEditField
                    value={content.tariffNote}
                    multiline
                    label="Edit tariff note"
                    onSave={(val) =>
                      updateLocalized((target) => ({ ...target, tariffNote: val }))
                    }
                    className="w-full"
                  >
                    <p className="text-xs text-[#D8C7B1] leading-relaxed">{content.tariffNote}</p>
                  </InlineEditField>
                </div>
              </Card>
            </EditableItemFrame>

            {/* Direct WhatsApp Message Composer */}
            <EditableItemFrame
              id="book-whatsapp-card"
              kind="card"
              label={ui.whatsappComposerHeading || 'Prepare WhatsApp Inquiry'}
              tab="book"
              sectionKey="contactGrid"
              clipboardPayload={{
                kind: 'text',
                title: ui.whatsappComposerHeading || 'Prepare WhatsApp Inquiry',
                body: inquiryMessage,
              }}
            >
              <Card className="space-y-4">
                <InlineEditField
                  value={ui.whatsappComposerHeading || 'Prepare WhatsApp Inquiry'}
                  label="Edit WhatsApp Composer heading"
                  onSave={(val) => updateUiCopy('whatsappComposerHeading', val)}
                >
                  <h2 className="text-xl font-semibold text-[#F5EBDD]">
                    {ui.whatsappComposerHeading || 'Prepare WhatsApp Inquiry'}
                  </h2>
                </InlineEditField>

                <div className="space-y-3">
                  <div>
                    <label
                      htmlFor="book-room-select"
                      className="block text-sm font-medium text-[#F5EBDD] mb-1.5"
                    >
                      {t.labels.preferredRoom}
                    </label>
                    <select
                      id="book-room-select"
                      value={selectedRoom}
                      onChange={(e) => setSelectedRoom(e.target.value)}
                      className="w-full min-h-[48px] rounded-xl border border-[rgba(227,182,91,0.35)] bg-[#1B120C] px-3.5 py-2 text-sm text-[#F5EBDD] focus:border-[#E3B65B] focus:outline-none"
                    >
                      {(content.rooms || []).map((room, rIdx) => {
                        const rate = getEffectiveRoomPrice(room, content, {
                          travellers: quizAnswers?.travellers,
                          duration: nights,
                        });
                        return (
                          <option
                            key={room.type || rIdx}
                            value={room.label}
                            className="bg-[#1B120C] text-[#F5EBDD]"
                          >
                            {room.label} — ₹{formatInr(rate.effectivePrice)}
                            {t.labels.perNight}
                          </option>
                        );
                      })}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="book-duration-select"
                      className="block text-sm font-medium text-[#F5EBDD] mb-1.5"
                    >
                      {t.labels.stayDuration}
                    </label>
                    <select
                      id="book-duration-select"
                      value={nights}
                      onChange={(e) => setNights(e.target.value)}
                      className="w-full min-h-[48px] rounded-xl border border-[rgba(227,182,91,0.35)] bg-[#1B120C] px-3.5 py-2 text-sm text-[#F5EBDD] focus:border-[#E3B65B] focus:outline-none"
                    >
                      <option value="1 Night" className="bg-[#1B120C] text-[#F5EBDD]">
                        {t.labels.night1}
                      </option>
                      <option value="2–3 Nights" className="bg-[#1B120C] text-[#F5EBDD]">
                        {t.labels.nights23}
                      </option>
                      <option value="Long Stay" className="bg-[#1B120C] text-[#F5EBDD]">
                        {t.labels.longStay}
                      </option>
                    </select>
                  </div>

                  <div className="rounded-xl bg-[#1B120C]/90 border border-[rgba(227,182,91,0.3)] p-3.5">
                    <pre className="text-xs sm:text-sm font-sans text-[#F5EBDD] whitespace-pre-wrap leading-relaxed">
                      {inquiryMessage}
                    </pre>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                  {whatsappUrl && (
                    <InlineEditField
                      value={ui.openWhatsappBtn || 'Open WhatsApp'}
                      label="Edit Open WhatsApp button text"
                      onSave={(val) => updateUiCopy('openWhatsappBtn', val)}
                    >
                      <a
                        href={whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#E3B65B] px-5 py-2.5 text-sm font-semibold text-[#1B120C] hover:bg-[#F6DFA4] transition-colors"
                      >
                        <MessageSquare className="h-4 w-4" />
                        <span>{ui.openWhatsappBtn || 'Open WhatsApp'}</span>
                      </a>
                    </InlineEditField>
                  )}

                  <InlineEditField
                    value={ui.copyInquiryBtn || 'Copy Inquiry Message'}
                    label="Edit Copy Inquiry button text"
                    onSave={(val) => updateUiCopy('copyInquiryBtn', val)}
                  >
                    <button
                      type="button"
                      onClick={handleCopyInquiry}
                      className="min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl border border-[rgba(227,182,91,0.55)] bg-transparent px-4 py-2.5 text-sm font-semibold text-[#F6DFA4] hover:bg-[rgba(227,182,91,0.16)] transition-colors cursor-pointer"
                    >
                      {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                      <span>{copied ? t.labels.copied : ui.copyInquiryBtn || 'Copy Inquiry Message'}</span>
                    </button>
                  </InlineEditField>
                </div>
              </Card>
            </EditableItemFrame>
          </div>

          <SectionPhotosBlock tab="book" />
          <CustomSectionsBlock tab="book" />
        </div>
      ),
    },
  };

  return (
    <div className="space-y-6">
      <section className="space-y-1.5">
        <InlineEditField
          value={ui.bookHeading || t.tabHeadings.book}
          label="Edit Book heading"
          onSave={(val) => updateUiCopy('bookHeading', val)}
        >
          <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-[#F5EBDD]">
            {ui.bookHeading || t.tabHeadings.book}
          </h1>
        </InlineEditField>
        <p className="text-sm text-[#D8C7B1]">
          {content.name} · {t.labels.hostedBy} {content.host}
        </p>
      </section>

      {order.map((secKey, idx) => {
        const entry = sections[secKey];
        if (!entry) return null;
        return (
          <EditableSectionWrapper
            key={secKey}
            tab="book"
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
