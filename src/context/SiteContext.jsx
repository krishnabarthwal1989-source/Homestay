import { createContext, useContext, useEffect, useMemo, useState, useCallback, useRef } from 'react';
import { doc, onSnapshot, setDoc, serverTimestamp } from 'firebase/firestore';
import {
  auth,
  db,
  isFirebaseConfigured,
  OperationType,
  formatFirestoreError,
} from '../firebase.js';
import homestayConfig from '../data/homestayConfig.js';
import homestayConfigHi from '../data/homestayConfigHi.js';
import { getTranslation } from '../data/translations.js';
import { load as loadStore, save as saveStore } from '../admin/adminStore.js';
import { useAdmin } from './AdminContext.jsx';

const CACHE_KEY = 'hjh_content_cache';
const LANG_KEY = 'harish_ji_homestay_language_v1';
const QUIZ_ANSWERS_KEY = 'harish_ji_homestay_quiz_answers_v1';
const QUIZ_SEEN_KEY = 'hasSeenQuiz';
const SITE_CONTENT_DOC_PATH = 'siteContent/main';
const MAX_HISTORY = 20;

export const SiteContext = createContext(null);

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function deepClone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function makeBlockId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `blk-${crypto.randomUUID()}`;
  }
  return `blk-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function mergeContent(base, overrides) {
  if (!isPlainObject(overrides)) return base;
  const merged = { ...base };
  for (const key of Object.keys(overrides)) {
    const overrideVal = overrides[key];
    if (overrideVal === undefined || overrideVal === null) continue;
    if (key === 'updatedAt') continue;
    if (isPlainObject(base[key]) && isPlainObject(overrideVal)) {
      merged[key] = mergeContent(base[key], overrideVal);
    } else if (Array.isArray(base[key]) && !Array.isArray(overrideVal)) {
      continue;
    } else if (isPlainObject(base[key]) && !isPlainObject(overrideVal)) {
      continue;
    } else {
      merged[key] = overrideVal;
    }
  }
  return merged;
}

function normalizeSectionBlocks(raw) {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((b) => isPlainObject(b) && b.id && b.kind)
    .map((b) => ({
      id: String(b.id),
      tab: String(b.tab || 'explore'),
      placementKey: String(b.placementKey || 'end:custom'),
      kind: b.kind === 'photo' || b.kind === 'iconCard' ? b.kind : 'text',
      src: typeof b.src === 'string' ? b.src : '',
      caption: typeof b.caption === 'string' ? b.caption : '',
      title: typeof b.title === 'string' ? b.title : '',
      body: typeof b.body === 'string' ? b.body : '',
      icon: typeof b.icon === 'string' ? b.icon : 'Mountain',
      size: b.size === 'small' || b.size === 'large' ? b.size : 'medium',
      shape: b.shape === 'square' || b.shape === 'circle' ? b.shape : 'rounded',
      hi: isPlainObject(b.hi) ? b.hi : {},
    }));
}

/**
 * Guarantees every array/object shape expected by Explore, Rates, Book, Care, and Questions
 * is strictly valid regardless of partial Firestore documents or stale localStorage cache.
 */
export function normalizeSiteContent(raw) {
  const merged = mergeContent(homestayConfig, isPlainObject(raw) ? raw : {});

  const safeRooms = Array.isArray(merged.rooms)
    ? merged.rooms
        .filter((r) => isPlainObject(r))
        .map((r, idx) => ({
          type: String(r.type || `room-${idx}`),
          label: String(r.label || `Room ${idx + 1}`),
          count: Number.isFinite(Number(r.count)) ? Math.max(0, Number(r.count)) : 1,
          price: Number.isFinite(Number(r.price)) ? Math.max(0, Number(r.price)) : 0,
          description: typeof r.description === 'string' ? r.description : '',
          features: Array.isArray(r.features)
            ? r.features.filter((f) => typeof f === 'string' && f.trim().length > 0)
            : [],
        }))
    : homestayConfig.rooms;

  const safeMeals = isPlainObject(merged.meals)
    ? {
        veg: merged.meals.veg !== false,
        fromPrice: Number.isFinite(Number(merged.meals.fromPrice))
          ? Math.max(0, Number(merged.meals.fromPrice))
          : homestayConfig.meals.fromPrice,
        note: typeof merged.meals.note === 'string' ? merged.meals.note : homestayConfig.meals.note,
        shopNote:
          typeof merged.meals.shopNote === 'string'
            ? merged.meals.shopNote
            : homestayConfig.meals.shopNote,
      }
    : homestayConfig.meals;

  const safeSectionOrder = {
    explore:
      Array.isArray(merged.sectionOrder?.explore) && merged.sectionOrder.explore.length > 0
        ? merged.sectionOrder.explore
        : homestayConfig.sectionOrder.explore,
    rates:
      Array.isArray(merged.sectionOrder?.rates) && merged.sectionOrder.rates.length > 0
        ? merged.sectionOrder.rates
        : homestayConfig.sectionOrder.rates,
    care:
      Array.isArray(merged.sectionOrder?.care) && merged.sectionOrder.care.length > 0
        ? merged.sectionOrder.care
        : homestayConfig.sectionOrder.care,
    questions:
      Array.isArray(merged.sectionOrder?.questions) && merged.sectionOrder.questions.length > 0
        ? merged.sectionOrder.questions
        : homestayConfig.sectionOrder.questions,
    book:
      Array.isArray(merged.sectionOrder?.book) && merged.sectionOrder.book.length > 0
        ? merged.sectionOrder.book
        : homestayConfig.sectionOrder.book,
  };

  const normalizedHost =
    typeof merged.host === 'string' &&
    merged.host.trim() &&
    merged.host.trim() !== 'Harish Ji'
      ? merged.host
      : homestayConfig.host;

  const mergedUiCopy = {
    ...homestayConfig.uiCopy,
    ...(isPlainObject(merged.uiCopy) ? merged.uiCopy : {}),
  };
  if (mergedUiCopy.askHostHeading === 'Ask Harish Ji') {
    mergedUiCopy.askHostHeading = homestayConfig.uiCopy.askHostHeading;
  }

  return {
    ...merged,
    name: typeof merged.name === 'string' && merged.name.trim() ? merged.name : homestayConfig.name,
    address:
      typeof merged.address === 'string' && merged.address.trim()
        ? merged.address
        : homestayConfig.address,
    host: normalizedHost,
    memorialFooter:
      typeof merged.memorialFooter === 'string'
        ? merged.memorialFooter
        : homestayConfig.memorialFooter,
    phones: Array.isArray(merged.phones) ? merged.phones.map(String) : homestayConfig.phones,
    whatsapp: typeof merged.whatsapp === 'string' ? merged.whatsapp : '',
    rooms: safeRooms.length > 0 ? safeRooms : homestayConfig.rooms,
    meals: safeMeals,
    layout: Array.isArray(merged.layout) ? merged.layout.filter(Boolean) : homestayConfig.layout,
    highlights: Array.isArray(merged.highlights)
      ? merged.highlights.filter((h) => typeof h === 'string')
      : homestayConfig.highlights,
    guestCare: Array.isArray(merged.guestCare)
      ? merged.guestCare.filter((g) => typeof g === 'string')
      : homestayConfig.guestCare,
    photoPlaceholders: Array.isArray(merged.photoPlaceholders)
      ? merged.photoPlaceholders.filter((p) => isPlainObject(p) && p.key)
      : homestayConfig.photoPlaceholders,
    customSections: Array.isArray(merged.customSections)
      ? merged.customSections.filter((s) => isPlainObject(s))
      : [],
    sectionBlocks: normalizeSectionBlocks(merged.sectionBlocks),
    itemStyles: isPlainObject(merged.itemStyles) ? merged.itemStyles : {},
    quizCopy: isPlainObject(merged.quizCopy) ? merged.quizCopy : {},
    assistantCopy: isPlainObject(merged.assistantCopy) ? merged.assistantCopy : {},
    hi: isPlainObject(merged.hi) ? merged.hi : {},
    uiCopy: mergedUiCopy,
    sectionOrder: safeSectionOrder,
    pricing: isPlainObject(merged.pricing) ? merged.pricing : homestayConfig.pricing,
    layoutStyles: isPlainObject(merged.layoutStyles) ? merged.layoutStyles : {},
    iconStyles: isPlainObject(merged.iconStyles) ? merged.iconStyles : {},
    photoMeta: isPlainObject(merged.photoMeta) ? merged.photoMeta : {},
  };
}

/**
 * Produces localized content for the active language ('en' or 'hi') while preserving
 * shared structural fields (prices, counts, phones, photos, itemStyles, sectionBlocks).
 */
function buildLocalizedContent(rawContent, language) {
  const base = normalizeSiteContent(rawContent);
  if (language !== 'hi') return base;

  const hiOverrides = isPlainObject(base.hi) ? base.hi : {};
  const hiMerged = mergeContent(homestayConfigHi, hiOverrides);

  const localizedRooms = base.rooms.map((room, idx) => {
    const hiRoom =
      (Array.isArray(hiMerged.rooms)
        ? hiMerged.rooms.find((r) => r?.type === room.type) || hiMerged.rooms[idx]
        : null) || {};
    return {
      ...room,
      label: typeof hiRoom.label === 'string' && hiRoom.label.trim() ? hiRoom.label : room.label,
      description:
        typeof hiRoom.description === 'string' && hiRoom.description.trim()
          ? hiRoom.description
          : room.description,
      features:
        Array.isArray(hiRoom.features) && hiRoom.features.length > 0
          ? hiRoom.features
          : room.features,
    };
  });

  const localizedLayout = base.layout.map((item, idx) => {
    const hiItem =
      (Array.isArray(hiMerged.layout)
        ? hiMerged.layout.find((l) => l?.id && item?.id && l.id === item.id) || hiMerged.layout[idx]
        : null) || null;
    if (!hiItem) return item;
    if (typeof item === 'string') return hiItem.title || item;
    return {
      ...item,
      title: hiItem.title || item.title,
      detail: hiItem.detail || item.detail,
    };
  });

  const localizedPlaceholders = base.photoPlaceholders.map((slot, idx) => {
    const hiSlot = Array.isArray(hiMerged.photoPlaceholders)
      ? hiMerged.photoPlaceholders.find((s) => s?.key === slot.key) || hiMerged.photoPlaceholders[idx]
      : null;
    return hiSlot?.label ? { ...slot, label: hiSlot.label } : slot;
  });

  const localizedBlocks = base.sectionBlocks.map((block) => {
    const hiBlock = isPlainObject(block.hi) ? block.hi : {};
    return {
      ...block,
      title: hiBlock.title !== undefined ? hiBlock.title : block.title,
      body: hiBlock.body !== undefined ? hiBlock.body : block.body,
      caption: hiBlock.caption !== undefined ? hiBlock.caption : block.caption,
    };
  });

  const hiHost =
    hiMerged.host && hiMerged.host !== 'हरीश जी' ? hiMerged.host : homestayConfigHi.host;
  const hiUiCopy = {
    ...base.uiCopy,
    ...(isPlainObject(hiMerged.uiCopy) ? hiMerged.uiCopy : {}),
  };
  if (hiUiCopy.askHostHeading === 'हरीश जी से पूछें') {
    hiUiCopy.askHostHeading = homestayConfigHi.uiCopy.askHostHeading;
  }

  return {
    ...base,
    name: hiMerged.name || base.name,
    address: hiMerged.address || base.address,
    host: hiHost,
    memorialFooter:
      typeof hiMerged.memorialFooter === 'string'
        ? hiMerged.memorialFooter
        : homestayConfigHi.memorialFooter,
    rooms: localizedRooms,
    meals: {
      ...base.meals,
      note: hiMerged.meals?.note || base.meals.note,
      shopNote: hiMerged.meals?.shopNote || base.meals.shopNote,
    },
    layout: localizedLayout,
    highlights:
      Array.isArray(hiMerged.highlights) && hiMerged.highlights.length > 0
        ? hiMerged.highlights
        : base.highlights,
    guestCare:
      Array.isArray(hiMerged.guestCare) && hiMerged.guestCare.length > 0
        ? hiMerged.guestCare
        : base.guestCare,
    tariffNote: hiMerged.tariffNote || base.tariffNote,
    advanceBanner: hiMerged.advanceBanner || base.advanceBanner,
    photoPlaceholders: localizedPlaceholders,
    sectionBlocks: localizedBlocks,
    uiCopy: hiUiCopy,
    quizCopy: isPlainObject(hiOverrides.quizCopy) ? hiOverrides.quizCopy : {},
    assistantCopy: isPlainObject(hiOverrides.assistantCopy) ? hiOverrides.assistantCopy : {},
  };
}

/**
 * Strips any local data: base64 strings before writing to Firestore
 * so documents always remain compact and strictly within the 1MB Firestore limit.
 */
function sanitizeForFirestore(data) {
  const clone = deepClone(data);
  if (isPlainObject(clone.photos)) {
    const cleanPhotos = {};
    for (const [k, v] of Object.entries(clone.photos)) {
      const url = typeof v === 'string' ? v : v?.url;
      if (typeof url === 'string' && url.startsWith('https://')) {
        cleanPhotos[k] = v;
      }
    }
    clone.photos = cleanPhotos;
  }
  if (Array.isArray(clone.extraPhotos)) {
    clone.extraPhotos = clone.extraPhotos.filter((item) => {
      const url = typeof item === 'string' ? item : item?.src || item?.url;
      return typeof url === 'string' && url.startsWith('https://');
    });
  }
  if (Array.isArray(clone.sectionPhotos)) {
    clone.sectionPhotos = clone.sectionPhotos.filter((item) => {
      const url = item?.src || item?.url;
      return typeof url === 'string' && url.startsWith('https://');
    });
  }
  if (Array.isArray(clone.sectionBlocks)) {
    clone.sectionBlocks = clone.sectionBlocks.map((b) => {
      if (b.kind === 'photo' && typeof b.src === 'string' && !b.src.startsWith('https://')) {
        return { ...b, src: '' };
      }
      return b;
    });
  }
  if (Array.isArray(clone.customFeatures)) {
    clone.customFeatures = clone.customFeatures.map((f) => {
      if (isPlainObject(f) && typeof f.img === 'string' && !f.img.startsWith('https://')) {
        return { ...f, img: null };
      }
      return f;
    });
  }
  return clone;
}

function readCachedOverrides() {
  let cached = null;
  try {
    const raw = window.localStorage.getItem(CACHE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (isPlainObject(parsed)) cached = parsed;
    }
  } catch {
    cached = null;
  }

  const storedPhotos = loadStore('photos', null);
  const storedExtra = loadStore('extra', null);
  const storedFeats = loadStore('feats', null);

  if (!cached && !storedPhotos && !storedExtra && !storedFeats) {
    return null;
  }

  return {
    ...(cached || {}),
    ...(isPlainObject(storedPhotos) ? { photos: storedPhotos } : {}),
    ...(Array.isArray(storedExtra) ? { extraPhotos: storedExtra } : {}),
    ...(Array.isArray(storedFeats) ? { customFeatures: storedFeats } : {}),
  };
}

function writeCachedContent(data) {
  let ok = true;
  try {
    window.localStorage.setItem(CACHE_KEY, JSON.stringify(data));
  } catch {
    ok = false;
  }
  if (isPlainObject(data?.photos)) {
    if (!saveStore('photos', data.photos)) ok = false;
  }
  if (Array.isArray(data?.extraPhotos)) {
    if (!saveStore('extra', data.extraPhotos)) ok = false;
  }
  if (Array.isArray(data?.customFeatures)) {
    if (!saveStore('feats', data.customFeatures)) ok = false;
  }
  return ok;
}

function readStoredLanguage() {
  try {
    const saved = window.localStorage.getItem(LANG_KEY);
    if (saved === 'hi' || saved === 'en') {
      return saved;
    }
  } catch {
    // Ignore storage read errors
  }
  return 'en';
}

function readStoredQuizAnswers() {
  try {
    const raw = window.localStorage.getItem(QUIZ_ANSWERS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return isPlainObject(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

export function SiteProvider({ children }) {
  const {
    isAdmin,
    setIsAdmin,
    ownerUid,
    setOwnerUid,
    user,
    editorMode,
    isEditingActive,
    activeDevice,
    logout,
    hydrateFromLiveContent,
  } = useAdmin();

  const [quizAnswers, setQuizAnswersState] = useState(() => readStoredQuizAnswers());
  const [activeTab, setActiveTab] = useState('explore');
  const [language, setLanguageState] = useState(() => readStoredLanguage());

  const [liveContent, setLiveContent] = useState(() => {
    const cached = readCachedOverrides();
    return normalizeSiteContent(cached);
  });

  const liveContentRef = useRef(liveContent);
  liveContentRef.current = liveContent;

  const [history, setHistory] = useState([]);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState(null);
  const [toast, setToast] = useState(null);

  const [loading, setLoading] = useState(isFirebaseConfigured && Boolean(db));
  const [error, setError] = useState(null);
  const [syncAttempt, setSyncAttempt] = useState(0);

  const retrySync = useCallback(() => {
    setError(null);
    if (db && isFirebaseConfigured) {
      setLoading(true);
      setSyncAttempt((n) => n + 1);
    }
  }, []);

  const showToast = useCallback((message) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((current) => (current === message ? null : current));
    }, 2600);
  }, []);

  useEffect(() => {
    if (!isAdmin) {
      setHistory([]);
      setSaveError(null);
    }
  }, [isAdmin]);

  const setQuizAnswers = useCallback((nextAnswers) => {
    setQuizAnswersState((prev) => {
      const resolved = typeof nextAnswers === 'function' ? nextAnswers(prev) : nextAnswers;
      try {
        window.localStorage.setItem(QUIZ_ANSWERS_KEY, JSON.stringify(resolved || {}));
      } catch {
        // Ignore storage quota errors
      }
      return resolved || {};
    });
  }, []);

  const setLanguage = useCallback((nextLang) => {
    const safeLang = nextLang === 'hi' ? 'hi' : 'en';
    setLanguageState(safeLang);
    try {
      window.localStorage.setItem(LANG_KEY, safeLang);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const clearQuizSeen = useCallback(() => {
    try {
      window.localStorage.removeItem(QUIZ_SEEN_KEY);
    } catch {
      // Ignore storage errors
    }
  }, []);

  // Auto-save helper: immediately updates local state + cache AND writes to Firestore siteContent/main
  const persistContent = useCallback(
    async (nextNormalized, customToast = null) => {
      setLiveContent(nextNormalized);
      writeCachedContent(nextNormalized);

      if (!db || !isFirebaseConfigured || !auth?.currentUser) {
        showToast(customToast || (language === 'hi' ? 'सहेजा गया ✓' : 'Saved ✓'));
        return true;
      }

      setSaving(true);
      setSaveError(null);
      try {
        const docRef = doc(db, 'siteContent', 'main');
        const firestoreSafe = sanitizeForFirestore(nextNormalized);
        await setDoc(
          docRef,
          {
            ...firestoreSafe,
            updatedAt: serverTimestamp(),
          },
          { merge: true }
        );
        showToast(customToast || (language === 'hi' ? 'सहेजा गया ✓' : 'Saved ✓'));
        return true;
      } catch (err) {
        const errInfo = formatFirestoreError(err, OperationType.WRITE, SITE_CONTENT_DOC_PATH);
        console.error('[SiteContext] Auto-save failed:', errInfo);
        setSaveError(err?.message || 'Could not save to Firebase.');
        showToast(language === 'hi' ? 'लोकल सहेजा गया' : 'Saved locally');
        return false;
      } finally {
        setSaving(false);
      }
    },
    [language, showToast]
  );

  /**
   * Primary mutation function — auto-saves every edit immediately to Firebase
   * and pushes the previous snapshot onto the Undo stack (max 1 Undo button inside sheet).
   */
  const updateDraft = useCallback(
    (updater, options = {}) => {
      if (!isAdmin) return;
      const current = deepClone(liveContentRef.current);
      const nextRaw =
        typeof updater === 'function' ? updater(deepClone(current)) : mergeContent(current, updater);
      const nextNormalized = normalizeSiteContent(nextRaw);

      if (!options.skipHistory) {
        setHistory((h) => [...h.slice(-(MAX_HISTORY - 1)), current]);
      }

      persistContent(nextNormalized, options.toastMessage || null);
    },
    [isAdmin, persistContent]
  );

  /**
   * Language-aware mutation helper:
   * - In English: updates root text fields.
   * - In Hindi: updates `raw.hi` (seeded with homestayConfigHi so untouched Hindi text stays intact).
   */
  const updateLocalized = useCallback(
    (mutator, options = {}) => {
      updateDraft((draft) => {
        if (language === 'hi') {
          const currentHi = mergeContent(homestayConfigHi, isPlainObject(draft.hi) ? draft.hi : {});
          const nextHi = mutator(deepClone(currentHi), draft);
          return {
            ...draft,
            hi: nextHi,
          };
        }
        return mutator(draft, draft);
      }, options);
    },
    [language, updateDraft]
  );

  const canUndo = isAdmin && history.length > 0;

  const undo = useCallback(() => {
    if (!isAdmin || history.length === 0) return;
    const previous = history[history.length - 1];
    setHistory((h) => h.slice(0, -1));
    persistContent(
      normalizeSiteContent(previous),
      language === 'hi' ? 'पिछला बदलाव वापस किया गया' : 'Undone ✓'
    );
  }, [isAdmin, history, persistContent, language]);

  const updateUiCopy = useCallback(
    (key, value) => {
      updateLocalized((target) => ({
        ...target,
        uiCopy: {
          ...(target.uiCopy || {}),
          [key]: value,
        },
      }));
    },
    [updateLocalized]
  );

  const updateQuizCopy = useCallback(
    (key, value) => {
      updateDraft((draft) => {
        if (language === 'hi') {
          const prevHi = isPlainObject(draft.hi) ? draft.hi : {};
          return {
            ...draft,
            hi: {
              ...prevHi,
              quizCopy: {
                ...(isPlainObject(prevHi.quizCopy) ? prevHi.quizCopy : {}),
                [key]: value,
              },
            },
          };
        }
        return {
          ...draft,
          quizCopy: {
            ...(isPlainObject(draft.quizCopy) ? draft.quizCopy : {}),
            [key]: value,
          },
        };
      });
    },
    [language, updateDraft]
  );

  const updateAssistantCopy = useCallback(
    (key, value) => {
      updateDraft((draft) => {
        if (language === 'hi') {
          const prevHi = isPlainObject(draft.hi) ? draft.hi : {};
          return {
            ...draft,
            hi: {
              ...prevHi,
              assistantCopy: {
                ...(isPlainObject(prevHi.assistantCopy) ? prevHi.assistantCopy : {}),
                [key]: value,
              },
            },
          };
        }
        return {
          ...draft,
          assistantCopy: {
            ...(isPlainObject(draft.assistantCopy) ? draft.assistantCopy : {}),
            [key]: value,
          },
        };
      });
    },
    [language, updateDraft]
  );

  const updateItemStyle = useCallback(
    (itemId, patch) => {
      updateDraft((draft) => ({
        ...draft,
        itemStyles: {
          ...(draft.itemStyles || {}),
          [itemId]: {
            ...(draft.itemStyles?.[itemId] || {}),
            ...patch,
          },
        },
      }));
    },
    [updateDraft]
  );

  const addSectionBlock = useCallback(
    (tab, placementKey, blockData) => {
      const newBlock = {
        id: makeBlockId(),
        tab,
        placementKey,
        kind: blockData.kind || 'text',
        src: blockData.src || '',
        caption: blockData.caption || '',
        title: blockData.title || '',
        body: blockData.body || '',
        icon: blockData.icon || 'Mountain',
        size: blockData.size || 'medium',
        shape: blockData.shape || 'rounded',
        hi: isPlainObject(blockData.hi) ? blockData.hi : {},
      };
      updateDraft(
        (draft) => ({
          ...draft,
          sectionBlocks: [...(draft.sectionBlocks || []), newBlock],
        }),
        { toastMessage: language === 'hi' ? 'जोड़ा गया ✓' : 'Added ✓' }
      );
      return newBlock.id;
    },
    [updateDraft, language]
  );

  const updateSectionBlock = useCallback(
    (blockId, patch, isLocalizedText = false) => {
      updateDraft((draft) => ({
        ...draft,
        sectionBlocks: (draft.sectionBlocks || []).map((b) => {
          if (b.id !== blockId) return b;
          if (isLocalizedText && language === 'hi') {
            return {
              ...b,
              hi: {
                ...(isPlainObject(b.hi) ? b.hi : {}),
                ...patch,
              },
            };
          }
          return { ...b, ...patch };
        }),
      }));
    },
    [language, updateDraft]
  );

  const deleteSectionBlock = useCallback(
    (blockId) => {
      updateDraft(
        (draft) => ({
          ...draft,
          sectionBlocks: (draft.sectionBlocks || []).filter((b) => b.id !== blockId),
        }),
        { toastMessage: language === 'hi' ? 'हटाया गया' : 'Deleted' }
      );
    },
    [updateDraft, language]
  );

  const updatePhotoMeta = useCallback(
    (slotKey, patch) => {
      updateDraft((draft) => ({
        ...draft,
        photoMeta: {
          ...(draft.photoMeta || {}),
          [slotKey]: {
            ...(draft.photoMeta?.[slotKey] || {}),
            ...patch,
          },
        },
      }));
    },
    [updateDraft]
  );

  const updateLayoutStyle = useCallback(
    (elementId, patch, device = activeDevice) => {
      updateDraft((draft) => {
        const prevEntry = draft.layoutStyles?.[elementId] || {};
        const prevDevicePatch =
          prevEntry[device] && typeof prevEntry[device] === 'object' ? prevEntry[device] : {};
        return {
          ...draft,
          layoutStyles: {
            ...(draft.layoutStyles || {}),
            [elementId]: {
              ...prevEntry,
              [device]: {
                ...prevDevicePatch,
                ...patch,
              },
            },
          },
        };
      });
    },
    [activeDevice, updateDraft]
  );

  const updateIconStyle = useCallback(
    (iconId, patch, device = activeDevice) => {
      updateDraft((draft) => {
        const prevEntry = draft.iconStyles?.[iconId] || {};
        const prevDevicePatch =
          prevEntry[device] && typeof prevEntry[device] === 'object' ? prevEntry[device] : {};
        return {
          ...draft,
          iconStyles: {
            ...(draft.iconStyles || {}),
            [iconId]: {
              ...prevEntry,
              [device]: {
                ...prevDevicePatch,
                ...patch,
              },
            },
          },
        };
      });
    },
    [activeDevice, updateDraft]
  );

  const moveSection = useCallback(
    (tab, sectionKey, direction) => {
      updateDraft((draft) => {
        const defaultOrder = homestayConfig.sectionOrder[tab] || [];
        const currentOrder = Array.isArray(draft.sectionOrder?.[tab])
          ? [...draft.sectionOrder[tab]]
          : [...defaultOrder];
        const idx = currentOrder.indexOf(sectionKey);
        const target = idx + direction;
        if (idx < 0 || target < 0 || target >= currentOrder.length) return draft;
        const temp = currentOrder[idx];
        currentOrder[idx] = currentOrder[target];
        currentOrder[target] = temp;
        return {
          ...draft,
          sectionOrder: {
            ...(draft.sectionOrder || {}),
            [tab]: currentOrder,
          },
        };
      });
    },
    [updateDraft]
  );

  const discardDraft = useCallback(async () => {
    setHistory([]);
    setSaveError(null);
  }, []);

  const lockOwner = useCallback(async () => {
    setHistory([]);
    setSaveError(null);
    await logout();
  }, [logout]);

  // Live sync from Firestore siteContent/main -> updates visitors instantly + caches locally
  useEffect(() => {
    if (!db || !isFirebaseConfigured) {
      setLoading(false);
      return undefined;
    }

    const docRef = doc(db, 'siteContent', 'main');

    const unsubscribe = onSnapshot(
      docRef,
      (snapshot) => {
        if (snapshot.exists()) {
          const overrides = snapshot.data();
          const merged = normalizeSiteContent(overrides);
          setLiveContent(merged);
          writeCachedContent(merged);
          hydrateFromLiveContent(merged);
        }
        setError(null);
        setLoading(false);
      },
      (snapshotError) => {
        const errInfo = formatFirestoreError(snapshotError, OperationType.GET, SITE_CONTENT_DOC_PATH);
        console.warn('[SiteContext] Firestore unavailable; using config/cache fallback:', errInfo);
        setError(snapshotError?.message || 'Unable to sync live site content');
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [hydrateFromLiveContent, syncAttempt]);

  const content = useMemo(
    () => buildLocalizedContent(liveContent, language),
    [liveContent, language]
  );

  const t = useMemo(() => getTranslation(language), [language]);

  const value = useMemo(
    () => ({
      quizAnswers,
      setQuizAnswers,
      activeTab,
      setActiveTab,
      isAdmin,
      isEditingActive,
      editorMode,
      setIsAdmin,
      ownerUid,
      setOwnerUid,
      lockOwner,
      lockOwnerMode: lockOwner,
      user,
      content,
      rawContent: liveContent,
      liveContent,
      hasUnsavedChanges: false,
      canUndo,
      undo,
      updateDraft,
      updateLocalized,
      updateUiCopy,
      updateQuizCopy,
      updateAssistantCopy,
      updateItemStyle,
      addSectionBlock,
      updateSectionBlock,
      deleteSectionBlock,
      updateLayoutStyle,
      updateIconStyle,
      updatePhotoMeta,
      moveSection,
      discardDraft,
      saving,
      saveError,
      toast,
      showToast,
      loading,
      error,
      retrySync,
      language,
      setLanguage,
      t,
      clearQuizSeen,
    }),
    [
      quizAnswers,
      setQuizAnswers,
      activeTab,
      isAdmin,
      isEditingActive,
      editorMode,
      setIsAdmin,
      ownerUid,
      setOwnerUid,
      lockOwner,
      user,
      content,
      liveContent,
      canUndo,
      undo,
      updateDraft,
      updateLocalized,
      updateUiCopy,
      updateQuizCopy,
      updateAssistantCopy,
      updateItemStyle,
      addSectionBlock,
      updateSectionBlock,
      deleteSectionBlock,
      updateLayoutStyle,
      updateIconStyle,
      updatePhotoMeta,
      moveSection,
      discardDraft,
      saving,
      saveError,
      toast,
      showToast,
      loading,
      error,
      retrySync,
      language,
      setLanguage,
      t,
      clearQuizSeen,
    ]
  );

  return <SiteContext.Provider value={value}>{children}</SiteContext.Provider>;
}

export function useSite() {
  const ctx = useContext(SiteContext);
  if (!ctx) {
    throw new Error('useSite must be used within a SiteProvider');
  }
  return ctx;
}

export default SiteContext;
