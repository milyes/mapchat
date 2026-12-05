import React, { useEffect, useRef } from 'react';
import Markdown from 'react-markdown';
import {
  Bot,
  User,
  Sparkles,
  Search,
  ExternalLink,
  MapPin,
  AlertCircle,
  Compass,
  CalendarCheck,
  Navigation,
  UtensilsCrossed,
  RotateCw,
  Zap,
} from 'lucide-react';
import { ChatMessage, PlaceItem, AssistantRole, Language } from '../types';
import { PlaceCard } from './PlaceCard';
import { RouteCard } from './RouteCard';
import { TRANSLATIONS } from '../i18n/translations';

interface ChatThreadProps {
  messages: ChatMessage[];
  isLoading: boolean;
  currentRole: AssistantRole;
  selectedPlace: PlaceItem | null;
  lang: Language;
  onFocusPlace: (place: PlaceItem) => void;
  onSelectPrompt: (promptText: string) => void;
  onAskFollowUp: (place: PlaceItem) => void;
  onRetryMessage: (failedMessage: ChatMessage) => void;
}

const roleIconMap: Record<string, React.ReactNode> = {
  Compass: <Compass className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />,
  CalendarCheck: <CalendarCheck className="w-5 h-5 text-sky-600 dark:text-sky-400" />,
  Navigation: <Navigation className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />,
  UtensilsCrossed: <UtensilsCrossed className="w-5 h-5 text-amber-600 dark:text-amber-400" />,
};

export const ChatThread: React.FC<ChatThreadProps> = ({
  messages,
  isLoading,
  currentRole,
  selectedPlace,
  lang,
  onFocusPlace,
  onSelectPrompt,
  onAskFollowUp,
  onRetryMessage,
}) => {
  const bottomRef = useRef<HTMLDivElement>(null);
  const t = TRANSLATIONS[lang];

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const roleName = lang === 'ar' ? currentRole.nameAr : currentRole.name;
  const roleDesc = lang === 'ar' ? currentRole.descriptionAr : currentRole.description;
  const suggestedQueries =
    lang === 'ar' ? currentRole.suggestedQueriesAr : currentRole.suggestedQueries;

  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-5 bg-slate-50/50 dark:bg-slate-950/60">
      {/* Welcome Screen */}
      {messages.length === 0 && (
        <div className="max-w-lg mx-auto py-8 text-center space-y-5">
          <div className="w-14 h-14 rounded-2xl bg-white dark:bg-slate-900 shadow-sm border border-slate-200 dark:border-slate-800 flex items-center justify-center mx-auto">
            {roleIconMap[currentRole.iconName] || <Bot className="w-7 h-7 text-emerald-600" />}
          </div>

          <div className="space-y-1">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white tracking-tight">
              {roleName}
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 max-w-sm mx-auto leading-relaxed">
              {roleDesc}
            </p>
          </div>

          {/* Prompt Suggestions */}
          <div className="pt-2 space-y-2">
            <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider text-center">
              {t.suggestedQuestions}
            </div>
            <div className="grid gap-2">
              {suggestedQueries.map((query, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => onSelectPrompt(query)}
                  className={`w-full ${
                    lang === 'ar' ? 'text-right' : 'text-left'
                  } p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-emerald-400 dark:hover:border-emerald-700 hover:bg-emerald-50/40 dark:hover:bg-emerald-950/30 text-xs text-slate-700 dark:text-slate-200 hover:text-emerald-900 dark:hover:text-emerald-200 transition flex items-center gap-2 group shadow-2xs`}
                >
                  <Sparkles className="w-3.5 h-3.5 text-emerald-500 shrink-0 group-hover:scale-110 transition" />
                  <span className="line-clamp-2">{query}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200/80 dark:border-slate-800 flex items-center justify-center gap-4 text-[11px] text-slate-500 dark:text-slate-400">
            <span className="flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              {t.liveMapsData}
            </span>
            <span className="flex items-center gap-1">
              <Search className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
              {t.searchGroundedTag}
            </span>
          </div>
        </div>
      )}

      {/* Messages Thread */}
      {messages.map((msg) => {
        const isUser = msg.role === 'user';

        return (
          <div
            key={msg.id}
            className={`flex gap-3 text-sm ${isUser ? 'justify-end' : 'justify-start'}`}
          >
            {!isUser && (
              <div className="w-8 h-8 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xs flex items-center justify-center shrink-0 mt-0.5">
                {roleIconMap[currentRole.iconName] || <Bot className="w-4 h-4 text-emerald-600" />}
              </div>
            )}

            <div className={`max-w-[85%] space-y-2.5 ${isUser ? 'items-end' : 'items-start'}`}>
              <div
                className={`rounded-2xl px-4 py-3 leading-relaxed shadow-2xs ${
                  isUser
                    ? 'bg-emerald-600 text-white rounded-be-xs'
                    : msg.isError
                    ? 'bg-rose-50/70 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800/70 text-slate-800 dark:text-slate-100 rounded-bs-xs'
                    : 'bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 text-slate-800 dark:text-slate-100 rounded-bs-xs'
                }`}
              >
                {/* Error Banner + Retry Request Button */}
                {msg.isError && (
                  <div className="flex items-center justify-between gap-2 text-rose-600 dark:text-rose-400 text-xs mb-2 font-medium">
                    <div className="flex items-center gap-1.5">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>{t.failedRequest}</span>
                    </div>
                  </div>
                )}

                {/* Markdown Text */}
                <div
                  className={`prose prose-sm max-w-none break-words ${
                    isUser
                      ? 'text-white prose-headings:text-white prose-p:text-white prose-a:text-emerald-100 prose-strong:text-white'
                      : 'text-slate-800 dark:text-slate-100 prose-headings:text-slate-900 dark:prose-headings:text-white prose-a:text-emerald-600 dark:prose-a:text-emerald-400 prose-strong:text-slate-900 dark:prose-strong:text-white'
                  }`}
                >
                  <Markdown>{msg.text}</Markdown>
                </div>

                {/* Retry Action on Failed Messages */}
                {msg.isError && msg.originalQuery && (
                  <div className="mt-3 pt-2 border-t border-rose-200/70 dark:border-rose-800/50">
                    <button
                      type="button"
                      disabled={isLoading}
                      onClick={() => onRetryMessage(msg)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white text-xs font-medium transition cursor-pointer"
                    >
                      <RotateCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
                      <span>{isLoading ? t.retrying : t.retryRequest}</span>
                    </button>
                  </div>
                )}

                {/* Assistant Metadata Footer — Hide Grounded badge on error messages */}
                {!isUser && (
                  <div className="mt-2.5 pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2 text-[10px] text-slate-400">
                    <div className="flex items-center gap-2">
                      {msg.modelUsed && (
                        <span className="font-mono bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded text-slate-600 dark:text-slate-300">
                          {msg.modelUsed}
                        </span>
                      )}
                      {!msg.isError && msg.grounded && (
                        <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 px-1.5 py-0.5 rounded">
                          <Sparkles className="w-2.5 h-2.5 text-emerald-600 dark:text-emerald-400" />
                          {t.searchGroundedTag}
                        </span>
                      )}
                      {!msg.isError && msg.fallbackUsed && (
                        <span className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/60 px-1.5 py-0.5 rounded">
                          <Zap className="w-2.5 h-2.5 text-amber-600 dark:text-amber-400" />
                          {t.directMode}
                        </span>
                      )}
                    </div>
                    <span>
                      {new Date(msg.timestamp).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>
                )}
              </div>

              {/* Embedded Route Card */}
              {msg.route && <RouteCard route={msg.route} lang={lang} />}

              {/* Embedded Places */}
              {msg.places && msg.places.length > 0 && (
                <div className="space-y-2 mt-1">
                  <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-medium px-1">
                    <span className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                      {t.referencedLocations} ({msg.places.length})
                    </span>
                    <span className="text-[11px] text-slate-400">{t.plottedOnMap}</span>
                  </div>
                  <div className="grid gap-2 sm:grid-cols-1">
                    {msg.places.map((place) => (
                      <PlaceCard
                        key={place.id}
                        place={place}
                        lang={lang}
                        isSelected={selectedPlace?.id === place.id}
                        onFocusOnMap={onFocusPlace}
                        onAskFollowUp={onAskFollowUp}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Grounding Sources */}
              {!msg.isError && msg.sources && msg.sources.length > 0 && (
                <div className="bg-white/80 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800 rounded-xl p-2.5 text-xs text-slate-600 dark:text-slate-300 space-y-1.5">
                  <div className="flex items-center gap-1 text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    <Search className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                    <span>{t.groundingSources}</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {msg.sources.map((src, idx) => (
                      <a
                        key={idx}
                        href={src.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-[11px] transition line-clamp-1 max-w-xs"
                      >
                        <span className="truncate">{src.title}</span>
                        <ExternalLink className="w-2.5 h-2.5 shrink-0 text-slate-400" />
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {isUser && (
              <div className="w-8 h-8 rounded-xl bg-emerald-600 text-white shadow-2xs flex items-center justify-center shrink-0 mt-0.5">
                <User className="w-4 h-4" />
              </div>
            )}
          </div>
        );
      })}

      {/* Loading Indicator */}
      {isLoading && (
        <div className="flex gap-3 text-sm">
          <div className="w-8 h-8 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xs flex items-center justify-center shrink-0">
            <Bot className="w-4 h-4 text-emerald-600 dark:text-emerald-400 animate-pulse" />
          </div>
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl rounded-bs-xs px-4 py-3 shadow-2xs space-y-2">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-200">
              <Sparkles className="w-4 h-4 text-emerald-600 dark:text-emerald-400 animate-spin" />
              <span>{t.thinkingMessage}</span>
            </div>
            <div className="flex gap-1.5 pt-1">
              <span className="w-2 h-2 rounded-full bg-emerald-600 animate-bounce" />
              <span className="w-2 h-2 rounded-full bg-emerald-600 animate-bounce [animation-delay:0.2s]" />
              <span className="w-2 h-2 rounded-full bg-emerald-600 animate-bounce [animation-delay:0.4s]" />
            </div>
          </div>
        </div>
      )}

      <div ref={bottomRef} />
    </div>
  );
};
