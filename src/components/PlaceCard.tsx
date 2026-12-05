import React from 'react';
import {
  MapPin,
  Star,
  ExternalLink,
  Clock,
  Compass,
  MessageSquare,
  Landmark,
} from 'lucide-react';
import { PlaceItem, CategoryType, Language } from '../types';
import { TRANSLATIONS } from '../i18n/translations';

interface PlaceCardProps {
  place: PlaceItem;
  lang: Language;
  isSelected?: boolean;
  onFocusOnMap: (place: PlaceItem) => void;
  onAskFollowUp?: (place: PlaceItem) => void;
}

const CATEGORY_COLORS: Record<CategoryType, { badge: string }> = {
  restaurant: { badge: 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300' },
  cafe: { badge: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300' },
  sight: { badge: 'bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300' },
  museum: { badge: 'bg-purple-100 text-purple-800 dark:bg-purple-950/60 dark:text-purple-300' },
  park: { badge: 'bg-green-100 text-green-800 dark:bg-green-950/60 dark:text-green-300' },
  hotel: { badge: 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300' },
  transit: { badge: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300' },
  shopping: { badge: 'bg-fuchsia-100 text-fuchsia-800 dark:bg-fuchsia-950/60 dark:text-fuchsia-300' },
  other: { badge: 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300' },
};

export const PlaceCard: React.FC<PlaceCardProps> = ({
  place,
  lang,
  isSelected,
  onFocusOnMap,
  onAskFollowUp,
}) => {
  const t = TRANSLATIONS[lang];
  const cat = CATEGORY_COLORS[place.category] || CATEGORY_COLORS.other;

  const displayName = lang === 'ar' && place.nameAr ? place.nameAr : place.name;
  const displayAddress = lang === 'ar' && place.addressAr ? place.addressAr : place.address;
  const displayHours = lang === 'ar' && place.hoursAr ? place.hoursAr : place.hours;
  const displayHighlight = lang === 'ar' && place.highlightAr ? place.highlightAr : place.highlight;

  return (
    <div
      className={`rounded-xl border p-3.5 transition-all bg-white dark:bg-slate-900 ${
        lang === 'ar' ? 'text-right' : 'text-left'
      } ${
        isSelected
          ? 'border-emerald-500 shadow-md ring-1 ring-emerald-400 bg-emerald-50/20 dark:bg-emerald-950/20'
          : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 hover:shadow-xs'
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="flex items-center gap-1.5 flex-wrap">
            <span
              className={`px-2 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider ${cat.badge}`}
            >
              {t.categories[place.category] || place.category}
            </span>
            {place.isUnesco && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300 text-[10px] font-semibold">
                <Landmark className="w-2.5 h-2.5" />
                <span>{t.unescoBadge}</span>
              </span>
            )}
            {place.priceLevel && (
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                {place.priceLevel}
              </span>
            )}
          </div>
          <h4 className="font-semibold text-sm text-slate-900 dark:text-white mt-1.5 leading-snug">
            {displayName}
          </h4>
        </div>

        {place.rating && (
          <div className="flex items-center gap-1 bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 px-2 py-0.5 rounded-lg text-xs font-semibold text-amber-800 dark:text-amber-300 shrink-0">
            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
            <span>{place.rating.toFixed(1)}</span>
            {place.reviewCount && (
              <span className="text-[10px] text-amber-600 dark:text-amber-400 font-normal">
                ({place.reviewCount > 1000 ? `${(place.reviewCount / 1000).toFixed(1)}k` : place.reviewCount})
              </span>
            )}
          </div>
        )}
      </div>

      <p className="text-xs text-slate-600 dark:text-slate-400 mt-1.5 flex items-start gap-1">
        <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
        <span className="line-clamp-2">{displayAddress}</span>
      </p>

      {displayHours && (
        <div className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-400 mt-1.5 font-medium">
          <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <span>{displayHours}</span>
        </div>
      )}

      {displayHighlight && (
        <p className="text-xs text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/70 p-2 rounded-lg mt-2 italic border-s-2 border-emerald-500">
          "{displayHighlight}"
        </p>
      )}

      <div className="mt-3 pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => onFocusOnMap(place)}
          className="flex-1 flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300 text-xs font-medium transition"
        >
          <Compass className="w-3.5 h-3.5" />
          <span>{t.viewOnMap}</span>
        </button>

        {onAskFollowUp && (
          <button
            type="button"
            onClick={() => onAskFollowUp(place)}
            title={t.askChatbot}
            className="flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-medium transition"
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{t.ask}</span>
          </button>
        )}

        <a
          href={
            place.mapsUrl ||
            `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
              `${place.name} ${place.address}`
            )}`
          }
          target="_blank"
          rel="noreferrer"
          className="p-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-300 hover:text-slate-800 transition"
          title={t.openInMaps}
        >
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>
    </div>
  );
};
