import {
  AlignLeft,
  AlignCenter,
  AlignRight,
  RotateCcw,
  Save,
  UploadCloud,
  X,
  Grid3X3,
  Loader2,
  Monitor,
  Smartphone,
  Undo2,
  Redo2,
} from 'lucide-react';
import { useAdmin } from '../context/AdminContext.jsx';
import { useSite } from '../context/SiteContext.jsx';
import { resolveResponsiveLayoutStyle } from '../utils/iconRegistry.js';

/**
 * Visual Layout Editor Floating Inspector & Alignment Guide Overlay.
 * Supports independent Desktop & Mobile responsive layout adjustments, Undo/Redo,
 * Save Draft, and Publish Changes. Completely hidden in Preview Mode and Visitor Mode.
 */
export default function LayoutInspector() {
  const {
    isEditingActive,
    layoutEditMode,
    setLayoutEditMode,
    previewDevice,
    setPreviewDevice,
    activeDevice,
    selectedElementId,
    setSelectedElementId,
    snapGrid,
    setSnapGrid,
    guides,
  } = useAdmin();

  const {
    content,
    updateLayoutStyle,
    updateDraft,
    saveDraft,
    savingDraft,
    publishChanges,
    saving,
    hasUnsavedChanges,
    canUndo,
    canRedo,
    undo,
    redo,
  } = useSite();

  if (!isEditingActive || !layoutEditMode) return null;

  const selectedStyle = selectedElementId
    ? resolveResponsiveLayoutStyle(content.layoutStyles, selectedElementId, activeDevice)
    : {};

  const updateSelected = (patch) => {
    if (!selectedElementId) return;
    updateLayoutStyle(selectedElementId, patch, activeDevice);
  };

  const resetSelected = () => {
    if (!selectedElementId) return;
    updateDraft((draft) => {
      const next = { ...(draft.layoutStyles || {}) };
      if (next[selectedElementId]) {
        const copy = { ...next[selectedElementId] };
        delete copy[activeDevice];
        if (!copy.desktop && !copy.mobile) {
          delete next[selectedElementId];
        } else {
          next[selectedElementId] = copy;
        }
      }
      return { ...draft, layoutStyles: next };
    });
  };

  const resetAllLayout = () => {
    updateDraft((draft) => ({ ...draft, layoutStyles: {} }));
    setSelectedElementId(null);
  };

  return (
    <>
      {/* Subtle snapping grid backdrop when snapGrid > 0 */}
      {snapGrid > 0 && (
        <div
          aria-hidden="true"
          className="fixed inset-0 z-10 pointer-events-none opacity-25"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(30,70,32,0.18) 1px, transparent 1px), linear-gradient(to bottom, rgba(30,70,32,0.18) 1px, transparent 1px)',
            backgroundSize: `${snapGrid * 2}px ${snapGrid * 2}px`,
          }}
        />
      )}

      {/* Live Alignment Guide Lines while Dragging */}
      {guides.x !== null && (
        <div
          aria-hidden="true"
          className="fixed top-0 bottom-0 z-50 w-px bg-[#1E4620] pointer-events-none"
          style={{ left: `${guides.x}px` }}
        />
      )}
      {guides.y !== null && (
        <div
          aria-hidden="true"
          className="fixed left-0 right-0 z-50 h-px bg-[#1E4620] pointer-events-none"
          style={{ top: `${guides.y}px` }}
        />
      )}

      {/* Floating Inspector Drawer */}
      <aside
        aria-label="Visual Layout Editor controls"
        onClick={(e) => e.stopPropagation()}
        className="fixed top-20 right-4 z-40 w-[calc(100vw-2rem)] max-w-xs max-h-[75vh] overflow-y-auto rounded-2xl border border-[#1E4620]/30 bg-[#FFFFFF]/95 backdrop-blur-md p-4 shadow-xl space-y-3.5 text-xs"
      >
        <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#E6E3DC]">
          <span className="font-semibold text-sm text-[#1E4620]">Visual Layout Editor</span>
          <div className="inline-flex items-center gap-1">
            <button
              type="button"
              disabled={!canUndo}
              onClick={undo}
              title="Undo"
              aria-label="Undo"
              className="min-h-[30px] min-w-[30px] inline-flex items-center justify-center rounded-lg border border-[#E6E3DC] text-[#52606D] hover:text-[#1E4620] disabled:opacity-35 cursor-pointer"
            >
              <Undo2 className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              disabled={!canRedo}
              onClick={redo}
              title="Redo"
              aria-label="Redo"
              className="min-h-[30px] min-w-[30px] inline-flex items-center justify-center rounded-lg border border-[#E6E3DC] text-[#52606D] hover:text-[#1E4620] disabled:opacity-35 cursor-pointer"
            >
              <Redo2 className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => {
                setSelectedElementId(null);
                setLayoutEditMode(false);
              }}
              aria-label="Close Visual Layout Editor"
              className="min-h-[30px] min-w-[30px] inline-flex items-center justify-center rounded-lg text-[#52606D] hover:bg-[#FAF9F6] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Independent Responsive Breakpoint Selector */}
        <div className="flex items-center justify-between gap-2">
          <span className="font-medium text-[#1F2937]">Editing Layout For</span>
          <div className="inline-flex gap-1">
            <button
              type="button"
              onClick={() => setPreviewDevice('desktop')}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-[11px] font-medium cursor-pointer ${
                previewDevice === 'desktop'
                  ? 'bg-[#1E4620] text-white border-[#1E4620]'
                  : 'bg-[#FAF9F6] text-[#52606D] border-[#E6E3DC]'
              }`}
            >
              <Monitor className="h-3 w-3" />
              <span>Desktop</span>
            </button>
            <button
              type="button"
              onClick={() => setPreviewDevice('mobile')}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-[11px] font-medium cursor-pointer ${
                previewDevice === 'mobile'
                  ? 'bg-[#1E4620] text-white border-[#1E4620]'
                  : 'bg-[#FAF9F6] text-[#52606D] border-[#E6E3DC]'
              }`}
            >
              <Smartphone className="h-3 w-3" />
              <span>Mobile</span>
            </button>
          </div>
        </div>

        {/* Grid Snap Selector */}
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 font-medium text-[#1F2937]">
            <Grid3X3 className="h-3.5 w-3.5 text-[#1E4620]" />
            Grid Snap
          </span>
          <div className="inline-flex gap-1">
            {[0, 8, 16].map((sz) => (
              <button
                key={sz}
                type="button"
                onClick={() => setSnapGrid(sz)}
                className={`px-2 py-1 rounded-md border text-[11px] font-medium cursor-pointer ${
                  snapGrid === sz
                    ? 'bg-[#1E4620] text-white border-[#1E4620]'
                    : 'bg-[#FAF9F6] text-[#52606D] border-[#E6E3DC]'
                }`}
              >
                {sz === 0 ? 'Off' : `${sz}px`}
              </button>
            ))}
          </div>
        </div>

        {selectedElementId ? (
          <div className="space-y-3 pt-2 border-t border-[#E6E3DC]">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-[#1F2937] truncate">
                {selectedElementId} ({activeDevice})
              </span>
              <button
                type="button"
                onClick={resetSelected}
                className="inline-flex items-center gap-1 text-[11px] font-medium text-red-700 hover:underline cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" />
                Reset
              </button>
            </div>

            {/* Position X / Y */}
            <div className="grid grid-cols-2 gap-2">
              <label className="space-y-1">
                <span className="text-[11px] text-[#52606D]">Offset X (px)</span>
                <input
                  type="number"
                  value={selectedStyle.x ?? 0}
                  onChange={(e) => updateSelected({ x: Number(e.target.value) || 0 })}
                  className="w-full min-h-[34px] rounded-lg border border-[#E6E3DC] bg-[#FAF9F6] px-2 py-1 tabular-nums"
                />
              </label>
              <label className="space-y-1">
                <span className="text-[11px] text-[#52606D]">Offset Y (px)</span>
                <input
                  type="number"
                  value={selectedStyle.y ?? 0}
                  onChange={(e) => updateSelected({ y: Number(e.target.value) || 0 })}
                  className="w-full min-h-[34px] rounded-lg border border-[#E6E3DC] bg-[#FAF9F6] px-2 py-1 tabular-nums"
                />
              </label>
            </div>

            {/* Width / Height */}
            <div className="grid grid-cols-2 gap-2">
              <label className="space-y-1">
                <span className="text-[11px] text-[#52606D]">Width (px)</span>
                <input
                  type="number"
                  min={48}
                  placeholder="Auto"
                  value={selectedStyle.width ?? ''}
                  onChange={(e) =>
                    updateSelected({
                      width: e.target.value === '' ? undefined : Number(e.target.value),
                    })
                  }
                  className="w-full min-h-[34px] rounded-lg border border-[#E6E3DC] bg-[#FAF9F6] px-2 py-1 tabular-nums"
                />
              </label>
              <label className="space-y-1">
                <span className="text-[11px] text-[#52606D]">Min Height (px)</span>
                <input
                  type="number"
                  min={32}
                  placeholder="Auto"
                  value={selectedStyle.height ?? ''}
                  onChange={(e) =>
                    updateSelected({
                      height: e.target.value === '' ? undefined : Number(e.target.value),
                    })
                  }
                  className="w-full min-h-[34px] rounded-lg border border-[#E6E3DC] bg-[#FAF9F6] px-2 py-1 tabular-nums"
                />
              </label>
            </div>

            {/* Margins, Padding, Border Radius */}
            <div className="grid grid-cols-2 gap-2">
              <label className="space-y-1">
                <span className="text-[10px] text-[#52606D]">Margin Top</span>
                <input
                  type="number"
                  placeholder="0"
                  value={selectedStyle.marginTop ?? ''}
                  onChange={(e) =>
                    updateSelected({
                      marginTop: e.target.value === '' ? undefined : Number(e.target.value),
                    })
                  }
                  className="w-full min-h-[32px] rounded-lg border border-[#E6E3DC] bg-[#FAF9F6] px-2 py-1 tabular-nums"
                />
              </label>
              <label className="space-y-1">
                <span className="text-[10px] text-[#52606D]">Margin Bottom</span>
                <input
                  type="number"
                  placeholder="0"
                  value={selectedStyle.marginBottom ?? ''}
                  onChange={(e) =>
                    updateSelected({
                      marginBottom: e.target.value === '' ? undefined : Number(e.target.value),
                    })
                  }
                  className="w-full min-h-[32px] rounded-lg border border-[#E6E3DC] bg-[#FAF9F6] px-2 py-1 tabular-nums"
                />
              </label>
              <label className="space-y-1">
                <span className="text-[10px] text-[#52606D]">Padding (px)</span>
                <input
                  type="number"
                  min={0}
                  placeholder="Auto"
                  value={selectedStyle.padding ?? ''}
                  onChange={(e) =>
                    updateSelected({
                      padding: e.target.value === '' ? undefined : Number(e.target.value),
                    })
                  }
                  className="w-full min-h-[32px] rounded-lg border border-[#E6E3DC] bg-[#FAF9F6] px-2 py-1 tabular-nums"
                />
              </label>
              <label className="space-y-1">
                <span className="text-[10px] text-[#52606D]">Corner Radius (px)</span>
                <input
                  type="number"
                  min={0}
                  max={999}
                  placeholder="Auto"
                  value={selectedStyle.borderRadius ?? ''}
                  onChange={(e) =>
                    updateSelected({
                      borderRadius: e.target.value === '' ? undefined : Number(e.target.value),
                    })
                  }
                  className="w-full min-h-[32px] rounded-lg border border-[#E6E3DC] bg-[#FAF9F6] px-2 py-1 tabular-nums"
                />
              </label>
            </div>

            {/* Text Alignment */}
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] text-[#52606D]">Alignment</span>
              <div className="inline-flex gap-1">
                {[
                  { id: 'left', icon: AlignLeft },
                  { id: 'center', icon: AlignCenter },
                  { id: 'right', icon: AlignRight },
                ].map(({ id, icon: Icon }) => (
                  <button
                    key={id}
                    type="button"
                    aria-label={`Align ${id}`}
                    onClick={() => updateSelected({ textAlign: id })}
                    className={`min-h-[30px] min-w-[30px] inline-flex items-center justify-center rounded-lg border cursor-pointer ${
                      selectedStyle.textAlign === id
                        ? 'bg-[#1E4620] text-white border-[#1E4620]'
                        : 'bg-[#FAF9F6] text-[#52606D] border-[#E6E3DC]'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <p className="text-xs text-[#52606D] leading-relaxed">
            Click any card, text block, photo, badge, or button on the page to drag, resize corners/edges, or adjust Desktop &amp; Mobile spacing independently.
          </p>
        )}

        {/* Footer Actions */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#E6E3DC]">
          <button
            type="button"
            onClick={resetAllLayout}
            className="min-h-[34px] px-2 py-1 rounded-lg border border-[#E6E3DC] text-[11px] font-medium text-[#52606D] hover:text-red-700 cursor-pointer"
          >
            Reset All
          </button>

          <div className="inline-flex items-center gap-1.5">
            <button
              type="button"
              disabled={savingDraft}
              onClick={() => saveDraft()}
              className="min-h-[34px] inline-flex items-center gap-1 rounded-lg border border-[#1E4620]/30 bg-[#EDF3ED] px-2.5 py-1 text-[11px] font-medium text-[#1E4620] hover:bg-[#1E4620] hover:text-white disabled:opacity-50 cursor-pointer"
            >
              {savingDraft ? <Loader2 className="h-3 w-3 animate-spin" /> : <Save className="h-3 w-3" />}
              <span>Save</span>
            </button>

            <button
              type="button"
              disabled={!hasUnsavedChanges || saving}
              onClick={() => publishChanges()}
              className="min-h-[34px] inline-flex items-center gap-1 rounded-lg bg-[#1E4620] px-2.5 py-1 text-[11px] font-medium text-white hover:bg-[#163618] disabled:opacity-50 cursor-pointer"
            >
              {saving ? (
                <Loader2 className="h-3 w-3 animate-spin" />
              ) : (
                <UploadCloud className="h-3 w-3" />
              )}
              <span>Publish</span>
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
