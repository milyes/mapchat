import React, { useState, useEffect, useCallback } from 'react';
import {
  ShieldCheck,
  X,
  FileText,
  FileJson,
  Lock,
  ExternalLink,
  Award,
  Cpu,
  UserCheck,
  Download,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
} from 'lucide-react';
import {
  CORE_ENGINE,
  IA22_CERTIFICATION_METADATA,
  IA_LOGIC_SIGNATURE,
  LICENSE_CERTIFICATE_PATH,
  LICENSE_EXPORT_DATE,
  LICENSE_NAME,
  METADATA_JSON_PATH,
  README_DOC_PATH,
} from '../types';
import { SupportedLanguage } from '../i18n/translations';
import { GEMINI_CORE_26_PRO, GeminiCoreStatus, verifyGeminiCorePipeline } from '../core/geminiCore';

interface CertificationModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: SupportedLanguage;
}

export const CertificationModal: React.FC<CertificationModalProps> = ({
  isOpen,
  onClose,
  language,
}) => {
  const [isVerifying, setIsVerifying] = useState(false);
  const [verification, setVerification] = useState<GeminiCoreStatus | null>(null);

  const handleVerifyCertificate = useCallback(async () => {
    setIsVerifying(true);
    try {
      const result = await verifyGeminiCorePipeline();
      setVerification(result);
    } catch (err) {
      setVerification({
        verified: false,
        module: GEMINI_CORE_26_PRO.fullTitle,
        releaseTag: GEMINI_CORE_26_PRO.releaseTag,
        namespace: GEMINI_CORE_26_PRO.namespace,
        engine: GEMINI_CORE_26_PRO.engine,
        license: GEMINI_CORE_26_PRO.license,
        doctrine: GEMINI_CORE_26_PRO.doctrine,
        iaLogicSignature: GEMINI_CORE_26_PRO.signature,
        protocol: GEMINI_CORE_26_PRO.protocol,
        eventSchema: GEMINI_CORE_26_PRO.eventSchema,
        dataStandard: GEMINI_CORE_26_PRO.dataStandard,
        sandbox: GEMINI_CORE_26_PRO.sandbox,
        sovereigntyLevel: GEMINI_CORE_26_PRO.sovereigntyLevel,
        author: IA22_CERTIFICATION_METADATA.author.fullName,
        orcid: IA22_CERTIFICATION_METADATA.author.orcid,
        error: err instanceof Error ? err.message : 'Verification error',
      });
    } finally {
      setIsVerifying(false);
    }
  }, []);

  useEffect(() => {
    if (isOpen) {
      handleVerifyCertificate();
    }
  }, [isOpen, handleVerifyCertificate]);

  if (!isOpen) return null;

  const isAr = language === 'ar';
  const meta = IA22_CERTIFICATION_METADATA;

  return (
    <div
      dir={isAr ? 'rtl' : 'ltr'}
      onClick={onClose}
      className="fixed inset-0 z-50 bg-slate-950/60 dark:bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl max-w-2xl w-full border border-slate-200 dark:border-slate-800 overflow-hidden max-h-[90vh] flex flex-col"
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-800/60 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-sm">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                {isAr
                  ? 'نواة GEMINI CORE 2.6 PRO والتوثيق الرسمي • IA22_LOGIC'
                  : 'GEMINI CORE 2.6 PRO • Certification Souveraine & IA22_LOGIC'}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {LICENSE_NAME} • {CORE_ENGINE}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-5 text-xs text-slate-700 dark:text-slate-300">
          {/* Action Bar: Verify + Download */}
          <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
            <div className="flex items-center gap-2 font-semibold text-slate-800 dark:text-slate-100">
              <Award className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span>{meta.module.status}</span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleVerifyCertificate}
                disabled={isVerifying}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-xs font-semibold shadow-xs transition cursor-pointer"
              >
                {isVerifying ? (
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <ShieldCheck className="w-3.5 h-3.5" />
                )}
                <span>
                  {isVerifying
                    ? isAr
                      ? 'جاري التحقق...'
                      : 'Vérification...'
                    : isAr
                    ? 'التحقق من الشهادة'
                    : 'Vérifier le certificat'}
                </span>
              </button>

              <a
                href={LICENSE_CERTIFICATE_PATH}
                download="NETSECUREPRO_CA_LICENSE_766bd274.txt"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs transition"
              >
                <Download className="w-3.5 h-3.5" />
                <span>
                  {isAr ? 'تحميل الشهادة (.txt)' : 'Télécharger (.txt)'}
                </span>
              </a>
            </div>
          </div>

          {/* Live Verification Result Box */}
          {verification && (
            <div
              className={`rounded-xl border p-3.5 space-y-2 animate-in fade-in duration-150 ${
                verification.verified
                  ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/80 dark:bg-emerald-950/50 text-emerald-950 dark:text-emerald-200'
                  : 'border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/50 text-rose-950 dark:text-rose-200'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-bold text-xs">
                  {verification.verified ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                      <span>
                        {isAr
                          ? 'تم التحقق من صحة الشهادة وبصمة SHA-256 بنجاح'
                          : 'Certificat authentique & intégrité SHA-256 vérifiés'}
                      </span>
                    </>
                  ) : (
                    <>
                      <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
                      <span>
                        {isAr
                          ? 'فشل التحقق من الشهادة'
                          : 'Échec de la vérification du certificat'}
                      </span>
                    </>
                  )}
                </div>
                {verification.verifiedAt && (
                  <span dir="ltr" className="text-[10px] font-mono text-emerald-700 dark:text-emerald-400">
                    {new Date(verification.verifiedAt).toLocaleTimeString()}
                  </span>
                )}
              </div>

              {verification.verified && verification.sha256Certificate && (
                <div
                  dir="ltr"
                  className="bg-white/90 dark:bg-slate-900/90 border border-emerald-200 dark:border-emerald-800 rounded-lg p-2.5 font-mono text-[10px] text-slate-700 dark:text-slate-300 space-y-1 break-all"
                >
                  <div>
                    <span className="text-slate-400 dark:text-slate-500">SHA-256 Certificat : </span>
                    <span className="text-slate-900 dark:text-slate-100">{verification.sha256Certificate}</span>
                  </div>
                  {verification.sha256Metadata && (
                    <div>
                      <span className="text-slate-400 dark:text-slate-500">SHA-256 Metadata : </span>
                      <span className="text-slate-900 dark:text-slate-100">{verification.sha256Metadata}</span>
                    </div>
                  )}
                  {verification.sha256Readme && (
                    <div>
                      <span className="text-slate-400 dark:text-slate-500">SHA-256 README : </span>
                      <span className="text-slate-900 dark:text-slate-100">{verification.sha256Readme}</span>
                    </div>
                  )}
                </div>
              )}

              {verification.error && (
                <p className="text-xs text-rose-700 dark:text-rose-300">{verification.error}</p>
              )}
            </div>
          )}

          {/* Grid: Module & Author */}
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-2 bg-slate-50/50 dark:bg-slate-800/40">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                <Cpu className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                <span>{isAr ? 'معلومات النواة والوحدة' : 'Noyau & Module'}</span>
              </div>
              <div className="space-y-1.5">
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500 dark:text-slate-400">{isAr ? 'الوحدة:' : 'Module :'}</span>
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {meta.module.name} {meta.module.version}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500 dark:text-slate-400">{isAr ? 'الإصدار:' : 'Release :'}</span>
                  <span className="font-mono text-slate-800 dark:text-slate-200">
                    v{meta.module.releaseTag} ({meta.module.releaseDate})
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500 dark:text-slate-400">Namespace :</span>
                  <span dir="ltr" className="font-mono text-slate-800 dark:text-slate-200">
                    {meta.module.namespace}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500 dark:text-slate-400">{isAr ? 'النواة:' : 'Noyau V7 :'}</span>
                  <span className="font-semibold text-blue-700 dark:text-blue-400">{CORE_ENGINE}</span>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-2 bg-slate-50/50 dark:bg-slate-800/40">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                <UserCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                <span>{isAr ? 'المؤلف والهوية الرسمية' : 'Identification & Auteur'}</span>
              </div>
              <div className="space-y-1.5">
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500 dark:text-slate-400">{isAr ? 'المؤلف:' : 'Auteur :'}</span>
                  <span className="font-semibold text-slate-900 dark:text-white">{meta.author.fullName}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500 dark:text-slate-400">ORCID :</span>
                  <a
                    href={`https://orcid.org/${meta.author.orcid}`}
                    target="_blank"
                    rel="noreferrer"
                    dir="ltr"
                    className="font-mono text-blue-600 dark:text-blue-400 hover:underline"
                  >
                    {meta.author.orcid}
                  </a>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500 dark:text-slate-400">{isAr ? 'المؤسسة:' : 'Organisation :'}</span>
                  <span className="font-medium text-slate-800 dark:text-slate-200">{meta.author.organization}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500 dark:text-slate-400">Email :</span>
                  <span dir="ltr" className="font-mono text-slate-800 dark:text-slate-200">
                    {meta.author.email}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Security & Traceability */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-2.5 bg-white dark:bg-slate-800/40">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
              <Lock className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
              <span>{isAr ? 'الأمان والتتبع المعياري' : 'Sécurité & Traçabilité'}</span>
            </div>
            <div dir="ltr" className="grid sm:grid-cols-2 gap-x-6 gap-y-1.5 font-mono text-[11px]">
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">IA_LOGIC_SIGNATURE :</span>
                <span className="text-slate-900 dark:text-slate-100 font-semibold">{IA_LOGIC_SIGNATURE}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">Sandbox :</span>
                <span className="text-slate-900 dark:text-slate-100">{meta.security.sandbox}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">Protocol :</span>
                <span className="text-slate-900 dark:text-slate-100">{meta.traceability.protocol}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">Event Schema :</span>
                <span className="text-slate-900 dark:text-slate-100">{meta.traceability.eventSchema}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">Data Standard :</span>
                <span className="text-slate-900 dark:text-slate-100">{meta.traceability.dataStandard}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">Export Date :</span>
                <span className="text-slate-900 dark:text-slate-100">{LICENSE_EXPORT_DATE}</span>
              </div>
            </div>
          </div>

          {/* Attached Official Artifacts */}
          <div className="space-y-2">
            <div className="text-[11px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
              {isAr ? 'الوثائق الرسمية المرفقة' : 'Documents & Métadonnées Officiels'}
            </div>
            <div className="grid sm:grid-cols-3 gap-2.5">
              <a
                href={README_DOC_PATH}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between gap-2 p-3 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-blue-300 dark:hover:border-blue-700 hover:bg-blue-50/40 dark:hover:bg-blue-950/40 transition"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <FileText className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
                  <span className="font-medium text-slate-800 dark:text-slate-200 truncate">README.md</span>
                </div>
                <ExternalLink className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 shrink-0" />
              </a>

              <a
                href={METADATA_JSON_PATH}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between gap-2 p-3 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-emerald-300 dark:hover:border-emerald-700 hover:bg-emerald-50/40 dark:hover:bg-emerald-950/40 transition"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <FileJson className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span className="font-medium text-slate-800 dark:text-slate-200 truncate">METADATA.json</span>
                </div>
                <ExternalLink className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 shrink-0" />
              </a>

              <a
                href={LICENSE_CERTIFICATE_PATH}
                download="NETSECUREPRO_CA_LICENSE_766bd274.txt"
                className="flex items-center justify-between gap-2 p-3 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-indigo-300 dark:hover:border-indigo-700 hover:bg-indigo-50/40 dark:hover:bg-indigo-950/40 transition"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <Download className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
                  <span className="font-medium text-slate-800 dark:text-slate-200 truncate">Certificat.txt</span>
                </div>
                <ShieldCheck className="w-3.5 h-3.5 text-indigo-500 dark:text-indigo-400 shrink-0" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
