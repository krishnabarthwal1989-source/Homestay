import { useState } from 'react';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { Send, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { useSite } from '../context/SiteContext.jsx';
import { db, isFirebaseConfigured } from '../firebase.js';
import homestayConfig from '../data/homestayConfig.js';
import { getEffectiveMealPrice, formatInr } from '../utils/pricingEngine.js';
import Card from '../components/Card.jsx';
import OwnerUnlock from '../components/OwnerUnlock.jsx';
import InlineEditField from '../components/InlineEditField.jsx';
import EditableSectionWrapper from '../components/EditableSectionWrapper.jsx';
import CustomSectionsBlock from '../components/CustomSectionsBlock.jsx';
import EditableIcon from '../components/EditableIcon.jsx';
import SectionPhotosBlock from '../components/SectionPhotosBlock.jsx';
import { EditableItemFrame } from '../components/SectionEditorControls.jsx';

export default function QuestionsTab() {
  const { content, updateLocalized, updateUiCopy, showToast, t } = useSite();
  const ui = content.uiCopy || homestayConfig.uiCopy;
  const mealPricing = getEffectiveMealPrice(content);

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
      setSubmitError(t.labels.fillAllFields);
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

  return (
    <div className="space-y-8">
      <section className="space-y-1.5">
        <InlineEditField
          value={ui.questionsHeading || t.tabHeadings.questions}
          label="Edit Questions heading"
          onSave={(val) => updateUiCopy('questionsHeading', val)}
        >
          <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-[#F5EBDD]">
            {ui.questionsHeading || t.tabHeadings.questions}
          </h1>
        </InlineEditField>
        <p className="text-sm text-[#D8C7B1]">
          {content.name} · {t.labels.hostedBy} {content.host}
        </p>
      </section>

      <EditableSectionWrapper tab="questions" sectionKey="main" showTopPaste>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
          {/* Guest Question Form (inline secret OwnerUnlock reveals under Email when OWNER_EMAIL matches) */}
          <EditableItemFrame
            id="questions-form-card"
            kind="card"
            label={ui.askHostHeading || `Ask ${content.host}`}
            tab="questions"
            sectionKey="main"
            clipboardPayload={{
              kind: 'text',
              title: ui.askHostHeading || `Ask ${content.host}`,
              body: content.address,
            }}
          >
            <Card className="space-y-4">
              <InlineEditField
                value={ui.askHostHeading || `Ask ${content.host}`}
                label="Edit Ask Host heading"
                onSave={(val) => updateUiCopy('askHostHeading', val)}
              >
                <h2 className="text-xl font-semibold text-[#F5EBDD]">
                  {ui.askHostHeading || `Ask ${content.host}`}
                </h2>
              </InlineEditField>

              {submitted && (
                <div className="rounded-xl bg-[rgba(227,182,91,0.16)] border border-[rgba(227,182,91,0.45)] px-4 py-3 text-sm text-[#F6DFA4] flex items-start gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-[#E3B65B] shrink-0 mt-0.5" />
                  <span>
                    {t.labels.questionSent} {content.host}.
                  </span>
                </div>
              )}

              {submitError && (
                <div className="rounded-xl bg-red-950/60 border border-red-400/40 px-4 py-3 text-sm text-[#FCA5A5] flex items-start gap-2.5">
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-red-400" />
                  <span>{submitError}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label
                    htmlFor="question-name"
                    className="block text-sm font-medium text-[#F5EBDD] mb-1.5"
                  >
                    {t.labels.yourName}
                  </label>
                  <input
                    id="question-name"
                    type="text"
                    maxLength={100}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={t.labels.enterName}
                    className="w-full min-h-[48px] rounded-xl border border-[rgba(227,182,91,0.35)] bg-[#1B120C]/90 px-3.5 py-2.5 text-sm text-[#F5EBDD] placeholder:text-[#D8C7B1]/55 focus:border-[#E3B65B] focus:bg-[#1B120C] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="question-email"
                    className="block text-sm font-medium text-[#F5EBDD] mb-1.5"
                  >
                    {t.labels.emailAddress}
                  </label>
                  <input
                    id="question-email"
                    type="email"
                    maxLength={160}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full min-h-[48px] rounded-xl border border-[rgba(227,182,91,0.35)] bg-[#1B120C]/90 px-3.5 py-2.5 text-sm text-[#F5EBDD] placeholder:text-[#D8C7B1]/55 focus:border-[#E3B65B] focus:bg-[#1B120C] focus:outline-none"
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
                    className="block text-sm font-medium text-[#F5EBDD] mb-1.5"
                  >
                    {t.labels.yourQuestion}
                  </label>
                  <textarea
                    id="question-message"
                    rows={4}
                    maxLength={1500}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder={t.labels.questionPlaceholder}
                    className="w-full rounded-xl border border-[rgba(227,182,91,0.35)] bg-[#1B120C]/90 px-3.5 py-2.5 text-sm text-[#F5EBDD] placeholder:text-[#D8C7B1]/55 focus:border-[#E3B65B] focus:bg-[#1B120C] focus:outline-none"
                  />
                </div>

                <InlineEditField
                  value={ui.sendQuestionBtn || 'Send Question'}
                  label="Edit button label"
                  onSave={(val) => updateUiCopy('sendQuestionBtn', val)}
                >
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#E3B65B] px-6 py-2.5 text-sm font-semibold text-[#1B120C] hover:bg-[#F6DFA4] disabled:opacity-60 transition-colors cursor-pointer"
                  >
                    {submitting ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Send className="h-4 w-4" />
                    )}
                    <span>{submitting ? t.labels.sending : ui.sendQuestionBtn || 'Send Question'}</span>
                  </button>
                </InlineEditField>
              </form>
            </Card>
          </EditableItemFrame>

          {/* Factual Quick Answers Strictly From Config */}
          <EditableItemFrame
            id="questions-facts-card"
            kind="card"
            label={ui.propertyFactsHeading || 'Property Facts'}
            tab="questions"
            sectionKey="main"
            clipboardPayload={{
              kind: 'text',
              title: ui.propertyFactsHeading || 'Property Facts',
              body: content.address,
            }}
          >
            <Card className="space-y-4">
              <div className="flex items-center gap-2.5">
                <EditableIcon
                  id="questions-facts"
                  defaultIcon="HelpCircle"
                  defaultSize={18}
                  defaultBoxWidth={34}
                  defaultBoxHeight={34}
                />
                <InlineEditField
                  value={ui.propertyFactsHeading || 'Property Facts'}
                  label="Edit Property Facts heading"
                  onSave={(val) => updateUiCopy('propertyFactsHeading', val)}
                >
                  <h2 className="text-xl font-semibold text-[#F5EBDD]">
                    {ui.propertyFactsHeading || 'Property Facts'}
                  </h2>
                </InlineEditField>
              </div>

              <dl className="divide-y divide-[rgba(227,182,91,0.22)] text-sm">
                <div className="py-3 first:pt-0">
                  <dt className="font-semibold text-[#F6DFA4]">{t.labels.locationFact}</dt>
                  <dd className="text-[#D8C7B1] mt-0.5">
                    <InlineEditField
                      value={content.address}
                      label="Edit address"
                      onSave={(val) =>
                        updateLocalized((target) => ({ ...target, address: val }))
                      }
                    >
                      <span>{content.address}</span>
                    </InlineEditField>
                  </dd>
                </div>
                <div className="py-3">
                  <dt className="font-semibold text-[#F6DFA4]">{t.labels.foodKitchenFact}</dt>
                  <dd className="text-[#D8C7B1] mt-0.5">
                    {content.guestCare?.[0]} · ₹{formatInr(mealPricing.effectivePrice)}
                    {t.labels.perPlate} ({content.meals?.note})
                  </dd>
                </div>
                <div className="py-3">
                  <dt className="font-semibold text-[#F6DFA4]">{t.labels.powerClimateFact}</dt>
                  <dd className="text-[#D8C7B1] mt-0.5">
                    {[content.highlights?.[3], content.highlights?.[5], content.highlights?.[6]]
                      .filter(Boolean)
                      .join(' · ')}
                  </dd>
                </div>
                <div className="py-3 last:pb-0">
                  <dt className="font-semibold text-[#F6DFA4]">{t.labels.bookingAdvanceFact}</dt>
                  <dd className="text-[#D8C7B1] mt-0.5">
                    <InlineEditField
                      value={content.advanceBanner}
                      multiline
                      label="Edit booking advance note"
                      onSave={(val) =>
                        updateLocalized((target) => ({ ...target, advanceBanner: val }))
                      }
                      className="w-full"
                    >
                      <span>{content.advanceBanner}</span>
                    </InlineEditField>
                  </dd>
                </div>
              </dl>
            </Card>
          </EditableItemFrame>
        </div>

        <SectionPhotosBlock tab="questions" />
        <CustomSectionsBlock tab="questions" />
      </EditableSectionWrapper>
    </div>
  );
}
