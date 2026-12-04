import React, { useState, useEffect, useRef } from 'react';
import {
  APIProvider,
  Map,
  AdvancedMarker,
  InfoWindow,
  useMap,
} from '@vis.gl/react-google-maps';
import {
  MapPin,
  Star,
  ExternalLink,
  Sparkles,
  Key,
  LocateFixed,
  Route as RouteIcon,
  MessageSquare,
  X,
  Sun,
  Moon,
  CloudSun,
  Cloud,
  CloudFog,
  CloudDrizzle,
  CloudRain,
  CloudSnow,
  CloudLightning,
  Droplets,
  Wind,
  RefreshCw,
} from 'lucide-react';
import {
  PlaceItem,
  RouteInfo,
  CategoryType,
  WeatherInfo,
  WeatherConditionKind,
  CameraCommand,
} from '../types';
import { PRESET_LOCATIONS, PresetLocation } from '../data/roles';
import { Translations, SupportedLanguage } from '../i18n/translations';

interface InteractiveMapProps {
  apiKey: string;
  places: PlaceItem[];
  route: RouteInfo | null;
  selectedPlace: PlaceItem | null;
  onSelectPlace: (place: PlaceItem | null) => void;
  onMapClickLocation: (coords: { lat: number; lng: number }) => void;
  onAskAboutPlace: (place: PlaceItem) => void;
  center: { lat: number; lng: number };
  zoom: number;
  cameraCommand: CameraCommand;
  onSelectPresetCity: (loc: PresetLocation) => void;
  onLocateCoords: (coords: { lat: number; lng: number }) => void;
  onViewportChange: (viewport: { lat: number; lng: number; zoom: number }) => void;
  onOpenKeySettings: () => void;
  onLoadAlgeriaPlaces?: () => void;
  language?: SupportedLanguage;
  t?: Translations;
  hasKeyError?: boolean;
  keyErrorReason?: 'quota' | 'invalid' | null;
}

const CATEGORY_COLORS: Record<CategoryType, { bg: string; border: string; text: string; label: string }> = {
  restaurant: { bg: 'bg-amber-500', border: 'border-amber-600', text: 'text-amber-500', label: 'Dining' },
  cafe: { bg: 'bg-emerald-500', border: 'border-emerald-600', text: 'text-emerald-500', label: 'Cafe' },
  sight: { bg: 'bg-blue-600', border: 'border-blue-700', text: 'text-blue-600', label: 'Landmark' },
  museum: { bg: 'bg-purple-600', border: 'border-purple-700', text: 'text-purple-600', label: 'Museum' },
  park: { bg: 'bg-green-600', border: 'border-green-700', text: 'text-green-600', label: 'Park' },
  hotel: { bg: 'bg-rose-500', border: 'border-rose-600', text: 'text-rose-500', label: 'Stay' },
  transit: { bg: 'bg-indigo-600', border: 'border-indigo-700', text: 'text-indigo-600', label: 'Transit' },
  shopping: { bg: 'bg-fuchsia-600', border: 'border-fuchsia-700', text: 'text-fuchsia-600', label: 'Shopping' },
  other: { bg: 'bg-slate-700', border: 'border-slate-800', text: 'text-slate-700', label: 'Place' },
};

function getLocalizedPlace(place: PlaceItem, language: SupportedLanguage) {
  const isAr = language === 'ar';
  return {
    name: isAr && place.nameAr ? place.nameAr : place.name,
    address: isAr && place.addressAr ? place.addressAr : place.address,
    hours: isAr && place.hoursAr ? place.hoursAr : place.hours,
    highlight: isAr && place.highlightAr ? place.highlightAr : place.highlight,
  };
}

// Helper inside APIProvider that executes explicit camera navigation commands without fighting manual user panning
const CameraController: React.FC<{
  cameraCommand: CameraCommand;
  onViewportChange: (viewport: { lat: number; lng: number; zoom: number }) => void;
}> = ({ cameraCommand, onViewportChange }) => {
  const map = useMap();
  const lastHandledSeqRef = useRef<number>(-1);
  const onViewportChangeRef = useRef(onViewportChange);
  onViewportChangeRef.current = onViewportChange;

  useEffect(() => {
    if (!map) return;
    if (cameraCommand.seq === lastHandledSeqRef.current) return;
    lastHandledSeqRef.current = cameraCommand.seq;

    if (cameraCommand.bounds && cameraCommand.bounds.length > 1) {
      try {
        const bounds = new google.maps.LatLngBounds();
        cameraCommand.bounds.forEach((pt) => bounds.extend(pt));
        map.fitBounds(bounds, 64);
      } catch {
        map.panTo({ lat: cameraCommand.lat, lng: cameraCommand.lng });
        map.setZoom(cameraCommand.zoom);
      }
    } else {
      map.panTo({ lat: cameraCommand.lat, lng: cameraCommand.lng });
      map.setZoom(cameraCommand.zoom);
    }
  }, [map, cameraCommand]);

  useEffect(() => {
    if (!map) return;
    const listener = map.addListener('idle', () => {
      const c = map.getCenter();
      const z = map.getZoom();
      if (c && typeof z === 'number') {
        onViewportChangeRef.current({
          lat: c.lat(),
          lng: c.lng(),
          zoom: z,
        });
      }
    });
    return () => {
      google.maps.event.removeListener(listener);
    };
  }, [map]);

  return null;
};

// Helper inside APIProvider to draw routes if available
const RoutePolyline: React.FC<{ route: RouteInfo | null }> = ({ route }) => {
  const map = useMap();
  const polylineRef = useRef<google.maps.Polyline | null>(null);

  useEffect(() => {
    if (!map) return;

    if (polylineRef.current) {
      polylineRef.current.setMap(null);
      polylineRef.current = null;
    }

    if (route && route.waypoints && route.waypoints.length >= 2) {
      const path = route.waypoints.map((w) => ({ lat: w.lat, lng: w.lng }));
      const polyline = new google.maps.Polyline({
        path,
        geodesic: true,
        strokeColor: '#2563eb',
        strokeOpacity: 0.85,
        strokeWeight: 5,
        map,
      });
      polylineRef.current = polyline;

      const bounds = new google.maps.LatLngBounds();
      path.forEach((pt) => bounds.extend(pt));
      map.fitBounds(bounds, 50);
    }

    return () => {
      if (polylineRef.current) {
        polylineRef.current.setMap(null);
      }
    };
  }, [map, route]);

  return null;
};

const WeatherConditionIcon: React.FC<{
  kind: WeatherConditionKind;
  isDaytime: boolean;
  iconUrl?: string;
  className?: string;
}> = ({ kind, isDaytime, iconUrl, className = 'w-5 h-5' }) => {
  if (iconUrl) {
    return <img src={iconUrl} alt={kind} className={className} />;
  }
  switch (kind) {
    case 'clear':
      return isDaytime ? (
        <Sun className={`${className} text-amber-500`} />
      ) : (
        <Moon className={`${className} text-indigo-500`} />
      );
    case 'partly_cloudy':
      return <CloudSun className={`${className} text-amber-500`} />;
    case 'cloudy':
      return <Cloud className={`${className} text-slate-500`} />;
    case 'fog':
      return <CloudFog className={`${className} text-slate-400`} />;
    case 'drizzle':
      return <CloudDrizzle className={`${className} text-sky-500`} />;
    case 'rain':
      return <CloudRain className={`${className} text-blue-600`} />;
    case 'snow':
      return <CloudSnow className={`${className} text-cyan-500`} />;
    case 'storm':
      return <CloudLightning className={`${className} text-purple-600`} />;
    default:
      return <Sun className={`${className} text-amber-500`} />;
  }
};

export const InteractiveMap: React.FC<InteractiveMapProps> = ({
  apiKey,
  places,
  route,
  selectedPlace,
  onSelectPlace,
  onMapClickLocation,
  onAskAboutPlace,
  center,
  zoom,
  cameraCommand,
  onSelectPresetCity,
  onLocateCoords,
  onOpenKeySettings,
  onLoadAlgeriaPlaces,
  onViewportChange,
  language = 'fr',
  t,
  hasKeyError = false,
  keyErrorReason = null,
}) => {
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [clickedTarget, setClickedTarget] = useState<{ lat: number; lng: number } | null>(null);
  const [isLocating, setIsLocating] = useState(false);

  // Weather state for active coordinates (selectedPlace -> clickedTarget -> map center)
  const [weather, setWeather] = useState<WeatherInfo | null>(null);
  const [weatherLoading, setWeatherLoading] = useState<boolean>(false);
  const [weatherError, setWeatherError] = useState<boolean>(false);
  const weatherCacheRef = useRef<globalThis.Map<string, { data: WeatherInfo; fetchedAt: number }>>(
    new globalThis.Map()
  );
  const [weatherRefreshTick, setWeatherRefreshTick] = useState<number>(0);

  // Validate that apiKey strictly matches real Google Maps Key format (starts with AIza and not marked broken)
  const isKeyValid =
    Boolean(apiKey) &&
    typeof apiKey === 'string' &&
    apiKey.trim().startsWith('AIza') &&
    apiKey.trim().length >= 25 &&
    !hasKeyError;

  const isRTL = language === 'ar';
  const quickWilayas = PRESET_LOCATIONS.filter((l) => l.quickNav);

  // Determine nearest matching preset city for weather & selector sync
  const activePreset = PRESET_LOCATIONS.find(
    (loc) => Math.abs(loc.lat - center.lat) < 0.08 && Math.abs(loc.lng - center.lng) < 0.08
  );

  const selectedLocalized = selectedPlace ? getLocalizedPlace(selectedPlace, language) : null;

  const activeWeatherCoords = selectedPlace
    ? { lat: selectedPlace.lat, lng: selectedPlace.lng, label: selectedLocalized!.name }
    : clickedTarget
    ? {
        lat: clickedTarget.lat,
        lng: clickedTarget.lng,
        label: `${clickedTarget.lat.toFixed(3)}, ${clickedTarget.lng.toFixed(3)}`,
      }
    : {
        lat: center.lat,
        lng: center.lng,
        label: activePreset
          ? isRTL
            ? activePreset.nameAr
            : activePreset.name
          : t?.weather.mapCenterLabel || `${center.lat.toFixed(2)}, ${center.lng.toFixed(2)}`,
      };

  useEffect(() => {
    const cacheKey = `${activeWeatherCoords.lat.toFixed(2)},${activeWeatherCoords.lng.toFixed(2)},${language}`;
    const cached = weatherCacheRef.current.get(cacheKey);
    const now = Date.now();
    if (cached && now - cached.fetchedAt < 5 * 60 * 1000 && weatherRefreshTick === 0) {
      setWeather(cached.data);
      setWeatherError(false);
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setWeatherLoading(true);
      setWeatherError(false);
      try {
        const headers: Record<string, string> = {};
        if (isKeyValid) {
          headers['x-maps-key'] = apiKey.trim();
        }
        const res = await fetch(
          `/api/weather?lat=${encodeURIComponent(activeWeatherCoords.lat)}&lng=${encodeURIComponent(
            activeWeatherCoords.lng
          )}&lang=${language}`,
          { headers, signal: controller.signal }
        );
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }
        const data: WeatherInfo = await res.json();
        weatherCacheRef.current.set(cacheKey, { data, fetchedAt: Date.now() });
        setWeather(data);
      } catch (err) {
        if ((err as Error)?.name !== 'AbortError') {
          setWeatherError(true);
        }
      } finally {
        setWeatherLoading(false);
      }
    }, 200);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [activeWeatherCoords.lat, activeWeatherCoords.lng, language, isKeyValid, apiKey, weatherRefreshTick]);

  // Filtered places
  const filteredPlaces = places.filter((p) => {
    if (activeCategory === 'all') return true;
    return p.category === activeCategory;
  });

  // Handle Geolocation
  const handleLocateMe = () => {
    if (!navigator.geolocation) {
      return;
    }
    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setIsLocating(false);
        setClickedTarget(null);
        onLocateCoords({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        });
      },
      (err) => {
        setIsLocating(false);
        console.warn('Geolocation failed:', err.message);
      },
      { timeout: 8000 }
    );
  };

  const handleCitySelect = (loc: PresetLocation) => {
    setClickedTarget(null);
    onSelectPresetCity(loc);
  };

  return (
    <div className="relative w-full h-full min-h-[350px] bg-slate-100 flex flex-col overflow-hidden">
      {/* Top Floating Controls Stack */}
      <div className="absolute top-3 left-3 right-3 z-10 flex flex-col gap-2 pointer-events-none">
        <div className="flex flex-wrap items-center justify-between gap-2">
          {/* Preset City Dropdown & Algeria Quick Selector */}
          <div className="flex items-center gap-1.5 pointer-events-auto">
            {/* Quick Algeria Jump Button */}
            <button
              type="button"
              onClick={() => handleCitySelect(PRESET_LOCATIONS[0])}
              title={t?.algeriaQuickBtn || 'Algérie'}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs transition cursor-pointer"
            >
              <span>🇩🇿</span>
              <span>{t?.algeriaQuickBtn || 'Algérie'}</span>
            </button>

            {/* Quick Load Algeria Landmarks */}
            {onLoadAlgeriaPlaces && (
              <button
                type="button"
                onClick={onLoadAlgeriaPlaces}
                title={t?.algeriaLandmarksBtn || 'Monuments DZ'}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-white/95 hover:bg-emerald-50 text-emerald-800 border border-emerald-200 shadow-xs transition cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                <span className="hidden sm:inline">{t?.algeriaLandmarksBtn || 'Monuments DZ'}</span>
              </button>
            )}

            <select
              value={activePreset?.name || ''}
              onChange={(e) => {
                const selected = PRESET_LOCATIONS.find((l) => l.name === e.target.value);
                if (selected) handleCitySelect(selected);
              }}
              aria-label={t?.jumpToCity || 'Villes & Régions...'}
              className="text-xs font-medium bg-white/95 backdrop-blur-sm border border-slate-200 text-slate-700 px-2.5 py-1.5 rounded-lg shadow-xs focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer max-w-[150px] sm:max-w-[205px]"
            >
              <option value="" disabled>
                {t?.jumpToCity || 'Villes & Régions...'}
              </option>
              <optgroup label={isRTL ? '🇩🇿 مدن وولايات الجزائر' : '🇩🇿 Algérie'}>
                {PRESET_LOCATIONS.filter((l) => l.isAlgeria).map((loc) => (
                  <option key={loc.name} value={loc.name}>
                    {isRTL ? loc.nameAr : loc.name}{' '}
                    {(isRTL ? loc.regionAr : loc.region) ? `(${isRTL ? loc.regionAr : loc.region})` : ''}
                  </option>
                ))}
              </optgroup>
              <optgroup label={isRTL ? '🌍 وجهات عالمية' : '🌍 International'}>
                {PRESET_LOCATIONS.filter((l) => !l.isAlgeria).map((loc) => (
                  <option key={loc.name} value={loc.name}>
                    {isRTL ? loc.nameAr : loc.name}, {isRTL ? loc.countryAr || loc.country : loc.country}
                  </option>
                ))}
              </optgroup>
            </select>

            {/* Locate Me button */}
            <button
              type="button"
              onClick={handleLocateMe}
              title={t?.locateMe || 'Me géolocaliser'}
              disabled={isLocating}
              className="p-1.5 bg-white/95 backdrop-blur-sm border border-slate-200 text-slate-700 rounded-lg shadow-xs hover:bg-slate-50 transition flex items-center justify-center cursor-pointer"
            >
              <LocateFixed className={`w-4 h-4 ${isLocating ? 'animate-spin text-blue-600' : ''}`} />
            </button>
          </div>

          {/* Category Filter Bar */}
          <div className="hidden lg:flex items-center gap-1 pointer-events-auto bg-white/95 backdrop-blur-sm border border-slate-200 p-1 rounded-lg shadow-sm">
            <button
              onClick={() => setActiveCategory('all')}
              className={`px-2.5 py-1 rounded-md text-xs font-medium transition ${
                activeCategory === 'all'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              {t?.allCategories || 'Tout'} ({places.length})
            </button>
            {(['sight', 'restaurant', 'cafe', 'museum', 'park'] as CategoryType[]).map((cat) => {
              const count = places.filter((p) => p.category === cat).length;
              if (count === 0 && places.length > 0) return null;
              const catLabel = t?.categories[cat] || cat;
              return (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium capitalize transition ${
                    activeCategory === cat
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  }`}
                >
                  {catLabel} {count > 0 ? `(${count})` : ''}
                </button>
              );
            })}
          </div>
        </div>

        {/* Quick 8-Wilaya Navigation Strip */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 pointer-events-auto no-scrollbar">
          {quickWilayas.map((loc) => {
            const isActive = activePreset?.name === loc.name;
            return (
              <button
                key={loc.name}
                type="button"
                onClick={() => handleCitySelect(loc)}
                className={`shrink-0 px-2.5 py-1 rounded-lg text-[11px] font-semibold border shadow-2xs transition cursor-pointer ${
                  isActive
                    ? 'bg-emerald-600 text-white border-emerald-700'
                    : 'bg-white/92 backdrop-blur-sm text-slate-700 border-slate-200 hover:bg-emerald-50 hover:text-emerald-800 hover:border-emerald-300'
                }`}
              >
                {isRTL ? loc.nameAr : loc.name.replace(' (Algiers)', '').replace(' (Wahran)', '')}
              </button>
            );
          })}
        </div>
      </div>

      {/* Target Location Beacon Prompt */}
      {clickedTarget && (
        <div className="absolute top-24 left-1/2 -translate-x-1/2 z-20 bg-white border border-blue-200 text-slate-800 text-xs px-3 py-2 rounded-xl shadow-lg flex items-center gap-2 animate-in fade-in zoom-in-95">
          <MapPin className="w-4 h-4 text-blue-600 shrink-0" />
          <span>
            {t?.selectedPoint || 'Selected point:'}{' '}
            <strong>{clickedTarget.lat.toFixed(4)}, {clickedTarget.lng.toFixed(4)}</strong>
          </span>
          <button
            onClick={() => {
              onMapClickLocation(clickedTarget);
              setClickedTarget(null);
            }}
            className="ml-1 px-2 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded-md text-[11px] font-medium transition flex items-center gap-1"
          >
            <Sparkles className="w-3 h-3" />
            {t?.askAboutHere || 'Ask About Here'}
          </button>
          <button
            onClick={() => setClickedTarget(null)}
            className="p-1 text-slate-400 hover:text-slate-600"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Active Route Floating Card */}
      {route && (
        <div className="absolute bottom-4 left-4 z-10 max-w-sm bg-white/95 backdrop-blur-md border border-blue-200 rounded-xl p-3 shadow-lg pointer-events-auto">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2 text-blue-700 font-semibold text-xs">
              <RouteIcon className="w-4 h-4" />
              <span>{route.title}</span>
            </div>
          </div>
          <div className="flex items-center gap-3 mt-1.5 text-xs text-slate-600">
            {route.distance && (
              <span className="font-medium bg-slate-100 px-2 py-0.5 rounded text-slate-700">
                {route.distance}
              </span>
            )}
            {route.duration && (
              <span className="font-medium bg-blue-50 text-blue-700 px-2 py-0.5 rounded">
                {route.duration}
              </span>
            )}
            {route.mode && (
              <span className="text-[11px] text-slate-500 font-medium">
                {route.mode.toLowerCase()}
              </span>
            )}
          </div>
          {route.waypoints && route.waypoints.length > 0 && (
            <div className="mt-2 text-[11px] text-slate-500">
              {route.waypoints.length} {t?.stopsPlotted || 'stops plotted along route'}
            </div>
          )}
        </div>
      )}

      {/* Floating Live Weather HUD Card */}
      <div
        dir={isRTL ? 'rtl' : 'ltr'}
        className={`absolute bottom-4 ${
          isRTL ? 'left-4' : 'right-4'
        } z-20 w-64 bg-white/95 backdrop-blur-md border border-slate-200 rounded-2xl p-3 shadow-lg pointer-events-auto ${
          selectedPlace ? 'hidden lg:block' : 'block'
        }`}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              {t?.weather.title || 'Météo actuelle'}
            </div>
            <div className="text-xs font-semibold text-slate-800 truncate mt-0.5">
              {activeWeatherCoords.label}
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              weatherCacheRef.current.clear();
              setWeatherRefreshTick((n) => n + 1);
            }}
            title={t?.weather.refresh || 'Actualiser la météo'}
            className="p-1 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-slate-100 transition shrink-0"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${weatherLoading ? 'animate-spin text-blue-600' : ''}`} />
          </button>
        </div>

        {weatherLoading && !weather ? (
          <div className="mt-2 text-xs text-slate-500 animate-pulse">
            {t?.weather.loading || 'Chargement météo...'}
          </div>
        ) : weatherError && !weather ? (
          <div className="mt-2 text-xs text-rose-600">
            {t?.weather.unavailable || 'Météo indisponible'}
          </div>
        ) : weather ? (
          <div className="mt-2 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-sky-50 border border-sky-100 flex items-center justify-center shrink-0">
                  <WeatherConditionIcon
                    kind={weather.conditionKind}
                    isDaytime={weather.isDaytime}
                    iconUrl={weather.iconUrl}
                    className="w-5 h-5"
                  />
                </div>
                <div>
                  <div className="text-lg font-bold text-slate-900 leading-none">
                    {Math.round(weather.temperature)}°C
                  </div>
                  <div className="text-[11px] text-slate-600 mt-0.5">
                    {weather.conditionText}
                  </div>
                </div>
              </div>
              {typeof weather.feelsLike === 'number' && (
                <div className={`${isRTL ? 'text-left' : 'text-right'} text-[10px] text-slate-500`}>
                  <div>{t?.weather.feelsLike || 'Ressenti'}</div>
                  <div className="font-semibold text-slate-700">
                    {Math.round(weather.feelsLike)}°C
                  </div>
                </div>
              )}
            </div>

            <div className="pt-2 border-t border-slate-100 grid grid-cols-2 gap-2 text-[11px] text-slate-600">
              {typeof weather.humidity === 'number' && (
                <div className="flex items-center gap-1">
                  <Droplets className="w-3.5 h-3.5 text-sky-500 shrink-0" />
                  <span>
                    {t?.weather.humidity || 'Humidité'}: <strong>{weather.humidity}%</strong>
                  </span>
                </div>
              )}
              {typeof weather.windSpeed === 'number' && (
                <div className="flex items-center gap-1">
                  <Wind className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>
                    {t?.weather.wind || 'Vent'}: <strong>{Math.round(weather.windSpeed)} km/h</strong>
                  </span>
                </div>
              )}
            </div>
          </div>
        ) : null}
      </div>

      {/* Primary Map View Container */}
      <div className="w-full h-full flex-1">
        {isKeyValid ? (
          <APIProvider apiKey={apiKey.trim()} language={language} region="DZ">
            <Map
              mapId="DEMO_MAP_ID"
              defaultCenter={center}
              defaultZoom={zoom}
              gestureHandling="greedy"
              disableDefaultUI={false}
              internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
              onClick={(e) => {
                if (e.detail?.latLng) {
                  setClickedTarget({
                    lat: e.detail.latLng.lat,
                    lng: e.detail.latLng.lng,
                  });
                }
              }}
              style={{ width: '100%', height: '100%' }}
            >
              <CameraController
                cameraCommand={cameraCommand}
                onViewportChange={onViewportChange}
              />
              <RoutePolyline route={route} />

              {/* Advanced Markers */}
              {filteredPlaces.map((place, idx) => {
                const catConfig = CATEGORY_COLORS[place.category] || CATEGORY_COLORS.other;
                const isSelected = selectedPlace?.id === place.id;
                const localized = getLocalizedPlace(place, language);

                return (
                  <AdvancedMarker
                    key={place.id || `${place.lat}-${place.lng}-${idx}`}
                    position={{ lat: place.lat, lng: place.lng }}
                    onClick={() => onSelectPlace(place)}
                    title={localized.name}
                  >
                    <div
                      className={`relative flex items-center justify-center cursor-pointer transition-transform duration-200 ${
                        isSelected ? 'scale-125 z-30' : 'hover:scale-110 z-10'
                      }`}
                    >
                      <div
                        className={`w-7 h-7 rounded-full shadow-md flex items-center justify-center text-white border-2 border-white ${
                          catConfig.bg
                        } ${isSelected ? 'ring-3 ring-blue-500 ring-offset-1' : ''}`}
                      >
                        <MapPin className="w-3.5 h-3.5" />
                      </div>
                      <span className="absolute -bottom-5 left-1/2 -translate-x-1/2 whitespace-nowrap px-1.5 py-0.5 rounded bg-slate-900/80 text-white text-[10px] font-medium pointer-events-none shadow-xs">
                        {localized.name}
                      </span>
                    </div>
                  </AdvancedMarker>
                );
              })}

              {/* Clicked beacon marker */}
              {clickedTarget && (
                <AdvancedMarker position={clickedTarget} title="Selected Coordinate">
                  <div className="w-6 h-6 rounded-full bg-blue-600/30 border-2 border-blue-600 animate-ping flex items-center justify-center" />
                </AdvancedMarker>
              )}

              {/* InfoWindow in active language (FR or AR) */}
              {selectedPlace && selectedLocalized && (
                <InfoWindow
                  position={{ lat: selectedPlace.lat, lng: selectedPlace.lng }}
                  onCloseClick={() => onSelectPlace(null)}
                  maxWidth={320}
                >
                  <div
                    dir={isRTL ? 'rtl' : 'ltr'}
                    className={`p-1 space-y-2 text-slate-800 font-sans ${isRTL ? 'text-right' : 'text-left'}`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span
                          className={`inline-block px-1.5 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider text-white ${
                            CATEGORY_COLORS[selectedPlace.category]?.bg || 'bg-slate-700'
                          }`}
                        >
                          {t?.categories[selectedPlace.category] ||
                            CATEGORY_COLORS[selectedPlace.category]?.label ||
                            selectedPlace.category}
                        </span>
                        <h3 className="font-semibold text-sm text-slate-900 mt-1 leading-tight">
                          {selectedLocalized.name}
                        </h3>
                      </div>
                      {selectedPlace.rating && (
                        <div className="flex items-center gap-1 bg-amber-50 border border-amber-200 px-1.5 py-0.5 rounded text-xs font-semibold text-amber-800 shrink-0">
                          <Star className="w-3 h-3 fill-amber-400 text-amber-500" />
                          <span>{selectedPlace.rating.toFixed(1)}</span>
                        </div>
                      )}
                    </div>

                    <p className="text-xs text-slate-600 leading-snug">
                      {selectedLocalized.address}
                    </p>

                    {selectedLocalized.hours && (
                      <div className="text-[11px] text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded font-medium">
                        🕒 {selectedLocalized.hours}
                      </div>
                    )}

                    {weather && (
                      <div className="flex items-center justify-between gap-2 bg-sky-50/80 border border-sky-100 rounded-lg px-2.5 py-1.5 text-[11px] text-slate-700">
                        <div className="flex items-center gap-1.5 font-semibold text-slate-900">
                          <WeatherConditionIcon
                            kind={weather.conditionKind}
                            isDaytime={weather.isDaytime}
                            iconUrl={weather.iconUrl}
                            className="w-4 h-4"
                          />
                          <span>{Math.round(weather.temperature)}°C</span>
                          <span className="font-normal text-slate-600">• {weather.conditionText}</span>
                        </div>
                        {typeof weather.windSpeed === 'number' && (
                          <span className="text-[10px] text-slate-500">
                            {Math.round(weather.windSpeed)} km/h
                          </span>
                        )}
                      </div>
                    )}

                    {selectedLocalized.highlight && (
                      <p
                        className={`text-xs text-slate-700 italic ${
                          isRTL ? 'border-r-2 border-blue-500 pr-2' : 'border-l-2 border-blue-500 pl-2'
                        }`}
                      >
                        "{selectedLocalized.highlight}"
                      </p>
                    )}

                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                      <button
                        onClick={() => onAskAboutPlace(selectedPlace)}
                        className="flex-1 flex items-center justify-center gap-1.5 px-2.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-medium transition"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                        {t?.askChatbot || 'Demander à l\'assistant'}
                      </button>
                      <a
                        href={
                          selectedPlace.mapsUrl ||
                          `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                            `${selectedLocalized.name} ${selectedLocalized.address}`
                          )}`
                        }
                        target="_blank"
                        rel="noreferrer"
                        className="px-2 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-medium transition flex items-center gap-1"
                        title={t?.openGoogleMaps || 'Ouvrir dans Google Maps'}
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>
                </InfoWindow>
              )}
            </Map>
          </APIProvider>
        ) : (
          /* Last-resort Fallback Interactive Map (only when no Maps API key is active or quota exceeded) */
          <FallbackInteractiveMap
            center={center}
            zoom={zoom}
            places={filteredPlaces}
            selectedPlace={selectedPlace}
            route={route}
            weather={weather}
            onSelectPlace={onSelectPlace}
            onMapClickLocation={(coords) => {
              setClickedTarget(coords);
              onMapClickLocation(coords);
            }}
            onAskAboutPlace={onAskAboutPlace}
            onOpenKeySettings={onOpenKeySettings}
            t={t}
            language={language}
            hasKeyError={hasKeyError}
            keyErrorReason={keyErrorReason}
          />
        )}
      </div>
    </div>
  );
};

// Fallback high-performance interactive map renderer used solely when no valid Maps key is detected or quota is exceeded
const FallbackInteractiveMap: React.FC<{
  center: { lat: number; lng: number };
  zoom: number;
  places: PlaceItem[];
  selectedPlace: PlaceItem | null;
  route: RouteInfo | null;
  weather: WeatherInfo | null;
  onSelectPlace: (place: PlaceItem | null) => void;
  onMapClickLocation: (coords: { lat: number; lng: number }) => void;
  onAskAboutPlace: (place: PlaceItem) => void;
  onOpenKeySettings: () => void;
  t?: Translations;
  language?: SupportedLanguage;
  hasKeyError?: boolean;
  keyErrorReason?: 'quota' | 'invalid' | null;
}> = ({
  center,
  zoom,
  places,
  selectedPlace,
  route,
  weather,
  onSelectPlace,
  onMapClickLocation,
  onAskAboutPlace,
  onOpenKeySettings,
  t,
  language = 'fr',
  hasKeyError,
  keyErrorReason,
}) => {
  const isRTL = language === 'ar';
  const scale = Math.pow(2, zoom - 11) * 20;

  const project = (lat: number, lng: number) => {
    const x = 50 + (lng - center.lng) * scale;
    const y = 50 - (lat - center.lat) * scale * 1.3;
    return { x, y };
  };

  const handleFallbackClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const xPct = ((e.clientX - rect.left) / rect.width) * 100;
    const yPct = ((e.clientY - rect.top) / rect.height) * 100;
    const lng = center.lng + (xPct - 50) / scale;
    const lat = center.lat - (yPct - 50) / (scale * 1.3);
    onMapClickLocation({ lat, lng });
  };

  const selectedLocalized = selectedPlace ? getLocalizedPlace(selectedPlace, language) : null;

  return (
    <div
      onClick={handleFallbackClick}
      className="relative w-full h-full bg-[#e5e3df] overflow-hidden select-none cursor-crosshair"
    >
      {/* Grid Pattern and stylized geography */}
      <div
        className="absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            'radial-gradient(#94a3b8 1px, transparent 1px), radial-gradient(#cbd5e1 1px, #e5e3df 1px)',
          backgroundSize: '24px 24px',
          backgroundPosition: '0 0, 12px 12px',
        }}
      />

      {/* Subtle road network grid */}
      <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-40">
        <defs>
          <pattern id="roadGrid" width="120" height="120" patternUnits="userSpaceOnUse">
            <path d="M 120 0 L 0 0 0 120" fill="none" stroke="#ffffff" strokeWidth="6" />
            <path d="M 60 0 L 60 120 M 0 60 L 120 60" fill="none" stroke="#f8fafc" strokeWidth="3" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#roadGrid)" />
      </svg>

      {/* Route lines if any */}
      {route && route.waypoints.length >= 2 && (
        <svg className="absolute inset-0 w-full h-full pointer-events-none z-10">
          <polyline
            points={route.waypoints
              .map((w) => {
                const pt = project(w.lat, w.lng);
                return `${pt.x}%,${pt.y}%`;
              })
              .join(' ')}
            fill="none"
            stroke="#2563eb"
            strokeWidth="5"
            strokeDasharray="8 4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )}

      {/* Places Markers */}
      {places.map((place) => {
        const pt = project(place.lat, place.lng);
        const isSelected = selectedPlace?.id === place.id;
        const catConfig = CATEGORY_COLORS[place.category] || CATEGORY_COLORS.other;
        const localized = getLocalizedPlace(place, language);

        if (pt.x < -10 || pt.x > 110 || pt.y < -10 || pt.y > 110) return null;

        return (
          <div
            key={place.id}
            onClick={(e) => {
              e.stopPropagation();
              onSelectPlace(place);
            }}
            style={{ left: `${pt.x}%`, top: `${pt.y}%` }}
            className={`absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer z-20 transition-transform ${
              isSelected ? 'scale-125 z-30' : 'hover:scale-110'
            }`}
          >
            <div
              className={`w-7 h-7 rounded-full shadow-md flex items-center justify-center text-white border-2 border-white ${
                catConfig.bg
              } ${isSelected ? 'ring-3 ring-blue-500 ring-offset-1' : ''}`}
            >
              <MapPin className="w-3.5 h-3.5" />
            </div>
            <span className="absolute top-8 left-1/2 -translate-x-1/2 whitespace-nowrap px-1.5 py-0.5 rounded bg-slate-900/85 text-white text-[10px] font-medium shadow-sm">
              {localized.name}
            </span>
          </div>
        );
      })}

      {/* Selected Place Popup */}
      {selectedPlace && selectedLocalized && (
        <div
          dir={isRTL ? 'rtl' : 'ltr'}
          onClick={(e) => e.stopPropagation()}
          className={`absolute bottom-6 left-1/2 -translate-x-1/2 z-30 w-80 max-w-[90%] bg-white rounded-xl shadow-2xl border border-slate-200 p-4 animate-in fade-in slide-in-from-bottom-2 ${
            isRTL ? 'text-right' : 'text-left'
          }`}
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <span
                className={`inline-block px-2 py-0.5 rounded text-[10px] font-semibold uppercase text-white ${
                  CATEGORY_COLORS[selectedPlace.category]?.bg || 'bg-slate-700'
                }`}
              >
                {t?.categories[selectedPlace.category] || selectedPlace.category}
              </span>
              <h4 className="font-semibold text-slate-900 text-sm mt-1">
                {selectedLocalized.name}
              </h4>
            </div>
            {selectedPlace.rating && (
              <div className="flex items-center gap-1 bg-amber-50 border border-amber-200 px-1.5 py-0.5 rounded text-xs font-semibold text-amber-800 shrink-0">
                <Star className="w-3 h-3 fill-amber-400 text-amber-500" />
                <span>{selectedPlace.rating}</span>
              </div>
            )}
          </div>
          <p className="text-xs text-slate-600 mt-1">{selectedLocalized.address}</p>
          {selectedLocalized.hours && (
            <div className="text-[11px] text-emerald-700 mt-1 font-medium">
              🕒 {selectedLocalized.hours}
            </div>
          )}
          {weather && (
            <div className="mt-2 flex items-center justify-between gap-2 bg-sky-50/90 border border-sky-100 rounded-lg px-2.5 py-1.5 text-xs text-slate-700">
              <div className="flex items-center gap-1.5 font-semibold text-slate-900">
                <WeatherConditionIcon
                  kind={weather.conditionKind}
                  isDaytime={weather.isDaytime}
                  iconUrl={weather.iconUrl}
                  className="w-4 h-4"
                />
                <span>{Math.round(weather.temperature)}°C</span>
                <span className="font-normal text-slate-600">• {weather.conditionText}</span>
              </div>
              {typeof weather.humidity === 'number' && (
                <span className="text-[11px] text-slate-500">
                  {weather.humidity}%
                </span>
              )}
            </div>
          )}
          {selectedLocalized.highlight && (
            <p
              className={`text-xs text-slate-600 italic mt-1.5 ${
                isRTL ? 'pr-2 border-r-2 border-blue-400' : 'pl-2 border-l-2 border-blue-400'
              }`}
            >
              "{selectedLocalized.highlight}"
            </p>
          )}
          <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
            <button
              onClick={() => onAskAboutPlace(selectedPlace)}
              className="flex-1 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-medium transition flex items-center justify-center gap-1.5"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              {t?.askChatbot || 'Demander à l\'assistant'}
            </button>
            <button
              onClick={() => onSelectPlace(null)}
              className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg text-xs transition"
            >
              {isRTL ? 'إغلاق' : 'Fermer'}
            </button>
          </div>
        </div>
      )}

      {/* Maps Key Setup Prompt Banner (positioned below wilaya bar) */}
      <div
        dir={isRTL ? 'rtl' : 'ltr'}
        onClick={(e) => e.stopPropagation()}
        className="absolute top-24 left-1/2 -translate-x-1/2 z-10 w-[92%] max-w-md bg-white/95 backdrop-blur-md border border-slate-200 text-slate-700 px-3.5 py-2 rounded-xl shadow-md flex items-center justify-between gap-3"
      >
        <div className="flex items-center gap-2 text-xs">
          <Key className="w-4 h-4 text-blue-600 shrink-0" />
          <span>
            {hasKeyError && keyErrorReason === 'quota' ? (
              t?.quotaFallbackNotice ||
              'Quota Google Maps dépassé. Mode carte simulée activé en secours.'
            ) : hasKeyError ? (
              isRTL
                ? 'مفتاح Google Maps المُدخل غير صالح. تم تفعيل خريطة المحاكاة التفاعلية.'
                : 'Clé Google Maps configurée invalide. Mode simulation interactif actif.'
            ) : (
              t?.fallbackNotice ||
              'Using simulated map canvas. Connect a Google Maps Key or free Maps Demo Key for full satellite and vector street tiles.'
            )}
          </span>
        </div>
        <button
          onClick={onOpenKeySettings}
          className="shrink-0 px-2.5 py-1 bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium rounded-lg transition cursor-pointer"
        >
          {t?.addKey || 'Ajouter Clé'}
        </button>
      </div>

      {/* Map center indicator */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none opacity-40">
        <div className="w-4 h-4 border-2 border-blue-500 rounded-full" />
      </div>
    </div>
  );
};
