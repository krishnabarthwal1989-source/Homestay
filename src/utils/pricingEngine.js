/**
 * Centralized dynamic pricing resolver for Harish Ji Homestay.
 * Never hardcodes rates — computes currently applicable rates strictly from
 * Firestore/config content + optional visitor context (date, travellers, duration).
 * Fully defensive against partial/malformed objects from cache or network sync.
 */

export const DEFAULT_PRICING = {
  weekendEnabled: false,
  weekendDays: [5, 6], // 5 = Friday, 6 = Saturday (0 = Sun .. 6 = Sat)
  weekendAdjustmentType: 'fixed', // 'fixed' | 'percent'
  weekendAdjustmentValue: 0,
  groupDiscount: {
    enabled: false,
    percent: 0,
    label: 'Group stay discount',
  },
  multiDayDiscount: {
    enabled: false,
    minNights: 3,
    percent: 0,
    label: 'Multi-day stay discount',
  },
  rules: [],
};

export function formatInr(amount) {
  const num = Number(amount);
  const safe = Number.isFinite(num) ? Math.max(0, Math.round(num)) : 0;
  try {
    return safe.toLocaleString('en-IN');
  } catch {
    return String(safe);
  }
}

export function toLocalYmd(date = new Date()) {
  const safeDate = date instanceof Date && !Number.isNaN(date.getTime()) ? date : new Date();
  const y = safeDate.getFullYear();
  const m = String(safeDate.getMonth() + 1).padStart(2, '0');
  const d = String(safeDate.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getRuleStatus(rule, date = new Date()) {
  if (!rule || typeof rule !== 'object' || rule.active === false) return 'paused';
  const today = toLocalYmd(date);
  if (typeof rule.startDate === 'string' && rule.startDate && today < rule.startDate) {
    return 'scheduled';
  }
  if (typeof rule.endDate === 'string' && rule.endDate && today > rule.endDate) {
    return 'expired';
  }
  return 'active';
}

export function isRuleActiveOnDate(rule, pricing, date = new Date()) {
  if (!rule || typeof rule !== 'object') return false;
  if (getRuleStatus(rule, date) !== 'active') return false;
  const safeDate = date instanceof Date && !Number.isNaN(date.getTime()) ? date : new Date();
  if (rule.kind === 'weekend') {
    const days =
      Array.isArray(pricing?.weekendDays) && pricing.weekendDays.length
        ? pricing.weekendDays
        : [5, 6];
    return days.includes(safeDate.getDay());
  }
  return true;
}

function applyAdjustment(currentPrice, adjustmentType, value) {
  const base = Number.isFinite(Number(currentPrice)) ? Number(currentPrice) : 0;
  const num = Number.isFinite(Number(value)) ? Number(value) : 0;
  if (adjustmentType === 'override') {
    return Math.max(0, Math.round(num));
  }
  if (adjustmentType === 'percent') {
    return Math.max(0, Math.round(base * (1 + num / 100)));
  }
  return Math.max(0, Math.round(base + num));
}

export function getPricingConfig(contentOrPricing) {
  const raw =
    contentOrPricing && typeof contentOrPricing === 'object' && !Array.isArray(contentOrPricing)
      ? 'pricing' in contentOrPricing
        ? contentOrPricing.pricing && typeof contentOrPricing.pricing === 'object'
          ? contentOrPricing.pricing
          : {}
        : contentOrPricing
      : {};

  const safeGroup =
    raw.groupDiscount && typeof raw.groupDiscount === 'object' && !Array.isArray(raw.groupDiscount)
      ? raw.groupDiscount
      : {};

  const safeMultiDay =
    raw.multiDayDiscount &&
    typeof raw.multiDayDiscount === 'object' &&
    !Array.isArray(raw.multiDayDiscount)
      ? raw.multiDayDiscount
      : {};

  const safeRules = Array.isArray(raw.rules)
    ? raw.rules.filter((r) => r && typeof r === 'object' && !Array.isArray(r))
    : [];

  return {
    ...DEFAULT_PRICING,
    ...raw,
    weekendEnabled: Boolean(raw.weekendEnabled),
    weekendAdjustmentType:
      raw.weekendAdjustmentType === 'percent' ? 'percent' : 'fixed',
    weekendAdjustmentValue: Number.isFinite(Number(raw.weekendAdjustmentValue))
      ? Number(raw.weekendAdjustmentValue)
      : 0,
    weekendDays: Array.isArray(raw.weekendDays)
      ? raw.weekendDays.map(Number).filter((d) => Number.isInteger(d) && d >= 0 && d <= 6)
      : DEFAULT_PRICING.weekendDays,
    groupDiscount: {
      ...DEFAULT_PRICING.groupDiscount,
      ...safeGroup,
      enabled: Boolean(safeGroup.enabled),
      percent: Number.isFinite(Number(safeGroup.percent)) ? Number(safeGroup.percent) : 0,
    },
    multiDayDiscount: {
      ...DEFAULT_PRICING.multiDayDiscount,
      ...safeMultiDay,
      enabled: Boolean(safeMultiDay.enabled),
      minNights: Number.isFinite(Number(safeMultiDay.minNights))
        ? Math.max(1, Number(safeMultiDay.minNights))
        : DEFAULT_PRICING.multiDayDiscount.minNights,
      percent: Number.isFinite(Number(safeMultiDay.percent)) ? Number(safeMultiDay.percent) : 0,
    },
    rules: safeRules,
  };
}

/**
 * Computes currently applicable nightly rate for a room, applying:
 * 1. Built-in weekend adjustment (if enabled and today is a configured weekend day)
 * 2. Active scheduled rules targeting this room or 'all_rooms' (seasonal, weekend, offer)
 * 3. Active Group / Multi-Day discounts matching visitor quizAnswers or stay selection
 */
export function getEffectiveRoomPrice(room, content, context = {}) {
  const safeContext = context && typeof context === 'object' ? context : {};
  const date =
    safeContext.date instanceof Date && !Number.isNaN(safeContext.date.getTime())
      ? safeContext.date
      : new Date();
  const rawPrice = Number(room?.price);
  const basePrice = Number.isFinite(rawPrice) ? Math.max(0, Math.round(rawPrice)) : 0;
  const pricing = getPricingConfig(content);

  let price = basePrice;
  const appliedRules = [];

  if (
    pricing.weekendEnabled &&
    pricing.weekendAdjustmentValue !== 0 &&
    pricing.weekendDays.includes(date.getDay())
  ) {
    price = applyAdjustment(price, pricing.weekendAdjustmentType, pricing.weekendAdjustmentValue);
    appliedRules.push({
      id: 'builtin-weekend',
      name: 'Weekend rate',
      kind: 'weekend',
    });
  }

  for (const rule of pricing.rules) {
    if (!rule || rule.target === 'meals' || rule.kind === 'meal') continue;
    const matchesTarget = rule.target === 'all_rooms' || rule.target === room?.type;
    if (!matchesTarget) continue;
    if (!isRuleActiveOnDate(rule, pricing, date)) continue;

    price = applyAdjustment(price, rule.adjustmentType, rule.value);
    appliedRules.push({
      id: rule.id || `rule-${appliedRules.length}`,
      name: String(rule.name || 'Special rate'),
      kind: rule.kind || 'seasonal',
      startDate: String(rule.startDate || ''),
      endDate: String(rule.endDate || ''),
    });
  }

  const travellers = String(safeContext.travellers || '');
  if (pricing.groupDiscount.enabled && pricing.groupDiscount.percent > 0 && travellers === 'Group') {
    price = applyAdjustment(price, 'percent', -Math.abs(pricing.groupDiscount.percent));
    appliedRules.push({
      id: 'builtin-group',
      name: `${pricing.groupDiscount.label || 'Group discount'} (${pricing.groupDiscount.percent}% off)`,
      kind: 'discount',
    });
  }

  const duration = String(safeContext.duration || '');
  const minNights = pricing.multiDayDiscount.minNights || 3;
  const qualifiesMultiDay =
    duration === 'Long Stay' || (duration === '2–3 Nights' && minNights <= 3);

  if (pricing.multiDayDiscount.enabled && pricing.multiDayDiscount.percent > 0 && qualifiesMultiDay) {
    price = applyAdjustment(price, 'percent', -Math.abs(pricing.multiDayDiscount.percent));
    appliedRules.push({
      id: 'builtin-multiday',
      name: `${pricing.multiDayDiscount.label || 'Multi-day discount'} (${pricing.multiDayDiscount.percent}% off)`,
      kind: 'discount',
    });
  }

  const appliedLabels = appliedRules.map((r) => r.name).filter(Boolean);

  return {
    basePrice,
    finalPrice: price,
    effectivePrice: price,
    appliedRules,
    appliedLabels,
    hasChange: price !== basePrice,
    isAdjusted: price !== basePrice,
    isDiscounted: price < basePrice,
  };
}

/**
 * Computes currently applicable starting meal price.
 */
export function getEffectiveMealPrice(contentOrMeals, dateOrPricing = new Date()) {
  const isFullContent =
    contentOrMeals && typeof contentOrMeals === 'object' && 'meals' in contentOrMeals;
  const mealsObj =
    isFullContent && contentOrMeals.meals && typeof contentOrMeals.meals === 'object'
      ? contentOrMeals.meals
      : !isFullContent && contentOrMeals && typeof contentOrMeals === 'object'
        ? contentOrMeals
        : {};
  const date =
    dateOrPricing instanceof Date && !Number.isNaN(dateOrPricing.getTime())
      ? dateOrPricing
      : new Date();
  const pricing = getPricingConfig(isFullContent ? contentOrMeals : dateOrPricing);

  const rawPrice = Number(mealsObj?.fromPrice);
  const basePrice = Number.isFinite(rawPrice) ? Math.max(0, Math.round(rawPrice)) : 0;
  let price = basePrice;
  const appliedRules = [];

  for (const rule of pricing.rules) {
    if (!rule || (rule.target !== 'meals' && rule.kind !== 'meal')) continue;
    if (!isRuleActiveOnDate(rule, pricing, date)) continue;

    price = applyAdjustment(price, rule.adjustmentType, rule.value);
    appliedRules.push({
      id: rule.id || `meal-rule-${appliedRules.length}`,
      name: String(rule.name || 'Meal offer'),
      kind: rule.kind || 'meal',
      startDate: String(rule.startDate || ''),
      endDate: String(rule.endDate || ''),
    });
  }

  const appliedLabels = appliedRules.map((r) => r.name).filter(Boolean);

  return {
    basePrice,
    finalPrice: price,
    effectivePrice: price,
    appliedRules,
    appliedLabels,
    hasChange: price !== basePrice,
    isAdjusted: price !== basePrice,
    isDiscounted: price < basePrice,
  };
}

/**
 * Lists currently active public offers/discounts to summarize for visitors.
 */
export function getActivePublicOffers(content, date = new Date()) {
  const safeDate = date instanceof Date && !Number.isNaN(date.getTime()) ? date : new Date();
  const pricing = getPricingConfig(content);
  const offers = [];

  for (const rule of pricing.rules) {
    if (isRuleActiveOnDate(rule, pricing, safeDate)) {
      const dateSpan =
        rule.startDate || rule.endDate
          ? `${rule.startDate || 'Now'} to ${rule.endDate || 'Ongoing'}`
          : 'Active now';
      const title = String(rule.name || 'Special rate');
      offers.push({
        id: rule.id || `offer-${offers.length}`,
        name: title,
        title,
        detail: dateSpan,
        kind: rule.kind || 'offer',
        startDate: String(rule.startDate || ''),
        endDate: String(rule.endDate || ''),
      });
    }
  }

  if (pricing.groupDiscount.enabled && pricing.groupDiscount.percent > 0) {
    const title = String(pricing.groupDiscount.label || 'Group discount');
    const detail = `${pricing.groupDiscount.percent}% off`;
    offers.push({
      id: 'offer-group',
      name: `${title}: ${detail}`,
      title,
      detail,
      kind: 'discount',
    });
  }

  if (pricing.multiDayDiscount.enabled && pricing.multiDayDiscount.percent > 0) {
    const title = String(pricing.multiDayDiscount.label || 'Multi-day discount');
    const detail = `${pricing.multiDayDiscount.percent}% off (${pricing.multiDayDiscount.minNights || 3}+ nights)`;
    offers.push({
      id: 'offer-multiday',
      name: `${title}: ${detail}`,
      title,
      detail,
      kind: 'discount',
    });
  }

  return offers;
}
