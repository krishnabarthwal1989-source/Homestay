import { useSite } from '../context/SiteContext.jsx';
import homestayConfig from '../data/homestayConfig.js';
import Card from '../components/Card.jsx';
import InlineEditField from '../components/InlineEditField.jsx';
import EditableSectionWrapper from '../components/EditableSectionWrapper.jsx';
import CustomSectionsBlock from '../components/CustomSectionsBlock.jsx';
import EditableIcon from '../components/EditableIcon.jsx';
import SectionPhotosBlock from '../components/SectionPhotosBlock.jsx';
import { EditableItemFrame } from '../components/SectionEditorControls.jsx';

export default function CareTab() {
  const { content, updateDraft, updateLocalized, updateUiCopy, t } = useSite();
  const ui = content.uiCopy || homestayConfig.uiCopy;

  const handleRuleEdit = (idx, val) => {
    updateLocalized((target) => {
      const list = [...(target.guestCare || [])];
      list[idx] = val;
      return { ...target, guestCare: list };
    });
  };

  const handleDeleteRule = (idx) => {
    updateDraft((draft) => ({
      ...draft,
      guestCare: (draft.guestCare || []).filter((_, i) => i !== idx),
    }));
  };

  return (
    <div className="space-y-6">
      <section className="space-y-1.5">
        <InlineEditField
          value={ui.careHeading || t.tabHeadings.care}
          label="Edit Care heading"
          onSave={(val) => updateUiCopy('careHeading', val)}
        >
          <h1 className="hjh-sky-heading text-3xl sm:text-4xl font-semibold tracking-tight text-[#2C241B]">
            {ui.careHeading || t.tabHeadings.care}
          </h1>
        </InlineEditField>
        <p className="hjh-sky-heading text-sm font-medium text-[#3A3026]">
          {content.name} · {t.labels.hostedBy} {content.host}
        </p>
      </section>

      <EditableSectionWrapper tab="care" sectionKey="checklist" showTopPaste>
        <section aria-label="Guest care checklist" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {(content.guestCare || []).map((rule, idx) => (
              <EditableItemFrame
                key={`care-${idx}`}
                id={`care-rule-${idx}`}
                kind="iconCard"
                label={rule}
                tab="care"
                sectionKey="checklist"
                clipboardPayload={{
                  kind: 'iconCard',
                  icon: 'ShieldCheck',
                  title: rule,
                  body: '',
                }}
                onDelete={() => handleDeleteRule(idx)}
              >
                <Card className="flex items-start gap-3.5 p-4 sm:p-5 h-full">
                  <EditableIcon
                    id={`care-icon-${idx}`}
                    defaultIcon="CheckCircle2"
                    defaultSize={18}
                    defaultBoxWidth={34}
                    defaultBoxHeight={34}
                  />
                  <div className="flex-1 min-w-0">
                    <InlineEditField
                      value={rule}
                      multiline
                      label={`Edit guest care note ${idx + 1}`}
                      onSave={(val) => handleRuleEdit(idx, val)}
                      className="w-full"
                    >
                      <p className="text-sm sm:text-[15px] font-medium text-[#3A2817] leading-relaxed">
                        {rule}
                      </p>
                    </InlineEditField>
                  </div>
                </Card>
              </EditableItemFrame>
            ))}
          </div>

          <SectionPhotosBlock tab="care" />
          <CustomSectionsBlock tab="care" />
        </section>
      </EditableSectionWrapper>
    </div>
  );
}
