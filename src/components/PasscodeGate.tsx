import React, { useState } from 'react';
import { Lock, ShieldCheck, ArrowRight, AlertCircle, Globe } from 'lucide-react';
import { Language } from '../types';
import { TRANSLATIONS } from '../i18n/translations';
import { safeFetchJson } from '../utils/api';

interface PasscodeGateProps {
  lang: Language;
  onToggleLang: () => void;
  onUnlock: (verifiedPasscode: string) => void;
}

export const PasscodeGate: React.FC<PasscodeGateProps> = ({
  lang,
  onToggleLang,
  onUnlock,
}) => {
  const [passcode, setPasscode] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const t = TRANSLATIONS[lang];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passcode.trim() || isVerifying) return;

    setIsVerifying(true);
    setErrorMsg('');

    try {
      const result = await safeFetchJson<{ valid: boolean; error?: string }>(
        '/api/verify-passcode',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ passcode: passcode.trim() }),
        },
        lang
      );

      if (result.ok && result.data?.valid) {
        onUnlock(passcode.trim());
      } else {
        setErrorMsg(result.error || t.passcodeInvalid);
      }
    } catch {
      setErrorMsg(t.serverRestartingError);
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <div
      dir={lang === 'ar' ? 'rtl' : 'ltr'}
      className="min-h-screen w-screen bg-slate-950 text-slate-100 flex items-center justify-center p-4 relative overflow-hidden"
    >
      {/* Subtle Algerian emerald & slate radial backdrop */}
      <div
        className="absolute inset-0 opacity-25 pointer-events-none"
        style={{
          backgroundImage:
            'radial-gradient(circle at 20% 20%, #059669 0%, transparent 45%), radial-gradient(circle at 80% 80%, #2563eb 0%, transparent 45%)',
        }}
      />

      <div className="relative z-10 w-full max-w-md bg-slate-900/95 border border-slate-800 rounded-2xl shadow-2xl p-6 sm:p-8 space-y-6">
        <div className="flex items-center justify-between">
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-lg bg-emerald-950/80 border border-emerald-800/70 text-emerald-400 text-[11px] font-semibold tracking-wide">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>NETSECUREPRO.CA</span>
          </div>

          <button
            type="button"
            onClick={onToggleLang}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-medium text-slate-200 transition"
          >
            <Globe className="w-3.5 h-3.5 text-emerald-400" />
            <span>{lang === 'fr' ? 'العربية' : 'Français'}</span>
          </button>
        </div>

        <div className="text-center space-y-2">
          <div className="w-14 h-14 rounded-2xl bg-emerald-600/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center mx-auto">
            <Lock className="w-7 h-7" />
          </div>
          <h1 className="text-xl font-bold text-white tracking-tight">
            {t.passcodeTitle}
          </h1>
          <p className="text-xs text-slate-400 leading-relaxed">
            {t.passcodeSubtitle}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <input
              type="password"
              inputMode="numeric"
              autoFocus
              value={passcode}
              onChange={(e) => setPasscode(e.target.value)}
              placeholder={t.passcodePlaceholder}
              className="w-full px-4 py-3 text-center text-base tracking-[0.3em] font-mono bg-slate-950 border border-slate-700 focus:border-emerald-500 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 transition"
            />
          </div>

          {errorMsg && (
            <div className="flex items-center gap-2 text-xs text-rose-400 bg-rose-950/50 border border-rose-800/60 px-3 py-2 rounded-lg">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={!passcode.trim() || isVerifying}
            className="w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-800 disabled:text-slate-500 text-white font-semibold text-sm flex items-center justify-center gap-2 transition shadow-lg shadow-emerald-950/50 cursor-pointer"
          >
            <span>{t.passcodeSubmit}</span>
            <ArrowRight className={`w-4 h-4 ${lang === 'ar' ? 'rotate-180' : ''}`} />
          </button>
        </form>

        <div className="pt-4 border-t border-slate-800 text-center space-y-1">
          <div className="text-[11px] font-mono text-slate-400">
            GEMINI CORE V7 PRO FINAL • IA_LOGIC_SIGNATURE: ZOUBIROU-IA-2025
          </div>
          <div className="text-[10px] text-slate-500">{t.passcodeHint}</div>
        </div>
      </div>
    </div>
  );
};
