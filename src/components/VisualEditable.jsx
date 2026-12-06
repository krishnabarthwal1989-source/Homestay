import { useRef } from 'react';
import { Move } from 'lucide-react';
import { useAdmin } from '../context/AdminContext.jsx';
import { useSite } from '../context/SiteContext.jsx';
import { resolveResponsiveLayoutStyle } from '../utils/iconRegistry.js';

function snapValue(val, grid) {
  if (!grid || grid <= 1) return Math.round(val);
  return Math.round(val / grid) * grid;
}

/**
 * VisualEditable wraps cards, text blocks, buttons, badges, photos, and decorative elements.
 * - Independent desktop & mobile layout adjustments saved to Firestore via layoutStyles.
 * - Drag-to-move with grid snapping and live sibling alignment guides.
 * - Corner & edge resize handles for width & height.
 * - Border radius, background, color, margins, padding, and alignment customization.
 * - Zero editing controls in Preview Mode or Visitor Mode (!isEditingActive).
 */
export default function VisualEditable({
  id,
  label = 'Element',
  inline = false,
  className = '',
  children,
}) {
  const {
    isEditingActive,
    layoutEditMode,
    activeDevice,
    selectedElementId,
    setSelectedElementId,
    snapGrid,
    setGuides,
  } = useAdmin();
  const { content, updateLayoutStyle } = useSite();

  const elRef = useRef(null);
  const styleData = resolveResponsiveLayoutStyle(content.layoutStyles, id, activeDevice);
  const isEditing = Boolean(isEditingActive && layoutEditMode);
  const isSelected = isEditing && selectedElementId === id;

  const handleDragStart = (e) => {
    if (!isEditing) return;
    e.preventDefault();
    e.stopPropagation();
    setSelectedElementId(id);

    const startClientX = e.clientX;
    const startClientY = e.clientY;
    const origX = Number(styleData.x) || 0;
    const origY = Number(styleData.y) || 0;

    const otherRects = Array.from(document.querySelectorAll('[data-visual-id]'))
      .filter((node) => node.getAttribute('data-visual-id') !== id)
      .map((node) => node.getBoundingClientRect());

    const startRect = elRef.current?.getBoundingClientRect();
    let finalX = origX;
    let finalY = origY;

    const onMove = (moveEvent) => {
      const dx = moveEvent.clientX - startClientX;
      const dy = moveEvent.clientY - startClientY;
      finalX = snapValue(origX + dx, snapGrid);
      finalY = snapValue(origY + dy, snapGrid);

      let guideX = null;
      let guideY = null;

      if (startRect) {
        const curLeft = startRect.left + (finalX - origX);
        const curCenterX = curLeft + startRect.width / 2;
        const curTop = startRect.top + (finalY - origY);
        const curCenterY = curTop + startRect.height / 2;
        const viewportCenterX = window.innerWidth / 2;

        if (Math.abs(curCenterX - viewportCenterX) <= 6) {
          guideX = viewportCenterX;
        }

        for (const r of otherRects) {
          const rCenterX = r.left + r.width / 2;
          const rCenterY = r.top + r.height / 2;
          if (Math.abs(curLeft - r.left) <= 6) {
            guideX = r.left;
          } else if (Math.abs(curCenterX - rCenterX) <= 6) {
            guideX = rCenterX;
          }
          if (Math.abs(curTop - r.top) <= 6) {
            guideY = r.top;
          } else if (Math.abs(curCenterY - rCenterY) <= 6) {
            guideY = rCenterY;
          }
        }
      }

      setGuides({ x: guideX, y: guideY });
      updateLayoutStyle(id, { x: finalX, y: finalY }, activeDevice, { skipHistory: true });
    };

    const onUp = () => {
      setGuides({ x: null, y: null });
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      if (finalX !== origX || finalY !== origY) {
        updateLayoutStyle(id, { x: finalX, y: finalY }, activeDevice);
      }
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  const handleResizeStart = (e, axis) => {
    if (!isEditing) return;
    e.preventDefault();
    e.stopPropagation();
    setSelectedElementId(id);

    const rect = elRef.current?.getBoundingClientRect();
    const startClientX = e.clientX;
    const startClientY = e.clientY;
    const origW = Number(styleData.width) || Math.round(rect?.width || 240);
    const origH = Number(styleData.height) || Math.round(rect?.height || 64);
    let lastPatch = {};

    const onMove = (moveEvent) => {
      const dx = moveEvent.clientX - startClientX;
      const dy = moveEvent.clientY - startClientY;
      const patch = {};

      if (axis.includes('e')) {
        patch.width = Math.max(48, snapValue(origW + dx, snapGrid));
      }
      if (axis.includes('s')) {
        patch.height = Math.max(32, snapValue(origH + dy, snapGrid));
      }

      lastPatch = patch;
      updateLayoutStyle(id, patch, activeDevice, { skipHistory: true });
    };

    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      if (Object.keys(lastPatch).length > 0) {
        updateLayoutStyle(id, lastPatch, activeDevice);
      }
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  const appliedStyle = {};
  const x = Number(styleData.x) || 0;
  const y = Number(styleData.y) || 0;
  if (x !== 0 || y !== 0) {
    appliedStyle.transform = `translate(${x}px, ${y}px)`;
  }
  if (styleData.width) {
    appliedStyle.width = `${Number(styleData.width)}px`;
    appliedStyle.maxWidth = '100%';
  }
  if (styleData.height) {
    appliedStyle.minHeight = `${Number(styleData.height)}px`;
  }
  if (styleData.marginTop !== undefined && styleData.marginTop !== '') {
    appliedStyle.marginTop = `${Number(styleData.marginTop)}px`;
  }
  if (styleData.marginBottom !== undefined && styleData.marginBottom !== '') {
    appliedStyle.marginBottom = `${Number(styleData.marginBottom)}px`;
  }
  if (styleData.padding !== undefined && styleData.padding !== '') {
    appliedStyle.padding = `${Number(styleData.padding)}px`;
  }
  if (styleData.borderRadius !== undefined && styleData.borderRadius !== '') {
    appliedStyle.borderRadius = `${Number(styleData.borderRadius)}px`;
  }
  if (styleData.textAlign) {
    appliedStyle.textAlign = styleData.textAlign;
  }

  const Tag = inline ? 'span' : 'div';

  return (
    <Tag
      ref={elRef}
      data-visual-id={id}
      style={appliedStyle}
      onClick={
        isEditing
          ? (e) => {
              e.stopPropagation();
              setSelectedElementId(id);
            }
          : undefined
      }
      className={`relative ${inline ? 'inline-block' : ''} ${
        isEditing
          ? isSelected
            ? 'outline-2 outline-[#1E4620] outline-offset-2 rounded-2xl z-20'
            : 'hover:outline-1 hover:outline-dashed hover:outline-[#1E4620]/60 hover:outline-offset-2 rounded-2xl cursor-pointer'
          : ''
      } ${className}`}
    >
      {children}

      {isSelected && (
        <>
          <button
            type="button"
            onPointerDown={handleDragStart}
            aria-label={`Drag to move ${label}`}
            title="Drag to move"
            className="absolute -top-3.5 left-2 z-30 inline-flex items-center gap-1 rounded-md bg-[#1E4620] px-2 py-0.5 text-[11px] font-medium text-white shadow-sm cursor-grab active:cursor-grabbing select-none whitespace-nowrap"
          >
            <Move className="h-3 w-3" />
            <span>{label}</span>
          </button>

          {/* Right edge resize handle (Width) */}
          <div
            role="separator"
            aria-label="Resize width"
            onPointerDown={(e) => handleResizeStart(e, 'e')}
            className="absolute top-1/2 -right-2 -translate-y-1/2 z-30 h-7 w-3 rounded-full bg-[#1E4620] border-2 border-white shadow cursor-ew-resize"
          />

          {/* Bottom edge resize handle (Height) */}
          <div
            role="separator"
            aria-label="Resize height"
            onPointerDown={(e) => handleResizeStart(e, 's')}
            className="absolute -bottom-2 left-1/2 -translate-x-1/2 z-30 h-3 w-7 rounded-full bg-[#1E4620] border-2 border-white shadow cursor-ns-resize"
          />

          {/* Bottom-right corner resize handle (Width & Height) */}
          <div
            role="separator"
            aria-label="Resize width and height"
            onPointerDown={(e) => handleResizeStart(e, 'se')}
            className="absolute -bottom-2 -right-2 z-30 h-4 w-4 rounded-sm bg-[#1E4620] border-2 border-white shadow cursor-nwse-resize"
          />
        </>
      )}
    </Tag>
  );
}
