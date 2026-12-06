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
    <div className="mt-3 rounded-xl border border-[#D9BF93] bg-[#F5E9D4] p-3.5 transition-all space-y-2.5">
      <p className="text-sm font-semibold text-[#3A2817]">Owner Verification</p>

      <button
        type="button"
        disabled={busy}
        onClick={handleGoogle}
        className="w-full min-h-[44px] rounded-lg border border-[#D9BF93] bg-[#FBF4E6] px-4 py-2 text-sm font-semibold text-[#3A2817] hover:bg-[#E2B84D]/35 disabled:opacity-60 transition-colors cursor-pointer"
      >
        {busy ? 'Signing in...' : 'Sign in with Google'}
      </button>

      <div className="pt-2 border-t border-[#D9BF93]">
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
          className="mt-1.5 w-full min-h-[44px] rounded-lg border border-[#D9BF93] bg-[#FBF4E6] px-3 py-2 text-sm text-[#3A2817] placeholder:text-[#6B5136]/65 focus:border-[#8B5E34] focus:outline-none"
          placeholder="Or enter owner passcode"
        />
        {bad && <p className="mt-1.5 text-xs font-medium text-red-700">Wrong passcode</p>}
        {error && <p className="mt-1.5 text-xs font-medium text-red-700">{error}</p>}
        <button
          type="button"
          disabled={busy}
          onClick={submit}
          className="mt-2.5 min-h-[44px] rounded-lg bg-[#8B5E34] px-4 py-2 text-sm font-semibold text-[#FBF4E6] hover:bg-[#734C28] disabled:opacity-60 transition-colors cursor-pointer"
        >
          {busy ? 'Unlocking...' : 'Unlock'}
        </button>
      </div>
    </div>
  );
}
