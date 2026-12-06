export const OWNER_EMAIL = (import.meta.env.VITE_OWNER_EMAIL || 'abarthwal@gmail.com').toLowerCase();
const DEFAULT_PASS = '12345678'; // trial only; owner changes it in the panel
const K = {
  pass: 'hj_pass_hash',
  photos: 'hj_photos',
  extra: 'hj_extra_photos',
  feats: 'hj_features',
};

export async function sha256(t) {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t));
  return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
}

export async function checkPass(input) {
  const saved = localStorage.getItem(K.pass);
  return saved ? (await sha256(input)) === saved : input === DEFAULT_PASS;
}

export async function savePass(p) {
  localStorage.setItem(K.pass, await sha256(p));
}

export const load = (k, fb) => {
  try {
    return JSON.parse(localStorage.getItem(K[k])) ?? fb;
  } catch {
    return fb;
  }
};

export const save = (k, v) => {
  try {
    localStorage.setItem(K[k], JSON.stringify(v));
    return true;
  } catch {
    return false;
  }
};

// Shrinks photos so they fit in browser storage
export function compressImage(file, max = 1200, q = 0.7) {
  return new Promise((res, rej) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const s = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * s);
      c.height = Math.round(img.height * s);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      res(c.toDataURL('image/jpeg', q));
    };
    img.onerror = (err) => {
      URL.revokeObjectURL(url);
      rej(err);
    };
    img.src = url;
  });
}
