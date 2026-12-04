import React, { useState, useEffect } from 'react';
import { Key, ExternalLink, X, Check, ShieldAlert, Sparkles, Map } from 'lucide-react';
import { Translations, SupportedLanguage } from '../i18n/translations';

interface ApiKeyModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentKey: string;
  keySource?: 'env' | 'local' | 'none';
  onSaveKey: (key: string) => void;
  language?: SupportedLanguage;
  t?: Translations;
}

export const ApiKeyModal: React.FC<ApiKeyModalProps> = ({
  isOpen,
  onClose,
  currentKey,
  keySource = 'none',
  onSaveKey,
  language = 'fr',
  t,
}) => {
  const [keyValue, setKeyValue] = useState(currentKey);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const isRTL = language === 'ar';

  useEffect(() => {
    setKeyValue(currentKey);
  }, [currentKey, isOpen]);

  if (!isOpen) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveKey(keyValue.trim());
    setSavedSuccess(true);
    setTimeout(() => {
      setSavedSuccess(false);
      onClose();
    }, 800);
  };

  return (
    <div
      dir={isRTL ? 'rtl' : 'ltr'}
      className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150"
    >
      <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full border border-slate-200 overflow-hidden">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
              <Map className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-slate-900">
                {t?.modalTitle || 'Google Maps Platform Setup'}
              </h3>
              <p className="text-xs text-slate-500">
                {t?.modalSubtitle || 'Configure your API key or free Maps Demo Key'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-6 space-y-4 text-xs text-slate-600">
          {keySource === 'env' && currentKey && (
            <div className="bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-xl px-3.5 py-2.5 text-[11px] flex items-center gap-2">
              <Check className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>
                {isRTL
                  ? 'تم اكتشاف مفتاح Google Maps تلقائياً من بيئة التشغيل (AI Studio / .env).'
                  : 'Clé Google Maps détectée automatiquement depuis Google AI Studio / .env.'}
              </span>
            </div>
          )}

          <div className="bg-blue-50/70 border border-blue-100 rounded-xl p-3.5 space-y-2">
            <div className="flex items-center gap-2 font-semibold text-blue-900 text-xs">
              <Sparkles className="w-4 h-4 text-blue-600 shrink-0" />
              <span>{t?.demoKeyTitle || 'Free Prototyping Option: Maps Demo Key'}</span>
            </div>
            <p className="text-blue-800/90 leading-relaxed text-[11px]">
              {t?.demoKeyText || 'You can instantly mint a free Google Maps Demo Key for testing without requiring a billing account or complex cloud configuration.'}
            </p>
            <a
              href="https://mapsplatform.google.com/maps-demo-key?utm_campaign=gmp_mcp_codeassist_v1_aistudio"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 font-semibold text-blue-600 hover:text-blue-700 underline text-[11px]"
            >
              <span>{t?.demoKeyLink || 'Mint free Maps Demo Key'}</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>

          <form onSubmit={handleSave} className="space-y-3 pt-1">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                {t?.apiKeyLabel || 'Google Maps API Key (or Demo Key)'}
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={keyValue}
                  onChange={(e) => setKeyValue(e.target.value)}
                  placeholder="AIzaSy..."
                  className="w-full px-3 py-2 text-xs font-mono bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <p className="text-[11px] text-slate-400 mt-1">
                {isRTL
                  ? 'يُقرأ تلقائياً من VITE_GOOGLE_MAPS_API_KEY أو GOOGLE_MAPS_API_KEY.'
                  : 'Chargée automatiquement depuis VITE_GOOGLE_MAPS_API_KEY ou GOOGLE_MAPS_API_KEY.'}
              </p>
            </div>

            <div className="flex items-center justify-between pt-2">
              <a
                href="https://console.cloud.google.com/google/maps-apis/credentials?utm_campaign=gmp_mcp_codeassist_v1_aistudio"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-[11px] text-slate-500 hover:text-slate-800 underline"
              >
                <span>Google Cloud Console</span>
                <ExternalLink className="w-3 h-3" />
              </a>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-3.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-lg transition"
                >
                  {t?.cancel || 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 text-xs font-medium bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition flex items-center gap-1.5 shadow-sm"
                >
                  {savedSuccess ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>{t?.saved || 'Saved!'}</span>
                    </>
                  ) : (
                    <span>{t?.applyKey || 'Apply Key'}</span>
                  )}
                </button>
              </div>
            </div>
          </form>

          {/* Compliance & restrictions note */}
          <div className="border-t border-slate-100 pt-3 text-[10px] text-slate-400 space-y-1">
            <div className="font-medium text-slate-500">Security Recommendation:</div>
            <p>
              In production, always restrict your Google Maps API keys by HTTP referrer and specific APIs to avoid unauthorized use.
            </p>
          </div>

          {/* NetSecurePro & Logic Signature Information */}
          <div className="border-t border-slate-100 pt-3 flex flex-col gap-1 text-[10px] bg-slate-50 p-2.5 rounded-lg border">
            <div className="flex items-center justify-between text-slate-700 font-semibold">
              <span>LICENSE NETSECUREPRO.CA</span>
              <span className="text-blue-600">GEMINI CORE 2.6 PRO • V7 PRO FINAL</span>
            </div>
            <div dir="ltr" className="text-slate-500 font-mono flex items-center justify-between gap-2">
              <span>IA_LOGIC_SIGNATURE: ZOUBIROU-IA-2025</span>
              <span>ia22.core.cockpit.gemini</span>
            </div>
            <a
              href="/assets/aistudio/NETSECUREPRO_CA_LICENSE_766bd274.txt"
              target="_blank"
              rel="noreferrer"
              className="text-blue-600 hover:underline font-medium"
            >
              NETSECUREPRO_CA_LICENSE_766bd274.txt
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
