import {
  PasteHereSpot,
  PlacedBlocksList,
  SectionEndControls,
} from './SectionEditorControls.jsx';

/**
 * Wraps each section cleanly:
 * - Visitors see pure section content + any owner-added/pasted blocks (zero edit UI).
 * - In Edit mode: shows "+ Add" (Photo, Text, Icon card) at the end of every section,
 *   and "Paste here" spots between sections whenever the clipboard has an item.
 */
export default function EditableSectionWrapper({
  tab,
  sectionKey,
  showTopPaste = false,
  children,
}) {
  return (
    <div className="space-y-4">
      {showTopPaste && tab && sectionKey && (
        <>
          <PasteHereSpot tab={tab} placementKey={`before:${sectionKey}`} />
          <PlacedBlocksList tab={tab} placementKey={`before:${sectionKey}`} />
        </>
      )}

      {children}

      {tab && sectionKey && (
        <>
          <SectionEndControls tab={tab} sectionKey={sectionKey} />
          <PasteHereSpot tab={tab} placementKey={`between:${sectionKey}`} />
          <PlacedBlocksList tab={tab} placementKey={`between:${sectionKey}`} />
        </>
      )}
    </div>
  );
}
