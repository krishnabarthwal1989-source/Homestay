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
    <div className="mt-3 rounded-xl border border-[rgba(227,182,91,0.45)] bg-[#241810] p-3.5 transition-all space-y-2.5">
      <p className="text-sm font-medium text-[#F6DFA4]">Owner Verification</p>

      <button
        type="button"
        disabled={busy}
        onClick={handleGoogle}
        className="w-full min-h-[44px] rounded-lg border border-[rgba(227,182,91,0.55)] bg-[rgba(227,182,91,0.12)] px-4 py-2 text-sm font-semibold text-[#F6DFA4] hover:bg-[#E3B65B] hover:text-[#1B120C] disabled:opacity-60 transition-colors cursor-pointer"
      >
        {busy ? 'Signing in...' : 'Sign in with Google'}
      </button>

      <div className="pt-2 border-t border-[rgba(227,182,91,0.22)]">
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
          className="mt-1.5 w-full min-h-[44px] rounded-lg border border-[rgba(227,182,91,0.35)] bg-[#1B120C] px-3 py-2 text-sm text-[#F5EBDD] placeholder:text-[#D8C7B1]/55 focus:border-[#E3B65B] focus:outline-none"
          placeholder="Or enter owner passcode"
        />
        {bad && <p className="mt-1.5 text-xs text-[#FCA5A5]">Wrong passcode</p>}
        {error && <p className="mt-1.5 text-xs text-[#FCA5A5]">{error}</p>}
        <button
          type="button"
          disabled={busy}
          onClick={submit}
          className="mt-2.5 min-h-[44px] rounded-lg bg-[#E3B65B] px-4 py-2 text-sm font-semibold text-[#1B120C] hover:bg-[#F6DFA4] disabled:opacity-60 transition-colors cursor-pointer"
        >
          {busy ? 'Unlocking...' : 'Unlock'}
        </button>
      </div>
    </div>
  );
}
