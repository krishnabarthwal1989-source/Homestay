import { useState } from 'react';
import { useAdmin } from '../context/AdminContext.jsx';

export default function OwnerUnlock({ email = '', onDone }) {
  const { login, loginWithGoogle, isAdmin, isAllowedOwnerEmail, error } = useAdmin();
  const [pass, setPass] = useState('');
  const [bad, setBad] = useState(false);
  const [busy, setBusy] = useState(false);

  if (isAdmin || !isAllowedOwnerEmail(email)) return null;

  const submit = async () => {
    if (busy) return;
    setBusy(true);
    try {
      if (await login(pass)) {
        setPass('');
        setBad(false);
        onDone?.();
      } else {
        setBad(true);
      }
    } finally {
      setBusy(false);
    }
  };

  const handleGoogle = async () => {
    if (busy) return;
    setBusy(true);
    setBad(false);
    try {
      if (await loginWithGoogle()) {
        setPass('');
        onDone?.();
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mt-3 rounded-xl border border-[#1E4620]/30 bg-[#FFFFFF] p-3.5 transition-all space-y-2.5">
      <p className="text-sm font-medium text-[#1F2937]">Owner Verification</p>

      <button
        type="button"
        disabled={busy}
        onClick={handleGoogle}
        className="w-full min-h-[42px] rounded-lg border border-[#1E4620]/30 bg-[#EDF3ED] px-4 py-2 text-sm font-medium text-[#1E4620] hover:bg-[#1E4620] hover:text-white disabled:opacity-60 transition-colors cursor-pointer"
      >
        {busy ? 'Signing in...' : 'Sign in with Google'}
      </button>

      <div className="pt-1 border-t border-[#E6E3DC]">
        <input
          type="password"
          value={pass}
          onChange={(e) => {
            setPass(e.target.value);
            setBad(false);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              submit();
            }
          }}
          className="mt-1.5 w-full min-h-[42px] rounded-lg border border-[#E6E3DC] bg-[#FAF9F6] px-3 py-2 text-sm text-[#1F2937] focus:border-[#1E4620] focus:bg-[#FFFFFF] focus:outline-none"
          placeholder="Or enter owner passcode"
        />
        {bad && <p className="mt-1.5 text-xs text-red-600">Wrong passcode</p>}
        {error && <p className="mt-1.5 text-xs text-red-600">{error}</p>}
        <button
          type="button"
          disabled={busy}
          onClick={submit}
          className="mt-2 min-h-[40px] rounded-lg bg-[#1E4620] px-4 py-2 text-sm font-medium text-white hover:bg-[#163618] disabled:opacity-60 transition-colors cursor-pointer"
        >
          {busy ? 'Unlocking...' : 'Unlock'}
        </button>
      </div>
    </div>
  );
}
