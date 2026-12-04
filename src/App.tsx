import React, { useState, useEffect, useCallback, useRef } from 'react';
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
  ALGERIA_FEATURED_PLACES,
  PresetLocation,
} from './data/roles';
import {
  ChatMessage,
  PlaceItem,
  RouteInfo,
  AssistantRole,
  ModelId,
  CameraCommand,
} from './types';
import { TRANSLATIONS, SupportedLanguage } from './i18n/translations';
import { Map as MapIcon, MessageSquare } from 'lucide-react';

export default function App() {
  const [language, setLanguage] = useState<SupportedLanguage>(() => {
    const saved = localStorage.getItem('app_lang');
    return saved === 'ar' || saved === 'fr' ? saved : 'fr';
  });
  const t = TRANSLATIONS[language];

  const handleToggleLanguage = (newLang: SupportedLanguage) => {
    setLanguage(newLang);
    localStorage.setItem('app_lang', newLang);
  };

  const [isUnlocked, setIsUnlocked] = useState<boolean>(() => {
    return sessionStorage.getItem('nsp_unlocked') === 'true';
  });

  const verifyPasscode = useCallback(async (code: string): Promise<boolean> => {
    try {
      const res = await fetch('/api/verify-passcode', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode: code }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.valid) {
          sessionStorage.setItem('nsp_unlocked', 'true');
          setIsUnlocked(true);
          return true;
        }
      }
      return false;
    } catch {
      return false;
    }
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const urlPasse = params.get('passe');
    if (urlPasse) {
      verifyPasscode(urlPasse).then((ok) => {
        if (ok) {
          params.delete('passe');
          const cleanUrl = params.toString()
            ? `${window.location.pathname}?${params.toString()}`
            : window.location.pathname;
          window.history.replaceState({}, '', cleanUrl);
        }
      });
    }
  }, [verifyPasscode]);

  const handleLockApp = () => {
    sessionStorage.removeItem('nsp_unlocked');
    setIsUnlocked(false);
  };

  const [currentRole, setCurrentRole] = useState<AssistantRole>(ASSISTANT_ROLES[0]);
  const [selectedModel, setSelectedModel] = useState<ModelId>('gemini-4-hydrogen');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  // Map state - Default to Algeria (Algiers) and featured landmarks
  const [places, setPlaces] = useState<PlaceItem[]>(ALGERIA_FEATURED_PLACES);
  const [route, setRoute] = useState<RouteInfo | null>(null);
  const [selectedPlace, setSelectedPlace] = useState<PlaceItem | null>(ALGERIA_FEATURED_PLACES[0]);
  const [center, setCenter] = useState<{ lat: number; lng: number }>({
    lat: 36.7538,
    lng: 3.0588,
  });
  const [zoom, setZoom] = useState<number>(12);
  const [focusedLocationName, setFocusedLocationName] = useState<string>('Alger (Algiers)');

  const cameraSeqRef = useRef<number>(1);
  const [cameraCommand, setCameraCommand] = useState<CameraCommand>({
    lat: 36.7538,
    lng: 3.0588,
    zoom: 12,
    seq: 1,
  });

  const issueCameraCommand = useCallback(
    (lat: number, lng: number, targetZoom: number, bounds?: Array<{ lat: number; lng: number }>) => {
      cameraSeqRef.current += 1;
      setCenter({ lat, lng });
      setZoom(targetZoom);
      setCameraCommand({
        lat,
        lng,
        zoom: targetZoom,
        bounds,
        seq: cameraSeqRef.current,
      });
    },
    []
  );

  // Google Maps API Key validation and runtime error handling
  const isValidMapsKey = (k: string) =>
    typeof k === 'string' && k.trim().startsWith('AIza') && k.trim().length >= 25;

  const [mapsApiKey, setMapsApiKey] = useState<string>('');
  const [keySource, setKeySource] = useState<'env' | 'local' | 'none'>('none');
  const [hasKeyError, setHasKeyError] = useState<boolean>(false);
  const [keyErrorReason, setKeyErrorReason] = useState<'quota' | 'invalid' | null>(null);
  const [isKeyModalOpen, setIsKeyModalOpen] = useState<boolean>(false);
  const [isCertModalOpen, setIsCertModalOpen] = useState<boolean>(false);

  // Mobile View Tab ('chat' | 'map')
  const [mobileTab, setMobileTab] = useState<'chat' | 'map'>('chat');

  // Intercept Google Maps authentication or quota failure to gracefully fallback without unhandled script error
  useEffect(() => {
    const handleAuthFail = (e: Event) => {
      const detail = (e as CustomEvent)?.detail;
      const isQuota = detail?.reason === 'quota_exceeded';
      console.warn('Google Maps authentication/quota failure intercepted. Switching to simulated map:', detail);
      setHasKeyError(true);
      setKeyErrorReason(isQuota ? 'quota' : 'invalid');
      setMapsApiKey('');
      setKeySource('none');
      localStorage.removeItem('gmp_api_key');
    };
    window.addEventListener('gmp-auth-failure', handleAuthFail);
    return () => {
      window.removeEventListener('gmp-auth-failure', handleAuthFail);
    };
  }, []);

  const loadMapsConfig = useCallback(async () => {
    try {
      // 1. Automatically use Vite build/dev injected key (VITE_GOOGLE_MAPS_API_KEY or GOOGLE_MAPS_API_KEY)
      const envKey = (import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string) || '';
      if (envKey && isValidMapsKey(envKey)) {
        setMapsApiKey(envKey.trim());
        setKeySource('env');
        setHasKeyError(false);
        setKeyErrorReason(null);
        return;
      }

      // 2. Automatically use Google AI Studio server-injected key via /api/config (process.env.GOOGLE_MAPS_API_KEY)
      const res = await fetch('/api/config');
      if (res.ok) {
        const data = await res.json();
        if (data.mapsKey && isValidMapsKey(data.mapsKey)) {
          setMapsApiKey(data.mapsKey.trim());
          setKeySource('env');
          setHasKeyError(false);
          setKeyErrorReason(null);
          return;
        }
      }

      // 3. Fallback to user-entered client storage key if no env key is provisioned
      const storedKey = localStorage.getItem('gmp_api_key');
      if (storedKey && isValidMapsKey(storedKey)) {
        setMapsApiKey(storedKey.trim());
        setKeySource('local');
        setHasKeyError(false);
        setKeyErrorReason(null);
        return;
      }

      setMapsApiKey('');
      setKeySource('none');
    } catch (err) {
      console.warn('Failed to load map key configuration:', err);
    }
  }, []);

  // Load server & environment config on startup
  useEffect(() => {
    loadMapsConfig();
  }, [loadMapsConfig]);

  const handleSaveApiKey = (newKey: string) => {
    setHasKeyError(false);
    setKeyErrorReason(null);
    const clean = newKey.trim();
    if (clean && isValidMapsKey(clean)) {
      setMapsApiKey(clean);
      setKeySource('local');
      localStorage.setItem('gmp_api_key', clean);
    } else {
      localStorage.removeItem('gmp_api_key');
      loadMapsConfig();
    }
  };

  const handleSelectRole = (role: AssistantRole) => {
    setCurrentRole(role);
  };

  const handleResetChat = () => {
    setMessages([]);
    setPlaces([]);
    setRoute(null);
    setSelectedPlace(null);
  };

  // Viewport change callback from map (manual drag/zoom only — does not re-issue cameraCommand)
  const handleViewportChange = useCallback(
    (viewport: { lat: number; lng: number; zoom: number }) => {
      setCenter({ lat: viewport.lat, lng: viewport.lng });
      setZoom(viewport.zoom);

      const matchedCity = PRESET_LOCATIONS.find((city) => {
        const dLat = Math.abs(city.lat - viewport.lat);
        const dLng = Math.abs(city.lng - viewport.lng);
        return dLat < 0.1 && dLng < 0.1;
      });
      if (matchedCity) {
        setFocusedLocationName(language === 'ar' ? matchedCity.nameAr : matchedCity.name);
      } else {
        setFocusedLocationName('');
      }
    },
    [language]
  );

  // Send message to backend
  const handleSendMessage = async (text: string) => {
    const userMsgId = `user-${Date.now()}`;
    const userMessage: ChatMessage = {
      id: userMsgId,
      role: 'user',
      text,
      timestamp: Date.now(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setIsLoading(true);

    try {
      // Build history for multi-turn chat
      const historyPayload = messages.map((m) => ({
        role: m.role,
        text: m.text,
      }));

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          history: historyPayload,
          modelChoice: selectedModel,
          role: currentRole.id,
          language,
          mapContext: {
            lat: center.lat,
            lng: center.lng,
            zoom,
            cityName: focusedLocationName,
          },
        }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({ error: 'Request failed' }));
        const friendlyMsg = errData.error || `Server responded with status ${res.status}`;
        const errorMsg: ChatMessage = {
          id: `error-${Date.now()}`,
          role: 'model',
          text: friendlyMsg,
          timestamp: Date.now(),
          isError: true,
        };
        setMessages((prev) => [...prev, errorMsg]);
        return;
      }

      const data = await res.json();

      // Process places (filtering valid numeric coordinates)
      const newPlaces: PlaceItem[] = (data.places || [])
        .map((p: Partial<PlaceItem>, idx: number) => ({
          id: p.id || `place-${Date.now()}-${idx}`,
          name: p.name || 'Location',
          lat: Number(p.lat),
          lng: Number(p.lng),
          address: p.address || '',
          category: p.category || 'sight',
          rating: p.rating ? Number(p.rating) : undefined,
          reviewCount: p.reviewCount ? Number(p.reviewCount) : undefined,
          priceLevel: p.priceLevel,
          hours: p.hours,
          highlight: p.highlight,
          mapsUrl: p.mapsUrl,
          website: p.website,
        }))
        .filter((p: PlaceItem) => Number.isFinite(p.lat) && Number.isFinite(p.lng));

      // Deduplicate places with existing ones and synchronize map camera
      if (newPlaces.length > 0) {
        setPlaces((prev) => {
          const map = new Map<string, PlaceItem>();
          prev.forEach((p) => map.set(`${p.name}-${p.lat.toFixed(3)}`, p));
          newPlaces.forEach((p) => map.set(`${p.name}-${p.lat.toFixed(3)}`, p));
          return Array.from(map.values());
        });

        setSelectedPlace(newPlaces[0]);
        setFocusedLocationName(newPlaces[0].name);
        issueCameraCommand(
          newPlaces[0].lat,
          newPlaces[0].lng,
          15,
          newPlaces.length > 1
            ? newPlaces.map((p) => ({ lat: p.lat, lng: p.lng }))
            : undefined
        );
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
        coreAttestation: data.coreAttestation || undefined,
        places: newPlaces,
        route: data.route || undefined,
        sources: data.sources || [],
      };

      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err: unknown) {
      const errMsg = err instanceof Error ? err.message : 'Failed to retrieve response';
      const errorMsg: ChatMessage = {
        id: `error-${Date.now()}`,
        role: 'model',
        text:
          language === 'ar'
            ? `عذراً، حدث خطأ أثناء الاتصال بخدمة الذكاء المكاني: ${errMsg}. يرجى المحاولة مرة أخرى.`
            : `Désolé, une erreur est survenue lors de la connexion aux services d'intelligence spatiale : ${errMsg}. Veuillez réessayer.`,
        timestamp: Date.now(),
        isError: true,
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectPlaceFromMap = useCallback(
    (place: PlaceItem | null) => {
      setSelectedPlace(place);
      if (place) {
        const displayName = language === 'ar' && place.nameAr ? place.nameAr : place.name;
        setFocusedLocationName(displayName);
        issueCameraCommand(place.lat, place.lng, Math.max(zoom, 15));
      }
    },
    [issueCameraCommand, language, zoom]
  );

  const handleFocusPlace = (place: PlaceItem) => {
    setSelectedPlace(place);
    const displayName = language === 'ar' && place.nameAr ? place.nameAr : place.name;
    setFocusedLocationName(displayName);
    issueCameraCommand(place.lat, place.lng, 16);
    // On mobile, switch to map view
    setMobileTab('map');
  };

  const handleSelectPresetCity = useCallback(
    (loc: PresetLocation) => {
      setSelectedPlace(null);
      setFocusedLocationName(language === 'ar' ? loc.nameAr : loc.name);
      issueCameraCommand(loc.lat, loc.lng, loc.zoom);
    },
    [issueCameraCommand, language]
  );

  const handleLocateCoords = useCallback(
    (coords: { lat: number; lng: number }) => {
      setSelectedPlace(null);
      setFocusedLocationName('');
      issueCameraCommand(coords.lat, coords.lng, 14);
    },
    [issueCameraCommand]
  );

  const handleAskAboutPlace = (place: PlaceItem) => {
    setMobileTab('chat');
    const displayName = language === 'ar' && place.nameAr ? place.nameAr : place.name;
    const displayAddress = language === 'ar' && place.addressAr ? place.addressAr : place.address;
    const prompt =
      language === 'ar'
        ? `أخبرني أكثر عن ${displayName} في ${displayAddress}. ما الذي يميز هذا المكان، ما هي أفضل أوقات الزيارة ونصائح عملية؟`
        : `Parlez-moi plus en détail de ${displayName} à ${displayAddress}. Quelle est son histoire, le meilleur moment pour visiter et vos conseils pratiques ?`;
    handleSendMessage(prompt);
  };

  const handleLoadAlgeriaPlaces = () => {
    setPlaces(ALGERIA_FEATURED_PLACES);
    setSelectedPlace(ALGERIA_FEATURED_PLACES[0]);
    setFocusedLocationName(language === 'ar' ? 'الجزائر العاصمة' : 'Alger (Algiers)');
    issueCameraCommand(36.7538, 3.0588, 12);
  };

  const handleMapClickLocation = (coords: { lat: number; lng: number }) => {
    setMobileTab('chat');
    const prompt =
      language === 'ar'
        ? `ما هي أبرز المعالم السياحية، المطاعم أو الأماكن المهمة بالقرب من الإحداثيات ${coords.lat.toFixed(
            4
          )}، ${coords.lng.toFixed(4)}؟`
        : `Quels sont les points d'intérêt majeurs, monuments ou adresses recommandées près des coordonnées ${coords.lat.toFixed(
            4
          )}, ${coords.lng.toFixed(4)} ?`;
    handleSendMessage(prompt);
  };

  if (!isUnlocked) {
    return (
      <PasscodeGate
        onUnlock={verifyPasscode}
        language={language}
        onToggleLanguage={handleToggleLanguage}
        t={t}
      />
    );
  }

  return (
    <div
      dir={language === 'ar' ? 'rtl' : 'ltr'}
      className="h-screen w-screen overflow-hidden flex flex-col bg-white text-slate-900 antialiased"
    >
      {/* Top Application Header */}
      <Header
        currentRole={currentRole}
        onSelectRole={handleSelectRole}
        selectedModel={selectedModel}
        onSelectModel={setSelectedModel}
        onResetChat={handleResetChat}
        onOpenSettings={() => setIsKeyModalOpen(true)}
        hasMapsKey={Boolean(mapsApiKey) && !hasKeyError}
        onJumpToAlgeria={handleLoadAlgeriaPlaces}
        language={language}
        onToggleLanguage={handleToggleLanguage}
        t={t}
        onLockApp={handleLockApp}
        onOpenCertification={() => setIsCertModalOpen(true)}
      />

      {/* Mobile View Toggle Bar */}
      <div className="md:hidden flex border-b border-slate-200 bg-slate-50 shrink-0">
        <button
          onClick={() => setMobileTab('chat')}
          className={`flex-1 py-2.5 text-xs font-semibold flex items-center justify-center gap-1.5 transition ${
            mobileTab === 'chat'
              ? 'bg-white text-blue-600 border-b-2 border-blue-600'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <MessageSquare className="w-4 h-4" />
          <span>
            {t.mobileChatTab} ({messages.length})
          </span>
        </button>
        <button
          onClick={() => setMobileTab('map')}
          className={`flex-1 py-2.5 text-xs font-semibold flex items-center justify-center gap-1.5 transition ${
            mobileTab === 'map'
              ? 'bg-white text-blue-600 border-b-2 border-blue-600'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <MapIcon className="w-4 h-4" />
          <span>
            {t.mobileMapTab} ({places.length})
          </span>
        </button>
      </div>

      {/* Main Split Layout */}
      <main className="flex-1 flex overflow-hidden">
        {/* Left: Chatbot Thread & Input Column */}
        <section
          className={`w-full md:w-[420px] lg:w-[480px] xl:w-[520px] shrink-0 flex flex-col border-r border-slate-200 bg-white h-full ${
            mobileTab === 'chat' ? 'flex' : 'hidden md:flex'
          }`}
        >
          <ChatThread
            messages={messages}
            isLoading={isLoading}
            currentRole={currentRole}
            selectedPlace={selectedPlace}
            onFocusPlace={handleFocusPlace}
            onSelectPrompt={handleSendMessage}
            onAskFollowUp={handleAskAboutPlace}
            language={language}
            t={t}
          />

          <ChatInput
            onSendMessage={handleSendMessage}
            isLoading={isLoading}
            currentRole={currentRole}
            mapCenter={center}
            zoom={zoom}
            focusedLocationName={focusedLocationName}
            onClearLocationContext={() => setFocusedLocationName('')}
            language={language}
            t={t}
          />
        </section>

        {/* Right: Interactive Map Canvas Column */}
        <section
          className={`flex-1 h-full relative ${
            mobileTab === 'map' ? 'flex' : 'hidden md:flex'
          }`}
        >
          <InteractiveMap
            apiKey={mapsApiKey}
            places={places}
            route={route}
            selectedPlace={selectedPlace}
            onSelectPlace={handleSelectPlaceFromMap}
            onMapClickLocation={handleMapClickLocation}
            onAskAboutPlace={handleAskAboutPlace}
            center={center}
            zoom={zoom}
            cameraCommand={cameraCommand}
            onSelectPresetCity={handleSelectPresetCity}
            onLocateCoords={handleLocateCoords}
            onViewportChange={handleViewportChange}
            onOpenKeySettings={() => setIsKeyModalOpen(true)}
            onLoadAlgeriaPlaces={handleLoadAlgeriaPlaces}
            language={language}
            t={t}
            hasKeyError={hasKeyError}
            keyErrorReason={keyErrorReason}
          />
        </section>
      </main>

      {/* API Key Modal */}
      <ApiKeyModal
        isOpen={isKeyModalOpen}
        onClose={() => setIsKeyModalOpen(false)}
        currentKey={mapsApiKey}
        keySource={keySource}
        onSaveKey={handleSaveApiKey}
        language={language}
        t={t}
      />

      {/* Certification & Documentation Modal */}
      <CertificationModal
        isOpen={isCertModalOpen}
        onClose={() => setIsCertModalOpen(false)}
        language={language}
      />
    </div>
  );
}
