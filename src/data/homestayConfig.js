/**
 * Single source of truth for ALL Harish Ji Homestay property facts and editable copy.
 * Components read from useSite().content (merged with Firestore siteContent/main overrides).
 */

export const homestayConfig = {
  name: 'Harish Ji Homestay',
  address: 'Pauri Garhwal (Silogi Market 3 km)',
  host: 'Anup Barthwal',
  memorialFooter: 'In loving memory of Harish Barthwal',
  phones: [
    'Owner Primary Phone (Set in homestayConfig.js)',
    'Owner Secondary Phone (Set in homestayConfig.js)',
  ],
  whatsapp: '',
  rooms: [
    {
      type: 'double',
      label: 'Double-Bed Mountain Room',
      count: 3,
      price: 1500,
      description: 'Double-bed room with geyser, cool weather (no AC needed), and grid electricity.',
      features: [
        'Double bed',
        'Geyser for hot water',
        'Cool mountain weather — no AC required',
        'Grid electricity',
      ],
    },
    {
      type: 'single',
      label: 'Single-Bed Room with Private Kitchen',
      count: 2,
      price: 1500,
      description: 'Single-bed room in the side wing with a private kitchen for self-cooking and grid electricity.',
      features: [
        'Single bed',
        'Private kitchen for self-cooking',
        'Located in side wing',
        'Grid electricity',
      ],
    },
  ],
  meals: {
    veg: true,
    fromPrice: 120,
    note: 'Prices vary by meal time',
    shopNote: 'Daily essentials at standard retail prices, upstairs',
  },
  layout: [
    {
      id: 'road-level',
      title: 'Road-level store & glass lounge',
      detail: 'Road-level store and glass lounge at the entrance level.',
    },
    {
      id: 'double-rooms',
      title: '3 Double-Bed Mountain Rooms',
      detail: '3 double-bed rooms equipped with geyser.',
    },
    {
      id: 'host-floor',
      title: 'Host floor & pure-veg kitchen',
      detail: 'Host living floor along with the homestay pure-veg kitchen.',
    },
    {
      id: 'side-wing',
      title: 'Side wing — 2 Single-Bed Rooms',
      detail: 'Side wing with 2 single-bed rooms, each with a private kitchen.',
    },
  ],
  highlights: [
    'Direct road access',
    'Paved courtyard parking',
    'Quiet walk road',
    'Cool weather — no AC needed',
    'Complete silence',
    '3-panel solar setup + LED night lighting',
    'Inverter backup in common areas only',
  ],
  customFeatures: [],
  guestCare: [
    '100% pure veg kitchen',
    'Non-veg available from Silogi market (3 km) with advance notice',
    'Self-cook option available',
    'Carry light woollens',
    'Rooms run on grid electricity',
    'Respect zero-noise atmosphere',
  ],
  tariffNote:
    'Direct owner rate — slight bargain/flexibility possible on WhatsApp for multi-day or group stays.',
  advanceBanner:
    '₹99 Token Advance Payment — Coming Soon (Currently confirm directly on WhatsApp with ₹0 advance)',
  photoPlaceholders: [
    { key: 'exterior', label: '[Owner Photo: Exterior & Courtyard]' },
    { key: 'lounge', label: '[Owner Photo: Glass Lounge]' },
    { key: 'double', label: '[Owner Photo: Double Room]' },
    { key: 'single', label: '[Owner Photo: Single Room & Private Kitchen]' },
  ],
  photos: {},
  extraPhotos: [],
  uiCopy: {
    recommendedKicker: 'Recommended for you',
    recommendedCta: 'Rates',
    propertyLayoutHeading: 'Property Layout',
    highlightsHeading: 'Highlights',
    photosHeading: 'Owner Photo Slots',
    ratesHeading: 'Direct Owner Tariff',
    mealsBilledNote: 'Meals & shop billed separately',
    foodShopHeading: 'Food & Shop',
    homeKitchenTitle: 'Home Kitchen',
    upstairsShopTitle: 'Upstairs Shop',
    careHeading: 'House Rules & Guest Care',
    questionsHeading: 'Quick Facts & Layout',
    askHostHeading: 'Ask Anup Barthwal',
    propertyFactsHeading: 'Property Facts',
    sendQuestionBtn: 'Send Question',
    bookHeading: 'Direct Host Contact',
    hostDetailsHeading: 'Host Details',
    whatsappComposerHeading: 'Prepare WhatsApp Inquiry',
    openWhatsappBtn: 'Open WhatsApp',
    copyInquiryBtn: 'Copy Inquiry Message',
  },
  customSections: [],
  sectionOrder: {
    explore: ['recommended', 'layout', 'highlights', 'photos', 'custom'],
    rates: ['rooms', 'tariffNote', 'foodShop', 'advanceBanner', 'custom'],
    care: ['checklist', 'custom'],
    questions: ['main', 'custom'],
    book: ['banner', 'contactGrid', 'custom'],
  },
  pricing: {
    weekendEnabled: false,
    weekendDays: [5, 6],
    weekendAdjustmentType: 'fixed',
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
  },
  layoutStyles: {},
  iconStyles: {},
  photoMeta: {},
  sectionPhotos: [],
};

export default homestayConfig;
