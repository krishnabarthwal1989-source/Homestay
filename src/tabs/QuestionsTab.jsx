import { useState } from 'react';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { Send, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { useSite } from '../context/SiteContext.jsx';
import { db, isFirebaseConfigured } from '../firebase.js';
import homestayConfig from '../data/homestayConfig.js';
import { getEffectiveMealPrice } from '../utils/pricingEngine.js';
import Card from '../components/Card.jsx';
import OwnerUnlock from '../components/OwnerUnlock.jsx';
import InlineEditField from '../components/InlineEditField.jsx';
import EditableSectionWrapper from '../components/EditableSectionWrapper.jsx';
import CustomSectionsBlock from '../components/CustomSectionsBlock.jsx';
import VisualEditable from '../components/VisualEditable.jsx';
import EditableIcon from '../components/EditableIcon.jsx';
import SectionPhotosBlock from '../components/SectionPhotosBlock.jsx';

export default function QuestionsTab() {
  const { content, updateDraft, updateUiCopy, moveSection, showToast, t } = useSite();
  const ui = content.uiCopy || homestayConfig.uiCopy;
  const mealPricing = getEffectiveMealPrice(content.meals, content.pricing);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');
    setSubmitted(false);

    if (!name.trim() || !email.trim() || !message.trim()) {
      setSubmitError('Please fill in your name, email, and question.');
      return;
    }

    if (!db || !isFirebaseConfigured) {
      setSubmitError(
        'Question storage is offline right now. You can reach the host directly from the Book tab.'
      );
      return;
    }

    setSubmitting(true);
    try {
      await addDoc(collection(db, 'questions'), {
        name: name.trim().slice(0, 100),
        email: email.trim().slice(0, 160),
        message: message.trim().slice(0, 1500),
        createdAt: serverTimestamp(),
      });
      setName('');
      setEmail('');
      setMessage('');
      setSubmitted(true);
    } catch (err) {
      setSubmitError(err?.message || 'Unable to send your question right now.');
    } finally {
      setSubmitting(false);
    }
  };

  const order = Array.isArray(content.sectionOrder?.questions)
    ? content.sectionOrder.questions
    : homestayConfig.sectionOrder.questions;

  const sections = {
    main: {
      label: 'Ask Host & Property Facts',
      render: () => (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
          {/* Guest Question Form (inline secret OwnerUnlock reveals under Email when OWNER_EMAIL matches) */}
          <VisualEditable id="questions-form-card" label="Ask Host Form">
            <Card className="space-y-4">
              <InlineEditField
                value={ui.askHostHeading || `Ask ${content.host}`}
                label="Edit Ask Host heading"
                onSave={(val) => updateUiCopy('askHostHeading', val)}
              >
                <h2 className="text-xl font-semibold text-[#1F2937]">
                  {ui.askHostHeading || `Ask ${content.host}`}
                </h2>
              </InlineEditField>

              {submitted && (
                <div className="rounded-xl bg-[#EDF3ED] border border-[#1E4620]/20 px-4 py-3 text-sm text-[#1E4620] flex items-start gap-2.5">
                  <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>Your question has been sent to {content.host}.</span>
                </div>
              )}

              {submitError && (
                <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-800 flex items-start gap-2.5">
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-red-600" />
                  <span>{submitError}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label
                    htmlFor="question-name"
                    className="block text-sm font-medium text-[#1F2937] mb-1.5"
                  >
                    Your Name
                  </label>
                  <input
                    id="question-name"
                    type="text"
                    maxLength={100}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your name"
                    className="w-full min-h-[44px] rounded-xl border border-[#E6E3DC] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#1F2937] focus:border-[#1E4620] focus:bg-[#FFFFFF] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="question-email"
                    className="block text-sm font-medium text-[#1F2937] mb-1.5"
                  >
                    Email Address
                  </label>
                  <input
                    id="question-email"
                    type="email"
                    maxLength={160}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full min-h-[44px] rounded-xl border border-[#E6E3DC] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#1F2937] focus:border-[#1E4620] focus:bg-[#FFFFFF] focus:outline-none"
                  />
                  <OwnerUnlock
                    email={email}
                    onDone={() => {
                      setEmail('');
                      showToast('Owner mode unlocked ✓');
                    }}
                  />
                </div>

                <div>
                  <label
                    htmlFor="question-message"
                    className="block text-sm font-medium text-[#1F2937] mb-1.5"
                  >
                    Your Question
                  </label>
                  <textarea
                    id="question-message"
                    rows={4}
                    maxLength={1500}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Ask about rooms, meals, parking, or stay dates"
                    className="w-full rounded-xl border border-[#E6E3DC] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#1F2937] focus:border-[#1E4620] focus:bg-[#FFFFFF] focus:outline-none"
                  />
                </div>

                <VisualEditable id="questions-submit-btn" label="Submit Button" inline>
                  <InlineEditField
                    value={ui.sendQuestionBtn || 'Send Question'}
                    label="Edit button label"
                    onSave={(val) => updateUiCopy('sendQuestionBtn', val)}
                  >
                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full sm:w-auto min-h-[46px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#1E4620] px-6 py-2.5 text-sm font-medium text-white hover:bg-[#163618] disabled:opacity-60 transition-colors cursor-pointer"
                    >
                      {submitting ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Send className="h-4 w-4" />
                      )}
                      <span>{submitting ? 'Sending...' : ui.sendQuestionBtn || 'Send Question'}</span>
                    </button>
                  </InlineEditField>
                </VisualEditable>
              </form>
            </Card>
          </VisualEditable>

          {/* Factual Quick Answers Strictly From Config */}
          <VisualEditable id="questions-facts-card" label="Property Facts Card">
            <Card className="space-y-4">
              <div className="flex items-center gap-2.5">
                <EditableIcon
                  id="questions-facts"
                  defaultIcon="HelpCircle"
                  defaultSize={18}
                  defaultBoxWidth={34}
                  defaultBoxHeight={34}
                  defaultBg="#EDF3ED"
                />
                <InlineEditField
                  value={ui.propertyFactsHeading || 'Property Facts'}
                  label="Edit Property Facts heading"
                  onSave={(val) => updateUiCopy('propertyFactsHeading', val)}
                >
                  <h2 className="text-xl font-semibold text-[#1F2937]">
                    {ui.propertyFactsHeading || 'Property Facts'}
                  </h2>
                </InlineEditField>
              </div>

              <dl className="divide-y divide-[#E6E3DC] text-sm">
                <div className="py-3 first:pt-0">
                  <dt className="font-semibold text-[#1F2937]">Location</dt>
                  <dd className="text-[#52606D] mt-0.5">
                    <InlineEditField
                      value={content.address}
                      label="Edit address"
                      onSave={(val) => updateDraft((draft) => ({ ...draft, address: val }))}
                    >
                      <span>{content.address}</span>
                    </InlineEditField>
                  </dd>
                </div>
                <div className="py-3">
                  <dt className="font-semibold text-[#1F2937]">Food &amp; Kitchen</dt>
                  <dd className="text-[#52606D] mt-0.5">
                    {content.guestCare?.[0]} · From ₹{mealPricing.effectivePrice}/plate ({content.meals?.note}).
                  </dd>
                </div>
                <div className="py-3">
                  <dt className="font-semibold text-[#1F2937]">Power &amp; Climate</dt>
                  <dd className="text-[#52606D] mt-0.5">
                    {[content.highlights?.[3], content.highlights?.[5], content.highlights?.[6]]
                      .filter(Boolean)
                      .join(' · ')}
                  </dd>
                </div>
                <div className="py-3 last:pb-0">
                  <dt className="font-semibold text-[#1F2937]">Booking Advance</dt>
                  <dd className="text-[#52606D] mt-0.5">
                    <InlineEditField
                      value={content.advanceBanner}
                      multiline
                      label="Edit booking advance note"
                      onSave={(val) => updateDraft((draft) => ({ ...draft, advanceBanner: val }))}
                      className="w-full"
                    >
                      <span>{content.advanceBanner}</span>
                    </InlineEditField>
                  </dd>
                </div>
              </dl>
            </Card>
          </VisualEditable>
        </div>
      ),
    },

    custom: {
      label: 'Custom Sections & Photos',
      render: () => (
        <div className="space-y-6">
          <SectionPhotosBlock tab="questions" />
          <CustomSectionsBlock tab="questions" />
        </div>
      ),
    },
  };

  return (
    <div className="space-y-8">
      <VisualEditable id="questions-hero" label="Questions Heading">
        <section className="space-y-1.5">
          <InlineEditField
            value={ui.questionsHeading || t.tabHeadings.questions}
            label="Edit Questions heading"
            onSave={(val) => updateUiCopy('questionsHeading', val)}
          >
            <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-[#1F2937]">
              {ui.questionsHeading || t.tabHeadings.questions}
            </h1>
          </InlineEditField>
          <p className="text-sm text-[#52606D]">
            {content.name} · {content.host}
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
            onMoveUp={() => moveSection('questions', secKey, -1)}
            onMoveDown={() => moveSection('questions', secKey, 1)}
          >
            {entry.render()}
          </EditableSectionWrapper>
        );
      })}
    </div>
  );
}
