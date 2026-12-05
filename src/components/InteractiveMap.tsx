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
  Landmark,
} from 'lucide-react';
import { PlaceItem, RouteInfo, CategoryType, Language } from '../types';
import { PRESET_LOCATIONS, PresetLocation } from '../data/roles';
import { TRANSLATIONS } from '../i18n/translations';

interface InteractiveMapProps {
  apiKey: string;
  forceFallback: boolean;
  places: PlaceItem[];
  route: RouteInfo | null;
  selectedPlace: PlaceItem | null;
  onSelectPlace: (place: PlaceItem | null) => void;
  onMapClickLocation: (coords: { lat: number; lng: number }) => void;
  onAskAboutPlace: (place: PlaceItem) => void;
  center: { lat: number; lng: number };
  zoom: number;
  onViewportChange: (viewport: { lat: number; lng: number; zoom: number }) => void;
  onSelectWilaya: (wilaya: PresetLocation) => void;
  onOpenKeySettings: () => void;
  lang: Language;
  isDark: boolean;
  activeWilayaId: string;
}

const CATEGORY_COLORS: Record<CategoryType, { bg: string; border: string; text: string }> = {
  restaurant: { bg: 'bg-amber-500', border: 'border-amber-600', text: 'text-amber-500' },
  cafe: { bg: 'bg-emerald-500', border: 'border-emerald-600', text: 'text-emerald-500' },
  sight: { bg: 'bg-blue-600', border: 'border-blue-700', text: 'text-blue-600' },
  museum: { bg: 'bg-purple-600', border: 'border-purple-700', text: 'text-purple-600' },
  park: { bg: 'bg-green-600', border: 'border-green-700', text: 'text-green-600' },
  hotel: { bg: 'bg-rose-500', border: 'border-rose-600', text: 'text-rose-500' },
  transit: { bg: 'bg-indigo-600', border: 'border-indigo-700', text: 'text-indigo-600' },
  shopping: { bg: 'bg-fuchsia-600', border: 'border-fuchsia-700', text: 'text-fuchsia-600' },
  other: { bg: 'bg-slate-700', border: 'border-slate-800', text: 'text-slate-700' },
};

const CameraController: React.FC<{
  center: { lat: number; lng: number };
  zoom: number;
  selectedPlace: PlaceItem | null;
  onViewportChange: (viewport: { lat: number; lng: number; zoom: number }) => void;
}> = ({ center, zoom, selectedPlace, onViewportChange }) => {
  const map = useMap();
  const lastAppliedRef = useRef<string>('');
  const onViewportChangeRef = useRef(onViewportChange);
  onViewportChangeRef.current = onViewportChange;

  useEffect(() => {
    if (!map) return;
    if (selectedPlace) {
      const key = `place-${selectedPlace.id}`;
      if (lastAppliedRef.current !== key) {
        lastAppliedRef.current = key;
        map.panTo({ lat: selectedPlace.lat, lng: selectedPlace.lng });
        map.setZoom(15);
      }
      return;
    }

    const key = `${center.lat.toFixed(4)}-${center.lng.toFixed(4)}-${zoom}`;
    if (lastAppliedRef.current !== key) {
      lastAppliedRef.current = key;
      map.panTo(center);
      map.setZoom(zoom);
    }
  }, [map, selectedPlace, center.lat, center.lng, zoom]);

  useEffect(() => {
    if (!map) return;
    const listener = map.addListener('idle', () => {
      const c = map.getCenter();
      const z = map.getZoom();
      if (c && typeof z === 'number') {
        const key = `${c.lat().toFixed(4)}-${c.lng().toFixed(4)}-${z}`;
        lastAppliedRef.current = key;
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
        strokeColor: '#059669',
        strokeOpacity: 0.9,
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

export const InteractiveMap: React.FC<InteractiveMapProps> = ({
  apiKey,
  forceFallback,
  places,
  route,
  selectedPlace,
  onSelectPlace,
  onMapClickLocation,
  onAskAboutPlace,
  center,
  zoom,
  onViewportChange,
  onSelectWilaya,
  onOpenKeySettings,
  lang,
  isDark,
  activeWilayaId,
}) => {
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [clickedTarget, setClickedTarget] = useState<{ lat: number; lng: number } | null>(null);
  const [hoveredPlaceId, setHoveredPlaceId] = useState<string | null>(null);
  const [isLocating, setIsLocating] = useState(false);
  const t = TRANSLATIONS[lang];

  const filteredPlaces = places.filter((p) => {
    if (activeCategory === 'all') return true;
    return p.category === activeCategory;
  });

  const handleLocateMe = () => {
    if (!navigator.geolocation) return;
    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setIsLocating(false);
        onViewportChange({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          zoom: 14,
        });
      },
      (err) => {
        setIsLocating(false);
        console.warn('Geolocation failed:', err.message);
      },
      { timeout: 8000 }
    );
  };

  const getPlaceName = (p: PlaceItem) => (lang === 'ar' && p.nameAr ? p.nameAr : p.name);
  const getPlaceAddress = (p: PlaceItem) => (lang === 'ar' && p.addressAr ? p.addressAr : p.address);
  const getPlaceHours = (p: PlaceItem) => (lang === 'ar' && p.hoursAr ? p.hoursAr : p.hours);
  const getPlaceHighlight = (p: PlaceItem) => (lang === 'ar' && p.highlightAr ? p.highlightAr : p.highlight);

  const shouldUseGoogleMaps = Boolean(apiKey) && !forceFallback;

  return (
    <div className="relative w-full h-full min-h-[350px] bg-slate-100 dark:bg-slate-950 flex flex-col overflow-hidden">
      {/* Top Floating Controls Bar: 8 Algerian Wilayas Quick Nav + Categories */}
      <div className="absolute top-3 left-3 right-3 z-10 flex flex-col gap-2 pointer-events-none">
        <div className="flex flex-wrap items-center justify-between gap-2">
          {/* Wilaya Dropdown + GPS Locate */}
          <div className="flex items-center gap-2 pointer-events-auto">
            <select
              value={activeWilayaId}
              onChange={(e) => {
                const selected = PRESET_LOCATIONS.find((l) => l.id === e.target.value);
                if (selected) onSelectWilaya(selected);
              }}
              aria-label={t.jumpToWilaya}
              className="text-xs font-medium bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 px-3 py-1.5 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer"
            >
              <option value="" disabled>
                {t.jumpToWilaya}
              </option>
              {PRESET_LOCATIONS.map((loc) => (
                <option key={loc.id} value={loc.id}>
                  {loc.wilayaCode} — {lang === 'ar' ? loc.nameAr : loc.name}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={handleLocateMe}
              title={t.locateMe}
              disabled={isLocating}
              className="p-1.5 bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 rounded-lg shadow-sm hover:bg-slate-50 dark:hover:bg-slate-800 transition flex items-center justify-center"
            >
              <LocateFixed className={`w-4 h-4 ${isLocating ? 'animate-spin text-emerald-600' : ''}`} />
            </button>
          </div>

          {/* Category Filters */}
          <div className="hidden lg:flex items-center gap-1 pointer-events-auto bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm border border-slate-200 dark:border-slate-700 p-1 rounded-lg shadow-sm">
            <button
              type="button"
              onClick={() => setActiveCategory('all')}
              className={`px-2.5 py-1 rounded-md text-xs font-medium transition ${
                activeCategory === 'all'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              {t.allCategories} ({places.length})
            </button>
            {(['sight', 'museum', 'park', 'restaurant', 'cafe'] as CategoryType[]).map((cat) => {
              const count = places.filter((p) => p.category === cat).length;
              if (count === 0 && places.length > 0) return null;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium transition ${
                    activeCategory === cat
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {t.categories[cat]} {count > 0 ? `(${count})` : ''}
                </button>
              );
            })}
          </div>
        </div>

        {/* Fast Wilaya Chips Row */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 pointer-events-auto no-scrollbar">
          {PRESET_LOCATIONS.map((wilaya) => {
            const isActive = activeWilayaId === wilaya.id;
            return (
              <button
                key={wilaya.id}
                type="button"
                onClick={() => onSelectWilaya(wilaya)}
                className={`shrink-0 px-2.5 py-1 rounded-lg text-[11px] font-semibold border backdrop-blur-sm transition shadow-2xs cursor-pointer ${
                  isActive
                    ? 'bg-emerald-600 border-emerald-600 text-white'
                    : 'bg-white/90 dark:bg-slate-900/90 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-emerald-400'
                }`}
              >
                {lang === 'ar' ? wilaya.nameAr : wilaya.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Clicked Target Coordinate Beacon */}
      {clickedTarget && (
        <div className="absolute top-24 left-1/2 -translate-x-1/2 z-20 bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-800 text-slate-800 dark:text-slate-100 text-xs px-3 py-2 rounded-xl shadow-lg flex items-center gap-2">
          <MapPin className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>
            {t.selectedPoint}{' '}
            <strong dir="ltr">
              {clickedTarget.lat.toFixed(4)}, {clickedTarget.lng.toFixed(4)}
            </strong>
          </span>
          <button
            type="button"
            onClick={() => {
              onMapClickLocation(clickedTarget);
              setClickedTarget(null);
            }}
            className="ms-1 px-2 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-md text-[11px] font-medium transition flex items-center gap-1"
          >
            <Sparkles className="w-3 h-3" />
            <span>{t.askAboutHere}</span>
          </button>
          <button
            type="button"
            onClick={() => setClickedTarget(null)}
            className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Active Route Card */}
      {route && (
        <div className="absolute bottom-4 start-4 z-10 max-w-sm bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-emerald-200 dark:border-emerald-800 rounded-xl p-3 shadow-lg pointer-events-auto">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400 font-semibold text-xs">
              <RouteIcon className="w-4 h-4" />
              <span>{route.title}</span>
            </div>
          </div>
          <div className="flex items-center gap-3 mt-1.5 text-xs text-slate-600 dark:text-slate-300">
            {route.distance && (
              <span className="font-medium bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded text-slate-700 dark:text-slate-200">
                {route.distance}
              </span>
            )}
            {route.duration && (
              <span className="font-medium bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 px-2 py-0.5 rounded">
                {route.duration}
              </span>
            )}
          </div>
          {route.waypoints && route.waypoints.length > 0 && (
            <div className="mt-2 text-[11px] text-slate-500 dark:text-slate-400">
              {route.waypoints.length} {t.stopsPlotted}
            </div>
          )}
        </div>
      )}

      {/* Primary Map Canvas */}
      <div className="w-full h-full flex-1">
        {shouldUseGoogleMaps ? (
          <APIProvider apiKey={apiKey} language={lang} region="DZ">
            <Map
              mapId="DEMO_MAP_ID"
              defaultCenter={center}
              defaultZoom={zoom}
              colorScheme={isDark ? 'DARK' : 'LIGHT'}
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
                center={center}
                zoom={zoom}
                selectedPlace={selectedPlace}
                onViewportChange={onViewportChange}
              />
              <RoutePolyline route={route} />

              {filteredPlaces.map((place, idx) => {
                const catConfig = CATEGORY_COLORS[place.category] || CATEGORY_COLORS.other;
                const isSelected = selectedPlace?.id === place.id;
                const isHovered = hoveredPlaceId === place.id;
                const displayName = getPlaceName(place);

                return (
                  <AdvancedMarker
                    key={place.id || `${place.lat}-${place.lng}-${idx}`}
                    position={{ lat: place.lat, lng: place.lng }}
                    onClick={() => onSelectPlace(place)}
                    title={displayName}
                    zIndex={isSelected ? 50 : isHovered ? 40 : 10}
                  >
                    <div
                      onMouseEnter={() => setHoveredPlaceId(place.id)}
                      onMouseLeave={() => setHoveredPlaceId(null)}
                      className={`relative flex items-center justify-center cursor-pointer transition-transform duration-200 ${
                        isSelected ? 'scale-125' : 'hover:scale-110'
                      }`}
                    >
                      <div
                        className={`w-7 h-7 rounded-full shadow-md flex items-center justify-center text-white border-2 border-white ${
                          catConfig.bg
                        } ${isSelected ? 'ring-3 ring-emerald-500 ring-offset-1' : ''}`}
                      >
                        {place.isUnesco ? (
                          <Landmark className="w-3.5 h-3.5" />
                        ) : (
                          <MapPin className="w-3.5 h-3.5" />
                        )}
                      </div>
                      {/* Show floating label ONLY when selected or hovered to prevent overlapping labels */}
                      {(isSelected || isHovered) && (
                        <span className="absolute -bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap px-2 py-0.5 rounded bg-slate-900/90 text-white text-[10px] font-semibold pointer-events-none shadow-md z-50">
                          {displayName}
                        </span>
                      )}
                    </div>
                  </AdvancedMarker>
                );
              })}

              {clickedTarget && (
                <AdvancedMarker position={clickedTarget} title={t.selectedPoint}>
                  <div className="w-6 h-6 rounded-full bg-emerald-600/30 border-2 border-emerald-600 animate-ping flex items-center justify-center" />
                </AdvancedMarker>
              )}

              {selectedPlace && (
                <InfoWindow
                  position={{ lat: selectedPlace.lat, lng: selectedPlace.lng }}
                  onCloseClick={() => onSelectPlace(null)}
                  maxWidth={320}
                >
                  <div
                    dir={lang === 'ar' ? 'rtl' : 'ltr'}
                    className="p-1 space-y-2 text-slate-800 font-sans"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span
                            className={`inline-block px-1.5 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider text-white ${
                              CATEGORY_COLORS[selectedPlace.category]?.bg || 'bg-slate-700'
                            }`}
                          >
                            {t.categories[selectedPlace.category] || selectedPlace.category}
                          </span>
                          {selectedPlace.isUnesco && (
                            <span className="inline-block px-1.5 py-0.5 rounded text-[10px] font-semibold bg-amber-100 text-amber-800">
                              UNESCO
                            </span>
                          )}
                        </div>
                        <h3 className="font-semibold text-sm text-slate-900 mt-1 leading-tight">
                          {getPlaceName(selectedPlace)}
                        </h3>
                      </div>
                      {selectedPlace.rating && (
                        <div className="flex items-center gap-1 bg-amber-50 border border-amber-200 px-1.5 py-0.5 rounded text-xs font-semibold text-amber-800">
                          <Star className="w-3 h-3 fill-amber-400 text-amber-500" />
                          <span>{selectedPlace.rating.toFixed(1)}</span>
                        </div>
                      )}
                    </div>

                    <p className="text-xs text-slate-600 leading-snug">
                      {getPlaceAddress(selectedPlace)}
                    </p>

                    {getPlaceHours(selectedPlace) && (
                      <div className="text-[11px] text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded font-medium">
                        {getPlaceHours(selectedPlace)}
                      </div>
                    )}

                    {getPlaceHighlight(selectedPlace) && (
                      <p className="text-xs text-slate-700 italic border-s-2 border-emerald-500 ps-2">
                        "{getPlaceHighlight(selectedPlace)}"
                      </p>
                    )}

                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => onAskAboutPlace(selectedPlace)}
                        className="flex-1 flex items-center justify-center gap-1.5 px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-medium transition"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                        <span>{t.askChatbot}</span>
                      </button>
                      <a
                        href={
                          selectedPlace.mapsUrl ||
                          `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                            `${selectedPlace.name} ${selectedPlace.address}`
                          )}`
                        }
                        target="_blank"
                        rel="noreferrer"
                        className="px-2 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-medium transition flex items-center gap-1"
                        title={t.openInMaps}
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
          <FallbackInteractiveMap
            center={center}
            zoom={zoom}
            places={filteredPlaces}
            selectedPlace={selectedPlace}
            route={route}
            onSelectPlace={onSelectPlace}
            onMapClickLocation={(coords) => setClickedTarget(coords)}
            onAskAboutPlace={onAskAboutPlace}
            onOpenKeySettings={onOpenKeySettings}
            lang={lang}
            isDark={isDark}
            isQuotaFallback={forceFallback}
          />
        )}
      </div>
    </div>
  );
};

const FallbackInteractiveMap: React.FC<{
  center: { lat: number; lng: number };
  zoom: number;
  places: PlaceItem[];
  selectedPlace: PlaceItem | null;
  route: RouteInfo | null;
  onSelectPlace: (place: PlaceItem | null) => void;
  onMapClickLocation: (coords: { lat: number; lng: number }) => void;
  onAskAboutPlace: (place: PlaceItem) => void;
  onOpenKeySettings: () => void;
  lang: Language;
  isDark: boolean;
  isQuotaFallback: boolean;
}> = ({
  center,
  zoom,
  places,
  selectedPlace,
  route,
  onSelectPlace,
  onMapClickLocation,
  onAskAboutPlace,
  onOpenKeySettings,
  lang,
  isDark,
  isQuotaFallback,
}) => {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const t = TRANSLATIONS[lang];
  const scale = Math.pow(2, zoom - 11) * 18;

  const project = (lat: number, lng: number) => {
    const x = 50 + (lng - center.lng) * scale;
    const y = 50 - (lat - center.lat) * scale * 1.25;
    return { x, y };
  };

  const handleCanvasClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = ((e.clientX - rect.left) / rect.width) * 100;
    const clickY = ((e.clientY - rect.top) / rect.height) * 100;
    const lng = center.lng + (clickX - 50) / scale;
    const lat = center.lat - (clickY - 50) / (scale * 1.25);
    onMapClickLocation({ lat, lng });
  };

  const getPlaceName = (p: PlaceItem) => (lang === 'ar' && p.nameAr ? p.nameAr : p.name);
  const getPlaceAddress = (p: PlaceItem) => (lang === 'ar' && p.addressAr ? p.addressAr : p.address);
  const getPlaceHours = (p: PlaceItem) => (lang === 'ar' && p.hoursAr ? p.hoursAr : p.hours);
  const getPlaceHighlight = (p: PlaceItem) => (lang === 'ar' && p.highlightAr ? p.highlightAr : p.highlight);

  return (
    <div
      onClick={handleCanvasClick}
      className={`relative w-full h-full overflow-hidden select-none cursor-crosshair ${
        isDark ? 'bg-slate-900' : 'bg-[#e8edf2]'
      }`}
    >
      {/* Coordinate Grid */}
      <div
        className="absolute inset-0 opacity-25 pointer-events-none"
        style={{
          backgroundImage: isDark
            ? 'radial-gradient(#475569 1px, transparent 1px)'
            : 'radial-gradient(#94a3b8 1px, transparent 1px)',
          backgroundSize: '24px 24px',
        }}
      />

      {/* Vector Road Network */}
      <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-45">
        <defs>
          <pattern id="algeriaRoadGrid" width="120" height="120" patternUnits="userSpaceOnUse">
            <path
              d="M 120 0 L 0 0 0 120"
              fill="none"
              stroke={isDark ? '#1e293b' : '#ffffff'}
              strokeWidth="6"
            />
            <path
              d="M 60 0 L 60 120 M 0 60 L 120 60"
              fill="none"
              stroke={isDark ? '#334155' : '#f8fafc'}
              strokeWidth="2.5"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#algeriaRoadGrid)" />
      </svg>

      {/* Route Polyline */}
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
            stroke="#059669"
            strokeWidth="4.5"
            strokeDasharray="8 4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )}

      {/* Markers — Only show floating label on hover/select to avoid overlap */}
      {places.map((place) => {
        const pt = project(place.lat, place.lng);
        const isSelected = selectedPlace?.id === place.id;
        const isHovered = hoveredId === place.id;
        const catConfig = CATEGORY_COLORS[place.category] || CATEGORY_COLORS.other;

        if (pt.x < -10 || pt.x > 110 || pt.y < -10 || pt.y > 110) return null;

        return (
          <div
            key={place.id}
            onMouseEnter={() => setHoveredId(place.id)}
            onMouseLeave={() => setHoveredId(null)}
            onClick={(e) => {
              e.stopPropagation();
              onSelectPlace(place);
            }}
            title={getPlaceName(place)}
            style={{ left: `${pt.x}%`, top: `${pt.y}%` }}
            className={`absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer transition-transform ${
              isSelected ? 'scale-125 z-30' : isHovered ? 'scale-110 z-25' : 'z-20'
            }`}
          >
            <div
              className={`w-7 h-7 rounded-full shadow-md flex items-center justify-center text-white border-2 border-white ${
                catConfig.bg
              } ${isSelected ? 'ring-3 ring-emerald-500 ring-offset-1' : ''}`}
            >
              {place.isUnesco ? (
                <Landmark className="w-3.5 h-3.5" />
              ) : (
                <MapPin className="w-3.5 h-3.5" />
              )}
            </div>
            {(isSelected || isHovered) && (
              <span className="absolute top-8 left-1/2 -translate-x-1/2 whitespace-nowrap px-2 py-0.5 rounded bg-slate-900/90 text-white text-[10px] font-semibold shadow-md pointer-events-none">
                {getPlaceName(place)}
              </span>
            )}
          </div>
        );
      })}

      {/* Selected Place Popup */}
      {selectedPlace && (
        <div
          dir={lang === 'ar' ? 'rtl' : 'ltr'}
          onClick={(e) => e.stopPropagation()}
          className="absolute bottom-6 left-1/2 -translate-x-1/2 z-30 w-80 max-w-[92%] bg-white dark:bg-slate-900 rounded-xl shadow-2xl border border-slate-200 dark:border-slate-700 p-4"
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="flex items-center gap-1.5 flex-wrap">
                <span
                  className={`inline-block px-2 py-0.5 rounded text-[10px] font-semibold uppercase text-white ${
                    CATEGORY_COLORS[selectedPlace.category]?.bg || 'bg-slate-700'
                  }`}
                >
                  {t.categories[selectedPlace.category] || selectedPlace.category}
                </span>
                {selectedPlace.isUnesco && (
                  <span className="inline-block px-1.5 py-0.5 rounded text-[10px] font-semibold bg-amber-100 text-amber-800">
                    UNESCO
                  </span>
                )}
              </div>
              <h4 className="font-semibold text-slate-900 dark:text-white text-sm mt-1">
                {getPlaceName(selectedPlace)}
              </h4>
            </div>
            {selectedPlace.rating && (
              <div className="flex items-center gap-1 bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800 px-1.5 py-0.5 rounded text-xs font-semibold text-amber-800 dark:text-amber-300">
                <Star className="w-3 h-3 fill-amber-400 text-amber-500" />
                <span>{selectedPlace.rating}</span>
              </div>
            )}
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
            {getPlaceAddress(selectedPlace)}
          </p>
          {getPlaceHours(selectedPlace) && (
            <div className="text-[11px] text-emerald-700 dark:text-emerald-400 mt-1 font-medium">
              {getPlaceHours(selectedPlace)}
            </div>
          )}
          {getPlaceHighlight(selectedPlace) && (
            <p className="text-xs text-slate-600 dark:text-slate-300 italic mt-1.5 ps-2 border-s-2 border-emerald-500">
              "{getPlaceHighlight(selectedPlace)}"
            </p>
          )}
          <div className="mt-3 pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => onAskAboutPlace(selectedPlace)}
              className="flex-1 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-medium transition flex items-center justify-center gap-1.5"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>{t.askChatbot}</span>
            </button>
            <button
              type="button"
              onClick={() => onSelectPlace(null)}
              className="px-2.5 py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 rounded-lg text-xs transition"
            >
              {t.close}
            </button>
          </div>
        </div>
      )}

      {/* Subtle Bottom-Right Fallback Notice */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="absolute bottom-4 end-4 z-20 max-w-xs bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 px-3 py-2 rounded-xl shadow-lg flex items-center justify-between gap-2"
      >
        <div className="flex items-center gap-2 text-[11px]">
          <Key className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
          <span className="line-clamp-2">
            {isQuotaFallback ? t.simulatedQuotaBanner : t.simulatedBanner}
          </span>
        </div>
        <button
          type="button"
          onClick={onOpenKeySettings}
          className="shrink-0 px-2 py-1 bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-medium rounded-lg transition"
        >
          {t.addKey}
        </button>
      </div>

      {/* Center Reticle */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none opacity-40">
        <div className="w-4 h-4 border-2 border-emerald-500 rounded-full" />
      </div>
    </div>
  );
};
