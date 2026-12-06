import { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import {
  auth,
  db,
  storage,
  googleProvider,
  isFirebaseConfigured,
  OperationType,
  formatFirestoreError,
} from '../firebase.js';
import {
  OWNER_EMAIL,
  checkPass,
  savePass,
  load,
  save,
  compressImage,
} from '../admin/adminStore.js';

export const AdminContext = createContext(null);

const HAS_EXPLICIT_OWNER_EMAIL = Boolean(
  import.meta.env.VITE_OWNER_EMAIL && import.meta.env.VITE_OWNER_EMAIL.trim() !== ''
);

function isAllowedOwnerEmail(email) {
  const normalized = String(email || '').trim().toLowerCase();
  if (!normalized) return false;
  if (normalized === OWNER_EMAIL) return true;
  if (!HAS_EXPLICIT_OWNER_EMAIL && normalized === 'krishnabarthwal1989@gmail.com') {
    return true;
  }
  return false;
}

function makeId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function normalizePhotoMap(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const result = {};
  for (const [k, v] of Object.entries(raw)) {
    if (typeof v === 'string' && v) {
      result[k] = v;
    } else if (v && typeof v === 'object' && typeof v.url === 'string' && v.url) {
      result[k] = v.url;
    }
  }
  return result;
}

function normalizeExtra(raw) {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item, idx) => {
      if (!item || typeof item !== 'object') return null;
      const src = item.src || item.url;
      if (!src) return null;
      return {
        id: item.id || `extra-${idx}`,
        src,
        caption: item.caption || item.label || '',
        description: item.description || '',
        placement: item.placement || 'explore',
        aspectRatio: item.aspectRatio || '4/3',
        cropX: typeof item.cropX === 'number' ? item.cropX : 50,
        cropY: typeof item.cropY === 'number' ? item.cropY : 50,
        zoom: typeof item.zoom === 'number' ? item.zoom : 1,
      };
    })
    .filter(Boolean);
}

function normalizeFeatures(raw) {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item, idx) => {
      if (typeof item === 'string' && item.trim()) {
        return { id: `feat-${idx}`, icon: 'Mountain', label: item.trim(), img: null };
      }
      if (item && typeof item === 'object' && item.label) {
        return {
          id: item.id || `feat-${idx}`,
          icon: item.icon || 'Mountain',
          label: String(item.label),
          img: item.img || null,
        };
      }
      return null;
    })
    .filter(Boolean);
}

export function AdminProvider({ children }) {
  const [isAdmin, setIsAdmin] = useState(false);
  const [ownerUid, setOwnerUid] = useState(null);
  const [user, setUser] = useState(null);
  const [panelOpen, setPanelOpen] = useState(false);
  const [panelTab, setPanelTab] = useState('photos');
  const [error, setError] = useState('');

  // Three explicit modes: 'visitor' | 'editor' | 'preview'
  // Visitors (!isAdmin) are ALWAYS locked to 'visitor'.
  const [editorModeState, setEditorModeState] = useState('visitor');
  const [previewDevice, setPreviewDevice] = useState('desktop'); // 'desktop' | 'mobile'
  const [isMobileViewport, setIsMobileViewport] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );

  // Visual layout & icon/photo selection states
  const [layoutEditMode, setLayoutEditMode] = useState(false);
  const [selectedElementId, setSelectedElementId] = useState(null);
  const [selectedIconId, setSelectedIconId] = useState(null);
  const [selectedPhotoKey, setSelectedPhotoKey] = useState(null);
  const [snapGrid, setSnapGrid] = useState(8);
  const [guides, setGuides] = useState({ x: null, y: null });

  const [photos, setPhotos] = useState(() => normalizePhotoMap(load('photos', {})));
  const [extra, setExtra] = useState(() => normalizeExtra(load('extra', [])));
  const [features, setFeatures] = useState(() => normalizeFeatures(load('feats', [])));
  const [photoBusySlot, setPhotoBusySlot] = useState(null);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mq = window.matchMedia('(max-width: 767px)');
    const onChange = (e) => setIsMobileViewport(e.matches);
    setIsMobileViewport(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const editorMode = isAdmin ? editorModeState : 'visitor';
  const isEditingActive = Boolean(isAdmin && editorMode === 'editor');
  const activeDevice = isAdmin ? previewDevice : isMobileViewport ? 'mobile' : 'desktop';

  const setEditorMode = useCallback(
    (nextMode) => {
      if (!isAdmin) return;
      if (nextMode === 'visitor') {
        setEditorModeState('visitor');
        setLayoutEditMode(false);
        setSelectedElementId(null);
        setSelectedIconId(null);
        setPanelOpen(false);
        return;
      }
      if (nextMode === 'preview') {
        setEditorModeState('preview');
        setLayoutEditMode(false);
        setSelectedElementId(null);
        setSelectedIconId(null);
        setPanelOpen(false);
        return;
      }
      if (nextMode === 'editor') {
        setEditorModeState('editor');
      }
    },
    [isAdmin]
  );

  const openPanel = useCallback(
    (tab = 'photos') => {
      if (!isAdmin) return;
      setEditorModeState('editor');
      setPanelTab(tab);
      setPanelOpen(true);
    },
    [isAdmin]
  );

  const openIconCustomizer = useCallback(
    (iconId) => {
      if (!isAdmin) return;
      setSelectedIconId(iconId);
      setEditorModeState('editor');
      setPanelTab('icons');
      setPanelOpen(true);
    },
    [isAdmin]
  );

  const openPhotoCustomizer = useCallback(
    (photoKey) => {
      if (!isAdmin) return;
      setSelectedPhotoKey(photoKey);
      setEditorModeState('editor');
      setPanelTab('photos');
      setPanelOpen(true);
    },
    [isAdmin]
  );

  useEffect(() => {
    if (!auth) return undefined;
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser || null);
      if (firebaseUser?.emailVerified && isAllowedOwnerEmail(firebaseUser.email)) {
        setOwnerUid(firebaseUser.uid);
        setIsAdmin(true);
        setEditorModeState((prev) => (prev === 'visitor' ? 'editor' : prev));
      } else if (!firebaseUser) {
        setOwnerUid((prev) => {
          if (prev === 'local-owner') return prev;
          setIsAdmin(false);
          setEditorModeState('visitor');
          setLayoutEditMode(false);
          setSelectedElementId(null);
          setSelectedIconId(null);
          return null;
        });
      }
    });
    return () => unsubscribe();
  }, []);

  const syncFieldToFirestore = useCallback(async (patch) => {
    if (!db || !isFirebaseConfigured || !auth?.currentUser) return;
    try {
      await setDoc(
        doc(db, 'siteContent', 'main'),
        { ...patch, updatedAt: serverTimestamp() },
        { merge: true }
      );
    } catch (err) {
      const errInfo = formatFirestoreError(err, OperationType.WRITE, 'siteContent/main');
      console.warn('[AdminContext] Firestore sync skipped:', errInfo);
    }
  }, []);

  const loginWithGoogle = useCallback(async () => {
    setError('');
    if (!auth || !googleProvider) {
      setError('Firebase Auth is unavailable.');
      return false;
    }
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const signedInUser = result.user;
      if (!signedInUser?.emailVerified || !isAllowedOwnerEmail(signedInUser.email)) {
        await signOut(auth);
        setError('This Google account is not authorized as the homestay owner.');
        return false;
      }
      setOwnerUid(signedInUser.uid);
      setIsAdmin(true);
      setEditorModeState('editor');
      return true;
    } catch (err) {
      setError(
        err?.code === 'auth/popup-closed-by-user'
          ? 'Sign-in window was closed.'
          : err?.message || 'Google sign-in failed.'
      );
      return false;
    }
  }, []);

  const login = useCallback(async (pass) => {
    if (!pass || typeof pass !== 'string') return false;
    setError('');

    if (isFirebaseConfigured && auth) {
      try {
        const credential = await signInWithEmailAndPassword(auth, OWNER_EMAIL, pass);
        setOwnerUid(credential.user.uid);
        setIsAdmin(true);
        setEditorModeState('editor');
        return true;
      } catch {
        // Fall through to local SHA-256 passcode check
      }
    }

    const valid = await checkPass(pass);
    if (!valid) return false;
    setOwnerUid('local-owner');
    setIsAdmin(true);
    setEditorModeState('editor');
    return true;
  }, []);

  const logout = useCallback(async () => {
    setIsAdmin(false);
    setOwnerUid(null);
    setEditorModeState('visitor');
    setPreviewDevice('desktop');
    setLayoutEditMode(false);
    setSelectedElementId(null);
    setSelectedIconId(null);
    setSelectedPhotoKey(null);
    setPanelOpen(false);
    setError('');
    if (auth?.currentUser) {
      try {
        await signOut(auth);
      } catch {
        // Ignore signOut error
      }
    }
  }, []);

  const changePass = useCallback(async (p1, p2) => {
    const first = String(p1 || '');
    const second = String(p2 || '');
    if (first.length < 6) return 'Password must be at least 6 characters.';
    if (first !== second) return 'Passwords do not match.';
    await savePass(first);
    return 'ok';
  }, []);

  const processFileToUrl = useCallback(async (slotKey, file, max = 1600, q = 0.85) => {
    if (storage && isFirebaseConfigured && auth?.currentUser) {
      try {
        const safeKey = String(slotKey || 'photo').replace(/[^a-zA-Z0-9_-]/g, '');
        const storagePath = `sitePhotos/${safeKey}-${Date.now()}.jpg`;
        const storageRef = ref(storage, storagePath);
        await uploadBytes(storageRef, file, { contentType: file.type || 'image/jpeg' });
        const url = await getDownloadURL(storageRef);
        return { url, storagePath, isRemote: true };
      } catch {
        // Fallback to local high-quality compressed image when Storage bucket isn't ready
      }
    }
    const url = await compressImage(file, max, q);
    return { url, storagePath: null, isRemote: false };
  }, []);

  const setPhoto = useCallback(
    async (slot, file) => {
      if (!file || !isAdmin) return false;
      setError('');
      setPhotoBusySlot(slot);
      try {
        const { url, isRemote } = await processFileToUrl(slot, file);
        let storedOk = true;
        let nextPhotos = {};
        setPhotos((prev) => {
          nextPhotos = { ...prev, [slot]: url };
          storedOk = save('photos', nextPhotos);
          return nextPhotos;
        });
        if (!storedOk && !isRemote) {
          setError('Browser storage is full — delete an older photo first.');
          return false;
        }
        if (isRemote) {
          const remoteOnly = Object.fromEntries(
            Object.entries(nextPhotos).filter(([, val]) => String(val).startsWith('https://'))
          );
          await syncFieldToFirestore({ photos: remoteOnly });
        }
        return url;
      } catch (err) {
        setError(err?.message || 'Could not upload photo.');
        return false;
      } finally {
        setPhotoBusySlot(null);
      }
    },
    [isAdmin, processFileToUrl, syncFieldToFirestore]
  );

  const removePhoto = useCallback(
    (slot) => {
      if (!isAdmin) return;
      setError('');
      let nextPhotos = {};
      setPhotos((prev) => {
        nextPhotos = { ...prev };
        delete nextPhotos[slot];
        save('photos', nextPhotos);
        return nextPhotos;
      });
      const remoteOnly = Object.fromEntries(
        Object.entries(nextPhotos).filter(([, val]) => String(val).startsWith('https://'))
      );
      syncFieldToFirestore({ photos: remoteOnly });
    },
    [isAdmin, syncFieldToFirestore]
  );

  const addExtra = useCallback(
    async (file, caption = '', options = {}) => {
      if (!file || !isAdmin) return false;
      setError('');
      setPhotoBusySlot('extra');
      try {
        const { url, isRemote } = await processFileToUrl('extra', file);
        const item = {
          id: makeId(),
          src: url,
          caption: String(caption || '').trim(),
          description: String(options.description || '').trim(),
          placement: options.placement || 'explore',
          aspectRatio: options.aspectRatio || '4/3',
          cropX: 50,
          cropY: 50,
          zoom: 1,
        };
        let storedOk = true;
        let nextExtra = [];
        setExtra((prev) => {
          nextExtra = [...prev, item];
          storedOk = save('extra', nextExtra);
          return storedOk ? nextExtra : prev;
        });
        if (!storedOk && !isRemote) {
          setError('Browser storage is full — remove an extra photo first.');
          return false;
        }
        if (isRemote) {
          const remoteList = nextExtra.filter((x) => String(x.src).startsWith('https://'));
          await syncFieldToFirestore({ extraPhotos: remoteList });
        }
        return item;
      } catch (err) {
        setError(err?.message || 'Could not add photo.');
        return false;
      } finally {
        setPhotoBusySlot(null);
      }
    },
    [isAdmin, processFileToUrl, syncFieldToFirestore]
  );

  const updateExtra = useCallback(
    (id, patch) => {
      if (!isAdmin) return;
      let nextExtra = [];
      setExtra((prev) => {
        nextExtra = prev.map((x) => (x.id === id ? { ...x, ...patch } : x));
        save('extra', nextExtra);
        return nextExtra;
      });
      const remoteList = nextExtra.filter((x) => String(x.src).startsWith('https://'));
      syncFieldToFirestore({ extraPhotos: remoteList });
    },
    [isAdmin, syncFieldToFirestore]
  );

  const replaceExtraFile = useCallback(
    async (id, file) => {
      if (!file || !isAdmin) return false;
      setError('');
      setPhotoBusySlot(id);
      try {
        const { url, isRemote } = await processFileToUrl(`extra-${id}`, file);
        let nextExtra = [];
        setExtra((prev) => {
          nextExtra = prev.map((x) => (x.id === id ? { ...x, src: url } : x));
          save('extra', nextExtra);
          return nextExtra;
        });
        if (isRemote) {
          const remoteList = nextExtra.filter((x) => String(x.src).startsWith('https://'));
          await syncFieldToFirestore({ extraPhotos: remoteList });
        }
        return true;
      } catch (err) {
        setError(err?.message || 'Could not replace photo.');
        return false;
      } finally {
        setPhotoBusySlot(null);
      }
    },
    [isAdmin, processFileToUrl, syncFieldToFirestore]
  );

  const reorderExtra = useCallback(
    (fromIndex, toIndex) => {
      if (!isAdmin) return;
      let nextExtra = [];
      setExtra((prev) => {
        if (
          fromIndex < 0 ||
          toIndex < 0 ||
          fromIndex >= prev.length ||
          toIndex >= prev.length ||
          fromIndex === toIndex
        ) {
          nextExtra = prev;
          return prev;
        }
        nextExtra = [...prev];
        const [moved] = nextExtra.splice(fromIndex, 1);
        nextExtra.splice(toIndex, 0, moved);
        save('extra', nextExtra);
        return nextExtra;
      });
      const remoteList = nextExtra.filter((x) => String(x.src).startsWith('https://'));
      syncFieldToFirestore({ extraPhotos: remoteList });
    },
    [isAdmin, syncFieldToFirestore]
  );

  const removeExtra = useCallback(
    (id) => {
      if (!isAdmin) return;
      setError('');
      let nextExtra = [];
      setExtra((prev) => {
        nextExtra = prev.filter((x) => x.id !== id);
        save('extra', nextExtra);
        return nextExtra;
      });
      const remoteList = nextExtra.filter((x) => String(x.src).startsWith('https://'));
      syncFieldToFirestore({ extraPhotos: remoteList });
    },
    [isAdmin, syncFieldToFirestore]
  );

  const addFeature = useCallback(
    async (icon, label, iconFile = null) => {
      if (!isAdmin) return false;
      const cleaned = String(label || '').trim();
      if (!cleaned) return false;
      setError('');
      try {
        let img = null;
        if (iconFile) {
          const processed = await processFileToUrl('icon', iconFile, 128, 0.85);
          img = processed.url;
        }
        const item = { id: makeId(), icon: icon || 'Mountain', label: cleaned, img };
        let storedOk = true;
        let nextFeats = [];
        setFeatures((prev) => {
          nextFeats = [...prev, item];
          storedOk = save('feats', nextFeats);
          return storedOk ? nextFeats : prev;
        });
        if (!storedOk) {
          setError('Browser storage is full.');
          return false;
        }
        const compactFeats = nextFeats.map((f) => ({
          id: f.id,
          icon: f.icon,
          label: f.label,
          img: f.img && String(f.img).startsWith('https://') ? f.img : null,
        }));
        await syncFieldToFirestore({ customFeatures: compactFeats });
        return true;
      } catch (err) {
        setError(err?.message || 'Could not add feature.');
        return false;
      }
    },
    [isAdmin, processFileToUrl, syncFieldToFirestore]
  );

  const removeFeature = useCallback(
    (id) => {
      if (!isAdmin) return;
      setError('');
      let nextFeats = [];
      setFeatures((prev) => {
        nextFeats = prev.filter((f) => f.id !== id);
        save('feats', nextFeats);
        return nextFeats;
      });
      const compactFeats = nextFeats.map((f) => ({
        id: f.id,
        icon: f.icon,
        label: f.label,
        img: f.img && String(f.img).startsWith('https://') ? f.img : null,
      }));
      syncFieldToFirestore({ customFeatures: compactFeats });
    },
    [isAdmin, syncFieldToFirestore]
  );

  // Sync incoming Firestore photos / extraPhotos / customFeatures into AdminContext for visitors too
  const hydrateFromLiveContent = useCallback((liveData) => {
    if (!liveData || typeof liveData !== 'object') return;
    if (liveData.photos && typeof liveData.photos === 'object' && Object.keys(liveData.photos).length > 0) {
      setPhotos((prev) => ({ ...prev, ...normalizePhotoMap(liveData.photos) }));
    }
    if (Array.isArray(liveData.extraPhotos) && liveData.extraPhotos.length > 0) {
      setExtra((prev) => {
        const remote = normalizeExtra(liveData.extraPhotos);
        const remoteIds = new Set(remote.map((r) => r.id));
        const localOnly = prev.filter((p) => !remoteIds.has(p.id) && String(p.src).startsWith('data:'));
        return [...remote, ...localOnly];
      });
    }
    if (Array.isArray(liveData.customFeatures) && liveData.customFeatures.length > 0) {
      setFeatures(normalizeFeatures(liveData.customFeatures));
    }
  }, []);

  const value = useMemo(
    () => ({
      isAdmin,
      setIsAdmin,
      ownerUid,
      setOwnerUid,
      user,
      editorMode,
      setEditorMode,
      isEditingActive,
      previewDevice,
      setPreviewDevice,
      activeDevice,
      isMobileViewport,
      panelOpen,
      setPanelOpen,
      panelTab,
      setPanelTab,
      openPanel,
      openIconCustomizer,
      openPhotoCustomizer,
      layoutEditMode,
      setLayoutEditMode,
      selectedElementId,
      setSelectedElementId,
      selectedIconId,
      setSelectedIconId,
      selectedPhotoKey,
      setSelectedPhotoKey,
      snapGrid,
      setSnapGrid,
      guides,
      setGuides,
      error,
      login,
      loginWithGoogle,
      logout,
      changePass,
      photos,
      setPhoto,
      removePhoto,
      extra,
      addExtra,
      updateExtra,
      replaceExtraFile,
      reorderExtra,
      removeExtra,
      features,
      addFeature,
      removeFeature,
      photoBusySlot,
      processFileToUrl,
      hydrateFromLiveContent,
      isAllowedOwnerEmail,
    }),
    [
      isAdmin,
      ownerUid,
      user,
      editorMode,
      setEditorMode,
      isEditingActive,
      previewDevice,
      activeDevice,
      isMobileViewport,
      panelOpen,
      panelTab,
      openPanel,
      openIconCustomizer,
      openPhotoCustomizer,
      layoutEditMode,
      selectedElementId,
      selectedIconId,
      selectedPhotoKey,
      snapGrid,
      guides,
      error,
      login,
      loginWithGoogle,
      logout,
      changePass,
      photos,
      setPhoto,
      removePhoto,
      extra,
      addExtra,
      updateExtra,
      replaceExtraFile,
      reorderExtra,
      removeExtra,
      features,
      addFeature,
      removeFeature,
      photoBusySlot,
      processFileToUrl,
      hydrateFromLiveContent,
    ]
  );

  return <AdminContext.Provider value={value}>{children}</AdminContext.Provider>;
}

export function useAdmin() {
  const ctx = useContext(AdminContext);
  if (!ctx) {
    throw new Error('useAdmin must be used within an AdminProvider');
  }
  return ctx;
}

export default AdminContext;
