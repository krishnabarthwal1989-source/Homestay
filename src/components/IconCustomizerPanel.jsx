import { useState } from 'react';
import {
  Search,
  RotateCcw,
  Trash2,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Monitor,
  Smartphone,
  Save,
  UploadCloud,
  Loader2,
} from 'lucide-react';
import { useAdmin } from '../context/AdminContext.jsx';
import { useSite } from '../context/SiteContext.jsx';
import {
  ICON_REGISTRY,
  ICON_NAMES,
  ICON_SHAPES,
  PALETTE_SWATCHES,
  getIconComponent,
  resolveIconStyle,
  resolveShapeRadius,
} from '../utils/iconRegistry.js';

const ICON_SLOTS = [
  { id: 'layout-0', label: 'Layout 1 (Store & Lounge)', defaultIcon: 'Store' },
  { id: 'layout-1', label: 'Layout 2 (Double Rooms)', defaultIcon: 'BedDouble' },
  { id: 'layout-2', label: 'Layout 3 (Host Floor)', defaultIcon: 'Home' },
  { id: 'layout-3', label: 'Layout 4 (Side Wing)', defaultIcon: 'DoorOpen' },
  { id: 'highlight-0', label: 'Highlight 1', defaultIcon: 'Car' },
  { id: 'highlight-1', label: 'Highlight 2', defaultIcon: 'ParkingSquare' },
  { id: 'highlight-2', label: 'Highlight 3', defaultIcon: 'Footprints' },
  { id: 'highlight-3', label: 'Highlight 4', defaultIcon: 'Wind' },
  { id: 'highlight-4', label: 'Highlight 5', defaultIcon: 'VolumeX' },
  { id: 'highlight-5', label: 'Highlight 6', defaultIcon: 'Sun' },
  { id: 'highlight-6', label: 'Highlight 7', defaultIcon: 'BatteryCharging' },
  { id: 'rates-kitchen', label: 'Rates: Home Kitchen Icon', defaultIcon: 'Utensils' },
  { id: 'rates-shop', label: 'Rates: Upstairs Shop Icon', defaultIcon: 'Store' },
  { id: 'rates-info', label: 'Rates: Tariff Info Icon', defaultIcon: 'Info' },
  { id: 'questions-facts', label: 'Questions: Property Facts Icon', defaultIcon: 'HelpCircle' },
  { id: 'book-host', label: 'Book: Host Icon', defaultIcon: 'User' },
  { id: 'book-address', label: 'Book: Location Icon', defaultIcon: 'MapPin' },
  { id: 'book-phone', label: 'Book: Phone Icon', defaultIcon: 'Phone' },
];

export default function IconCustomizerPanel() {
  const {
    selectedIconId,
    setSelectedIconId,
    previewDevice,
    setPreviewDevice,
    activeDevice,
    features,
    addFeature,
    removeFeature,
  } = useAdmin();
  const {
    content,
    updateIconStyle,
    updateDraft,
    saveDraft,
    savingDraft,
    publishChanges,
    saving,
  } = useSite();

  const activeId = selectedIconId || ICON_SLOTS[0].id;
  const activeSlotMeta = ICON_SLOTS.find((s) => s.id === activeId) || {
    id: activeId,
    label: activeId,
    defaultIcon: 'Mountain',
  };

  const style = resolveIconStyle(content.iconStyles, activeId, activeDevice);
  const currentIconName = style.iconName || activeSlotMeta.defaultIcon;
  const PreviewIcon = getIconComponent(currentIconName, activeSlotMeta.defaultIcon);
  const currentShape = style.shape || 'rounded';
  const currentSize = Number(style.size) || 20;
  const currentW =
    Number(style.boxWidth) || (currentShape === 'rectangle' ? 58 : 40);
  const currentH = Number(style.boxHeight) || 40;
  const currentColor = style.color || '#1E4620';
  const currentBg = style.bgColor ?? '#EDF3ED';
  const currentBorder = style.borderColor || 'transparent';
  const currentRadius = resolveShapeRadius(currentShape, style.borderRadius);

  const [iconQuery, setIconQuery] = useState('');
  const [featIcon, setFeatIcon] = useState('Mountain');
  const [featLabel, setFeatLabel] = useState('');
  const [featFile, setFeatFile] = useState(null);

  const filteredIcons = ICON_NAMES.filter((name) =>
    name.toLowerCase().includes(iconQuery.trim().toLowerCase())
  );

  const patchIcon = (patch) => {
    updateIconStyle(activeId, patch, activeDevice);
  };

  const resetIcon = () => {
    updateDraft((draft) => {
      const next = { ...(draft.iconStyles || {}) };
      delete next[activeId];
      return { ...draft, iconStyles: next };
    });
  };

  return (
    <div className="mt-4 space-y-5">
      {/* Target Icon Slot & Responsive Device Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="flex-1 min-w-[200px] space-y-1">
          <span className="block text-xs font-medium text-[#52606D]">Select Icon to Customise</span>
          <select
            value={activeId}
            onChange={(e) => setSelectedIconId(e.target.value)}
            className="w-full min-h-[40px] rounded-xl border border-[#E6E3DC] bg-[#FFFFFF] px-3 py-1.5 text-sm text-[#1F2937] focus:border-[#1E4620] focus:outline-none"
          >
            {ICON_SLOTS.map((slot) => (
              <option key={slot.id} value={slot.id}>
                {slot.label}
              </option>
            ))}
            {!ICON_SLOTS.some((s) => s.id === activeId) && (
              <option value={activeId}>{activeId}</option>
            )}
          </select>
        </label>

        <div className="space-y-1">
          <span className="block text-xs font-medium text-[#52606D]">Breakpoint</span>
          <div className="inline-flex gap-1">
            <button
              type="button"
              onClick={() => setPreviewDevice('desktop')}
              className={`min-h-[40px] inline-flex items-center gap-1 rounded-xl border px-2.5 text-xs font-medium cursor-pointer ${
                previewDevice === 'desktop'
                  ? 'bg-[#1E4620] text-white border-[#1E4620]'
                  : 'bg-[#FFFFFF] text-[#52606D] border-[#E6E3DC]'
              }`}
            >
              <Monitor className="h-3.5 w-3.5" />
              <span>Desktop</span>
            </button>
            <button
              type="button"
              onClick={() => setPreviewDevice('mobile')}
              className={`min-h-[40px] inline-flex items-center gap-1 rounded-xl border px-2.5 text-xs font-medium cursor-pointer ${
                previewDevice === 'mobile'
                  ? 'bg-[#1E4620] text-white border-[#1E4620]'
                  : 'bg-[#FFFFFF] text-[#52606D] border-[#E6E3DC]'
              }`}
            >
              <Smartphone className="h-3.5 w-3.5" />
              <span>Mobile</span>
            </button>
          </div>
        </div>
      </div>

      {/* Live Preview Stage */}
      <div className="rounded-2xl border border-[#E6E3DC] bg-[#FFFFFF] p-4 space-y-2">
        <div className="flex items-center justify-between text-xs text-[#52606D]">
          <span>Live Preview ({activeDevice})</span>
          <button
            type="button"
            onClick={resetIcon}
            className="inline-flex items-center gap-1 text-red-700 hover:underline cursor-pointer"
          >
            <RotateCcw className="h-3 w-3" />
            <span>Reset Icon</span>
          </button>
        </div>
        <div
          className={`flex min-h-[84px] items-center rounded-xl bg-[#FAF9F6] border border-dashed border-[#E6E3DC] p-4 ${
            style.align === 'start'
              ? 'justify-start'
              : style.align === 'end'
                ? 'justify-end'
                : 'justify-center'
          }`}
        >
          <span
            style={{
              width: `${currentW}px`,
              height: `${currentH}px`,
              borderRadius: currentRadius,
              backgroundColor: currentBg,
              color: currentColor,
              border:
                currentBorder && currentBorder !== 'transparent'
                  ? `1.5px solid ${currentBorder}`
                  : undefined,
            }}
            className="inline-flex items-center justify-center transition-all"
          >
            <PreviewIcon size={currentSize} strokeWidth={2} />
          </span>
        </div>
        <p className="text-[11px] text-[#52606D]">
          Tip: You can also drag any icon directly inside its section on the page to reposition it.
        </p>
      </div>

      {/* Shape Presets */}
      <div className="space-y-2">
        <p className="text-xs font-semibold text-[#1F2937]">Shape</p>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {ICON_SHAPES.map((sh) => (
            <button
              key={sh.id}
              type="button"
              onClick={() =>
                patchIcon({
                  shape: sh.id,
                  borderRadius: sh.defaultRadius,
                  ...(sh.id === 'rectangle'
                    ? { boxWidth: Math.max(currentW, 64), boxHeight: Math.min(currentH, 42) }
                    : { boxWidth: currentH, boxHeight: currentH }),
                })
              }
              className={`min-h-[38px] rounded-xl border px-3 py-1.5 text-xs font-medium cursor-pointer ${
                currentShape === sh.id
                  ? 'border-[#1E4620] bg-[#1E4620] text-white'
                  : 'border-[#E6E3DC] bg-[#FFFFFF] text-[#1F2937] hover:bg-[#EDF3ED]'
              }`}
            >
              {sh.label}
            </button>
          ))}
        </div>
      </div>

      {/* Dimensions, Icon Size, Border Radius */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
        <label className="space-y-1">
          <span className="text-[#52606D]">Icon Size ({currentSize}px)</span>
          <input
            type="range"
            min={12}
            max={48}
            value={currentSize}
            onChange={(e) => patchIcon({ size: Number(e.target.value) })}
            className="w-full accent-[#1E4620]"
          />
        </label>
        <label className="space-y-1">
          <span className="text-[#52606D]">Width ({currentW}px)</span>
          <input
            type="range"
            min={24}
            max={140}
            value={currentW}
            onChange={(e) => patchIcon({ boxWidth: Number(e.target.value) })}
            className="w-full accent-[#1E4620]"
          />
        </label>
        <label className="space-y-1">
          <span className="text-[#52606D]">Height ({currentH}px)</span>
          <input
            type="range"
            min={24}
            max={120}
            value={currentH}
            onChange={(e) => patchIcon({ boxHeight: Number(e.target.value) })}
            className="w-full accent-[#1E4620]"
          />
        </label>
        <label className="space-y-1">
          <span className="text-[#52606D]">Radius ({style.borderRadius ?? 12}px)</span>
          <input
            type="range"
            min={0}
            max={60}
            value={Math.min(60, Number(style.borderRadius ?? 12))}
            onChange={(e) => patchIcon({ borderRadius: Number(e.target.value) })}
            className="w-full accent-[#1E4620]"
          />
        </label>
      </div>

      {/* Position, Spacing & Alignment */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs">
        <label className="space-y-1">
          <span className="text-[#52606D]">Move X</span>
          <input
            type="number"
            value={style.offsetX ?? 0}
            onChange={(e) => patchIcon({ offsetX: Number(e.target.value) || 0 })}
            className="w-full min-h-[34px] rounded-lg border border-[#E6E3DC] bg-[#FFFFFF] px-2 py-1 tabular-nums"
          />
        </label>
        <label className="space-y-1">
          <span className="text-[#52606D]">Move Y</span>
          <input
            type="number"
            value={style.offsetY ?? 0}
            onChange={(e) => patchIcon({ offsetY: Number(e.target.value) || 0 })}
            className="w-full min-h-[34px] rounded-lg border border-[#E6E3DC] bg-[#FFFFFF] px-2 py-1 tabular-nums"
          />
        </label>
        <label className="space-y-1">
          <span className="text-[#52606D]">Padding</span>
          <input
            type="number"
            min={0}
            max={32}
            value={style.padding ?? ''}
            placeholder="0"
            onChange={(e) =>
              patchIcon({ padding: e.target.value === '' ? undefined : Number(e.target.value) })
            }
            className="w-full min-h-[34px] rounded-lg border border-[#E6E3DC] bg-[#FFFFFF] px-2 py-1 tabular-nums"
          />
        </label>
        <label className="space-y-1">
          <span className="text-[#52606D]">Margin</span>
          <input
            type="number"
            min={0}
            max={32}
            value={style.margin ?? ''}
            placeholder="0"
            onChange={(e) =>
              patchIcon({ margin: e.target.value === '' ? undefined : Number(e.target.value) })
            }
            className="w-full min-h-[34px] rounded-lg border border-[#E6E3DC] bg-[#FFFFFF] px-2 py-1 tabular-nums"
          />
        </label>
        <div className="space-y-1">
          <span className="text-[#52606D] block">Align</span>
          <div className="inline-flex gap-1">
            {[
              { id: 'start', icon: AlignLeft },
              { id: 'center', icon: AlignCenter },
              { id: 'end', icon: AlignRight },
            ].map(({ id, icon: AIcon }) => (
              <button
                key={id}
                type="button"
                aria-label={`Align ${id}`}
                onClick={() => patchIcon({ align: id })}
                className={`min-h-[34px] min-w-[28px] inline-flex items-center justify-center rounded-lg border cursor-pointer ${
                  (style.align || 'center') === id
                    ? 'bg-[#1E4620] text-white border-[#1E4620]'
                    : 'bg-[#FFFFFF] text-[#52606D] border-[#E6E3DC]'
                }`}
              >
                <AIcon className="h-3.5 w-3.5" />
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Colors: Icon Foreground & Background */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="font-medium text-[#1F2937]">Icon Colour</span>
            <input
              type="color"
              value={currentColor.startsWith('#') ? currentColor : '#1E4620'}
              onChange={(e) => patchIcon({ color: e.target.value })}
              className="h-6 w-8 rounded border border-[#E6E3DC] cursor-pointer"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {PALETTE_SWATCHES.filter((c) => c !== 'transparent').map((swatch) => (
              <button
                key={`fg-${swatch}`}
                type="button"
                aria-label={`Icon color ${swatch}`}
                onClick={() => patchIcon({ color: swatch })}
                style={{ backgroundColor: swatch }}
                className={`h-6 w-6 rounded-md border cursor-pointer ${
                  currentColor === swatch ? 'ring-2 ring-[#1E4620] ring-offset-1' : 'border-[#E6E3DC]'
                }`}
              />
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="font-medium text-[#1F2937]">Background Colour</span>
            <input
              type="color"
              value={currentBg.startsWith('#') ? currentBg : '#EDF3ED'}
              onChange={(e) => patchIcon({ bgColor: e.target.value })}
              className="h-6 w-8 rounded border border-[#E6E3DC] cursor-pointer"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {PALETTE_SWATCHES.map((swatch) => (
              <button
                key={`bg-${swatch}`}
                type="button"
                aria-label={`Background color ${swatch}`}
                onClick={() => patchIcon({ bgColor: swatch })}
                style={{
                  backgroundColor: swatch === 'transparent' ? '#FFFFFF' : swatch,
                }}
                className={`h-6 w-6 rounded-md border cursor-pointer text-[9px] font-bold text-red-600 ${
                  currentBg === swatch ? 'ring-2 ring-[#1E4620] ring-offset-1' : 'border-[#E6E3DC]'
                }`}
              >
                {swatch === 'transparent' ? '×' : ''}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Replace with any lucide-react Icon */}
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold text-[#1F2937]">Replace Icon (lucide-react)</span>
          <div className="relative w-44">
            <Search className="h-3.5 w-3.5 text-[#52606D] absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={iconQuery}
              onChange={(e) => setIconQuery(e.target.value)}
              placeholder="Search icons..."
              className="w-full min-h-[32px] rounded-lg border border-[#E6E3DC] bg-[#FFFFFF] pl-8 pr-2 text-xs text-[#1F2937] focus:border-[#1E4620] focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-7 sm:grid-cols-9 gap-1.5 max-h-40 overflow-y-auto rounded-xl border border-[#E6E3DC] bg-[#FFFFFF] p-2">
          {filteredIcons.map((name) => {
            const Comp = ICON_REGISTRY[name];
            return (
              <button
                key={name}
                type="button"
                title={name}
                aria-label={name}
                onClick={() => patchIcon({ iconName: name })}
                className={`min-h-[36px] inline-flex items-center justify-center rounded-lg border transition-colors cursor-pointer ${
                  currentIconName === name
                    ? 'border-[#1E4620] bg-[#1E4620] text-white'
                    : 'border-transparent bg-[#FAF9F6] text-[#1F2937] hover:border-[#1E4620]/40'
                }`}
              >
                <Comp size={17} />
              </button>
            );
          })}
        </div>
      </div>

      {/* Save / Publish Icon Changes */}
      <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-[#E6E3DC]">
        <button
          type="button"
          disabled={savingDraft}
          onClick={() => saveDraft()}
          className="min-h-[38px] inline-flex items-center gap-1.5 rounded-xl border border-[#1E4620]/30 bg-[#EDF3ED] px-3.5 py-1.5 text-xs font-medium text-[#1E4620] hover:bg-[#1E4620] hover:text-white cursor-pointer"
        >
          {savingDraft ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
          <span>Save Draft</span>
        </button>
        <button
          type="button"
          disabled={saving}
          onClick={() => publishChanges()}
          className="min-h-[38px] inline-flex items-center gap-1.5 rounded-xl bg-[#1E4620] px-4 py-1.5 text-xs font-medium text-white hover:bg-[#163618] cursor-pointer"
        >
          {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <UploadCloud className="h-3.5 w-3.5" />}
          <span>Publish to Firestore</span>
        </button>
      </div>

      {/* Custom Feature Chips Builder (Preserved) */}
      <div className="pt-4 border-t border-[#E6E3DC] space-y-3">
        <p className="text-sm font-semibold text-[#1F2937]">Custom Feature Chips (Explore)</p>
        <div className="flex flex-wrap gap-1.5">
          {ICON_NAMES.slice(0, 12).map((n) => {
            const Comp = ICON_REGISTRY[n];
            return (
              <button
                key={`chip-${n}`}
                type="button"
                title={n}
                onClick={() => {
                  setFeatIcon(n);
                  setFeatFile(null);
                }}
                className={`min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg border p-1.5 cursor-pointer ${
                  featIcon === n && !featFile
                    ? 'border-[#1E4620] bg-[#1E4620]/10 text-[#1E4620]'
                    : 'border-[#E6E3DC] bg-[#FFFFFF] text-[#1F2937]'
                }`}
              >
                <Comp size={16} />
              </button>
            );
          })}
        </div>
        <label className="block text-xs text-[#52606D]">
          Or upload your own icon image:
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setFeatFile(e.target.files?.[0] || null)}
            className="mt-1 block text-xs text-[#1F2937]"
          />
        </label>
        <div className="flex flex-col sm:flex-row gap-2">
          <input
            value={featLabel}
            onChange={(e) => setFeatLabel(e.target.value)}
            placeholder="Custom feature name"
            className="flex-1 min-h-[40px] rounded-xl border border-[#E6E3DC] bg-[#FFFFFF] px-3 py-1.5 text-sm text-[#1F2937] focus:border-[#1E4620] focus:outline-none"
          />
          <button
            type="button"
            onClick={async () => {
              if (featLabel.trim()) {
                await addFeature(featIcon, featLabel.trim(), featFile);
                setFeatLabel('');
                setFeatFile(null);
              }
            }}
            className="min-h-[40px] rounded-xl bg-[#1E4620] px-4 py-1.5 text-xs font-medium text-white hover:bg-[#163618] cursor-pointer whitespace-nowrap"
          >
            + Add Feature Chip
          </button>
        </div>

        {features.length > 0 && (
          <ul className="space-y-1.5">
            {features.map((f) => (
              <li
                key={f.id}
                className="flex items-center justify-between rounded-xl border border-[#E6E3DC] bg-[#FFFFFF] px-3 py-2 text-sm"
              >
                <span className="truncate">{f.label}</span>
                <button
                  type="button"
                  aria-label={`Remove ${f.label}`}
                  onClick={() => removeFeature(f.id)}
                  className="min-h-[30px] min-w-[30px] inline-flex items-center justify-center rounded-lg text-red-600 hover:bg-red-50 cursor-pointer"
                >
                  <Trash2 size={14} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
