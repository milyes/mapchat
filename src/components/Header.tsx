import React, { useState, useRef, useEffect } from 'react';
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
  ShieldCheck,
  Sun,
  Moon,
  CloudSun,
  Languages,
} from 'lucide-react';
import { ASSISTANT_ROLES } from '../data/roles';
import { AssistantRole, ModelId, Language, WeatherInfo } from '../types';
import { TRANSLATIONS } from '../i18n/translations';

interface HeaderProps {
  currentRole: AssistantRole;
  onSelectRole: (role: AssistantRole) => void;
  selectedModel: ModelId;
  onSelectModel: (model: ModelId) => void;
  onResetChat: () => void;
  onOpenSettings: () => void;
  onOpenCertification: () => void;
  hasMapsKey: boolean;
  mapsFallbackActive: boolean;
  lang: Language;
  onToggleLang: () => void;
  isDark: boolean;
  onToggleDark: () => void;
  weather: WeatherInfo | null;
}

const roleIcons: Record<string, React.ReactNode> = {
  Compass: <Compass className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />,
  CalendarCheck: <CalendarCheck className="w-4 h-4 text-sky-600 dark:text-sky-400" />,
  Navigation: <Navigation className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />,
  UtensilsCrossed: <UtensilsCrossed className="w-4 h-4 text-amber-600 dark:text-amber-400" />,
};

export const Header: React.FC<HeaderProps> = ({
  currentRole,
  onSelectRole,
  selectedModel,
  onSelectModel,
  onResetChat,
  onOpenSettings,
  onOpenCertification,
  hasMapsKey,
  mapsFallbackActive,
  lang,
  onToggleLang,
  isDark,
  onToggleDark,
  weather,
}) => {
  const [openMenu, setOpenMenu] = useState<'role' | 'model' | null>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const t = TRANSLATIONS[lang];

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const currentRoleName = lang === 'ar' ? currentRole.nameAr : currentRole.name;

  return (
    <header
      ref={headerRef}
      className="h-16 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm px-3 sm:px-4 flex items-center justify-between gap-2 shrink-0 z-30"
    >
      {/* Brand & Live Weather */}
      <div className="flex items-center gap-2.5 min-w-0">
        <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-sm shrink-0">
          <MapPin className="w-5 h-5" />
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h1 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white tracking-tight truncate">
              {t.appTitle}
            </h1>
            {weather && (
              <div
                title={`${weather.city}: ${weather.condition} (${weather.windSpeed} km/h)`}
                className="hidden md:inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[11px] font-medium bg-sky-50 dark:bg-sky-950/60 text-sky-800 dark:text-sky-300 border border-sky-200 dark:border-sky-800/70 shrink-0"
              >
                <CloudSun className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                <span>{weather.city}</span>
                <span className="font-bold">{weather.temperature}°C</span>
              </div>
            )}
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 hidden xl:block truncate">
            {t.appSubtitle}
          </p>
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
        {/* Role Selector */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setOpenMenu(openMenu === 'role' ? null : 'role')}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 bg-slate-50/70 dark:bg-slate-800/80 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200 transition"
          >
            {roleIcons[currentRole.iconName] || <Bot className="w-4 h-4" />}
            <span className="hidden lg:inline max-w-[150px] truncate">{currentRoleName}</span>
            <span className="lg:hidden">{t.roleLabel.split(' ')[0]}</span>
          </button>

          {openMenu === 'role' && (
            <div
              className={`absolute ${
                lang === 'ar' ? 'left-0' : 'right-0'
              } mt-1.5 w-72 p-2 bg-white dark:bg-slate-900 rounded-xl shadow-xl border border-slate-200 dark:border-slate-700 z-40`}
            >
              <div className="px-2 py-1 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                {t.roleLabel}
              </div>
              {ASSISTANT_ROLES.map((role) => (
                <button
                  key={role.id}
                  type="button"
                  onClick={() => {
                    onSelectRole(role);
                    setOpenMenu(null);
                  }}
                  className={`w-full ${
                    lang === 'ar' ? 'text-right' : 'text-left'
                  } px-2.5 py-2 rounded-lg text-xs flex items-start gap-2.5 transition ${
                    currentRole.id === role.id
                      ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-900 dark:text-emerald-200 font-medium'
                      : 'text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  <div className="mt-0.5 shrink-0">{roleIcons[role.iconName]}</div>
                  <div>
                    <div className="font-semibold text-slate-900 dark:text-white">
                      {lang === 'ar' ? role.nameAr : role.name}
                    </div>
                    <div className="text-slate-500 dark:text-slate-400 text-[11px] leading-tight line-clamp-2 mt-0.5">
                      {lang === 'ar' ? role.descriptionAr : role.description}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Model Selector */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setOpenMenu(openMenu === 'model' ? null : 'model')}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 bg-white dark:bg-slate-800/80 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200 transition"
          >
            {selectedModel === 'gemini-3.1-flash-lite' ? (
              <Zap className="w-3.5 h-3.5 text-amber-500" />
            ) : (
              <Sparkles className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            )}
            <span className="hidden xl:inline font-mono text-[11px]">{selectedModel}</span>
          </button>

          {openMenu === 'model' && (
            <div
              className={`absolute ${
                lang === 'ar' ? 'left-0' : 'right-0'
              } mt-1.5 w-64 p-2 bg-white dark:bg-slate-900 rounded-xl shadow-xl border border-slate-200 dark:border-slate-700 z-40`}
            >
              <div className="px-2 py-1 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                {t.modelLabel}
              </div>
              <button
                type="button"
                onClick={() => {
                  onSelectModel('gemini-4-hydrogen');
                  setOpenMenu(null);
                }}
                className={`w-full ${
                  lang === 'ar' ? 'text-right' : 'text-left'
                } px-2.5 py-2 rounded-lg text-xs flex items-start gap-2 transition ${
                  selectedModel === 'gemini-4-hydrogen'
                    ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-900 dark:text-emerald-200 font-medium'
                    : 'text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                <Sparkles className="w-4 h-4 text-emerald-600 dark:text-emerald-400 mt-0.5 shrink-0" />
                <div>
                  <div className="font-mono font-semibold text-slate-900 dark:text-white">
                    gemini-4-hydrogen
                  </div>
                  <div className="text-slate-500 dark:text-slate-400 text-[11px]">
                    {t.models.hydrogenDesc}
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  onSelectModel('gemini-3.1-flash-lite');
                  setOpenMenu(null);
                }}
                className={`w-full ${
                  lang === 'ar' ? 'text-right' : 'text-left'
                } px-2.5 py-2 rounded-lg text-xs flex items-start gap-2 transition ${
                  selectedModel === 'gemini-3.1-flash-lite'
                    ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-900 dark:text-emerald-200 font-medium'
                    : 'text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                <Zap className="w-4 h-4 text-amber-500 mt-0.5 shrink-0" />
                <div>
                  <div className="font-mono font-semibold text-slate-900 dark:text-white">
                    gemini-3.1-flash-lite
                  </div>
                  <div className="text-slate-500 dark:text-slate-400 text-[11px]">
                    {t.models.liteDesc}
                  </div>
                </div>
              </button>
            </div>
          )}
        </div>

        {/* Language Toggle FR / عربي */}
        <button
          type="button"
          onClick={onToggleLang}
          title={lang === 'fr' ? 'Passer en Arabe (RTL)' : 'التبديل إلى الفرنسية'}
          className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 transition"
        >
          <Languages className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
          <span>{lang === 'fr' ? 'FR | عربي' : 'عربي | FR'}</span>
        </button>

        {/* Dark / Light Mode Toggle */}
        <button
          type="button"
          onClick={onToggleDark}
          title={isDark ? t.lightMode : t.darkMode}
          className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-amber-400 hover:bg-slate-100 dark:hover:bg-slate-700 transition"
        >
          {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>

        {/* Official Certification Modal Button */}
        <button
          type="button"
          onClick={onOpenCertification}
          title="LICENSE NETSECUREPRO.CA • ZOUBIROU-IA-2025"
          className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-emerald-200 dark:border-emerald-800 bg-emerald-50/80 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 text-[11px] font-bold transition"
        >
          <ShieldCheck className="w-3.5 h-3.5" />
          <span className="hidden 2xl:inline">{t.certificationBadge}</span>
        </button>

        {/* Clear Conversation */}
        <button
          type="button"
          onClick={onResetChat}
          title={t.clearChat}
          className="p-2 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition"
        >
          <RotateCcw className="w-4 h-4" />
        </button>

        {/* Maps Config */}
        <button
          type="button"
          onClick={onOpenSettings}
          title={t.mapsConfig}
          className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-medium transition ${
            hasMapsKey && !mapsFallbackActive
              ? 'border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100'
              : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
          }`}
        >
          <Settings className="w-3.5 h-3.5" />
          <span className="hidden md:inline">
            {hasMapsKey && !mapsFallbackActive ? t.mapsActive : t.mapsConfig}
          </span>
        </button>
      </div>
    </header>
  );
};
