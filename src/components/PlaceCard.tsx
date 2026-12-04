import React from 'react';
import {
  MapPin,
  Star,
  ExternalLink,
  Clock,
  Compass,
  MessageSquare,
} from 'lucide-react';
import { PlaceItem, CategoryType } from '../types';
import { SupportedLanguage, Translations } from '../i18n/translations';

interface PlaceCardProps {
  place: PlaceItem;
  isSelected?: boolean;
  onFocusOnMap: (place: PlaceItem) => void;
  onAskFollowUp?: (place: PlaceItem) => void;
  t?: Translations;
  language?: SupportedLanguage;
}

const CATEGORY_COLORS: Record<CategoryType, { bg: string; text: string; badge: string }> = {
  restaurant: { bg: 'bg-amber-50', text: 'text-amber-700', badge: 'bg-amber-100 text-amber-800' },
  cafe: { bg: 'bg-emerald-50', text: 'text-emerald-700', badge: 'bg-emerald-100 text-emerald-800' },
  sight: { bg: 'bg-blue-50', text: 'text-blue-700', badge: 'bg-blue-100 text-blue-800' },
  museum: { bg: 'bg-purple-50', text: 'text-purple-700', badge: 'bg-purple-100 text-purple-800' },
  park: { bg: 'bg-green-50', text: 'text-green-700', badge: 'bg-green-100 text-green-800' },
  hotel: { bg: 'bg-rose-50', text: 'text-rose-700', badge: 'bg-rose-100 text-rose-800' },
  transit: { bg: 'bg-indigo-50', text: 'text-indigo-700', badge: 'bg-indigo-100 text-indigo-800' },
  shopping: { bg: 'bg-fuchsia-50', text: 'text-fuchsia-700', badge: 'bg-fuchsia-100 text-fuchsia-800' },
  other: { bg: 'bg-slate-50', text: 'text-slate-700', badge: 'bg-slate-100 text-slate-800' },
};

export const PlaceCard: React.FC<PlaceCardProps> = ({
  place,
  isSelected,
  onFocusOnMap,
  onAskFollowUp,
  t,
  language = 'fr',
}) => {
  const cat = CATEGORY_COLORS[place.category] || CATEGORY_COLORS.other;
  const isRTL = language === 'ar';
  const displayName = isRTL && place.nameAr ? place.nameAr : place.name;
  const displayAddress = isRTL && place.addressAr ? place.addressAr : place.address;
  const displayHours = isRTL && place.hoursAr ? place.hoursAr : place.hours;
  const displayHighlight = isRTL && place.highlightAr ? place.highlightAr : place.highlight;

  return (
    <div
      className={`rounded-xl border p-3.5 transition-all ${
        isRTL ? 'text-right' : 'text-left'
      } bg-white dark:bg-slate-900 ${
        isSelected
          ? 'border-blue-500 dark:border-blue-400 shadow-md ring-1 ring-blue-400 bg-blue-50/20 dark:bg-blue-950/30'
          : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 hover:shadow-xs'
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="flex items-center gap-1.5 flex-wrap">
            <span
              className={`px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider ${cat.badge}`}
            >
              {t?.categories[place.category] || place.category}
            </span>
            {place.priceLevel && (
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                {place.priceLevel}
              </span>
            )}
          </div>
          <h4 className="font-semibold text-sm text-slate-900 dark:text-slate-100 mt-1 leading-snug">
            {displayName}
          </h4>
        </div>

        {place.rating && (
          <div className="flex items-center gap-1 bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800 px-2 py-0.5 rounded-lg text-xs font-semibold text-amber-800 dark:text-amber-300 shrink-0">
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

      <p className="text-xs text-slate-600 dark:text-slate-300 mt-1.5 flex items-start gap-1">
        <MapPin className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 shrink-0 mt-0.5" />
        <span className="line-clamp-2">{displayAddress}</span>
      </p>

      {displayHours && (
        <div className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300 mt-1.5 font-medium">
          <Clock className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 shrink-0" />
          <span>{displayHours}</span>
        </div>
      )}

      {displayHighlight && (
        <p
          className={`text-xs text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/70 p-2 rounded-lg mt-2 italic ${
            isRTL ? 'border-r-2 border-blue-400' : 'border-l-2 border-blue-400'
          }`}
        >
          "{displayHighlight}"
        </p>
      )}

      {/* Action Buttons */}
      <div className="mt-3 pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => onFocusOnMap(place)}
          className="flex-1 flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100 dark:hover:bg-blue-900/70 text-blue-700 dark:text-blue-300 text-xs font-medium transition cursor-pointer"
        >
          <Compass className="w-3.5 h-3.5" />
          <span>{t?.viewOnMap || 'View on Map'}</span>
        </button>

        {onAskFollowUp && (
          <button
            type="button"
            onClick={() => onAskFollowUp(place)}
            title={t?.askChatbot || 'Ask a question about this venue'}
            className="flex items-center justify-center gap-1 px-2 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-medium transition cursor-pointer"
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{t?.ask || 'Ask'}</span>
          </button>
        )}

        <a
          href={
            place.mapsUrl ||
            `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
              `${displayName} ${displayAddress}`
            )}`
          }
          target="_blank"
          rel="noreferrer"
          className="p-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-100 transition"
          title={t?.openGoogleMaps || 'Open in Google Maps'}
        >
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>
    </div>
  );
};
