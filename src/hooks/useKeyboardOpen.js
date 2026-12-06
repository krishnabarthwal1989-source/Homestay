import { useEffect, useState } from 'react';

export default function useKeyboardOpen() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    let t;
    const isField = (el) => el && ['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName);
    const onIn = (e) => {
      if (isField(e.target)) {
        clearTimeout(t);
        setOpen(true);
      }
    };
    const onOut = () => {
      t = setTimeout(() => setOpen(false), 150);
    };
    document.addEventListener('focusin', onIn);
    document.addEventListener('focusout', onOut);
    return () => {
      clearTimeout(t);
      document.removeEventListener('focusin', onIn);
      document.removeEventListener('focusout', onOut);
    };
  }, []);
  return open;
}
