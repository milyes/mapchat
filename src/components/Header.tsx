import React from 'react';
import {
  MapPin,
  Sparkles,
  Bot,
  Settings,
  Compass,
  CalendarCheck,
  Navigation,
  UtensilsCrossed,
  RotateCcw,
  Zap,
  Cpu,
  ShieldCheck,
  Lock,
  Download,
} from 'lucide-react';
import { ASSISTANT_ROLES } from '../data/roles';
import { AssistantRole, ModelId } from '../types';
import { SupportedLanguage, Translations } from '../i18n/translations';

export interface HeaderProps {
  currentRole: AssistantRole;
  onSelectRole: (role: AssistantRole) => void;
  selectedModel: ModelId;
  onSelectModel: (model: ModelId) => void;
  onResetChat: () => void;
  onOpenSettings: () => void;
  hasMapsKey: boolean;
  onJumpToAlgeria?: () => void;
  language: SupportedLanguage;
  onToggleLanguage: (lang: SupportedLanguage) => void;
  t: Translations;
  onLockApp?: () => void;
  onOpenCertification?: () => void;
}

const roleIcons: Record<string, React.ReactNode> = {
  Compass: <Compass className="w-4 h-4 text-emerald-600" />,
  CalendarCheck: <CalendarCheck className="w-4 h-4 text-sky-600" />,
  Navigation: <Navigation className="w-4 h-4 text-indigo-600" />,
  UtensilsCrossed: <UtensilsCrossed className="w-4 h-4 text-amber-600" />,
};

export const Header: React.FC<HeaderProps> = ({
  currentRole,
  onSelectRole,
  selectedModel,
  onSelectModel,
  onResetChat,
  onOpenSettings,
  hasMapsKey,
  onJumpToAlgeria,
  language,
  onToggleLanguage,
  t,
  onLockApp,
  onOpenCertification,
}) => {
  const isRTL = language === 'ar';
  const currentRoleT = t.roles[currentRole.id as keyof typeof t.roles];

  return (
    <header className="h-16 border-b border-slate-200 bg-white/95 backdrop-blur-sm px-4 flex items-center justify-between shrink-0 z-20 gap-2">
      {/* Brand & Status */}
      <div className="flex items-center gap-3 min-w-0">
        <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-sm shrink-0">
          <MapPin className="w-5 h-5" />
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h1 className="text-sm sm:text-base font-semibold text-slate-900 tracking-tight truncate">
              {t.appTitle}
            </h1>
            <span className="hidden xl:inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200 shrink-0">
              <Sparkles className="w-3 h-3 text-emerald-500" />
              {t.searchGrounding}
            </span>
          </div>
          <p className="text-xs text-slate-500 hidden sm:block truncate">
            {t.appSubtitle}
          </p>
        </div>
      </div>

      {/* Center / Right controls */}
      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
        {/* Language Toggle [ 🇩🇿 عربي | 🇫🇷 FR ] */}
        <div
          className="flex items-center bg-slate-100 p-0.5 rounded-lg border border-slate-200"
          role="group"
          aria-label="Language toggle"
        >
          <button
            type="button"
            onClick={() => onToggleLanguage('ar')}
            className={`px-2 py-1 rounded-md text-xs font-semibold transition flex items-center gap-1 ${
              language === 'ar'
                ? 'bg-white text-emerald-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <span>🇩🇿</span>
            <span>عربي</span>
          </button>
          <button
            type="button"
            onClick={() => onToggleLanguage('fr')}
            className={`px-2 py-1 rounded-md text-xs font-semibold transition flex items-center gap-1 ${
              language === 'fr'
                ? 'bg-white text-blue-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <span>🇫🇷</span>
            <span>FR</span>
          </button>
        </div>

        {/* Role Selector */}
        <div className="relative group">
          <button
            type="button"
            className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg border border-slate-200 hover:border-slate-300 bg-slate-50/70 hover:bg-slate-100 text-xs font-medium text-slate-700 transition"
          >
            {roleIcons[currentRole.iconName] || <Bot className="w-4 h-4" />}
            <span className="hidden md:inline">
              {currentRoleT?.name || currentRole.name}
            </span>
            <span className="md:hidden">{t.roleLabel}</span>
          </button>
          <div
            className={`absolute ${
              isRTL ? 'left-0' : 'right-0'
            } mt-1 w-68 p-2 bg-white rounded-xl shadow-lg border border-slate-200 hidden group-hover:block z-30`}
          >
            <div className="px-2 py-1 text-xs font-semibold text-slate-400 uppercase tracking-wider">
              {t.chatbotRoleTitle}
            </div>
            {ASSISTANT_ROLES.map((role) => {
              const roleT = t.roles[role.id as keyof typeof t.roles];
              return (
                <button
                  key={role.id}
                  onClick={() => onSelectRole(role)}
                  className={`w-full ${
                    isRTL ? 'text-right' : 'text-left'
                  } px-2.5 py-2 rounded-lg text-xs flex items-start gap-2.5 transition ${
                    currentRole.id === role.id
                      ? 'bg-blue-50 text-blue-900 font-medium'
                      : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <div className="mt-0.5 shrink-0">{roleIcons[role.iconName]}</div>
                  <div>
                    <div className="font-medium text-slate-900">
                      {roleT?.name || role.name}
                    </div>
                    <div className="text-slate-500 text-[11px] leading-tight line-clamp-2">
                      {roleT?.description || role.description}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Model Selector */}
        <div className="relative group hidden sm:block">
          <button
            type="button"
            className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg border border-slate-200 hover:border-slate-300 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 transition"
          >
            {selectedModel === 'gemini-3.1-flash-lite' ? (
              <Zap className="w-3.5 h-3.5 text-amber-500" />
            ) : selectedModel === 'gemini-3.1-pro-preview' ? (
              <Cpu className="w-3.5 h-3.5 text-purple-600" />
            ) : (
              <Sparkles className="w-3.5 h-3.5 text-blue-600" />
            )}
            <span className="hidden lg:inline">{selectedModel}</span>
            <span className="lg:hidden text-slate-600 font-mono text-[11px]">
              {selectedModel.replace('gemini-', '')}
            </span>
          </button>
          <div
            className={`absolute ${
              isRTL ? 'left-0' : 'right-0'
            } mt-1 w-64 p-2 bg-white rounded-xl shadow-lg border border-slate-200 hidden group-hover:block z-30`}
          >
            <div className="px-2 py-1 text-[10px] font-semibold text-blue-600 uppercase tracking-wider flex items-center justify-between">
              <span>{t.geminiEngineTitle}</span>
              <span className="font-mono text-[9px] text-slate-400">CORE 2.6 PRO</span>
            </div>
            <button
              onClick={() => onSelectModel('gemini-4-hydrogen')}
              className={`w-full ${
                isRTL ? 'text-right' : 'text-left'
              } px-2.5 py-2 rounded-lg text-xs flex items-start gap-2 transition ${
                selectedModel === 'gemini-4-hydrogen'
                  ? 'bg-blue-50 text-blue-900 font-medium'
                  : 'text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Sparkles className="w-4 h-4 text-blue-600 mt-0.5 shrink-0" />
              <div>
                <div className="font-medium text-slate-900">gemini-4-hydrogen</div>
                <div className="text-slate-500 text-[11px]">
                  {language === 'ar'
                    ? 'ذكاء سريع مدعوم ببحث جوجل المباشر والخرائط'
                    : 'Intelligence rapide avec Google Search & Maps en direct'}
                </div>
              </div>
            </button>
            <button
              onClick={() => onSelectModel('gemini-2.5-flash')}
              className={`w-full ${
                isRTL ? 'text-right' : 'text-left'
              } px-2.5 py-2 rounded-lg text-xs flex items-start gap-2 transition ${
                selectedModel === 'gemini-2.5-flash'
                  ? 'bg-blue-50 text-blue-900 font-medium'
                  : 'text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Sparkles className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
              <div>
                <div className="font-medium text-slate-900">gemini-2.5-flash</div>
                <div className="text-slate-500 text-[11px]">
                  {language === 'ar'
                    ? 'نموذج فلاش مستقر ومتوافق مع البحث المباشر'
                    : 'Modèle Flash polyvalent compatible recherche en direct'}
                </div>
              </div>
            </button>
            <button
              onClick={() => onSelectModel('gemini-3.1-flash-lite')}
              className={`w-full ${
                isRTL ? 'text-right' : 'text-left'
              } px-2.5 py-2 rounded-lg text-xs flex items-start gap-2 transition ${
                selectedModel === 'gemini-3.1-flash-lite'
                  ? 'bg-blue-50 text-blue-900 font-medium'
                  : 'text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Zap className="w-4 h-4 text-amber-500 mt-0.5 shrink-0" />
              <div>
                <div className="font-medium text-slate-900">gemini-3.1-flash-lite</div>
                <div className="text-slate-500 text-[11px]">
                  {language === 'ar'
                    ? 'استجابة فائقة السرعة للأسئلة المكانية السريعة'
                    : 'Latence ultra-faible pour les vérifications rapides'}
                </div>
              </div>
            </button>
            <button
              onClick={() => onSelectModel('gemini-3.1-pro-preview')}
              className={`w-full ${
                isRTL ? 'text-right' : 'text-left'
              } px-2.5 py-2 rounded-lg text-xs flex items-start gap-2 transition ${
                selectedModel === 'gemini-3.1-pro-preview'
                  ? 'bg-blue-50 text-blue-900 font-medium'
                  : 'text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Cpu className="w-4 h-4 text-purple-600 mt-0.5 shrink-0" />
              <div>
                <div className="font-medium text-slate-900">gemini-3.1-pro-preview</div>
                <div className="text-slate-500 text-[11px]">
                  {language === 'ar'
                    ? 'تحليل عميق للجولات متعددة الأيام والمسارات المعقدة'
                    : 'Raisonnement avancé pour les circuits multi-jours'}
                </div>
              </div>
            </button>
          </div>
        </div>

        {/* Quick Algeria Focus Button */}
        {onJumpToAlgeria && (
          <button
            type="button"
            onClick={onJumpToAlgeria}
            title={t.algeriaBtn}
            className="hidden md:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-semibold shadow-xs transition"
          >
            <span>🇩🇿</span>
            <span>{t.algeriaBtn}</span>
          </button>
        )}

        {/* New Conversation Button */}
        <button
          type="button"
          onClick={onResetChat}
          title={t.clearChat}
          className="p-2 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition"
        >
          <RotateCcw className="w-4 h-4" />
        </button>

        {/* License & Logic Signature Badge */}
        <div className="relative group flex items-center gap-1">
          <button
            type="button"
            onClick={onOpenCertification}
            title={
              language === 'ar'
                ? 'التحقق من الشهادة والوثائق الرسمية'
                : 'Vérifier le certificat & documentation'
            }
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-blue-50 hover:border-blue-200 text-[11px] font-medium text-slate-700 transition cursor-pointer"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span className="hidden md:inline font-mono text-[10px]">
              NETSECUREPRO • CORE 2.6 PRO
            </span>
          </button>
          <a
            href="/assets/aistudio/NETSECUREPRO_CA_LICENSE_766bd274.txt"
            download="NETSECUREPRO_CA_LICENSE_766bd274.txt"
            title={
              language === 'ar'
                ? 'تحميل الشهادة (.txt)'
                : 'Télécharger le certificat (.txt)'
            }
            className="hidden sm:flex p-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-indigo-50 hover:border-indigo-200 text-slate-600 hover:text-indigo-700 transition"
          >
            <Download className="w-3.5 h-3.5" />
          </a>
          <div
            className={`absolute top-full ${
              isRTL ? 'left-0 text-right' : 'right-0 text-left'
            } mt-1 w-80 p-3.5 bg-white rounded-xl shadow-xl border border-slate-200 hidden group-hover:block z-40`}
          >
            <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1">
              {t.licenseTitle} • IA22_LOGIC
            </div>
            <div className="text-xs font-bold text-slate-900">
              LICENSE NETSECUREPRO.CA
            </div>
            <div className="text-[11px] text-blue-700 font-semibold mt-0.5">
              GEMINI CORE V7 PRO FINAL • 2.6 PRO (v2.6.0)
            </div>
            <div
              dir="ltr"
              className="mt-2 text-[10px] font-mono text-slate-600 bg-slate-50 p-2 rounded border border-slate-200 break-all text-left space-y-0.5"
            >
              <div>Zoubirou Mohammed Ilyes • ORCID 0009-0007-7571-3178</div>
              <div>IA_LOGIC_SIGNATURE: ZOUBIROU-IA-2025</div>
              <div className="text-slate-400">local-first • ia22.sandbox.secure.v3</div>
            </div>
            <div className="mt-2.5 flex items-center justify-between gap-2 text-[11px] font-medium">
              <button
                type="button"
                onClick={onOpenCertification}
                className="px-2.5 py-1 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-semibold transition cursor-pointer"
              >
                {language === 'ar' ? 'التحقق' : 'Vérifier'}
              </button>
              <a
                href="/assets/aistudio/NETSECUREPRO_CA_LICENSE_766bd274.txt"
                download="NETSECUREPRO_CA_LICENSE_766bd274.txt"
                className="px-2.5 py-1 rounded-md bg-blue-50 hover:bg-blue-100 text-blue-700 text-[11px] font-semibold transition"
              >
                {language === 'ar' ? 'تحميل .txt' : 'Télécharger .txt'}
              </a>
            </div>
          </div>
        </div>

        {/* Map Key / Settings */}
        <button
          type="button"
          onClick={onOpenSettings}
          title={t.mapsConfig}
          className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-medium transition ${
            hasMapsKey
              ? 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
              : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Settings className="w-3.5 h-3.5" />
          <span className="hidden lg:inline">
            {hasMapsKey ? t.mapsKeyActive : t.mapsConfig}
          </span>
        </button>

        {/* Lock Session Button */}
        {onLockApp && (
          <button
            type="button"
            onClick={onLockApp}
            title={t.lockApp}
            className="p-2 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition"
          >
            <Lock className="w-4 h-4" />
          </button>
        )}
      </div>
    </header>
  );
};
