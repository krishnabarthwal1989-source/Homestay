import {
  Undo2,
  Redo2,
  Monitor,
  Smartphone,
  Eye,
  Pencil,
  Sliders,
  LayoutGrid,
  Save,
  UploadCloud,
  RotateCcw,
  Lock,
} from 'lucide-react';
import { useAdmin } from '../context/AdminContext.jsx';
import { useSite } from '../context/SiteContext.jsx';

/**
 * Floating Owner Studio Bar.
 * Renders ONLY when authenticated as Owner (isAdmin === true).
 * Provides:
 *  - Mode Switcher: Visual Editor | Preview Mode | Visitor Mode (Lock)
 *  - Desktop / Mobile responsive preview toggle
 *  - Undo / Redo
 *  - Save Changes (Draft), Publish Changes (Live), Discard Changes
 *  - Visual Layout Editor toggle & Owner Panel launcher
 */
export default function AdminBar() {
  const {
    isAdmin,
    editorMode,
    setEditorMode,
    previewDevice,
    setPreviewDevice,
    openPanel,
    layoutEditMode,
    setLayoutEditMode,
    setSelectedElementId,
    logout,
  } = useAdmin();

  const {
    hasUnsavedChanges,
    canUndo,
    canRedo,
    undo,
    redo,
    saveDraft,
    savingDraft,
    publishChanges,
    discardDraft,
    saving,
  } = useSite();

  if (!isAdmin) return null;

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      className="fixed bottom-20 left-1/2 z-40 flex max-w-[96vw] -translate-x-1/2 flex-wrap items-center justify-center gap-1 rounded-2xl bg-[#1E4620] px-2.5 py-2 shadow-xl md:bottom-4 border border-white/15"
    >
      {/* 3-Mode Switcher: Editor | Preview | Visitor (Lock) */}
      <div className="inline-flex items-center rounded-xl bg-white/10 p-0.5">
        <button
          type="button"
          onClick={() => setEditorMode('editor')}
          className={`min-h-[34px] inline-flex items-center gap-1 rounded-lg px-2.5 text-xs font-medium transition-colors cursor-pointer ${
            editorMode === 'editor'
              ? 'bg-white text-[#1E4620]'
              : 'text-white/85 hover:text-white'
          }`}
        >
          <Pencil className="h-3.5 w-3.5" />
          <span>Visual Editor</span>
        </button>
        <button
          type="button"
          onClick={() => setEditorMode('preview')}
          className={`min-h-[34px] inline-flex items-center gap-1 rounded-lg px-2.5 text-xs font-medium transition-colors cursor-pointer ${
            editorMode === 'preview'
              ? 'bg-white text-[#1E4620]'
              : 'text-white/85 hover:text-white'
          }`}
        >
          <Eye className="h-3.5 w-3.5" />
          <span>Preview</span>
        </button>
        <button
          type="button"
          onClick={logout}
          title="Return to Visitor Mode & lock Owner access"
          className="min-h-[34px] inline-flex items-center gap-1 rounded-lg px-2.5 text-xs font-medium text-white/80 hover:text-white transition-colors cursor-pointer"
        >
          <Lock className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Visitor Mode</span>
        </button>
      </div>

      {/* Desktop / Mobile Preview Toggle */}
      <div className="inline-flex items-center rounded-xl bg-white/10 p-0.5">
        <button
          type="button"
          aria-label="Desktop view"
          title="Desktop preview & layout"
          onClick={() => setPreviewDevice('desktop')}
          className={`min-h-[34px] min-w-[34px] inline-flex items-center justify-center rounded-lg transition-colors cursor-pointer ${
            previewDevice === 'desktop'
              ? 'bg-white text-[#1E4620]'
              : 'text-white/80 hover:text-white'
          }`}
        >
          <Monitor className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          aria-label="Mobile view"
          title="Mobile preview & layout"
          onClick={() => setPreviewDevice('mobile')}
          className={`min-h-[34px] min-w-[34px] inline-flex items-center justify-center rounded-lg transition-colors cursor-pointer ${
            previewDevice === 'mobile'
              ? 'bg-white text-[#1E4620]'
              : 'text-white/80 hover:text-white'
          }`}
        >
          <Smartphone className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Editor-only Tools */}
      {editorMode === 'editor' && (
        <>
          <button
            type="button"
            onClick={() => openPanel('photos')}
            className="min-h-[34px] inline-flex items-center gap-1 rounded-xl bg-white/10 px-2.5 text-xs font-medium text-white hover:bg-white/20 transition-colors cursor-pointer"
          >
            <Sliders className="h-3.5 w-3.5" />
            <span>Owner Panel</span>
          </button>

          <button
            type="button"
            onClick={() => {
              if (layoutEditMode) setSelectedElementId(null);
              setLayoutEditMode((prev) => !prev);
            }}
            className={`min-h-[34px] inline-flex items-center gap-1 rounded-xl px-2.5 text-xs font-medium transition-colors cursor-pointer ${
              layoutEditMode
                ? 'bg-white text-[#1E4620]'
                : 'bg-white/10 text-white hover:bg-white/20'
            }`}
          >
            <LayoutGrid className="h-3.5 w-3.5" />
            <span>{layoutEditMode ? 'Exit Layout' : 'Layout'}</span>
          </button>

          {/* Undo / Redo */}
          <div className="inline-flex items-center gap-0.5">
            <button
              type="button"
              disabled={!canUndo}
              onClick={undo}
              title="Undo (Ctrl+Z)"
              aria-label="Undo"
              className="min-h-[34px] min-w-[32px] inline-flex items-center justify-center rounded-lg text-white/90 hover:bg-white/15 disabled:opacity-35 cursor-pointer"
            >
              <Undo2 className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              disabled={!canRedo}
              onClick={redo}
              title="Redo (Ctrl+Y)"
              aria-label="Redo"
              className="min-h-[34px] min-w-[32px] inline-flex items-center justify-center rounded-lg text-white/90 hover:bg-white/15 disabled:opacity-35 cursor-pointer"
            >
              <Redo2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </>
      )}

      {/* Save Draft / Publish Live / Discard */}
      {hasUnsavedChanges && (
        <div className="inline-flex items-center gap-1">
          <button
            type="button"
            disabled={savingDraft || saving}
            onClick={() => saveDraft()}
            title="Save working draft without publishing to visitors"
            className="min-h-[34px] inline-flex items-center gap-1 rounded-xl bg-white/15 px-2.5 text-xs font-medium text-white hover:bg-white/25 disabled:opacity-50 cursor-pointer"
          >
            <Save className="h-3.5 w-3.5" />
            <span>{savingDraft ? 'Saving...' : 'Save'}</span>
          </button>

          <button
            type="button"
            disabled={saving}
            onClick={() => publishChanges()}
            title="Publish changes live to visitors via Firestore"
            className="min-h-[34px] inline-flex items-center gap-1 rounded-xl bg-white px-3 text-xs font-semibold text-[#1E4620] hover:bg-white/90 disabled:opacity-50 cursor-pointer"
          >
            <UploadCloud className="h-3.5 w-3.5" />
            <span>{saving ? 'Publishing...' : 'Publish'}</span>
          </button>

          <button
            type="button"
            disabled={saving}
            onClick={() => discardDraft()}
            title="Discard unpublished changes"
            aria-label="Discard changes"
            className="min-h-[34px] inline-flex items-center gap-1 rounded-xl px-2 text-xs text-white/80 hover:text-white cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Discard</span>
          </button>
        </div>
      )}
    </div>
  );
}
