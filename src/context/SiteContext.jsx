import { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';
import { doc, getDoc, onSnapshot, setDoc, serverTimestamp } from 'firebase/firestore';
import {
  auth,
  db,
  isFirebaseConfigured,
  OperationType,
  formatFirestoreError,
} from '../firebase.js';
import homestayConfig from '../data/homestayConfig.js';
import { getTranslation } from '../data/translations.js';
import { load as loadStore, save as saveStore } from '../admin/adminStore.js';
import { useAdmin } from './AdminContext.jsx';

const CACHE_KEY = 'hjh_content_cache';
const DRAFT_CACHE_KEY = 'hjh_draft_cache';
const LANG_KEY = 'harish_ji_homestay_language_v1';
const QUIZ_ANSWERS_KEY = 'harish_ji_homestay_quiz_answers_v1';
const QUIZ_SEEN_KEY = 'hasSeenQuiz';
const SITE_CONTENT_DOC_PATH = 'siteContent/main';
const SITE_DRAFT_DOC_PATH = 'siteDrafts/main';
const MAX_HISTORY = 40;

export const SiteContext = createContext(null);

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function deepClone(obj) {
  return JSON.parse(JSON.stringify(obj));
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
      // Never allow a corrupt non-array value to overwrite an expected array field
      continue;
    } else if (isPlainObject(base[key]) && !isPlainObject(overrideVal)) {
      // Never allow a corrupt non-object value to overwrite an expected object field
      continue;
    } else {
      merged[key] = overrideVal;
    }
  }
  return merged;
}

/**
 * Guarantees every array/object shape expected by Explore, Rates, Book, Care, and Questions
 * is strictly valid regardless of partial Firestore documents or stale localStorage cache.
 */
function normalizeSiteContent(raw) {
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

  return {
    ...merged,
    name: typeof merged.name === 'string' && merged.name.trim() ? merged.name : homestayConfig.name,
    address:
      typeof merged.address === 'string' && merged.address.trim()
        ? merged.address
        : homestayConfig.address,
    host: typeof merged.host === 'string' && merged.host.trim() ? merged.host : homestayConfig.host,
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
    uiCopy: {
      ...homestayConfig.uiCopy,
      ...(isPlainObject(merged.uiCopy) ? merged.uiCopy : {}),
    },
    sectionOrder: safeSectionOrder,
    pricing: isPlainObject(merged.pricing) ? merged.pricing : homestayConfig.pricing,
    layoutStyles: isPlainObject(merged.layoutStyles) ? merged.layoutStyles : {},
    iconStyles: isPlainObject(merged.iconStyles) ? merged.iconStyles : {},
    photoMeta: isPlainObject(merged.photoMeta) ? merged.photoMeta : {},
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

function readCachedDraft() {
  try {
    const raw = window.localStorage.getItem(DRAFT_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return isPlainObject(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

function writeCachedDraft(data) {
  try {
    if (!data) {
      window.localStorage.removeItem(DRAFT_CACHE_KEY);
    } else {
      window.localStorage.setItem(DRAFT_CACHE_KEY, JSON.stringify(data));
    }
  } catch {
    // Ignore storage quota errors
  }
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
    if (saved && ['en', 'hinglish', 'hi', 'pa'].includes(saved)) {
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

  const [draftContent, setDraftContent] = useState(null);
  const [history, setHistory] = useState([]);
  const [future, setFuture] = useState([]);
  const [saving, setSaving] = useState(false);
  const [savingDraft, setSavingDraft] = useState(false);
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
    }, 3500);
  }, []);

  // Automatically restore owner's saved draft (from Firestore siteDrafts/main or local cache) when owner unlocks
  useEffect(() => {
    if (!isAdmin) {
      setDraftContent(null);
      setHistory([]);
      setFuture([]);
      setSaveError(null);
      return;
    }

    let cancelled = false;
    async function restoreOwnerDraft() {
      if (db && isFirebaseConfigured && auth?.currentUser) {
        try {
          const snap = await getDoc(doc(db, 'siteDrafts', 'main'));
          if (!cancelled && snap.exists()) {
            const restored = normalizeSiteContent(snap.data());
            setDraftContent(restored);
            writeCachedDraft(restored);
            return;
          }
        } catch {
          // Fallback to local draft cache
        }
      }
      const localDraft = readCachedDraft();
      if (!cancelled && localDraft) {
        setDraftContent(normalizeSiteContent(localDraft));
      }
    }

    restoreOwnerDraft();
    return () => {
      cancelled = true;
    };
  }, [isAdmin, user]);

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
    setLanguageState(nextLang);
    try {
      window.localStorage.setItem(LANG_KEY, nextLang);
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

  const updateDraft = useCallback(
    (updater, options = {}) => {
      if (!isAdmin) return;
      setSaveError(null);
      setDraftContent((prev) => {
        const current = prev ? deepClone(prev) : deepClone(liveContent);
        const next =
          typeof updater === 'function' ? updater(deepClone(current)) : mergeContent(current, updater);
        if (!options.skipHistory) {
          setHistory((h) => [...h.slice(-(MAX_HISTORY - 1)), current]);
          setFuture([]);
        }
        return next;
      });
    },
    [isAdmin, liveContent]
  );

  const canUndo = isAdmin && history.length > 0;
  const canRedo = isAdmin && future.length > 0;

  const undo = useCallback(() => {
    if (!isAdmin || history.length === 0) return;
    const previous = history[history.length - 1];
    const currentSnapshot = draftContent ? deepClone(draftContent) : deepClone(liveContent);
    setHistory((h) => h.slice(0, -1));
    setFuture((f) => [currentSnapshot, ...f.slice(0, MAX_HISTORY - 1)]);
    setDraftContent(previous);
  }, [isAdmin, history, draftContent, liveContent]);

  const redo = useCallback(() => {
    if (!isAdmin || future.length === 0) return;
    const nextSnapshot = future[0];
    const currentSnapshot = draftContent ? deepClone(draftContent) : deepClone(liveContent);
    setFuture((f) => f.slice(1));
    setHistory((h) => [...h.slice(-(MAX_HISTORY - 1)), currentSnapshot]);
    setDraftContent(nextSnapshot);
  }, [isAdmin, future, draftContent, liveContent]);

  // Keyboard shortcuts for Undo / Redo in Visual Editor
  useEffect(() => {
    if (!isEditingActive) return undefined;
    const onKeyDown = (e) => {
      const tag = document.activeElement?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) {
          redo();
        } else {
          undo();
        }
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        redo();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isEditingActive, undo, redo]);

  const updateUiCopy = useCallback(
    (key, value) => {
      updateDraft((draft) => ({
        ...draft,
        uiCopy: {
          ...(draft.uiCopy || {}),
          [key]: value,
        },
      }));
    },
    [updateDraft]
  );

  const updateLayoutStyle = useCallback(
    (elementId, patch, device = activeDevice, options = {}) => {
      updateDraft(
        (draft) => {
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
        },
        options
      );
    },
    [activeDevice, updateDraft]
  );

  const updateIconStyle = useCallback(
    (iconId, patch, device = activeDevice, options = {}) => {
      updateDraft(
        (draft) => {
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
        },
        options
      );
    },
    [activeDevice, updateDraft]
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
    if (!isAdmin) return;
    setDraftContent(null);
    setHistory([]);
    setFuture([]);
    setSaveError(null);
    writeCachedDraft(null);
    if (db && isFirebaseConfigured && auth?.currentUser) {
      try {
        await setDoc(
          doc(db, 'siteDrafts', 'main'),
          { ...sanitizeForFirestore(liveContent), updatedAt: serverTimestamp() },
          { merge: false }
        );
      } catch {
        // Ignore draft reset cloud error
      }
    }
    showToast('Draft changes discarded');
  }, [isAdmin, liveContent, showToast]);

  // Save working draft without publishing to public visitors
  const saveDraft = useCallback(async () => {
    if (!isAdmin) return false;
    const toSave = draftContent || liveContent;
    setSaveError(null);
    setSavingDraft(true);
    try {
      const merged = mergeContent(homestayConfig, toSave);
      writeCachedDraft(merged);
      let syncedCloud = false;
      if (db && isFirebaseConfigured && auth?.currentUser) {
        const safeDraft = sanitizeForFirestore(merged);
        await setDoc(
          doc(db, 'siteDrafts', 'main'),
          { ...safeDraft, updatedAt: serverTimestamp() },
          { merge: true }
        );
        syncedCloud = true;
      }
      showToast(syncedCloud ? 'Draft saved to cloud ✓' : 'Draft saved locally ✓');
      return true;
    } catch (err) {
      const errInfo = formatFirestoreError(err, OperationType.WRITE, SITE_DRAFT_DOC_PATH);
      console.error('[SiteContext] Failed to save draft:', errInfo);
      setSaveError(err?.message || 'Could not save draft.');
      return false;
    } finally {
      setSavingDraft(false);
    }
  }, [isAdmin, draftContent, liveContent, showToast]);

  // Publish Changes to public siteContent/main (live updates for all visitors immediately)
  const publishChanges = useCallback(
    async (explicitDraft = null) => {
      const toSave = explicitDraft || draftContent || liveContent;
      if (!isAdmin || !toSave) return false;
      setSaveError(null);
      setSaving(true);

      try {
        const mergedSaved = mergeContent(homestayConfig, toSave);
        let syncedToFirestore = false;

        if (db && isFirebaseConfigured && auth?.currentUser) {
          const docRef = doc(db, 'siteContent', 'main');
          const firestoreSafe = sanitizeForFirestore(mergedSaved);
          await setDoc(
            docRef,
            {
              ...firestoreSafe,
              updatedAt: serverTimestamp(),
            },
            { merge: true }
          );
          // Keep cloud draft in sync with published version
          try {
            await setDoc(
              doc(db, 'siteDrafts', 'main'),
              { ...firestoreSafe, updatedAt: serverTimestamp() },
              { merge: false }
            );
          } catch {
            // Non-fatal
          }
          syncedToFirestore = true;
        }

        writeCachedContent(mergedSaved);
        writeCachedDraft(null);
        setLiveContent(mergedSaved);
        setDraftContent(null);
        setHistory([]);
        setFuture([]);
        showToast(
          syncedToFirestore
            ? 'Published live to Firestore ✓'
            : 'Published locally ✓ (Sign in with Google to publish to Firestore)'
        );
        return true;
      } catch (err) {
        const errInfo = formatFirestoreError(err, OperationType.WRITE, SITE_CONTENT_DOC_PATH);
        console.error('[SiteContext] Failed to publish siteContent/main:', errInfo);
        setSaveError(
          err?.code === 'permission-denied'
            ? 'Permission denied by Firestore rules. Sign in with your verified owner Google account.'
            : err?.message || 'Could not publish changes to Firestore.'
        );
        return false;
      } finally {
        setSaving(false);
      }
    },
    [isAdmin, draftContent, liveContent, showToast]
  );

  const lockOwner = useCallback(async () => {
    setDraftContent(null);
    setHistory([]);
    setFuture([]);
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

  // In Editor & Preview modes, owner sees draftContent if present; visitors ALWAYS see liveContent
  const content = useMemo(
    () =>
      normalizeSiteContent(
        isAdmin && editorMode !== 'visitor' && draftContent ? draftContent : liveContent
      ),
    [isAdmin, editorMode, draftContent, liveContent]
  );

  const hasUnsavedChanges = useMemo(() => {
    if (!isAdmin || !draftContent) return false;
    try {
      return JSON.stringify(draftContent) !== JSON.stringify(liveContent);
    } catch {
      return true;
    }
  }, [isAdmin, draftContent, liveContent]);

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
      liveContent,
      draftContent,
      hasUnsavedChanges,
      canUndo,
      canRedo,
      undo,
      redo,
      updateDraft,
      updateUiCopy,
      updateLayoutStyle,
      updateIconStyle,
      updatePhotoMeta,
      moveSection,
      discardDraft,
      saveDraft,
      savingDraft,
      publishChanges,
      saveContent: publishChanges,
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
      draftContent,
      hasUnsavedChanges,
      canUndo,
      canRedo,
      undo,
      redo,
      updateDraft,
      updateUiCopy,
      updateLayoutStyle,
      updateIconStyle,
      updatePhotoMeta,
      moveSection,
      discardDraft,
      saveDraft,
      savingDraft,
      publishChanges,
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
