import React, { useState, useEffect, useCallback } from 'react';
import { Header } from './components/Header';
import { InteractiveMap } from './components/InteractiveMap';
import { ChatThread } from './components/ChatThread';
import { ChatInput } from './components/ChatInput';
import { ApiKeyModal } from './components/ApiKeyModal';
import { PasscodeGate } from './components/PasscodeGate';
import { CertificationModal } from './components/CertificationModal';
import {
  ASSISTANT_ROLES,
  PRESET_LOCATIONS,
  ALGERIA_HERITAGE_PLACES,
  PresetLocation,
} from './data/roles';
import {
  ChatMessage,
  PlaceItem,
  RouteInfo,
  AssistantRole,
  ModelId,
  Language,
  WeatherInfo,
} from './types';
import { TRANSLATIONS } from './i18n/translations';
import { safeFetchJson } from './utils/api';
import { Map as MapIcon, MessageSquare, WifiOff } from 'lucide-react';

const CACHED_PLACES_KEY = 'mapchat_algeria_places_v1';
const UNLOCKED_PASSCODE_KEY = 'mapchat_unlocked_passcode';
const LANG_STORAGE_KEY = 'mapchat_lang';
const THEME_STORAGE_KEY = 'mapchat_theme';

function loadInitialPlaces(): PlaceItem[] {
  try {
    const raw = localStorage.getItem(CACHED_PLACES_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as PlaceItem[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        const merged = new window.Map<string, PlaceItem>();
        ALGERIA_HERITAGE_PLACES.forEach((p) => merged.set(p.id, p));
        parsed.forEach((p) => merged.set(p.id, p));
        return Array.from(merged.values());
      }
    }
  } catch {
    // Ignore storage read errors
  }
  return ALGERIA_HERITAGE_PLACES;
}

export default function App() {
  const [lang, setLang] = useState<Language>(() => {
    const saved = localStorage.getItem(LANG_STORAGE_KEY);
    return saved === 'ar' ? 'ar' : 'fr';
  });

  const [isDark, setIsDark] = useState<boolean>(() => {
    return localStorage.getItem(THEME_STORAGE_KEY) === 'dark';
  });

  const [isUnlocked, setIsUnlocked] = useState<boolean>(false);
  const [isCheckingAuth, setIsCheckingAuth] = useState<boolean>(true);
  const [isOffline, setIsOffline] = useState<boolean>(() => !navigator.onLine);

  const [currentRole, setCurrentRole] = useState<AssistantRole>(ASSISTANT_ROLES[0]);
  const [selectedModel, setSelectedModel] = useState<ModelId>('gemini-4-hydrogen');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  // Algeria Map state (Default: Alger)
  const [places, setPlaces] = useState<PlaceItem[]>(loadInitialPlaces);
  const [route, setRoute] = useState<RouteInfo | null>(null);
  const [selectedPlace, setSelectedPlace] = useState<PlaceItem | null>(null);
  const [center, setCenter] = useState<{ lat: number; lng: number }>({
    lat: 36.7538,
    lng: 3.0588,
  });
  const [zoom, setZoom] = useState<number>(12);
  const [activeWilayaId, setActiveWilayaId] = useState<string>('alger');
  const [focusedLocationName, setFocusedLocationName] = useState<string>('Alger');

  // Weather state
  const [weather, setWeather] = useState<WeatherInfo | null>(null);

  // Google Maps API Key & Fallback State
  const [mapsApiKey, setMapsApiKey] = useState<string>('');
  const [mapsFallbackActive, setMapsFallbackActive] = useState<boolean>(false);
  const [isKeyModalOpen, setIsKeyModalOpen] = useState<boolean>(false);
  const [isCertModalOpen, setIsCertModalOpen] = useState<boolean>(false);

  // Mobile Tab
  const [mobileTab, setMobileTab] = useState<'chat' | 'map'>('chat');

  const t = TRANSLATIONS[lang];

  // Sync HTML lang/dir attributes
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    localStorage.setItem(LANG_STORAGE_KEY, lang);
  }, [lang]);

  // Sync Dark Mode class
  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem(THEME_STORAGE_KEY, isDark ? 'dark' : 'light');
  }, [isDark]);

  // Listen to online/offline status
  useEffect(() => {
    const onOnline = () => setIsOffline(false);
    const onOffline = () => setIsOffline(true);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  // Listen to Google Maps runtime auth / quota failure for clean automatic fallback
  useEffect(() => {
    const handleGmpError = () => {
      console.warn('Google Maps quota/auth issue detected; falling back to vector Algeria map.');
      localStorage.removeItem('gmp_api_key');
      setMapsFallbackActive(true);
    };
    window.addEventListener('gmp-quota-exceeded', handleGmpError);
    return () => window.removeEventListener('gmp-quota-exceeded', handleGmpError);
  }, []);

  // Persist places in localStorage for offline resilience
  useEffect(() => {
    try {
      localStorage.setItem(CACHED_PLACES_KEY, JSON.stringify(places.slice(0, 60)));
    } catch {
      // Ignore storage quota errors
    }
  }, [places]);

  // Load config + verify ?passe=1776 or saved passcode on startup
  useEffect(() => {
    async function initApp() {
      try {
        const isValidMapsKey = (k: string) => /^AIza[0-9A-Za-z_-]{20,}$/.test(k.trim());

        // 1. Auto-detect Google Maps Key (env -> localStorage -> server /api/config)
        const rawEnvKey = ((import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string) || '').trim();
        const rawStoredKey = (localStorage.getItem('gmp_api_key') || '').trim();
        const envKey = isValidMapsKey(rawEnvKey) ? rawEnvKey : '';
        const storedKey = isValidMapsKey(rawStoredKey) ? rawStoredKey : '';

        if (rawStoredKey && !storedKey) {
          localStorage.removeItem('gmp_api_key');
        }

        if (envKey) {
          setMapsApiKey(envKey);
        } else if (storedKey) {
          setMapsApiKey(storedKey);
        }

        const configRes = await safeFetchJson<{
          hasGeminiKey: boolean;
          mapsKey: string;
          passcodeRequired: boolean;
        }>('/api/config', undefined, lang);

        if (configRes.ok && configRes.data) {
          if (!envKey && !storedKey && configRes.data.mapsKey && isValidMapsKey(configRes.data.mapsKey)) {
            setMapsApiKey(configRes.data.mapsKey);
          }

          if (!configRes.data.passcodeRequired) {
            setIsUnlocked(true);
            setIsCheckingAuth(false);
            return;
          }
        }

        // 2. Check URL ?passe=1776 or stored session passcode
        const params = new URLSearchParams(window.location.search);
        const queryPasse = params.get('passe');
        const savedPasse = localStorage.getItem(UNLOCKED_PASSCODE_KEY);
        const candidate = queryPasse || savedPasse;

        if (candidate) {
          const verifyRes = await safeFetchJson<{ valid: boolean }>(
            '/api/verify-passcode',
            {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ passcode: candidate }),
            },
            lang
          );
          if (verifyRes.ok && verifyRes.data?.valid) {
            localStorage.setItem(UNLOCKED_PASSCODE_KEY, candidate);
            setIsUnlocked(true);
          }
        }
      } catch (err) {
        console.warn('Startup init warning:', err);
      } finally {
        setIsCheckingAuth(false);
      }
    }

    initApp();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Fetch live weather for active wilaya / center
  useEffect(() => {
    if (!isUnlocked) return;
    const wilaya = PRESET_LOCATIONS.find((w) => w.id === activeWilayaId);
    const cityName = wilaya ? (lang === 'ar' ? wilaya.nameAr : wilaya.name) : focusedLocationName || 'Alger';
    const targetLat = wilaya ? wilaya.lat : center.lat;
    const targetLng = wilaya ? wilaya.lng : center.lng;

    let cancelled = false;
    safeFetchJson<WeatherInfo>(
      `/api/weather?lat=${targetLat}&lng=${targetLng}&city=${encodeURIComponent(cityName)}&lang=${lang}`,
      undefined,
      lang
    )
      .then((res) => {
        if (!cancelled && res.ok && res.data) {
          setWeather(res.data);
        }
      })
      .catch(() => {
        // Ignore transient weather errors
      });

    return () => {
      cancelled = true;
    };
  }, [activeWilayaId, lang, isUnlocked, center.lat, center.lng, focusedLocationName]);

  const handleUnlock = (verifiedPasscode: string) => {
    localStorage.setItem(UNLOCKED_PASSCODE_KEY, verifiedPasscode);
    setIsUnlocked(true);
  };

  const handleSaveApiKey = (newKey: string) => {
    setMapsApiKey(newKey);
    setMapsFallbackActive(false);
    if (newKey) {
      localStorage.setItem('gmp_api_key', newKey);
    } else {
      localStorage.removeItem('gmp_api_key');
    }
  };

  const handleResetChat = () => {
    setMessages([]);
    setPlaces(ALGERIA_HERITAGE_PLACES);
    setRoute(null);
    setSelectedPlace(null);
  };

  const handleSelectWilaya = useCallback(
    (wilaya: PresetLocation) => {
      setSelectedPlace(null);
      setActiveWilayaId(wilaya.id);
      setCenter({ lat: wilaya.lat, lng: wilaya.lng });
      setZoom(wilaya.zoom);
      setFocusedLocationName(lang === 'ar' ? wilaya.nameAr : wilaya.name);
    },
    [lang]
  );

  const handleViewportChange = useCallback(
    (viewport: { lat: number; lng: number; zoom: number }) => {
      setCenter({ lat: viewport.lat, lng: viewport.lng });
      setZoom(viewport.zoom);

      const matchedCity = PRESET_LOCATIONS.find((city) => {
        const dLat = Math.abs(city.lat - viewport.lat);
        const dLng = Math.abs(city.lng - viewport.lng);
        return dLat < 0.15 && dLng < 0.15;
      });
      if (matchedCity) {
        setActiveWilayaId(matchedCity.id);
        setFocusedLocationName(lang === 'ar' ? matchedCity.nameAr : matchedCity.name);
      } else {
        setActiveWilayaId('');
        setFocusedLocationName('');
      }
    },
    [lang]
  );

  const executeChatRequest = async (text: string, baseMessages: ChatMessage[]) => {
    setIsLoading(true);
    try {
      const historyPayload = baseMessages
        .filter((m) => !m.isError)
        .map((m) => ({
          role: m.role,
          text: m.text,
        }));

      const result = await safeFetchJson<{
        text: string;
        places?: Partial<PlaceItem>[];
        route?: RouteInfo | null;
        sources?: { title: string; url: string }[];
        modelUsed?: string;
        grounded?: boolean;
        fallbackUsed?: boolean;
      }>(
        '/api/chat',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            message: text,
            history: historyPayload,
            modelChoice: selectedModel,
            role: currentRole.id,
            lang,
            mapContext: {
              lat: center.lat,
              lng: center.lng,
              zoom,
              cityName: focusedLocationName || 'Algérie',
            },
          }),
        },
        lang
      );

      if (!result.ok || !result.data) {
        throw new Error(result.error || 'Request failed');
      }

      const data = result.data;

      const newPlaces: PlaceItem[] = (data.places || []).map(
        (p: Partial<PlaceItem>, idx: number) => ({
          id: p.id || `place-${Date.now()}-${idx}`,
          name: p.name || 'Lieu',
          nameAr: p.nameAr,
          lat: Number(p.lat),
          lng: Number(p.lng),
          address: p.address || '',
          addressAr: p.addressAr,
          category: p.category || 'sight',
          rating: p.rating ? Number(p.rating) : undefined,
          reviewCount: p.reviewCount ? Number(p.reviewCount) : undefined,
          priceLevel: p.priceLevel,
          hours: p.hours,
          hoursAr: p.hoursAr,
          highlight: p.highlight,
          highlightAr: p.highlightAr,
          mapsUrl: p.mapsUrl,
          website: p.website,
          isUnesco: p.isUnesco,
        })
      );

      if (newPlaces.length > 0) {
        setPlaces((prev) => {
          const map = new window.Map<string, PlaceItem>();
          prev.forEach((p) => map.set(`${p.name}-${p.lat.toFixed(3)}`, p));
          newPlaces.forEach((p) => map.set(`${p.name}-${p.lat.toFixed(3)}`, p));
          return Array.from(map.values());
        });

        setCenter({ lat: newPlaces[0].lat, lng: newPlaces[0].lng });
        setSelectedPlace(newPlaces[0]);
      }

      if (data.route) {
        setRoute(data.route);
      }

      const assistantMsg: ChatMessage = {
        id: `model-${Date.now()}`,
        role: 'model',
        text: data.text || '',
        timestamp: Date.now(),
        modelUsed: data.modelUsed || selectedModel,
        places: newPlaces,
        route: data.route || undefined,
        sources: data.sources || [],
        grounded: Boolean(data.grounded),
        fallbackUsed: Boolean(data.fallbackUsed),
      };

      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err: unknown) {
      console.error('Chat error:', err);
      const errMsg = err instanceof Error ? err.message : 'Erreur de connexion';
      const errorMsg: ChatMessage = {
        id: `error-${Date.now()}`,
        role: 'model',
        text:
          lang === 'ar'
            ? `تعذر الاتصال بخدمة جيميناي أو الخرائط: ${errMsg}. يمكنك إعادة المحاولة مباشرة أدناه.`
            : `Impossible de finaliser la requête avec Gemini / Maps : ${errMsg}.`,
        timestamp: Date.now(),
        isError: true,
        grounded: false,
        originalQuery: text,
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendMessage = async (text: string) => {
    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      text,
      timestamp: Date.now(),
    };

    const nextMessages = [...messages, userMessage];
    setMessages(nextMessages);
    await executeChatRequest(text, messages);
  };

  const handleRetryMessage = async (failedMessage: ChatMessage) => {
    if (!failedMessage.originalQuery || isLoading) return;
    const filtered = messages.filter((m) => m.id !== failedMessage.id);
    setMessages(filtered);
    await executeChatRequest(failedMessage.originalQuery, filtered);
  };

  const handleFocusPlace = (place: PlaceItem) => {
    setSelectedPlace(place);
    setCenter({ lat: place.lat, lng: place.lng });
    setZoom(15);
    setMobileTab('map');
  };

  const handleAskAboutPlace = (place: PlaceItem) => {
    setMobileTab('chat');
    const name = lang === 'ar' && place.nameAr ? place.nameAr : place.name;
    const address = lang === 'ar' && place.addressAr ? place.addressAr : place.address;
    const prompt =
      lang === 'ar'
        ? `أخبرني المزيد عن ${name} (${address}). ما هي أبرز مميزاته، أفضل وقت للزيارة، ونصائح عملية؟`
        : `Parle-moi en détail de ${name} (${address}). Quelles sont ses particularités, les meilleurs horaires de visite et tes conseils pratiques ?`;
    handleSendMessage(prompt);
  };

  const handleMapClickLocation = (coords: { lat: number; lng: number }) => {
    setMobileTab('chat');
    const prompt =
      lang === 'ar'
        ? `ما هي أبرز المعالم السياحية والمطاعم والمقاهي القريبة من الإحداثيات ${coords.lat.toFixed(4)}, ${coords.lng.toFixed(4)}؟`
        : `Quels sont les points d'intérêt, monuments ou bonnes adresses proches des coordonnées ${coords.lat.toFixed(4)}, ${coords.lng.toFixed(4)} ?`;
    handleSendMessage(prompt);
  };

  if (isCheckingAuth) {
    return (
      <div className="h-screen w-screen bg-slate-950 flex items-center justify-center text-emerald-400 text-xs font-mono">
        MAPCHAT ALGÉRIE • NETSECUREPRO.CA...
      </div>
    );
  }

  if (!isUnlocked) {
    return (
      <PasscodeGate
        lang={lang}
        onToggleLang={() => setLang((prev) => (prev === 'fr' ? 'ar' : 'fr'))}
        onUnlock={handleUnlock}
      />
    );
  }

  return (
    <div
      dir={lang === 'ar' ? 'rtl' : 'ltr'}
      className="h-screen w-screen overflow-hidden flex flex-col bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 antialiased"
    >
      <Header
        currentRole={currentRole}
        onSelectRole={setCurrentRole}
        selectedModel={selectedModel}
        onSelectModel={setSelectedModel}
        onResetChat={handleResetChat}
        onOpenSettings={() => setIsKeyModalOpen(true)}
        onOpenCertification={() => setIsCertModalOpen(true)}
        hasMapsKey={Boolean(mapsApiKey)}
        mapsFallbackActive={mapsFallbackActive}
        lang={lang}
        onToggleLang={() => setLang((prev) => (prev === 'fr' ? 'ar' : 'fr'))}
        isDark={isDark}
        onToggleDark={() => setIsDark((prev) => !prev)}
        weather={weather}
      />

      {isOffline && (
        <div className="bg-amber-50 dark:bg-amber-950/70 border-b border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200 px-4 py-1.5 text-xs flex items-center justify-center gap-2 shrink-0">
          <WifiOff className="w-3.5 h-3.5 shrink-0" />
          <span>{t.offlineBanner}</span>
        </div>
      )}

      {/* Mobile Tab Bar */}
      <div className="md:hidden flex border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 shrink-0">
        <button
          type="button"
          onClick={() => setMobileTab('chat')}
          className={`flex-1 py-2.5 text-xs font-semibold flex items-center justify-center gap-1.5 transition ${
            mobileTab === 'chat'
              ? 'bg-white dark:bg-slate-950 text-emerald-600 dark:text-emerald-400 border-b-2 border-emerald-600'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
          }`}
        >
          <MessageSquare className="w-4 h-4" />
          <span>
            {t.chatbotTab} ({messages.length})
          </span>
        </button>
        <button
          type="button"
          onClick={() => setMobileTab('map')}
          className={`flex-1 py-2.5 text-xs font-semibold flex items-center justify-center gap-1.5 transition ${
            mobileTab === 'map'
              ? 'bg-white dark:bg-slate-950 text-emerald-600 dark:text-emerald-400 border-b-2 border-emerald-600'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
          }`}
        >
          <MapIcon className="w-4 h-4" />
          <span>
            {t.mapTab} ({places.length})
          </span>
        </button>
      </div>

      {/* Main Split Workspace */}
      <main className="flex-1 flex overflow-hidden">
        <section
          className={`w-full md:w-[420px] lg:w-[480px] xl:w-[520px] shrink-0 flex flex-col border-e border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 h-full ${
            mobileTab === 'chat' ? 'flex' : 'hidden md:flex'
          }`}
        >
          <ChatThread
            messages={messages}
            isLoading={isLoading}
            currentRole={currentRole}
            selectedPlace={selectedPlace}
            lang={lang}
            onFocusPlace={handleFocusPlace}
            onSelectPrompt={handleSendMessage}
            onAskFollowUp={handleAskAboutPlace}
            onRetryMessage={handleRetryMessage}
          />

          <ChatInput
            onSendMessage={handleSendMessage}
            isLoading={isLoading}
            currentRole={currentRole}
            mapCenter={center}
            zoom={zoom}
            focusedLocationName={focusedLocationName}
            onClearLocationContext={() => setFocusedLocationName('')}
            lang={lang}
          />
        </section>

        <section
          className={`flex-1 h-full relative ${
            mobileTab === 'map' ? 'flex' : 'hidden md:flex'
          }`}
        >
          <InteractiveMap
            apiKey={mapsApiKey}
            forceFallback={mapsFallbackActive}
            places={places}
            route={route}
            selectedPlace={selectedPlace}
            onSelectPlace={setSelectedPlace}
            onMapClickLocation={handleMapClickLocation}
            onAskAboutPlace={handleAskAboutPlace}
            center={center}
            zoom={zoom}
            onViewportChange={handleViewportChange}
            onSelectWilaya={handleSelectWilaya}
            onOpenKeySettings={() => setIsKeyModalOpen(true)}
            lang={lang}
            isDark={isDark}
            activeWilayaId={activeWilayaId}
          />
        </section>
      </main>

      <ApiKeyModal
        isOpen={isKeyModalOpen}
        onClose={() => setIsKeyModalOpen(false)}
        currentKey={mapsApiKey}
        onSaveKey={handleSaveApiKey}
        lang={lang}
      />

      <CertificationModal
        isOpen={isCertModalOpen}
        onClose={() => setIsCertModalOpen(false)}
        lang={lang}
      />
    </div>
  );
}
