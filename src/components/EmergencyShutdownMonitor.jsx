import { useEffect, useState, useCallback } from 'react';
import {
  EmailAuthProvider,
  reauthenticateWithCredential,
  signInWithEmailAndPassword,
} from 'firebase/auth';
import { ShieldAlert, Lock, Loader2, X, AlertTriangle } from 'lucide-react';
import { auth, isFirebaseConfigured } from '../firebase.js';
import { OWNER_EMAIL, checkPass } from '../admin/adminStore.js';
import { useAdmin } from '../context/AdminContext.jsx';
import { useSite } from '../context/SiteContext.jsx';
import { isExplicitShutdownCommand } from '../utils/shutdownCommands.js';

/**
 * Monitors explicit Enter-key / form submissions on text inputs across the website
 * ONLY when Admin Mode is active. Never activates for normal visitors.
 * Requires explicit confirmation + Firebase Auth password verification before locking.
 */
export default function EmergencyShutdownMonitor() {
  const { isAdmin, ownerUid, logout } = useAdmin();
  const { hasUnsavedChanges, discardDraft, showToast } = useSite();

  const [open, setOpen] = useState(false);
  const [triggerCommand, setTriggerCommand] = useState('');
  const [password, setPassword] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const openShutdownDialog = useCallback((cmdText) => {
    setTriggerCommand(String(cmdText || '').trim());
    setPassword('');
    setErrorMsg('');
    setOpen(true);
  }, []);

  // Listen ONLY when Admin Mode is active
  useEffect(() => {
    if (!isAdmin) {
      setOpen(false);
      setPassword('');
      setErrorMsg('');
      return undefined;
    }

    const handleKeyDown = (e) => {
      if (e.key !== 'Enter' || e.shiftKey) return;
      const target = e.target;
      if (!target || target.dataset?.shutdownIgnore === 'true') return;
      const tag = target.tagName?.toLowerCase();
      if (tag !== 'input' && tag !== 'textarea') return;
      if (tag === 'input') {
        const t = (target.type || 'text').toLowerCase();
        if (!['text', 'search', 'email', 'url'].includes(t)) return;
      }

      if (isExplicitShutdownCommand(target.value)) {
        e.preventDefault();
        e.stopPropagation();
        openShutdownDialog(target.value);
      }
    };

    const handleCustomTrigger = (e) => {
      const cmd = e.detail?.command || '';
      if (isExplicitShutdownCommand(cmd)) {
        openShutdownDialog(cmd);
      }
    };

    window.addEventListener('keydown', handleKeyDown, true);
    window.addEventListener('hjh-emergency-shutdown', handleCustomTrigger);

    return () => {
      window.removeEventListener('keydown', handleKeyDown, true);
      window.removeEventListener('hjh-emergency-shutdown', handleCustomTrigger);
    };
  }, [isAdmin, openShutdownDialog]);

  if (!isAdmin || !open) return null;

  const handleClose = () => {
    if (verifying) return;
    setPassword('');
    setErrorMsg('');
    setOpen(false);
  };

  const handleVerifyAndShutdown = async (e) => {
    e.preventDefault();
    const entered = password;
    if (!entered) {
      setErrorMsg('Please enter the owner Firebase password.');
      return;
    }

    setVerifying(true);
    setErrorMsg('');

    try {
      let verified = false;
      const currentUser = auth?.currentUser;

      if (isFirebaseConfigured && auth && currentUser?.email) {
        // Verify password securely through Firebase Authentication
        const credential = EmailAuthProvider.credential(currentUser.email, entered);
        try {
          await reauthenticateWithCredential(currentUser, credential);
          verified = true;
        } catch (reauthErr) {
          // If the owner signed in via Google provider, try Firebase email/password verification directly
          try {
            await signInWithEmailAndPassword(auth, currentUser.email, entered);
            verified = true;
          } catch (signInErr) {
            const code = signInErr?.code || reauthErr?.code || '';
            if (
              code === 'auth/wrong-password' ||
              code === 'auth/invalid-credential' ||
              code === 'auth/invalid-login-credentials'
            ) {
              setErrorMsg('Incorrect Firebase password. Owner Mode remains active.');
            } else {
              setErrorMsg(
                'Firebase password verification failed. Check your Firebase Email/Password credentials.'
              );
            }
          }
        }
      } else if (isFirebaseConfigured && auth && ownerUid !== 'local-owner') {
        try {
          await signInWithEmailAndPassword(auth, OWNER_EMAIL, entered);
          verified = true;
        } catch {
          setErrorMsg('Incorrect Firebase password. Owner Mode remains active.');
        }
      } else if (ownerUid === 'local-owner') {
        // Only when running in local trial unlock without an active Firebase Auth user
        const ok = await checkPass(entered);
        if (ok) {
          verified = true;
        } else {
          setErrorMsg('Incorrect password. Owner Mode remains active.');
        }
      }

      // Immediately wipe password from memory
      setPassword('');

      if (!verified) {
        return;
      }

      // Verified! Discard unpublished changes, revoke admin access, return to Visitor Mode
      if (hasUnsavedChanges) {
        await discardDraft();
      }
      setOpen(false);
      await logout();
      showToast('Owner Mode shut down. Returned to Visitor Mode.');
    } finally {
      setPassword('');
      setVerifying(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="emergency-shutdown-title"
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
    >
      <div className="w-full max-w-md rounded-2xl border border-red-400/40 bg-[#241810] p-5 sm:p-6 shadow-2xl space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="h-10 w-10 rounded-xl bg-red-950/70 border border-red-400/35 text-red-300 flex items-center justify-center shrink-0">
              <ShieldAlert className="h-5 w-5" />
            </span>
            <div>
              <h2
                id="emergency-shutdown-title"
                className="text-base sm:text-lg font-semibold text-[#F5EBDD]"
              >
                Are you sure you want to turn off Owner Mode?
              </h2>
              {triggerCommand && (
                <p className="text-xs text-[#D8C7B1] mt-0.5">
                  Command recognised: “{triggerCommand}”
                </p>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={handleClose}
            aria-label="Cancel shutdown"
            className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-xl text-[#D8C7B1] hover:bg-[rgba(227,182,91,0.12)] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {hasUnsavedChanges && (
          <div className="rounded-xl border border-[rgba(227,182,91,0.45)] bg-[rgba(227,182,91,0.14)] px-3.5 py-2.5 text-xs text-[#F6DFA4] flex items-start gap-2">
            <AlertTriangle className="h-4 w-4 text-[#E3B65B] shrink-0 mt-0.5" />
            <span>
              Warning: You have unpublished draft changes. Proceeding will discard unpublished
              changes and return immediately to Visitor Mode.
            </span>
          </div>
        )}

        <form onSubmit={handleVerifyAndShutdown} className="space-y-3.5">
          <label className="block space-y-1.5">
            <span className="block text-xs font-medium text-[#F5EBDD]">
              Enter Owner Firebase Password to confirm shutdown
            </span>
            <input
              type="password"
              autoFocus
              autoComplete="current-password"
              data-shutdown-ignore="true"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setErrorMsg('');
              }}
              placeholder="Owner Firebase password"
              className="w-full min-h-[44px] rounded-xl border border-[rgba(227,182,91,0.35)] bg-[#1B120C] px-3.5 py-2 text-sm text-[#F5EBDD] placeholder:text-[#D8C7B1]/55 focus:border-[#E3B65B] focus:outline-none"
            />
          </label>

          {errorMsg && <p className="text-xs font-medium text-[#FCA5A5]">{errorMsg}</p>}

          <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
            <button
              type="button"
              disabled={verifying}
              onClick={handleClose}
              className="min-h-[42px] px-4 py-2 rounded-xl border border-[rgba(227,182,91,0.45)] bg-transparent text-xs font-medium text-[#F6DFA4] hover:bg-[rgba(227,182,91,0.12)] cursor-pointer"
            >
              Keep Owner Mode
            </button>
            <button
              type="submit"
              disabled={verifying || !password}
              className="min-h-[42px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-red-700 text-xs font-medium text-white hover:bg-red-800 disabled:opacity-50 transition-colors cursor-pointer"
            >
              {verifying ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Lock className="h-4 w-4" />
              )}
              <span>{verifying ? 'Verifying...' : 'Confirm & Turn Off Owner Mode'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
