import { useSite } from '../context/SiteContext.jsx';
import {
  getIconComponent,
  resolveIconStyle,
  resolveShapeRadius,
} from '../utils/iconRegistry.js';

/**
 * Clean icon renderer respecting any saved iconStyles without opening old complex sidebars.
 */
const LEGACY_FG_COLORS = new Set(['#1e4620', '#163618', '#1f2937', '#2f5e32', '#f6dfa4', '#e3b65b']);
const LEGACY_BG_COLORS = new Set(['#edf3ed', '#faf9f6', '#ffffff', '#e6e3dc', 'rgba(227,182,91,0.14)']);

export default function EditableIcon({
  id,
  defaultIcon = 'Mountain',
  defaultSize = 18,
  defaultBoxWidth = 40,
  defaultBoxHeight = 40,
  defaultShape = 'rounded',
  defaultColor = '#8B5E34',
  defaultBg = '#F4E5C8',
  className = '',
}) {
  const { content } = useSite();
  const custom = resolveIconStyle(content.iconStyles, id, 'desktop');
  const iconName = custom.iconName || defaultIcon;
  const IconComp = getIconComponent(iconName, defaultIcon);

  const size = Number(custom.size) || defaultSize;
  const shape = custom.shape || defaultShape;
  const boxWidth = Number(custom.boxWidth) || defaultBoxWidth;
  const boxHeight = Number(custom.boxHeight) || defaultBoxHeight;
  const borderRadius = resolveShapeRadius(shape, custom.borderRadius);

  const rawColor = custom.color || defaultColor;
  const color = LEGACY_FG_COLORS.has(String(rawColor).toLowerCase()) ? '#8B5E34' : rawColor;

  const rawBg = custom.bgColor ?? defaultBg;
  const bgColor = LEGACY_BG_COLORS.has(String(rawBg).toLowerCase()) ? '#F4E5C8' : rawBg;

  return (
    <span
      style={{
        width: `${boxWidth}px`,
        height: `${boxHeight}px`,
        borderRadius,
        backgroundColor: bgColor,
        color,
      }}
      className={`inline-flex items-center justify-center shrink-0 border border-[#D9BF93] ${className}`}
      aria-hidden="true"
    >
      <IconComp size={size} strokeWidth={2} />
    </span>
  );
}
