import { useState } from 'react';
import { Plus, Pencil, Trash2, Save, Pause, Play, Calendar, Loader2 } from 'lucide-react';
import { useSite } from '../context/SiteContext.jsx';
import { getPricingConfig, getRuleStatus } from '../utils/pricingEngine.js';

const DAY_LABELS = [
  { day: 5, label: 'Fri' },
  { day: 6, label: 'Sat' },
  { day: 0, label: 'Sun' },
];

const EMPTY_RULE = {
  id: '',
  name: '',
  kind: 'seasonal',
  target: 'all_rooms',
  adjustmentType: 'override',
  value: '',
  startDate: '',
  endDate: '',
  active: true,
};

function makeRuleId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `rule-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

export default function PricingManager() {
  const { content, updateDraft, saveContent, saving, hasUnsavedChanges } = useSite();
  const pricing = getPricingConfig(content);
  const rooms = Array.isArray(content.rooms) ? content.rooms : [];

  const [editingRule, setEditingRule] = useState(null);
  const [formError, setFormError] = useState('');

  const updatePricing = (updater) => {
    updateDraft((draft) => {
      const current = getPricingConfig(draft);
      const next = typeof updater === 'function' ? updater(current) : { ...current, ...updater };
      return { ...draft, pricing: next };
    });
  };

  const handleBaseRoomPrice = (idx, val) => {
    const num = Math.max(0, Number(val) || 0);
    updateDraft((draft) => {
      const list = Array.isArray(draft.rooms) ? draft.rooms.map((r) => ({ ...r })) : [];
      if (list[idx]) list[idx].price = num;
      return { ...draft, rooms: list };
    });
  };

  const handleBaseMealPrice = (val) => {
    const num = Math.max(0, Number(val) || 0);
    updateDraft((draft) => ({
      ...draft,
      meals: {
        ...(draft.meals || {}),
        fromPrice: num,
      },
    }));
  };

  const toggleWeekendDay = (dayNum) => {
    updatePricing((p) => {
      const exists = p.weekendDays.includes(dayNum);
      const nextDays = exists
        ? p.weekendDays.filter((d) => d !== dayNum)
        : [...p.weekendDays, dayNum];
      return { ...p, weekendDays: nextDays };
    });
  };

  const openNewRule = () => {
    setFormError('');
    setEditingRule({ ...EMPTY_RULE });
  };

  const openEditRule = (rule) => {
    setFormError('');
    setEditingRule({ ...EMPTY_RULE, ...rule, value: String(rule.value ?? '') });
  };

  const handleSaveRule = (e) => {
    e.preventDefault();
    setFormError('');
    if (!editingRule) return;

    const name = editingRule.name.trim();
    const numVal = Number(editingRule.value);
    if (!name) {
      setFormError('Please enter a rule or offer name.');
      return;
    }
    if (Number.isNaN(numVal)) {
      setFormError('Please enter a valid number for the price/adjustment.');
      return;
    }
    if (
      editingRule.startDate &&
      editingRule.endDate &&
      editingRule.startDate > editingRule.endDate
    ) {
      setFormError('End date must be on or after the start date.');
      return;
    }

    const savedRule = {
      id: editingRule.id || makeRuleId(),
      name,
      kind: editingRule.kind,
      target: editingRule.kind === 'meal' ? 'meals' : editingRule.target,
      adjustmentType: editingRule.adjustmentType,
      value: numVal,
      startDate: editingRule.startDate || '',
      endDate: editingRule.endDate || '',
      active: editingRule.active !== false,
    };

    updatePricing((p) => {
      const idx = p.rules.findIndex((r) => r.id === savedRule.id);
      const nextRules = [...p.rules];
      if (idx >= 0) {
        nextRules[idx] = savedRule;
      } else {
        nextRules.push(savedRule);
      }
      return { ...p, rules: nextRules };
    });

    setEditingRule(null);
  };

  const toggleRuleActive = (id) => {
    updatePricing((p) => ({
      ...p,
      rules: p.rules.map((r) => (r.id === id ? { ...r, active: r.active === false } : r)),
    }));
  };

  const deleteRule = (id) => {
    updatePricing((p) => ({
      ...p,
      rules: p.rules.filter((r) => r.id !== id),
    }));
  };

  const describeRuleValue = (rule) => {
    if (rule.adjustmentType === 'override') {
      return `Set ₹${Number(rule.value).toLocaleString('en-IN')}`;
    }
    const sign = Number(rule.value) >= 0 ? '+' : '';
    if (rule.adjustmentType === 'percent') {
      return `${sign}${rule.value}%`;
    }
    return `${sign}₹${Number(rule.value).toLocaleString('en-IN')}`;
  };

  return (
    <div className="mt-4 space-y-5 text-sm">
      {/* Base Room & Meal Rates */}
      <div className="rounded-xl border border-[#E6E3DC] bg-[#FFFFFF] p-4 space-y-3">
        <h3 className="font-semibold text-[#1F2937] font-sans">Base Rates</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {rooms.map((room, idx) => (
            <label key={room.type || idx} className="block space-y-1">
              <span className="text-xs font-medium text-[#52606D]">{room.label} (₹/night)</span>
              <input
                type="number"
                min={0}
                value={room.price ?? 0}
                onChange={(e) => handleBaseRoomPrice(idx, e.target.value)}
                className="w-full min-h-[40px] rounded-lg border border-[#E6E3DC] bg-[#FAF9F6] px-3 py-1.5 text-sm tabular-nums focus:border-[#1E4620] focus:bg-[#FFFFFF] focus:outline-none"
              />
            </label>
          ))}

          <label className="block space-y-1">
            <span className="text-xs font-medium text-[#52606D]">
              Home Kitchen Starting Meal Price (₹/plate)
            </span>
            <input
              type="number"
              min={0}
              value={content.meals?.fromPrice ?? 0}
              onChange={(e) => handleBaseMealPrice(e.target.value)}
              className="w-full min-h-[40px] rounded-lg border border-[#E6E3DC] bg-[#FAF9F6] px-3 py-1.5 text-sm tabular-nums focus:border-[#1E4620] focus:bg-[#FFFFFF] focus:outline-none"
            />
          </label>
        </div>
      </div>

      {/* Weekend Rate Settings */}
      <div className="rounded-xl border border-[#E6E3DC] bg-[#FFFFFF] p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-semibold text-[#1F2937] font-sans">Weekend Rate</h3>
          <label className="inline-flex items-center gap-2 text-xs font-medium text-[#1F2937] cursor-pointer">
            <input
              type="checkbox"
              checked={Boolean(pricing.weekendEnabled)}
              onChange={(e) => updatePricing({ weekendEnabled: e.target.checked })}
              className="h-4 w-4 accent-[#1E4620]"
            />
            <span>Enable</span>
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {DAY_LABELS.map(({ day, label }) => {
            const active = pricing.weekendDays.includes(day);
            return (
              <button
                key={day}
                type="button"
                onClick={() => toggleWeekendDay(day)}
                className={`min-h-[34px] px-3 py-1 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#1E4620] text-white border-[#1E4620]'
                    : 'bg-[#FAF9F6] text-[#52606D] border-[#E6E3DC]'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <select
            value={pricing.weekendAdjustmentType}
            onChange={(e) => updatePricing({ weekendAdjustmentType: e.target.value })}
            className="min-h-[40px] rounded-lg border border-[#E6E3DC] bg-[#FAF9F6] px-3 py-1.5 text-xs text-[#1F2937]"
          >
            <option value="fixed">Adjust by ₹ (+/-)</option>
            <option value="percent">Adjust by % (+/-)</option>
          </select>
          <input
            type="number"
            value={pricing.weekendAdjustmentValue}
            onChange={(e) => updatePricing({ weekendAdjustmentValue: Number(e.target.value) || 0 })}
            placeholder="e.g. 200 or 10"
            className="min-h-[40px] rounded-lg border border-[#E6E3DC] bg-[#FAF9F6] px-3 py-1.5 text-sm tabular-nums"
          />
        </div>
      </div>

      {/* Group & Multi-Day Discounts */}
      <div className="rounded-xl border border-[#E6E3DC] bg-[#FFFFFF] p-4 space-y-4">
        <h3 className="font-semibold text-[#1F2937] font-sans">Automatic Stay Discounts</h3>

        {/* Group Discount */}
        <div className="space-y-2 pb-3 border-b border-[#E6E3DC]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[#1F2937]">Group Discount</span>
            <label className="inline-flex items-center gap-2 text-xs cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(pricing.groupDiscount.enabled)}
                onChange={(e) =>
                  updatePricing((p) => ({
                    ...p,
                    groupDiscount: { ...p.groupDiscount, enabled: e.target.checked },
                  }))
                }
                className="h-4 w-4 accent-[#1E4620]"
              />
              <span>Enable</span>
            </label>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <input
              type="text"
              value={pricing.groupDiscount.label}
              onChange={(e) =>
                updatePricing((p) => ({
                  ...p,
                  groupDiscount: { ...p.groupDiscount, label: e.target.value },
                }))
              }
              placeholder="Offer label"
              className="min-h-[38px] rounded-lg border border-[#E6E3DC] bg-[#FAF9F6] px-3 py-1.5 text-xs"
            />
            <input
              type="number"
              min={0}
              max={90}
              value={pricing.groupDiscount.percent}
              onChange={(e) =>
                updatePricing((p) => ({
                  ...p,
                  groupDiscount: { ...p.groupDiscount, percent: Number(e.target.value) || 0 },
                }))
              }
              placeholder="% off"
              className="min-h-[38px] rounded-lg border border-[#E6E3DC] bg-[#FAF9F6] px-3 py-1.5 text-xs tabular-nums"
            />
          </div>
        </div>

        {/* Multi-Day Discount */}
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[#1F2937]">Multi-Day Discount</span>
            <label className="inline-flex items-center gap-2 text-xs cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(pricing.multiDayDiscount.enabled)}
                onChange={(e) =>
                  updatePricing((p) => ({
                    ...p,
                    multiDayDiscount: { ...p.multiDayDiscount, enabled: e.target.checked },
                  }))
                }
                className="h-4 w-4 accent-[#1E4620]"
              />
              <span>Enable</span>
            </label>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <input
              type="text"
              value={pricing.multiDayDiscount.label}
              onChange={(e) =>
                updatePricing((p) => ({
                  ...p,
                  multiDayDiscount: { ...p.multiDayDiscount, label: e.target.value },
                }))
              }
              placeholder="Offer label"
              className="min-h-[38px] rounded-lg border border-[#E6E3DC] bg-[#FAF9F6] px-3 py-1.5 text-xs"
            />
            <input
              type="number"
              min={2}
              value={pricing.multiDayDiscount.minNights}
              onChange={(e) =>
                updatePricing((p) => ({
                  ...p,
                  multiDayDiscount: { ...p.multiDayDiscount, minNights: Number(e.target.value) || 3 },
                }))
              }
              placeholder="Min nights"
              className="min-h-[38px] rounded-lg border border-[#E6E3DC] bg-[#FAF9F6] px-3 py-1.5 text-xs tabular-nums"
            />
            <input
              type="number"
              min={0}
              max={90}
              value={pricing.multiDayDiscount.percent}
              onChange={(e) =>
                updatePricing((p) => ({
                  ...p,
                  multiDayDiscount: { ...p.multiDayDiscount, percent: Number(e.target.value) || 0 },
                }))
              }
              placeholder="% off"
              className="min-h-[38px] rounded-lg border border-[#E6E3DC] bg-[#FAF9F6] px-3 py-1.5 text-xs tabular-nums"
            />
          </div>
        </div>
      </div>

      {/* Scheduled Seasonal Rates & Temporary Offers */}
      <div className="rounded-xl border border-[#E6E3DC] bg-[#FFFFFF] p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-semibold text-[#1F2937] font-sans">
            Scheduled Rules &amp; Temporary Offers
          </h3>
          <button
            type="button"
            onClick={openNewRule}
            className="min-h-[36px] inline-flex items-center gap-1 rounded-lg bg-[#1E4620] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#163618] cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Rule</span>
          </button>
        </div>

        {editingRule && (
          <form
            onSubmit={handleSaveRule}
            className="rounded-xl border border-[#1E4620]/30 bg-[#EDF3ED]/60 p-3.5 space-y-3"
          >
            <p className="text-xs font-semibold text-[#1E4620]">
              {editingRule.id ? 'Edit Pricing Rule' : 'New Pricing Rule'}
            </p>
            {formError && <p className="text-xs text-red-700">{formError}</p>}

            <input
              type="text"
              value={editingRule.name}
              onChange={(e) => setEditingRule((r) => ({ ...r, name: e.target.value }))}
              placeholder="Rule name (e.g. Winter Season, Monsoon 15% Off)"
              className="w-full min-h-[38px] rounded-lg border border-[#E6E3DC] bg-[#FFFFFF] px-3 py-1.5 text-xs"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <select
                value={editingRule.kind}
                onChange={(e) => setEditingRule((r) => ({ ...r, kind: e.target.value }))}
                className="min-h-[38px] rounded-lg border border-[#E6E3DC] bg-[#FFFFFF] px-2.5 py-1.5 text-xs"
              >
                <option value="seasonal">Seasonal Rate</option>
                <option value="offer">Temporary Offer</option>
                <option value="weekend">Weekend Special</option>
                <option value="meal">Meal Price Rule</option>
              </select>

              {editingRule.kind !== 'meal' && (
                <select
                  value={editingRule.target}
                  onChange={(e) => setEditingRule((r) => ({ ...r, target: e.target.value }))}
                  className="min-h-[38px] rounded-lg border border-[#E6E3DC] bg-[#FFFFFF] px-2.5 py-1.5 text-xs"
                >
                  <option value="all_rooms">All Rooms</option>
                  {rooms.map((room) => (
                    <option key={room.type} value={room.type}>
                      {room.label}
                    </option>
                  ))}
                </select>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <select
                value={editingRule.adjustmentType}
                onChange={(e) =>
                  setEditingRule((r) => ({ ...r, adjustmentType: e.target.value }))
                }
                className="min-h-[38px] rounded-lg border border-[#E6E3DC] bg-[#FFFFFF] px-2.5 py-1.5 text-xs"
              >
                <option value="override">Set Exact ₹ Price</option>
                <option value="fixed">Adjust by ₹ (+/-)</option>
                <option value="percent">Adjust by % (+/-)</option>
              </select>

              <input
                type="number"
                value={editingRule.value}
                onChange={(e) => setEditingRule((r) => ({ ...r, value: e.target.value }))}
                placeholder="e.g. 1800, -200, or -15"
                className="min-h-[38px] rounded-lg border border-[#E6E3DC] bg-[#FFFFFF] px-3 py-1.5 text-xs tabular-nums"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <label className="block space-y-1">
                <span className="text-[11px] text-[#52606D] flex items-center gap-1">
                  <Calendar className="h-3 w-3" /> Start Date (optional)
                </span>
                <input
                  type="date"
                  value={editingRule.startDate}
                  onChange={(e) => setEditingRule((r) => ({ ...r, startDate: e.target.value }))}
                  className="w-full min-h-[38px] rounded-lg border border-[#E6E3DC] bg-[#FFFFFF] px-2.5 py-1.5 text-xs"
                />
              </label>

              <label className="block space-y-1">
                <span className="text-[11px] text-[#52606D] flex items-center gap-1">
                  <Calendar className="h-3 w-3" /> End Date (optional)
                </span>
                <input
                  type="date"
                  value={editingRule.endDate}
                  onChange={(e) => setEditingRule((r) => ({ ...r, endDate: e.target.value }))}
                  className="w-full min-h-[38px] rounded-lg border border-[#E6E3DC] bg-[#FFFFFF] px-2.5 py-1.5 text-xs"
                />
              </label>
            </div>

            <div className="flex items-center gap-2 pt-1">
              <button
                type="submit"
                className="min-h-[36px] px-4 py-1.5 rounded-lg bg-[#1E4620] text-white text-xs font-medium hover:bg-[#163618] cursor-pointer"
              >
                Save Rule
              </button>
              <button
                type="button"
                onClick={() => setEditingRule(null)}
                className="min-h-[36px] px-3 py-1.5 rounded-lg border border-[#E6E3DC] bg-[#FFFFFF] text-xs font-medium text-[#52606D] cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {pricing.rules.length === 0 ? (
          <p className="text-xs text-[#52606D]">
            No scheduled seasonal rates or temporary offers yet.
          </p>
        ) : (
          <ul className="space-y-2">
            {pricing.rules.map((rule) => {
              const status = getRuleStatus(rule);
              const dateRange =
                rule.startDate || rule.endDate
                  ? `${rule.startDate || 'Now'} to ${rule.endDate || 'Ongoing'}`
                  : 'Always active';
              return (
                <li
                  key={rule.id}
                  className="rounded-xl border border-[#E6E3DC] bg-[#FAF9F6] p-3 flex items-start justify-between gap-2"
                >
                  <div className="min-w-0 space-y-0.5">
                    <p className="font-semibold text-xs text-[#1F2937]">{rule.name}</p>
                    <p className="text-[11px] text-[#52606D] tabular-nums">
                      {describeRuleValue(rule)} · {rule.kind} · {dateRange} ·{' '}
                      <span
                        className={
                          status === 'active'
                            ? 'text-[#1E4620] font-semibold'
                            : 'text-[#52606D]'
                        }
                      >
                        {status}
                      </span>
                    </p>
                  </div>
                  <div className="inline-flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => toggleRuleActive(rule.id)}
                      aria-label={rule.active === false ? 'Resume rule' : 'Pause rule'}
                      className="min-h-[30px] min-w-[30px] inline-flex items-center justify-center rounded-lg border border-[#E6E3DC] bg-[#FFFFFF] text-[#52606D] hover:text-[#1E4620] cursor-pointer"
                    >
                      {rule.active === false ? <Play size={13} /> : <Pause size={13} />}
                    </button>
                    <button
                      type="button"
                      onClick={() => openEditRule(rule)}
                      aria-label="Edit rule"
                      className="min-h-[30px] min-w-[30px] inline-flex items-center justify-center rounded-lg border border-[#E6E3DC] bg-[#FFFFFF] text-[#52606D] hover:text-[#1E4620] cursor-pointer"
                    >
                      <Pencil size={13} />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteRule(rule.id)}
                      aria-label="Delete rule"
                      className="min-h-[30px] min-w-[30px] inline-flex items-center justify-center rounded-lg border border-red-200 bg-red-50 text-red-700 hover:bg-red-600 hover:text-white cursor-pointer"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* Save Pricing Action */}
      <div className="flex items-center justify-end pt-1">
        <button
          type="button"
          disabled={!hasUnsavedChanges || saving}
          onClick={() => saveContent()}
          className="min-h-[42px] inline-flex items-center gap-2 rounded-xl bg-[#1E4620] px-5 py-2 text-sm font-medium text-white hover:bg-[#163618] disabled:opacity-50 transition-colors cursor-pointer"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          <span>{saving ? 'Saving...' : 'Save All Pricing Changes'}</span>
        </button>
      </div>
    </div>
  );
}
