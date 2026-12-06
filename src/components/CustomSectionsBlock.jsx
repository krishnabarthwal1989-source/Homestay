import { useSite } from '../context/SiteContext.jsx';
import Card from './Card.jsx';
import InlineEditField from './InlineEditField.jsx';
import { EditableItemFrame } from './SectionEditorControls.jsx';

/**
 * Renders any previously saved custom sections for a tab,
 * wired to tap-to-edit text and the single bottom sheet on card tap.
 */
export default function CustomSectionsBlock({ tab }) {
  const { content, updateDraft } = useSite();

  const allSections = Array.isArray(content.customSections) ? content.customSections : [];
  const tabSections = allSections.filter((s) => s.tab === tab);

  if (!tabSections.length) return null;

  const handleEdit = (id, field, value) => {
    updateDraft((draft) => {
      const list = Array.isArray(draft.customSections)
        ? draft.customSections.map((s) => (s.id === id ? { ...s, [field]: value } : s))
        : [];
      return { ...draft, customSections: list };
    });
  };

  const handleDelete = (id) => {
    updateDraft((draft) => ({
      ...draft,
      customSections: (draft.customSections || []).filter((s) => s.id !== id),
    }));
  };

  return (
    <section className="space-y-4">
      {tabSections.map((section) => (
        <EditableItemFrame
          key={section.id}
          id={`custom-sec-${section.id}`}
          kind="card"
          label={section.heading || 'Text Card'}
          tab={tab}
          sectionKey="custom"
          clipboardPayload={{
            kind: 'text',
            title: section.heading || '',
            body: section.body || '',
          }}
          onDelete={() => handleDelete(section.id)}
        >
          <Card className="space-y-2.5 h-full">
            <InlineEditField
              value={section.heading}
              label="Edit heading"
              onSave={(val) => handleEdit(section.id, 'heading', val)}
            >
              <h2 className="text-xl font-semibold text-[#F5EBDD]">{section.heading}</h2>
            </InlineEditField>

            <InlineEditField
              value={section.body}
              multiline
              allowEmpty
              label="Edit text"
              onSave={(val) => handleEdit(section.id, 'body', val)}
              className="w-full"
            >
              <p className="text-sm sm:text-[15px] text-[#D8C7B1] leading-relaxed whitespace-pre-line">
                {section.body}
              </p>
            </InlineEditField>
          </Card>
        </EditableItemFrame>
      ))}
    </section>
  );
}
