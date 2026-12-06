import { useState } from 'react';
import { X, ShieldAlert } from 'lucide-react';
import { useAdmin } from '../context/AdminContext.jsx';
import { ICON_REGISTRY } from '../utils/iconRegistry.js';
import { isExplicitShutdownCommand } from '../utils/shutdownCommands.js';
import PricingManager from './PricingManager.jsx';
import IconCustomizerPanel from './IconCustomizerPanel.jsx';
import PhotoManagerPanel from './PhotoManagerPanel.jsx';

export const ICONS = ICON_REGISTRY;

export function FeatureChips() {
  const { features } = useAdmin();
  if (!features.length) return null;
  return (
    <div className="flex flex-wrap gap-2">
      {features.map((f) => {
        const I = ICON_REGISTRY[f.icon];
        return (
          <span
            key={f.id}
            className="inline-flex items-center gap-2 rounded-xl border border-[#E6E3DC] bg-[#FFFFFF] px-3 py-1.5 text-sm font-medium text-[#1F2937]"
          >
            {f.img ? (
              <img
                src={f.img}
                referrerPolicy="no-referrer"
                className="h-5 w-5 rounded object-cover"
                alt=""
              />
            ) : (
              I && <I size={16} color="#1E4620" />
            )}
            <span>{f.label}</span>
          </span>
        );
      })}
    </div>
  );
}

export default function AdminPanel() {
  const a = useAdmin();
  const tab = a.panelTab || 'photos';
  const setTab = a.setPanelTab;
  const [p1, setP1] = useState('');
  const [p2, setP2] = useState('');
  const [msg, setMsg] = useState('');
  const [shutdownCmd, setShutdownCmd] = useState('');
  const [cmdFeedback, setCmdFeedback] = useState('');

  if (!a.isEditingActive || !a.panelOpen) return null;

  const tabBtn = (id, title) => (
    <button
      type="button"
      onClick={() => {
        setTab(id);
        setMsg('');
        setCmdFeedback('');
      }}
      className={`flex-1 min-h-[44px] py-2 text-xs sm:text-sm whitespace-nowrap transition-colors cursor-pointer ${
        tab === id
          ? 'border-b-2 border-[#1E4620] font-semibold text-[#1E4620]'
          : 'text-[#52606D] hover:text-[#1F2937]'
      }`}
    >
      {title}
    </button>
  );

  const handleCommandSubmit = (e) => {
    e.preventDefault();
    if (isExplicitShutdownCommand(shutdownCmd)) {
      setCmdFeedback('');
      const cmd = shutdownCmd;
      setShutdownCmd('');
      window.dispatchEvent(
        new CustomEvent('hjh-emergency-shutdown', { detail: { command: cmd } })
      );
    } else {
      setCmdFeedback(
        'Command not recognised. Try "turn off", "disable admin mode", "band karo", or "बंद करो".'
      );
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Owner Panel"
      onClick={() => a.setPanelOpen(false)}
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 backdrop-blur-xs"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-t-2xl bg-[#FAF9F6] p-5 text-[#1F2937] shadow-2xl border-t border-[#E6E3DC]"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-[#1F2937]">Owner Panel</h2>
          <button
            type="button"
            aria-label="Close Owner Panel"
            onClick={() => a.setPanelOpen(false)}
            className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-xl text-[#52606D] hover:bg-[#FFFFFF] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-2 flex border-b border-[#E6E3DC] overflow-x-auto">
          {tabBtn('photos', 'Photos')}
          {tabBtn('pricing', 'Pricing')}
          {tabBtn('icons', 'Icons & Shapes')}
          {tabBtn('pass', 'Security')}
        </div>

        {a.error && <p className="mt-2.5 text-sm text-red-600">{a.error}</p>}

        {tab === 'photos' && <PhotoManagerPanel />}

        {tab === 'pricing' && <PricingManager />}

        {tab === 'icons' && <IconCustomizerPanel />}

        {tab === 'pass' && (
          <div className="mt-4 space-y-6">
            {/* Dedicated Multilingual Emergency Shutdown Command Field */}
            <div className="rounded-2xl border border-red-200 bg-[#FFFFFF] p-4 space-y-3">
              <div className="flex items-center gap-2 text-red-700">
                <ShieldAlert className="h-4 w-4 shrink-0" />
                <h3 className="text-sm font-semibold">Emergency Admin Shutdown Command</h3>
              </div>
              <p className="text-xs text-[#52606D] leading-relaxed">
                Enter a shutdown command in any language (e.g. “turn off”, “disable admin mode”,
                “band karo”, “बंद करो”, “ਬੰਦ ਕਰੋ”) and submit to verify your Firebase password and
                immediately lock Owner Mode.
              </p>
              <form onSubmit={handleCommandSubmit} className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  data-shutdown-ignore="true"
                  value={shutdownCmd}
                  onChange={(e) => {
                    setShutdownCmd(e.target.value);
                    setCmdFeedback('');
                  }}
                  placeholder="Type shutdown command (e.g., turn off / बंद करो)"
                  className="flex-1 min-h-[42px] rounded-xl border border-[#E6E3DC] bg-[#FAF9F6] px-3.5 py-2 text-sm text-[#1F2937] focus:border-red-600 focus:bg-[#FFFFFF] focus:outline-none"
                />
                <button
                  type="submit"
                  className="min-h-[42px] rounded-xl bg-red-700 px-4 py-2 text-xs sm:text-sm font-medium text-white hover:bg-red-800 transition-colors cursor-pointer whitespace-nowrap"
                >
                  Run Shutdown
                </button>
              </form>
              {cmdFeedback && <p className="text-xs text-red-700">{cmdFeedback}</p>}
            </div>

            {/* Local Passcode Update */}
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-[#1F2937]">Update Local Passcode</h3>
              <input
                type="password"
                data-shutdown-ignore="true"
                value={p1}
                onChange={(e) => setP1(e.target.value)}
                placeholder="New password"
                className="w-full min-h-[42px] rounded-xl border border-[#E6E3DC] bg-[#FFFFFF] px-3.5 py-2 text-sm text-[#1F2937] focus:border-[#1E4620] focus:outline-none"
              />
              <input
                type="password"
                data-shutdown-ignore="true"
                value={p2}
                onChange={(e) => setP2(e.target.value)}
                placeholder="Type new password again"
                className="w-full min-h-[42px] rounded-xl border border-[#E6E3DC] bg-[#FFFFFF] px-3.5 py-2 text-sm text-[#1F2937] focus:border-[#1E4620] focus:outline-none"
              />
              <button
                type="button"
                onClick={async () => {
                  const r = await a.changePass(p1, p2);
                  setMsg(r === 'ok' ? 'Password changed successfully.' : r);
                  if (r === 'ok') {
                    setP1('');
                    setP2('');
                  }
                }}
                className="min-h-[42px] rounded-xl bg-[#1E4620] px-4 py-2 text-sm font-medium text-white hover:bg-[#163618] transition-colors cursor-pointer"
              >
                Change Password
              </button>
              {msg && (
                <p
                  className={`text-sm ${
                    msg.includes('successfully') ? 'text-[#1E4620]' : 'text-red-600'
                  }`}
                >
                  {msg}
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
