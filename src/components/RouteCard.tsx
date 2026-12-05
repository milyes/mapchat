import React from 'react';
import { Route as RouteIcon, Footprints, Car, Train, Navigation } from 'lucide-react';
import { RouteInfo, Language } from '../types';
import { TRANSLATIONS } from '../i18n/translations';

interface RouteCardProps {
  route: RouteInfo;
  lang: Language;
  onFocusRoute?: () => void;
}

const modeIcons: Record<string, React.ReactNode> = {
  WALK: <Footprints className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />,
  DRIVE: <Car className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />,
  TRANSIT: <Train className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />,
  BICYCLE: <Navigation className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />,
};

export const RouteCard: React.FC<RouteCardProps> = ({ route, lang, onFocusRoute }) => {
  const t = TRANSLATIONS[lang];

  return (
    <div className="rounded-xl border border-blue-200 dark:border-blue-800 bg-blue-50/40 dark:bg-blue-950/30 p-3.5 my-2">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-blue-600 text-white rounded-lg">
            <RouteIcon className="w-4 h-4" />
          </div>
          <div>
            <h4 className="font-semibold text-sm text-slate-900 dark:text-white leading-tight">
              {route.title}
            </h4>
            <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 mt-0.5">
              {route.mode && (
                <span className="flex items-center gap-1 font-medium text-slate-700 dark:text-slate-200">
                  {modeIcons[route.mode] || null}
                  {route.mode.toLowerCase()}
                </span>
              )}
              {route.distance && <span>• {route.distance}</span>}
              {route.duration && <span>• {route.duration}</span>}
            </div>
          </div>
        </div>

        {onFocusRoute && (
          <button
            type="button"
            onClick={onFocusRoute}
            className="px-2.5 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-medium transition"
          >
            {t.showRoute}
          </button>
        )}
      </div>

      {route.waypoints && route.waypoints.length > 0 && (
        <div className="mt-3 space-y-1.5 border-t border-blue-200/60 dark:border-blue-800/60 pt-2.5">
          <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
            {t.itineraryWaypoints} ({route.waypoints.length} {t.stops})
          </div>
          <div className="relative ps-4 space-y-2 border-s-2 border-blue-300 dark:border-blue-700 ms-1 mt-1.5">
            {route.waypoints.map((wp, idx) => (
              <div key={idx} className="relative text-xs">
                <span className="absolute -start-[21px] top-0.5 w-2.5 h-2.5 rounded-full bg-blue-600 ring-2 ring-white dark:ring-slate-900" />
                <div className="font-semibold text-slate-800 dark:text-slate-100">{wp.name}</div>
                {wp.stepDescription && (
                  <div className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">
                    {wp.stepDescription}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
