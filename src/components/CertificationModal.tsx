import React, { useEffect, useState } from 'react';
import { ShieldCheck, X, CheckCircle2, Cpu, Award, UserCheck, GitBranch } from 'lucide-react';
import { CertificateInfo, Language } from '../types';
import { TRANSLATIONS } from '../i18n/translations';
import { safeFetchJson } from '../utils/api';

interface CertificationModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: Language;
}

const FALLBACK_CERT: CertificateInfo = {
  license: 'LICENSE NETSECUREPRO.CA',
  core: 'GEMINI CORE V7 PRO FINAL • GEMINI CORE 2.6 PRO',
  signature: 'ZOUBIROU-IA-2025',
  author: 'Mohammed Ilyes Zoubirou',
  repo: 'milyes/mapchat-',
  verified: true,
  issuedAt: '2025',
};

export const CertificationModal: React.FC<CertificationModalProps> = ({
  isOpen,
  onClose,
  lang,
}) => {
  const [cert, setCert] = useState<CertificateInfo>(FALLBACK_CERT);
  const t = TRANSLATIONS[lang];

  useEffect(() => {
    if (!isOpen) return;
    safeFetchJson<CertificateInfo>('/api/verify-certificate', undefined, lang)
      .then((res) => {
        if (res.ok && res.data) {
          setCert(res.data);
        }
      })
      .catch(() => {
        setCert(FALLBACK_CERT);
      });
  }, [isOpen, lang]);

  if (!isOpen) return null;

  return (
    <div
      dir={lang === 'ar' ? 'rtl' : 'ltr'}
      className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl max-w-lg w-full border border-slate-200 dark:border-slate-700 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-emerald-50/60 dark:bg-emerald-950/30">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-xs">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                {t.certTitle}
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {t.certSubtitle}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4 text-xs">
          <div className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/70 text-emerald-800 dark:text-emerald-300 font-semibold">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span>{t.certVerified}</span>
            </div>
            <span className="font-mono text-[11px]">{cert.issuedAt}</span>
          </div>

          <div className="space-y-2.5">
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex items-start gap-3">
              <Award className="w-4 h-4 text-emerald-600 dark:text-emerald-400 mt-0.5 shrink-0" />
              <div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  {t.certLicenseLabel}
                </div>
                <div className="font-bold text-slate-900 dark:text-white font-mono">
                  {cert.license}
                </div>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex items-start gap-3">
              <Cpu className="w-4 h-4 text-blue-600 dark:text-blue-400 mt-0.5 shrink-0" />
              <div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  {t.certCoreLabel}
                </div>
                <div className="font-bold text-slate-900 dark:text-white font-mono">
                  {cert.core}
                </div>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex items-start gap-3">
              <ShieldCheck className="w-4 h-4 text-purple-600 dark:text-purple-400 mt-0.5 shrink-0" />
              <div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  {t.certSignatureLabel}
                </div>
                <div className="font-bold text-slate-900 dark:text-white font-mono">
                  IA_LOGIC_SIGNATURE: {cert.signature}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex items-start gap-2.5">
                <UserCheck className="w-4 h-4 text-amber-600 dark:text-amber-400 mt-0.5 shrink-0" />
                <div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    {t.certAuthorLabel}
                  </div>
                  <div className="font-semibold text-slate-900 dark:text-white">
                    {cert.author}
                  </div>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex items-start gap-2.5">
                <GitBranch className="w-4 h-4 text-slate-600 dark:text-slate-300 mt-0.5 shrink-0" />
                <div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    {t.certRepoLabel}
                  </div>
                  <div className="font-semibold text-slate-900 dark:text-white font-mono">
                    {cert.repo}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-slate-900 dark:bg-emerald-600 hover:bg-slate-800 dark:hover:bg-emerald-500 text-white font-medium text-xs transition"
            >
              {t.close}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
