import { useState } from 'react';
import { Plus } from 'lucide-react';
import { useSite } from '../context/SiteContext.jsx';
import Card from './Card.jsx';
import InlineEditField, { ItemActionButtons } from './InlineEditField.jsx';

function makeSectionId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `sec-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

/**
 * Renders owner-created custom content sections for a given tab.
 * Owners can add, edit, duplicate, rearrange (up/down), and delete sections.
 * Visitors see only clean Cards matching the site theme (and nothing if empty).
 */
export default function CustomSectionsBlock({ tab }) {
  const { content, isEditingActive, updateDraft } = useSite();
  const [adding, setAdding] = useState(false);
  const [newHeading, setNewHeading] = useState('');
  const [newBody, setNewBody] = useState('');

  const allSections = Array.isArray(content.customSections) ? content.customSections : [];
  const tabSections = allSections.filter((s) => s.tab === tab);

  if (!tabSections.length && !isEditingActive) {
    return null;
  }

  const handleAdd = (e) => {
    e.preventDefault();
    const heading = newHeading.trim();
    const body = newBody.trim();
    if (!heading && !body) return;
    updateDraft((draft) => {
      const list = Array.isArray(draft.customSections) ? [...draft.customSections] : [];
      list.push({
        id: makeSectionId(),
        tab,
        heading: heading || 'Information',
        body: body || '',
      });
      return { ...draft, customSections: list };
    });
    setNewHeading('');
    setNewBody('');
    setAdding(false);
  };

  const handleEdit = (id, field, value) => {
    updateDraft((draft) => {
      const list = Array.isArray(draft.customSections)
        ? draft.customSections.map((s) => (s.id === id ? { ...s, [field]: value } : s))
        : [];
      return { ...draft, customSections: list };
    });
  };

  const handleDuplicate = (section) => {
    updateDraft((draft) => {
      const list = Array.isArray(draft.customSections) ? [...draft.customSections] : [];
      const idx = list.findIndex((s) => s.id === section.id);
      const copy = {
        ...section,
        id: makeSectionId(),
        heading: `${section.heading} (Copy)`,
      };
      if (idx >= 0) {
        list.splice(idx + 1, 0, copy);
      } else {
        list.push(copy);
      }
      return { ...draft, customSections: list };
    });
  };

  const handleDelete = (id) => {
    updateDraft((draft) => {
      const list = Array.isArray(draft.customSections)
        ? draft.customSections.filter((s) => s.id !== id)
        : [];
      return { ...draft, customSections: list };
    });
  };

  const handleMove = (id, direction) => {
    updateDraft((draft) => {
      const list = Array.isArray(draft.customSections) ? [...draft.customSections] : [];
      const tabIndices = list
        .map((s, i) => (s.tab === tab ? i : -1))
        .filter((i) => i !== -1);
      const posInTab = tabIndices.findIndex((i) => list[i].id === id);
      const targetPosInTab = posInTab + direction;
      if (posInTab < 0 || targetPosInTab < 0 || targetPosInTab >= tabIndices.length) {
        return draft;
      }
      const fromIdx = tabIndices[posInTab];
      const toIdx = tabIndices[targetPosInTab];
      const temp = list[fromIdx];
      list[fromIdx] = list[toIdx];
      list[toIdx] = temp;
      return { ...draft, customSections: list };
    });
  };

  return (
    <section className="space-y-4">
      {tabSections.map((section, idx) => (
        <Card key={section.id} className="space-y-2.5">
          <div className="flex items-start justify-between gap-3">
            <div className="flex-1 min-w-0">
              <InlineEditField
                value={section.heading}
                label="Edit section heading"
                onSave={(val) => handleEdit(section.id, 'heading', val)}
                className="w-full"
              >
                <h2 className="text-xl font-semibold text-[#1F2937]">{section.heading}</h2>
              </InlineEditField>
            </div>
            <ItemActionButtons
              disableUp={idx === 0}
              disableDown={idx === tabSections.length - 1}
              onMoveUp={() => handleMove(section.id, -1)}
              onMoveDown={() => handleMove(section.id, 1)}
              onDuplicate={() => handleDuplicate(section)}
              onDelete={() => handleDelete(section.id)}
            />
          </div>

          <InlineEditField
            value={section.body}
            multiline
            allowEmpty
            label="Edit section text"
            onSave={(val) => handleEdit(section.id, 'body', val)}
            className="w-full"
          >
            <p className="text-sm sm:text-[15px] text-[#52606D] leading-relaxed whitespace-pre-line">
              {section.body}
            </p>
          </InlineEditField>
        </Card>
      ))}

      {isEditingActive && (
        <div>
          {adding ? (
            <Card tint>
              <form onSubmit={handleAdd} className="space-y-3">
                <p className="text-sm font-semibold text-[#1E4620]">Add Information Section</p>
                <input
                  type="text"
                  autoFocus
                  value={newHeading}
                  onChange={(e) => setNewHeading(e.target.value)}
                  placeholder="Section heading"
                  className="w-full min-h-[42px] rounded-xl border border-[#1E4620]/30 bg-[#FFFFFF] px-3.5 py-2 text-sm text-[#1F2937] focus:border-[#1E4620] focus:outline-none"
                />
                <textarea
                  rows={3}
                  value={newBody}
                  onChange={(e) => setNewBody(e.target.value)}
                  placeholder="Section details or paragraph"
                  className="w-full rounded-xl border border-[#1E4620]/30 bg-[#FFFFFF] px-3.5 py-2 text-sm text-[#1F2937] focus:border-[#1E4620] focus:outline-none"
                />
                <div className="flex items-center gap-2">
                  <button
                    type="submit"
                    className="min-h-[40px] px-4 py-1.5 rounded-xl bg-[#1E4620] text-white text-xs font-medium hover:bg-[#163618] cursor-pointer"
                  >
                    Add Section
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAdding(false);
                      setNewHeading('');
                      setNewBody('');
                    }}
                    className="min-h-[40px] px-4 py-1.5 rounded-xl border border-[#E6E3DC] bg-[#FFFFFF] text-xs font-medium text-[#52606D] hover:text-[#1F2937] cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </Card>
          ) : (
            <button
              type="button"
              onClick={() => setAdding(true)}
              className="min-h-[42px] inline-flex items-center gap-1.5 rounded-xl border border-dashed border-[#1E4620]/40 bg-[#EDF3ED]/60 px-4 py-2 text-xs font-medium text-[#1E4620] hover:bg-[#EDF3ED] transition-colors cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>Add Info Section</span>
            </button>
          )}
        </div>
      )}
    </section>
  );
}
