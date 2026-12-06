/**
 * Centralized dynamic pricing resolver for Harish Ji Homestay.
 * Never hardcodes rates — computes currently applicable rates strictly from
 * Firestore/config content + optional visitor context (date, travellers, duration).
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

export function toLocalYmd(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getRuleStatus(rule, date = new Date()) {
  if (!rule || rule.active === false) return 'paused';
  const today = toLocalYmd(date);
  if (rule.startDate && today < rule.startDate) return 'scheduled';
  if (rule.endDate && today > rule.endDate) return 'expired';
  return 'active';
}

export function isRuleActiveOnDate(rule, pricing, date = new Date()) {
  if (getRuleStatus(rule, date) !== 'active') return false;
  if (rule.kind === 'weekend') {
    const days = Array.isArray(pricing?.weekendDays) && pricing.weekendDays.length
      ? pricing.weekendDays
      : [5, 6];
    return days.includes(date.getDay());
  }
  return true;
}

function applyAdjustment(currentPrice, adjustmentType, value) {
  const num = Number(value) || 0;
  if (adjustmentType === 'override') {
    return Math.max(0, Math.round(num));
  }
  if (adjustmentType === 'percent') {
    return Math.max(0, Math.round(currentPrice * (1 + num / 100)));
  }
  // 'fixed' (positive increases, negative decreases)
  return Math.max(0, Math.round(currentPrice + num));
}

export function getPricingConfig(content) {
  const raw = content?.pricing || {};
  return {
    ...DEFAULT_PRICING,
    ...raw,
    weekendDays: Array.isArray(raw.weekendDays) ? raw.weekendDays : DEFAULT_PRICING.weekendDays,
    groupDiscount: {
      ...DEFAULT_PRICING.groupDiscount,
      ...(raw.groupDiscount || {}),
    },
    multiDayDiscount: {
      ...DEFAULT_PRICING.multiDayDiscount,
      ...(raw.multiDayDiscount || {}),
    },
    rules: Array.isArray(raw.rules) ? raw.rules : [],
  };
}

/**
 * Computes currently applicable nightly rate for a room, applying:
 * 1. Built-in weekend adjustment (if enabled and today is a configured weekend day)
 * 2. Active scheduled rules targeting this room or 'all_rooms' (seasonal, weekend, offer)
 * 3. Active Group / Multi-Day discounts matching visitor quizAnswers or stay selection
 */
export function getEffectiveRoomPrice(room, content, context = {}) {
  const date = context.date || new Date();
  const basePrice = Math.max(0, Number(room?.price) || 0);
  const pricing = getPricingConfig(content);

  let price = basePrice;
  const appliedRules = [];

  // 1. Built-in weekend rate adjustment
  if (
    pricing.weekendEnabled &&
    Number(pricing.weekendAdjustmentValue) !== 0 &&
    pricing.weekendDays.includes(date.getDay())
  ) {
    price = applyAdjustment(price, pricing.weekendAdjustmentType, pricing.weekendAdjustmentValue);
    appliedRules.push({
      id: 'builtin-weekend',
      name: 'Weekend rate',
      kind: 'weekend',
    });
  }

  // 2. Scheduled rules (seasonal, weekend, temporary offers)
  for (const rule of pricing.rules) {
    if (rule.target === 'meals' || rule.kind === 'meal') continue;
    const matchesTarget = rule.target === 'all_rooms' || rule.target === room?.type;
    if (!matchesTarget) continue;
    if (!isRuleActiveOnDate(rule, pricing, date)) continue;

    price = applyAdjustment(price, rule.adjustmentType, rule.value);
    appliedRules.push({
      id: rule.id,
      name: rule.name || 'Special rate',
      kind: rule.kind,
      startDate: rule.startDate || '',
      endDate: rule.endDate || '',
    });
  }

  // 3. Group discount (applies automatically when visitor selected Group)
  const travellers = context.travellers || '';
  if (
    pricing.groupDiscount.enabled &&
    Number(pricing.groupDiscount.percent) > 0 &&
    travellers === 'Group'
  ) {
    price = applyAdjustment(price, 'percent', -Math.abs(Number(pricing.groupDiscount.percent)));
    appliedRules.push({
      id: 'builtin-group',
      name: `${pricing.groupDiscount.label || 'Group discount'} (${pricing.groupDiscount.percent}% off)`,
      kind: 'discount',
    });
  }

  // 4. Multi-day discount (applies automatically when visitor selected Long Stay or 2-3 Nights >= minNights)
  const duration = context.duration || '';
  const minNights = Number(pricing.multiDayDiscount.minNights) || 3;
  const qualifiesMultiDay =
    duration === 'Long Stay' || (duration === '2–3 Nights' && minNights <= 3);

  if (
    pricing.multiDayDiscount.enabled &&
    Number(pricing.multiDayDiscount.percent) > 0 &&
    qualifiesMultiDay
  ) {
    price = applyAdjustment(
      price,
      'percent',
      -Math.abs(Number(pricing.multiDayDiscount.percent))
    );
    appliedRules.push({
      id: 'builtin-multiday',
      name: `${pricing.multiDayDiscount.label || 'Multi-day discount'} (${pricing.multiDayDiscount.percent}% off)`,
      kind: 'discount',
    });
  }

  return {
    basePrice,
    finalPrice: price,
    appliedRules,
    hasChange: price !== basePrice,
    isDiscounted: price < basePrice,
  };
}

/**
 * Computes currently applicable starting meal price.
 */
export function getEffectiveMealPrice(content, date = new Date()) {
  const basePrice = Math.max(0, Number(content?.meals?.fromPrice) || 0);
  const pricing = getPricingConfig(content);

  let price = basePrice;
  const appliedRules = [];

  for (const rule of pricing.rules) {
    if (rule.target !== 'meals' && rule.kind !== 'meal') continue;
    if (!isRuleActiveOnDate(rule, pricing, date)) continue;

    price = applyAdjustment(price, rule.adjustmentType, rule.value);
    appliedRules.push({
      id: rule.id,
      name: rule.name || 'Meal offer',
      kind: rule.kind,
      startDate: rule.startDate || '',
      endDate: rule.endDate || '',
    });
  }

  return {
    basePrice,
    finalPrice: price,
    appliedRules,
    hasChange: price !== basePrice,
    isDiscounted: price < basePrice,
  };
}

/**
 * Lists currently active public offers/discounts to summarize for visitors.
 */
export function getActivePublicOffers(content, date = new Date()) {
  const pricing = getPricingConfig(content);
  const offers = [];

  for (const rule of pricing.rules) {
    if (isRuleActiveOnDate(rule, pricing, date)) {
      offers.push({
        id: rule.id,
        name: rule.name,
        kind: rule.kind,
        startDate: rule.startDate || '',
        endDate: rule.endDate || '',
      });
    }
  }

  if (pricing.groupDiscount.enabled && Number(pricing.groupDiscount.percent) > 0) {
    offers.push({
      id: 'offer-group',
      name: `${pricing.groupDiscount.label || 'Group discount'}: ${pricing.groupDiscount.percent}% off`,
      kind: 'discount',
    });
  }

  if (pricing.multiDayDiscount.enabled && Number(pricing.multiDayDiscount.percent) > 0) {
    offers.push({
      id: 'offer-multiday',
      name: `${pricing.multiDayDiscount.label || 'Multi-day discount'}: ${pricing.multiDayDiscount.percent}% off (${pricing.multiDayDiscount.minNights || 3}+ nights)`,
      kind: 'discount',
    });
  }

  return offers;
}
