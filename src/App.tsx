import React, { useState, useEffect, useCallback } from 'react';
import { Header } from './components/Header';
import { InteractiveMap } from './components/InteractiveMap';
import { ChatThread } from './components/ChatThread';
import { ChatInput } from './components/ChatInput';
import { ApiKeyModal } from './components/ApiKeyModal';
import { PasscodeGate } from './components/PasscodeGate';
import { CertificationModal } from './components/CertificationModal';
import { ASSISTANT_ROLES, PRESET_LOCATIONS, ALGERIA_FEATURED_PLACES } from './data/roles';
import { ChatMessage, PlaceItem, RouteInfo, AssistantRole, ModelId } from './types';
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

  // Google Maps API Key validation and runtime error handling
  const isValidMapsKey = (k: string) =>
    typeof k === 'string' && k.trim().startsWith('AIza') && k.trim().length >= 25;

  const [mapsApiKey, setMapsApiKey] = useState<string>('');
  const [hasKeyError, setHasKeyError] = useState<boolean>(false);
  const [isKeyModalOpen, setIsKeyModalOpen] = useState<boolean>(false);
  const [isCertModalOpen, setIsCertModalOpen] = useState<boolean>(false);

  // Mobile View Tab ('chat' | 'map')
  const [mobileTab, setMobileTab] = useState<'chat' | 'map'>('chat');

  // Intercept Google Maps authentication failure to gracefully fallback without unhandled script error
  useEffect(() => {
    const handleAuthFail = (e: Event) => {
      console.warn('Google Maps authentication failure intercepted. Reverting to fallback interactive map:', e);
      setHasKeyError(true);
      setMapsApiKey('');
    };
    window.addEventListener('gmp-auth-failure', handleAuthFail);
    return () => {
      window.removeEventListener('gmp-auth-failure', handleAuthFail);
    };
  }, []);

  // Load server config on startup
  useEffect(() => {
    async function loadConfig() {
      try {
        const storedKey = localStorage.getItem('gmp_api_key');
        if (storedKey && isValidMapsKey(storedKey)) {
          setMapsApiKey(storedKey.trim());
          return;
        }

        const envKey = (import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string) || '';
        if (envKey && isValidMapsKey(envKey)) {
          setMapsApiKey(envKey.trim());
          return;
        }

        const res = await fetch('/api/config');
        if (res.ok) {
          const data = await res.json();
          if (data.mapsKey && isValidMapsKey(data.mapsKey)) {
            setMapsApiKey(data.mapsKey.trim());
          }
        }
      } catch (err) {
        console.warn('Failed to load map key configuration:', err);
      }
    }
    loadConfig();
  }, []);

  const handleSaveApiKey = (newKey: string) => {
    setHasKeyError(false);
    const clean = newKey.trim();
    if (clean && isValidMapsKey(clean)) {
      setMapsApiKey(clean);
      localStorage.setItem('gmp_api_key', clean);
    } else {
      setMapsApiKey('');
      localStorage.removeItem('gmp_api_key');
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

  // Viewport change callback from map
  const handleViewportChange = useCallback(
    (viewport: { lat: number; lng: number; zoom: number }) => {
      setCenter({ lat: viewport.lat, lng: viewport.lng });
      setZoom(viewport.zoom);

      // Check if near any preset city
      const matchedCity = PRESET_LOCATIONS.find((city) => {
        const dLat = Math.abs(city.lat - viewport.lat);
        const dLng = Math.abs(city.lng - viewport.lng);
        return dLat < 0.1 && dLng < 0.1;
      });
      if (matchedCity) {
        setFocusedLocationName(matchedCity.name);
      } else {
        setFocusedLocationName('');
      }
    },
    []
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

      // Process places
      const newPlaces: PlaceItem[] = (data.places || []).map(
        (p: Partial<PlaceItem>, idx: number) => ({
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
        })
      );

      // Deduplicate places with existing ones
      if (newPlaces.length > 0) {
        setPlaces((prev) => {
          const map = new Map<string, PlaceItem>();
          prev.forEach((p) => map.set(`${p.name}-${p.lat.toFixed(3)}`, p));
          newPlaces.forEach((p) => map.set(`${p.name}-${p.lat.toFixed(3)}`, p));
          return Array.from(map.values());
        });

        // Center map on the first place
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

  const handleFocusPlace = (place: PlaceItem) => {
    setSelectedPlace(place);
    setCenter({ lat: place.lat, lng: place.lng });
    setZoom(16);
    // On mobile, switch to map view
    setMobileTab('map');
  };

  const handleAskAboutPlace = (place: PlaceItem) => {
    setMobileTab('chat');
    const prompt =
      language === 'ar'
        ? `أخبرني أكثر عن ${place.name} في ${place.address}. ما الذي يميز هذا المكان، ما هي أفضل أوقات الزيارة ونصائح عملية؟`
        : `Parlez-moi plus en détail de ${place.name} à ${place.address}. Quelle est son histoire, le meilleur moment pour visiter et vos conseils pratiques ?`;
    handleSendMessage(prompt);
  };

  const handleLoadAlgeriaPlaces = () => {
    setPlaces(ALGERIA_FEATURED_PLACES);
    setCenter({ lat: 36.7538, lng: 3.0588 });
    setZoom(12);
    setSelectedPlace(ALGERIA_FEATURED_PLACES[0]);
    setFocusedLocationName('Alger (Algiers)');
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
            onSelectPlace={setSelectedPlace}
            onMapClickLocation={handleMapClickLocation}
            onAskAboutPlace={handleAskAboutPlace}
            center={center}
            zoom={zoom}
            onViewportChange={handleViewportChange}
            onOpenKeySettings={() => setIsKeyModalOpen(true)}
            onLoadAlgeriaPlaces={handleLoadAlgeriaPlaces}
            language={language}
            t={t}
            hasKeyError={hasKeyError}
          />
        </section>
      </main>

      {/* API Key Modal */}
      <ApiKeyModal
        isOpen={isKeyModalOpen}
        onClose={() => setIsKeyModalOpen(false)}
        currentKey={mapsApiKey}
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
