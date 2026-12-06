import { useSite } from '../context/SiteContext.jsx';
import {
  getIconComponent,
  resolveIconStyle,
  resolveShapeRadius,
} from '../utils/iconRegistry.js';

/**
 * Clean icon renderer respecting any saved iconStyles without opening old complex sidebars.
 */
const LEGACY_PINE_COLORS = new Set(['#1e4620', '#163618', '#1f2937', '#2f5e32']);
const LEGACY_LIGHT_BGS = new Set(['#edf3ed', '#faf9f6', '#ffffff', '#e6e3dc']);

export default function EditableIcon({
  id,
  defaultIcon = 'Mountain',
  defaultSize = 18,
  defaultBoxWidth = 40,
  defaultBoxHeight = 40,
  defaultShape = 'rounded',
  defaultColor = '#F6DFA4',
  defaultBg = 'rgba(227,182,91,0.14)',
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
  const color = LEGACY_PINE_COLORS.has(String(rawColor).toLowerCase()) ? '#F6DFA4' : rawColor;

  const rawBg = custom.bgColor ?? defaultBg;
  const bgColor = LEGACY_LIGHT_BGS.has(String(rawBg).toLowerCase())
    ? 'rgba(227,182,91,0.14)'
    : rawBg;

  return (
    <span
      style={{
        width: `${boxWidth}px`,
        height: `${boxHeight}px`,
        borderRadius,
        backgroundColor: bgColor,
        color,
      }}
      className={`inline-flex items-center justify-center shrink-0 border border-[rgba(227,182,91,0.28)] ${className}`}
      aria-hidden="true"
    >
      <IconComp size={size} strokeWidth={2} />
    </span>
  );
}
