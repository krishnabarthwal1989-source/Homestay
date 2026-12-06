import { Plus } from 'lucide-react';
import { useSite } from '../context/SiteContext.jsx';
import homestayConfig from '../data/homestayConfig.js';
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

export default function CareTab() {
  const { content, isEditingActive, updateDraft, updateUiCopy, moveSection } = useSite();
  const ui = content.uiCopy || homestayConfig.uiCopy;

  const handleRuleEdit = (idx, val) => {
    updateDraft((draft) => {
      const list = [...(draft.guestCare || [])];
      list[idx] = val;
      return { ...draft, guestCare: list };
    });
  };

  const handleAddRule = () => {
    updateDraft((draft) => ({
      ...draft,
      guestCare: [...(draft.guestCare || []), 'New house rule or guest care note'],
    }));
  };

  const handleMoveRule = (idx, dir) => {
    updateDraft((draft) => ({
      ...draft,
      guestCare: reorderList(draft.guestCare || [], idx, dir),
    }));
  };

  const handleDuplicateRule = (idx) => {
    updateDraft((draft) => {
      const list = [...(draft.guestCare || [])];
      list.splice(idx + 1, 0, `${list[idx]} (Copy)`);
      return { ...draft, guestCare: list };
    });
  };

  const handleDeleteRule = (idx) => {
    updateDraft((draft) => ({
      ...draft,
      guestCare: (draft.guestCare || []).filter((_, i) => i !== idx),
    }));
  };

  const order = Array.isArray(content.sectionOrder?.care)
    ? content.sectionOrder.care
    : homestayConfig.sectionOrder.care;

  const sections = {
    checklist: {
      label: 'Guest Care Checklist',
      render: () => (
        <VisualEditable id="care-checklist" label="Guest Care Checklist">
          <section aria-label="Guest care checklist" className="space-y-3.5">
            {isEditingActive && (
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleAddRule}
                  className="min-h-[38px] inline-flex items-center gap-1.5 rounded-xl border border-[#1E4620]/30 bg-[#EDF3ED] px-3 py-1.5 text-xs font-medium text-[#1E4620] hover:bg-[#1E4620] hover:text-white transition-colors cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add Guest Care Note</span>
                </button>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {(content.guestCare || []).map((rule, idx) => (
                <VisualEditable
                  key={`care-${idx}`}
                  id={`care-rule-${idx}`}
                  label={`Guest Rule ${idx + 1}`}
                >
                  <Card className="flex items-start gap-3.5 p-4 sm:p-5 h-full">
                    <EditableIcon
                      id={`care-icon-${idx}`}
                      defaultIcon="CheckCircle2"
                      defaultSize={18}
                      defaultBoxWidth={30}
                      defaultBoxHeight={30}
                      defaultBg="transparent"
                    />
                    <div className="flex-1 min-w-0">
                      <InlineEditField
                        value={rule}
                        multiline
                        label={`Edit guest care note ${idx + 1}`}
                        onSave={(val) => handleRuleEdit(idx, val)}
                        className="w-full"
                      >
                        <p className="text-sm sm:text-[15px] font-medium text-[#1F2937] leading-relaxed">
                          {rule}
                        </p>
                      </InlineEditField>
                    </div>
                    <ItemActionButtons
                      disableUp={idx === 0}
                      disableDown={idx === (content.guestCare || []).length - 1}
                      onMoveUp={() => handleMoveRule(idx, -1)}
                      onMoveDown={() => handleMoveRule(idx, 1)}
                      onDuplicate={() => handleDuplicateRule(idx)}
                      onDelete={() => handleDeleteRule(idx)}
                    />
                  </Card>
                </VisualEditable>
              ))}
            </div>
          </section>
        </VisualEditable>
      ),
    },

    custom: {
      label: 'Custom Sections & Photos',
      render: () => (
        <div className="space-y-6">
          <SectionPhotosBlock tab="care" />
          <CustomSectionsBlock tab="care" />
        </div>
      ),
    },
  };

  return (
    <div className="space-y-6">
      <VisualEditable id="care-hero" label="Care Heading">
        <section className="space-y-1.5">
          <InlineEditField
            value={ui.careHeading || 'House Rules & Guest Care'}
            label="Edit Care heading"
            onSave={(val) => updateUiCopy('careHeading', val)}
          >
            <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-[#1F2937]">
              {ui.careHeading || 'House Rules & Guest Care'}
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
            onMoveUp={() => moveSection('care', secKey, -1)}
            onMoveDown={() => moveSection('care', secKey, 1)}
          >
            {entry.render()}
          </EditableSectionWrapper>
        );
      })}
    </div>
  );
}
