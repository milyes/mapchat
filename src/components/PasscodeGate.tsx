import React, { useState } from 'react';
import { Lock, ShieldCheck, Eye, EyeOff, AlertCircle, ArrowRight, Sparkles, Download, CheckCircle2 } from 'lucide-react';
import { SupportedLanguage, Translations } from '../i18n/translations';
import { GEMINI_CORE_26_PRO, verifyGeminiCorePipeline } from '../core/geminiCore';

interface PasscodeGateProps {
  onUnlock: (passcode: string) => Promise<boolean>;
  language: SupportedLanguage;
  onToggleLanguage: (lang: SupportedLanguage) => void;
  t: Translations;
}

export const PasscodeGate: React.FC<PasscodeGateProps> = ({
  onUnlock,
  language,
  onToggleLanguage,
  t,
}) => {
  const [passcode, setPasscode] = useState('');
  const [showCode, setShowCode] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [error, setError] = useState(false);
  const [certStatus, setCertStatus] = useState<'idle' | 'ok' | 'fail'>('idle');
  const [certHash, setCertHash] = useState('');
  const isRTL = language === 'ar';

  const handleVerifyCert = async () => {
    try {
      const data = await verifyGeminiCorePipeline();
      if (data.verified) {
        setCertStatus('ok');
        setCertHash(String(data.sha256Certificate || '').slice(0, 16));
      } else {
        setCertStatus('fail');
      }
    } catch {
      setCertStatus('fail');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passcode.trim() || isVerifying) return;
    setError(false);
    setIsVerifying(true);
    try {
      const ok = await onUnlock(passcode.trim());
      if (!ok) {
        setError(true);
      }
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <div
      dir={isRTL ? 'rtl' : 'ltr'}
      className="min-h-screen w-screen bg-slate-950 text-slate-100 flex flex-col items-center justify-center p-4 relative overflow-hidden"
    >
      {/* Subtle Algerian emerald & deep cobalt ambient backdrop */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(16,185,129,0.16),_transparent_45%),radial-gradient(circle_at_bottom_right,_rgba(37,99,235,0.2),_transparent_50%)] pointer-events-none" />

      {/* Top Language Toggle */}
      <div className="absolute top-5 right-5 z-20 flex items-center bg-slate-900/90 p-1 rounded-xl border border-slate-800 shadow-lg">
        <button
          type="button"
          onClick={() => onToggleLanguage('ar')}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition flex items-center gap-1.5 ${
            language === 'ar'
              ? 'bg-emerald-600 text-white shadow-xs'
              : 'text-slate-300 hover:text-white'
          }`}
        >
          <span>🇩🇿</span>
          <span>عربي</span>
        </button>
        <button
          type="button"
          onClick={() => onToggleLanguage('fr')}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition flex items-center gap-1.5 ${
            language === 'fr'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'text-slate-300 hover:text-white'
          }`}
        >
          <span>🇫🇷</span>
          <span>FR</span>
        </button>
      </div>

      {/* Main Card */}
      <div className="relative z-10 w-full max-w-md bg-slate-900/90 backdrop-blur-xl border border-slate-800 rounded-2xl shadow-2xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-col items-center text-center space-y-3">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-500 to-blue-600 flex items-center justify-center shadow-lg shadow-emerald-500/20">
            <Lock className="w-7 h-7 text-white" />
          </div>

          <div className="space-y-1">
            <h1 className="text-lg font-bold tracking-tight text-white">
              {t.gateTitle}
            </h1>
            <p className="text-xs text-slate-400 leading-relaxed">
              {t.gateSubtitle}
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <div className="relative">
              <input
                type={showCode ? 'text' : 'password'}
                inputMode="numeric"
                autoFocus
                value={passcode}
                onChange={(e) => {
                  setPasscode(e.target.value);
                  if (error) setError(false);
                }}
                placeholder={t.gatePlaceholder}
                className={`w-full px-4 py-3 ${
                  isRTL ? 'pl-11' : 'pr-11'
                } bg-slate-950/80 border ${
                  error
                    ? 'border-rose-500 focus:ring-rose-500'
                    : 'border-slate-700 focus:border-emerald-500 focus:ring-emerald-500'
                } rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 transition font-mono tracking-widest`}
              />
              <button
                type="button"
                onClick={() => setShowCode((v) => !v)}
                className={`absolute top-1/2 -translate-y-1/2 ${
                  isRTL ? 'left-3' : 'right-3'
                } text-slate-400 hover:text-slate-200 p-1`}
                tabIndex={-1}
              >
                {showCode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            {error && (
              <div className="flex items-center gap-1.5 text-xs text-rose-400 pt-1">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{t.gateError}</span>
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={!passcode.trim() || isVerifying}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-600 to-blue-600 hover:from-emerald-500 hover:to-blue-500 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-semibold shadow-lg transition flex items-center justify-center gap-2"
          >
            {isVerifying ? (
              <>
                <Sparkles className="w-4 h-4 animate-spin" />
                <span>{t.gateVerifying}</span>
              </>
            ) : (
              <>
                <span>{t.gateSubmit}</span>
                <ArrowRight className={`w-4 h-4 ${isRTL ? 'rotate-180' : ''}`} />
              </>
            )}
          </button>
        </form>

        {/* License & Signature Footer */}
        <div className="pt-4 border-t border-slate-800/80 flex flex-col gap-1.5 text-[11px] text-slate-400">
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-1.5 font-semibold text-slate-200">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              {GEMINI_CORE_26_PRO.license}
            </span>
            <span className="text-blue-400 font-semibold">{GEMINI_CORE_26_PRO.fullTitle}</span>
          </div>
          <div dir="ltr" className="text-[10px] font-mono text-emerald-300/90 text-center">
            {GEMINI_CORE_26_PRO.engine} • {GEMINI_CORE_26_PRO.namespace} (v{GEMINI_CORE_26_PRO.releaseTag})
          </div>
          <div dir="ltr" className="text-[10px] font-mono text-slate-400 text-center">
            IA_LOGIC_SIGNATURE: {GEMINI_CORE_26_PRO.signature}
          </div>
          <div dir="ltr" className="text-[10px] font-mono text-slate-500 text-center">
            Zoubirou Mohammed Ilyes • ORCID 0009-0007-7571-3178 • {GEMINI_CORE_26_PRO.doctrine}
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 text-[10px] pt-1">
            <button
              type="button"
              onClick={handleVerifyCert}
              className="inline-flex items-center gap-1 text-emerald-400 hover:underline cursor-pointer"
            >
              <CheckCircle2 className="w-3 h-3" />
              <span>
                {certStatus === 'ok'
                  ? `SHA-256 OK (${certHash}…)`
                  : certStatus === 'fail'
                  ? language === 'ar'
                    ? 'فشل التحقق'
                    : 'Échec vérification'
                  : language === 'ar'
                  ? 'التحقق من الشهادة'
                  : 'Vérifier le certificat'}
              </span>
            </button>
            <a
              href="/assets/aistudio/NETSECUREPRO_CA_LICENSE_766bd274.txt"
              download="NETSECUREPRO_CA_LICENSE_766bd274.txt"
              className="inline-flex items-center gap-1 text-indigo-400 hover:underline"
            >
              <Download className="w-3 h-3" />
              <span>{language === 'ar' ? 'تحميل .txt' : 'Télécharger (.txt)'}</span>
            </a>
            <a
              href="/assets/aistudio/README_71db3490.md"
              target="_blank"
              rel="noreferrer"
              className="text-blue-400 hover:underline"
            >
              README.md
            </a>
            <a
              href="/assets/aistudio/METADATA_120fbe4b.json"
              target="_blank"
              rel="noreferrer"
              className="text-slate-300 hover:underline"
            >
              METADATA.json
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
