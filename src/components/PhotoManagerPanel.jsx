import { useState } from 'react';
import {
  Upload,
  Trash2,
  ArrowUp,
  ArrowDown,
  Save,
  UploadCloud,
  Loader2,
  Crop,
  Image as ImageIcon,
} from 'lucide-react';
import { useAdmin } from '../context/AdminContext.jsx';
import { useSite } from '../context/SiteContext.jsx';
import { ASPECT_CLASSES } from './PhotoSlot.jsx';

const PLACEMENT_OPTIONS = [
  { id: 'explore', label: 'Explore Gallery' },
  { id: 'rates', label: 'Rates & Rooms Section' },
  { id: 'care', label: 'Guest Care Section' },
  { id: 'questions', label: 'Questions & Facts Section' },
  { id: 'book', label: 'Book & Contact Section' },
];

const ASPECT_OPTIONS = [
  { id: '4/3', label: '4:3 Standard' },
  { id: '16/9', label: '16:9 Wide' },
  { id: '3/2', label: '3:2 Photo' },
  { id: '1/1', label: '1:1 Square' },
  { id: '3/4', label: '3:4 Portrait' },
];

export default function PhotoManagerPanel() {
  const {
    photos,
    setPhoto,
    removePhoto,
    extra,
    addExtra,
    updateExtra,
    replaceExtraFile,
    reorderExtra,
    removeExtra,
    photoBusySlot,
    selectedPhotoKey,
    setSelectedPhotoKey,
    setLayoutEditMode,
    setPanelOpen,
  } = useAdmin();

  const {
    content,
    updatePhotoMeta,
    saveDraft,
    savingDraft,
    publishChanges,
    saving,
  } = useSite();

  const [newCaption, setNewCaption] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newPlacement, setNewPlacement] = useState('explore');
  const [newAspect, setNewAspect] = useState('4/3');
  const [dragIdx, setDragIdx] = useState(null);

  const mainSlots = content.photoPlaceholders || [];

  // Determine which photo is currently open in the crop/meta inspector
  const activeKey = selectedPhotoKey || (mainSlots[0] ? `slot:${mainSlots[0].key}` : null);
  const isSlotSelected = activeKey?.startsWith('slot:');
  const isExtraSelected = activeKey?.startsWith('extra:');
  const slotId = isSlotSelected ? activeKey.slice(5) : null;
  const extraId = isExtraSelected ? activeKey.slice(6) : null;

  const selectedExtra = isExtraSelected ? extra.find((x) => x.id === extraId) : null;
  const selectedSlotRaw = slotId ? photos[slotId] || content.photos?.[slotId] : null;
  const selectedSlotSrc = typeof selectedSlotRaw === 'string' ? selectedSlotRaw : selectedSlotRaw?.url;
  const selectedSlotMeta = slotId ? content.photoMeta?.[slotId] || {} : {};

  const activeSrc = isSlotSelected ? selectedSlotSrc : selectedExtra?.src;
  const activeAspect = isSlotSelected
    ? selectedSlotMeta.aspectRatio || '4/3'
    : selectedExtra?.aspectRatio || '4/3';
  const activeCropX = isSlotSelected
    ? selectedSlotMeta.cropX ?? 50
    : selectedExtra?.cropX ?? 50;
  const activeCropY = isSlotSelected
    ? selectedSlotMeta.cropY ?? 50
    : selectedExtra?.cropY ?? 50;
  const activeZoom = isSlotSelected
    ? selectedSlotMeta.zoom ?? 1
    : selectedExtra?.zoom ?? 1;

  const handleMetaPatch = (patch) => {
    if (isSlotSelected && slotId) {
      updatePhotoMeta(slotId, patch);
    } else if (isExtraSelected && extraId) {
      updateExtra(extraId, patch);
    }
  };

  return (
    <div className="mt-4 space-y-5">
      {/* Main 4 Homestay Photo Slots */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-[#1F2937]">Main Property Photo Slots</h3>
          <button
            type="button"
            onClick={() => {
              setPanelOpen(false);
              setLayoutEditMode(true);
            }}
            className="text-xs font-medium text-[#1E4620] hover:underline cursor-pointer"
          >
            Reposition in Visual Layout →
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {mainSlots.map((slot) => {
            const raw = photos[slot.key] || content.photos?.[slot.key];
            const src = typeof raw === 'string' ? raw : raw?.url;
            const key = `slot:${slot.key}`;
            const isSelected = activeKey === key;
            return (
              <div
                key={slot.key}
                onClick={() => setSelectedPhotoKey(key)}
                className={`rounded-xl border p-2 bg-[#FFFFFF] space-y-1.5 cursor-pointer transition-colors ${
                  isSelected ? 'border-[#1E4620] ring-2 ring-[#1E4620]/20' : 'border-[#E6E3DC]'
                }`}
              >
                <div className="relative aspect-[4/3] rounded-lg overflow-hidden bg-[#FAF9F6] flex items-center justify-center">
                  {src ? (
                    <img
                      src={src}
                      alt={slot.label}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <ImageIcon className="h-5 w-5 text-[#1E4620]/40" />
                  )}
                  {photoBusySlot === slot.key && (
                    <div className="absolute inset-0 bg-white/80 flex items-center justify-center">
                      <Loader2 className="h-4 w-4 animate-spin text-[#1E4620]" />
                    </div>
                  )}
                </div>
                <p className="text-[11px] font-medium text-[#1F2937] truncate">
                  {slot.label.replace(/^\[Owner Photo:\s*|\]$/g, '')}
                </p>
                <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                  <label className="flex-1 min-h-[28px] inline-flex items-center justify-center rounded-lg bg-[#1E4620] px-2 text-[11px] font-medium text-white hover:bg-[#163618] cursor-pointer">
                    {src ? 'Replace' : 'Upload'}
                    <input
                      type="file"
                      accept="image/*"
                      hidden
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        e.target.value = '';
                        if (f) {
                          setPhoto(slot.key, f);
                          setSelectedPhotoKey(key);
                        }
                      }}
                    />
                  </label>
                  {src && (
                    <button
                      type="button"
                      aria-label="Delete slot photo"
                      onClick={() => removePhoto(slot.key)}
                      className="min-h-[28px] min-w-[28px] inline-flex items-center justify-center rounded-lg border border-red-200 text-red-600 hover:bg-red-50 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Selected Photo Crop, Aspect Ratio, Dimensions, Caption & Placement Editor */}
      {activeKey && (
        <div className="rounded-2xl border border-[#1E4620]/25 bg-[#FFFFFF] p-4 space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1E4620]">
              <Crop className="h-4 w-4" />
              <span>Photo Crop, Framing &amp; Details</span>
            </span>
            {isExtraSelected && selectedExtra && (
              <label className="min-h-[30px] inline-flex items-center gap-1 rounded-lg border border-[#1E4620]/30 bg-[#EDF3ED] px-2.5 text-xs font-medium text-[#1E4620] hover:bg-[#1E4620] hover:text-white cursor-pointer">
                Replace Image
                <input
                  type="file"
                  accept="image/*"
                  hidden
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    e.target.value = '';
                    if (f) replaceExtraFile(selectedExtra.id, f);
                  }}
                />
              </label>
            )}
          </div>

          {activeSrc ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
              {/* Live Crop Preview */}
              <div
                className={`relative ${
                  ASPECT_CLASSES[activeAspect] || 'aspect-[4/3]'
                } w-full overflow-hidden rounded-xl border border-[#E6E3DC] bg-[#FAF9F6]`}
              >
                <img
                  src={activeSrc}
                  alt="Selected photo preview"
                  referrerPolicy="no-referrer"
                  style={{
                    objectPosition: `${activeCropX}% ${activeCropY}%`,
                    transform: activeZoom !== 1 ? `scale(${activeZoom})` : undefined,
                    transformOrigin: `${activeCropX}% ${activeCropY}%`,
                  }}
                  className="h-full w-full object-cover"
                />
              </div>

              {/* Crop & Details Controls */}
              <div className="space-y-2.5 text-xs">
                <div className="grid grid-cols-2 gap-2">
                  <label className="space-y-1">
                    <span className="text-[#52606D]">Aspect Ratio</span>
                    <select
                      value={activeAspect}
                      onChange={(e) => handleMetaPatch({ aspectRatio: e.target.value })}
                      className="w-full min-h-[34px] rounded-lg border border-[#E6E3DC] bg-[#FAF9F6] px-2 py-1"
                    >
                      {ASPECT_OPTIONS.map((opt) => (
                        <option key={opt.id} value={opt.id}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </label>

                  {isExtraSelected && selectedExtra && (
                    <label className="space-y-1">
                      <span className="text-[#52606D]">Section Placement</span>
                      <select
                        value={selectedExtra.placement || 'explore'}
                        onChange={(e) => handleMetaPatch({ placement: e.target.value })}
                        className="w-full min-h-[34px] rounded-lg border border-[#E6E3DC] bg-[#FAF9F6] px-2 py-1"
                      >
                        {PLACEMENT_OPTIONS.map((opt) => (
                          <option key={opt.id} value={opt.id}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </label>
                  )}
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <label className="space-y-1">
                    <span className="text-[#52606D]">Crop X ({activeCropX}%)</span>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={activeCropX}
                      onChange={(e) => handleMetaPatch({ cropX: Number(e.target.value) })}
                      className="w-full accent-[#1E4620]"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="text-[#52606D]">Crop Y ({activeCropY}%)</span>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={activeCropY}
                      onChange={(e) => handleMetaPatch({ cropY: Number(e.target.value) })}
                      className="w-full accent-[#1E4620]"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="text-[#52606D]">Zoom ({activeZoom.toFixed(1)}x)</span>
                    <input
                      type="range"
                      min={1}
                      max={2.2}
                      step={0.1}
                      value={activeZoom}
                      onChange={(e) => handleMetaPatch({ zoom: Number(e.target.value) })}
                      className="w-full accent-[#1E4620]"
                    />
                  </label>
                </div>

                {isSlotSelected && (
                  <div className="grid grid-cols-2 gap-2">
                    <label className="space-y-1">
                      <span className="text-[#52606D]">Width (px, optional)</span>
                      <input
                        type="number"
                        min={100}
                        placeholder="Responsive"
                        value={selectedSlotMeta.width ?? ''}
                        onChange={(e) =>
                          handleMetaPatch({
                            width: e.target.value === '' ? undefined : Number(e.target.value),
                          })
                        }
                        className="w-full min-h-[34px] rounded-lg border border-[#E6E3DC] bg-[#FAF9F6] px-2 py-1 tabular-nums"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="text-[#52606D]">Height (px, optional)</span>
                      <input
                        type="number"
                        min={100}
                        placeholder="Aspect auto"
                        value={selectedSlotMeta.height ?? ''}
                        onChange={(e) =>
                          handleMetaPatch({
                            height: e.target.value === '' ? undefined : Number(e.target.value),
                          })
                        }
                        className="w-full min-h-[34px] rounded-lg border border-[#E6E3DC] bg-[#FAF9F6] px-2 py-1 tabular-nums"
                      />
                    </label>
                  </div>
                )}

                <label className="block space-y-1">
                  <span className="text-[#52606D]">Caption</span>
                  <input
                    type="text"
                    value={
                      isSlotSelected
                        ? selectedSlotMeta.caption || ''
                        : selectedExtra?.caption || ''
                    }
                    onChange={(e) => handleMetaPatch({ caption: e.target.value })}
                    placeholder="Short caption shown under photo"
                    className="w-full min-h-[34px] rounded-lg border border-[#E6E3DC] bg-[#FAF9F6] px-2.5 py-1"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="text-[#52606D]">Description</span>
                  <textarea
                    rows={2}
                    value={
                      isSlotSelected
                        ? selectedSlotMeta.description || ''
                        : selectedExtra?.description || ''
                    }
                    onChange={(e) => handleMetaPatch({ description: e.target.value })}
                    placeholder="Optional detailed description"
                    className="w-full rounded-lg border border-[#E6E3DC] bg-[#FAF9F6] px-2.5 py-1.5"
                  />
                </label>
              </div>
            </div>
          ) : (
            <p className="text-xs text-[#52606D]">
              Upload a real photo to this slot first to crop, resize, or add captions.
            </p>
          )}
        </div>
      )}

      {/* Upload New Photo to Any Website Section (Firebase Storage) */}
      <div className="rounded-2xl border border-[#E6E3DC] bg-[#FFFFFF] p-4 space-y-3">
        <h3 className="text-sm font-semibold text-[#1F2937]">
          Upload Photo to Any Section (Firebase Storage)
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
          <input
            value={newCaption}
            onChange={(e) => setNewCaption(e.target.value)}
            placeholder="Photo caption (optional)"
            className="min-h-[38px] rounded-xl border border-[#E6E3DC] bg-[#FAF9F6] px-3 py-1.5 text-sm text-[#1F2937] focus:border-[#1E4620] focus:outline-none"
          />
          <select
            value={newPlacement}
            onChange={(e) => setNewPlacement(e.target.value)}
            className="min-h-[38px] rounded-xl border border-[#E6E3DC] bg-[#FAF9F6] px-3 py-1.5 text-sm text-[#1F2937] focus:border-[#1E4620] focus:outline-none"
          >
            {PLACEMENT_OPTIONS.map((opt) => (
              <option key={opt.id} value={opt.id}>
                Place in: {opt.label}
              </option>
            ))}
          </select>
          <input
            value={newDesc}
            onChange={(e) => setNewDesc(e.target.value)}
            placeholder="Photo description (optional)"
            className="min-h-[38px] rounded-xl border border-[#E6E3DC] bg-[#FAF9F6] px-3 py-1.5 text-sm text-[#1F2937] focus:border-[#1E4620] focus:outline-none"
          />
          <select
            value={newAspect}
            onChange={(e) => setNewAspect(e.target.value)}
            className="min-h-[38px] rounded-xl border border-[#E6E3DC] bg-[#FAF9F6] px-3 py-1.5 text-sm text-[#1F2937] focus:border-[#1E4620] focus:outline-none"
          >
            {ASPECT_OPTIONS.map((opt) => (
              <option key={opt.id} value={opt.id}>
                Ratio: {opt.label}
              </option>
            ))}
          </select>
        </div>

        <label className="min-h-[42px] inline-flex items-center gap-2 cursor-pointer rounded-xl bg-[#1E4620] px-4 py-2 text-xs sm:text-sm font-medium text-white hover:bg-[#163618] transition-colors">
          {photoBusySlot === 'extra' ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Upload className="h-4 w-4" />
          )}
          <span>{photoBusySlot === 'extra' ? 'Uploading...' : '+ Upload Photo to Storage'}</span>
          <input
            type="file"
            accept="image/*"
            hidden
            onChange={async (e) => {
              const file = e.target.files?.[0];
              e.target.value = '';
              if (file) {
                const created = await addExtra(file, newCaption, {
                  description: newDesc,
                  placement: newPlacement,
                  aspectRatio: newAspect,
                });
                if (created?.id) {
                  setSelectedPhotoKey(`extra:${created.id}`);
                }
                setNewCaption('');
                setNewDesc('');
              }
            }}
          />
        </label>
      </div>

      {/* Gallery Reordering List (Drag & Drop + Up/Down) */}
      {extra.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs font-semibold text-[#1F2937]">
            Uploaded Section &amp; Gallery Photos (Drag to reorder)
          </p>
          <div className="space-y-2">
            {extra.map((item, idx) => {
              const key = `extra:${item.id}`;
              const isSelected = activeKey === key;
              return (
                <div
                  key={item.id}
                  draggable
                  onDragStart={() => setDragIdx(idx)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => {
                    if (dragIdx !== null && dragIdx !== idx) {
                      reorderExtra(dragIdx, idx);
                    }
                    setDragIdx(null);
                  }}
                  onClick={() => setSelectedPhotoKey(key)}
                  className={`flex items-center gap-3 rounded-xl border p-2 bg-[#FFFFFF] cursor-pointer ${
                    isSelected ? 'border-[#1E4620] ring-2 ring-[#1E4620]/15' : 'border-[#E6E3DC]'
                  }`}
                >
                  <img
                    src={item.src}
                    alt={item.caption || 'Uploaded photo'}
                    referrerPolicy="no-referrer"
                    className="h-12 w-16 rounded-lg object-cover shrink-0 border border-[#E6E3DC]"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-[#1F2937] truncate">
                      {item.caption || 'Untitled Photo'}
                    </p>
                    <p className="text-[11px] text-[#52606D] truncate">
                      Section: {PLACEMENT_OPTIONS.find((p) => p.id === (item.placement || 'explore'))?.label} · Ratio {item.aspectRatio || '4/3'}
                    </p>
                  </div>
                  <div
                    className="inline-flex items-center gap-1 shrink-0"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => reorderExtra(idx, idx - 1)}
                      aria-label="Move up"
                      className="min-h-[30px] min-w-[30px] inline-flex items-center justify-center rounded-lg border border-[#E6E3DC] text-[#52606D] disabled:opacity-35 cursor-pointer"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === extra.length - 1}
                      onClick={() => reorderExtra(idx, idx + 1)}
                      aria-label="Move down"
                      className="min-h-[30px] min-w-[30px] inline-flex items-center justify-center rounded-lg border border-[#E6E3DC] text-[#52606D] disabled:opacity-35 cursor-pointer"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeExtra(item.id)}
                      aria-label="Delete photo"
                      className="min-h-[30px] min-w-[30px] inline-flex items-center justify-center rounded-lg border border-red-200 text-red-600 hover:bg-red-50 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Save / Publish Photo Metadata */}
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
          <span>Publish Changes</span>
        </button>
      </div>
    </div>
  );
}
