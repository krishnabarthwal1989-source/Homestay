import { useRef } from 'react';
import { SlidersHorizontal } from 'lucide-react';
import { useAdmin } from '../context/AdminContext.jsx';
import { useSite } from '../context/SiteContext.jsx';
import {
  getIconComponent,
  resolveIconStyle,
  resolveShapeRadius,
} from '../utils/iconRegistry.js';

/**
 * EditableIcon renders a lucide-react icon inside a customizable shape container.
 * In Visual Editor mode (isEditingActive), owners can:
 *  - Drag the icon anywhere within its section (offsetX, offsetY)
 *  - Click to open the Icon & Shape Customisation Panel for size, shape, color, bg, radius, dimensions, alignment, spacing, and icon replacement.
 * In Preview Mode & Visitor Mode, renders purely the responsive saved icon with zero editing controls.
 */
export default function EditableIcon({
  id,
  defaultIcon = 'Mountain',
  defaultSize = 18,
  defaultBoxWidth = 40,
  defaultBoxHeight = 40,
  defaultShape = 'rounded',
  defaultColor = '#1E4620',
  defaultBg = '#EDF3ED',
  className = '',
}) {
  const {
    isEditingActive,
    activeDevice,
    selectedIconId,
    setSelectedIconId,
    openIconCustomizer,
    snapGrid,
  } = useAdmin();
  const { content, updateIconStyle } = useSite();
  const draggingRef = useRef(false);

  const custom = resolveIconStyle(content.iconStyles, id, activeDevice);
  const iconName = custom.iconName || defaultIcon;
  const IconComp = getIconComponent(iconName, defaultIcon);

  const size = Number(custom.size) || defaultSize;
  const shape = custom.shape || defaultShape;
  const boxWidth =
    Number(custom.boxWidth) ||
    (shape === 'rectangle' ? Math.round(defaultBoxWidth * 1.45) : defaultBoxWidth);
  const boxHeight = Number(custom.boxHeight) || defaultBoxHeight;
  const borderRadius = resolveShapeRadius(shape, custom.borderRadius);
  const color = custom.color || defaultColor;
  const bgColor = custom.bgColor ?? defaultBg;
  const borderColor = custom.borderColor || 'transparent';
  const offsetX = Number(custom.offsetX) || 0;
  const offsetY = Number(custom.offsetY) || 0;
  const margin = custom.margin !== undefined && custom.margin !== '' ? Number(custom.margin) : undefined;
  const padding = custom.padding !== undefined && custom.padding !== '' ? Number(custom.padding) : undefined;
  const align = custom.align || 'center';

  const isSelected = isEditingActive && selectedIconId === id;

  const handlePointerDown = (e) => {
    if (!isEditingActive) return;
    e.stopPropagation();
    draggingRef.current = false;
    const startX = e.clientX;
    const startY = e.clientY;
    const origX = offsetX;
    const origY = offsetY;

    const onMove = (moveEvent) => {
      const dx = moveEvent.clientX - startX;
      const dy = moveEvent.clientY - startY;
      if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
        draggingRef.current = true;
      }
      if (!draggingRef.current) return;
      const grid = snapGrid || 4;
      const nextX = Math.round((origX + dx) / grid) * grid;
      const nextY = Math.round((origY + dy) / grid) * grid;
      updateIconStyle(id, { offsetX: nextX, offsetY: nextY }, activeDevice, { skipHistory: true });
    };

    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      if (draggingRef.current) {
        // Record final move cleanly in history
        updateIconStyle(id, {}, activeDevice);
      }
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  const handleClick = (e) => {
    if (!isEditingActive) return;
    e.preventDefault();
    e.stopPropagation();
    if (draggingRef.current) {
      draggingRef.current = false;
      return;
    }
    setSelectedIconId(id);
    openIconCustomizer(id);
  };

  const alignClass =
    align === 'start' ? 'self-start' : align === 'end' ? 'self-end' : 'self-center';

  const containerStyle = {
    width: `${boxWidth}px`,
    height: `${boxHeight}px`,
    maxWidth: '100%',
    borderRadius,
    backgroundColor: bgColor,
    color,
    border: borderColor && borderColor !== 'transparent' ? `1.5px solid ${borderColor}` : undefined,
    transform: offsetX !== 0 || offsetY !== 0 ? `translate(${offsetX}px, ${offsetY}px)` : undefined,
    margin: margin !== undefined ? `${margin}px` : undefined,
    padding: padding !== undefined ? `${padding}px` : undefined,
  };

  return (
    <span
      role={isEditingActive ? 'button' : undefined}
      tabIndex={isEditingActive ? 0 : undefined}
      aria-label={isEditingActive ? `Customize icon ${id}` : undefined}
      title={isEditingActive ? 'Click to customize icon or drag to move' : undefined}
      onPointerDown={handlePointerDown}
      onClick={handleClick}
      onKeyDown={
        isEditingActive
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                openIconCustomizer(id);
              }
            }
          : undefined
      }
      style={containerStyle}
      className={`relative inline-flex items-center justify-center shrink-0 transition-shadow ${alignClass} ${
        isEditingActive
          ? isSelected
            ? 'ring-2 ring-[#1E4620] ring-offset-2 cursor-grab active:cursor-grabbing'
            : 'hover:ring-2 hover:ring-dashed hover:ring-[#1E4620]/70 hover:ring-offset-1 cursor-pointer'
          : ''
      } ${className}`}
    >
      <IconComp size={size} strokeWidth={2} />
      {isEditingActive && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-1.5 -right-1.5 h-4 w-4 rounded-full bg-[#1E4620] text-white flex items-center justify-center opacity-0 group-hover:opacity-100 hover:opacity-100 shadow-xs"
        >
          <SlidersHorizontal className="h-2.5 w-2.5" />
        </span>
      )}
    </span>
  );
}
