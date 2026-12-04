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
} from 'lucide-react';
import { ChatMessage, PlaceItem, AssistantRole } from '../types';
import { PlaceCard } from './PlaceCard';
import { RouteCard } from './RouteCard';
import { SupportedLanguage, Translations } from '../i18n/translations';

export interface ChatThreadProps {
  messages: ChatMessage[];
  isLoading: boolean;
  currentRole: AssistantRole;
  selectedPlace: PlaceItem | null;
  onFocusPlace: (place: PlaceItem) => void;
  onSelectPrompt: (promptText: string) => void;
  onAskFollowUp: (place: PlaceItem) => void;
  language: SupportedLanguage;
  t: Translations;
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
  onFocusPlace,
  onSelectPrompt,
  onAskFollowUp,
  language,
  t,
}) => {
  const bottomRef = useRef<HTMLDivElement>(null);
  const isRTL = language === 'ar';
  const roleT = t.roles[currentRole.id as keyof typeof t.roles];
  const suggestedQueries = roleT?.suggestedQueries || currentRole.suggestedQueries;

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  return (
    <div
      dir={isRTL ? 'rtl' : 'ltr'}
      className="flex-1 overflow-y-auto p-4 space-y-5 bg-slate-50/50 dark:bg-slate-950/60 transition-colors duration-200"
    >
      {/* Welcome Screen if no messages */}
      {messages.length === 0 && (
        <div className="max-w-lg mx-auto py-8 text-center space-y-5 animate-in fade-in duration-300">
          <div className="w-14 h-14 rounded-2xl bg-white dark:bg-slate-900 shadow-sm border border-slate-200 dark:border-slate-800 flex items-center justify-center mx-auto">
            {roleIconMap[currentRole.iconName] || <Bot className="w-7 h-7 text-blue-600 dark:text-blue-400" />}
          </div>

          <div className="space-y-1">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100 tracking-tight">
              {roleT?.name || currentRole.name}
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 max-w-sm mx-auto leading-relaxed">
              {roleT?.description || currentRole.description}
            </p>
          </div>

          {/* Prompt Suggestions */}
          <div className="pt-2 space-y-2">
            <div className="text-[11px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider text-center">
              {t.suggestedQuestions}
            </div>
            <div className="grid gap-2">
              {suggestedQueries.map((query, idx) => (
                <button
                  key={idx}
                  onClick={() => onSelectPrompt(query)}
                  className={`w-full ${
                    isRTL ? 'text-right' : 'text-left'
                  } p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-300 dark:hover:border-blue-700 hover:bg-blue-50/40 dark:hover:bg-slate-800 text-xs text-slate-700 dark:text-slate-200 hover:text-blue-900 dark:hover:text-blue-300 transition flex items-center gap-2 group shadow-2xs cursor-pointer`}
                >
                  <Sparkles className="w-3.5 h-3.5 text-blue-500 dark:text-blue-400 shrink-0 group-hover:scale-110 transition" />
                  <span className="line-clamp-1">{query}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200/80 dark:border-slate-800 flex flex-wrap items-center justify-center gap-3 text-[11px] text-slate-500 dark:text-slate-400">
            <span className="flex items-center gap-1 font-medium text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800">
              <span>🇩🇿</span>
              <span>{t.algeriaBadge}</span>
            </span>
            <span className="flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
              {t.liveMapsData}
            </span>
            <span className="flex items-center gap-1">
              <Search className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              {t.searchGrounded}
            </span>
            <span className="font-mono text-[10px] text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/60 px-2 py-0.5 rounded border border-indigo-200 dark:border-indigo-800">
              GEMINI CORE 2.6 PRO • IA22_LOGIC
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
            className={`flex gap-3 text-sm animate-in fade-in duration-200 ${
              isUser ? 'justify-end' : 'justify-start'
            }`}
          >
            {/* Assistant Avatar */}
            {!isUser && (
              <div className="w-8 h-8 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xs flex items-center justify-center shrink-0 mt-0.5">
                {roleIconMap[currentRole.iconName] || <Bot className="w-4 h-4 text-blue-600 dark:text-blue-400" />}
              </div>
            )}

            {/* Message Bubble Container */}
            <div className={`max-w-[85%] space-y-2.5 ${isUser ? 'items-end' : 'items-start'}`}>
              <div
                className={`rounded-2xl px-4 py-3 leading-relaxed shadow-2xs ${
                  isUser
                    ? 'bg-blue-600 text-white rounded-br-xs'
                    : 'bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 text-slate-800 dark:text-slate-100 rounded-bl-xs'
                }`}
              >
                {/* Error Banner */}
                {msg.isError && (
                  <div className="flex items-center gap-2 text-rose-600 dark:text-rose-400 text-xs mb-2 font-medium">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{t.requestFailed}</span>
                  </div>
                )}

                {/* Markdown text */}
                <div
                  className={`prose prose-sm max-w-none break-words ${
                    isUser
                      ? 'text-white prose-headings:text-white prose-p:text-white prose-a:text-blue-100 prose-strong:text-white'
                      : 'text-slate-800 dark:text-slate-100 dark:prose-invert prose-headings:text-slate-900 dark:prose-headings:text-slate-100 prose-a:text-blue-600 dark:prose-a:text-blue-400 prose-strong:text-slate-900 dark:prose-strong:text-white'
                  }`}
                >
                  <Markdown>{msg.text}</Markdown>
                </div>

                {/* Assistant Metadata Footer */}
                {!isUser && (
                  <div className="mt-2.5 pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2 text-[10px] text-slate-400 dark:text-slate-500">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {msg.modelUsed && (
                        <span className="font-mono bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded text-slate-600 dark:text-slate-300">
                          {msg.modelUsed}
                        </span>
                      )}
                      {msg.coreAttestation && (
                        <span
                          title={`${msg.coreAttestation.namespace} • ${msg.coreAttestation.traceId}`}
                          className="font-mono bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 px-1.5 py-0.5 rounded border border-indigo-100 dark:border-indigo-800"
                        >
                          {msg.coreAttestation.module}
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 px-1.5 py-0.5 rounded">
                        <Sparkles className="w-2.5 h-2.5 text-emerald-600 dark:text-emerald-400" />
                        {t.groundedTag}
                      </span>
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

              {/* Embedded Route Card if any */}
              {msg.route && <RouteCard route={msg.route} t={t} language={language} />}

              {/* Embedded Places Grid / Cards if any */}
              {msg.places && msg.places.length > 0 && (
                <div className="space-y-2 mt-1">
                  <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-medium px-1">
                    <span className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                      {t.referencedLocations} ({msg.places.length})
                    </span>
                    <span className="text-[11px] text-slate-400 dark:text-slate-500">{t.plottedOnMap}</span>
                  </div>
                  <div className="grid gap-2 sm:grid-cols-1">
                    {msg.places.map((place) => (
                      <PlaceCard
                        key={place.id}
                        place={place}
                        isSelected={selectedPlace?.id === place.id}
                        onFocusOnMap={onFocusPlace}
                        onAskFollowUp={onAskFollowUp}
                        t={t}
                        language={language}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Grounding Sources Preview */}
              {msg.sources && msg.sources.length > 0 && (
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
                        <ExternalLink className="w-2.5 h-2.5 shrink-0 text-slate-400 dark:text-slate-500" />
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* User Avatar */}
            {isUser && (
              <div className="w-8 h-8 rounded-xl bg-blue-600 text-white shadow-2xs flex items-center justify-center shrink-0 mt-0.5">
                <User className="w-4 h-4" />
              </div>
            )}
          </div>
        );
      })}

      {/* Loading Thinking Indicator */}
      {isLoading && (
        <div className="flex gap-3 text-sm animate-in fade-in duration-200">
          <div className="w-8 h-8 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xs flex items-center justify-center shrink-0">
            <Bot className="w-4 h-4 text-blue-600 dark:text-blue-400 animate-pulse" />
          </div>
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl rounded-bl-xs px-4 py-3 shadow-2xs space-y-2">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-200">
              <Sparkles className="w-4 h-4 text-blue-600 dark:text-blue-400 animate-spin" />
              <span>{t.thinkingMessage}</span>
            </div>
            <div className="flex gap-1.5 pt-1">
              <span className="w-2 h-2 rounded-full bg-blue-600 animate-bounce" />
              <span className="w-2 h-2 rounded-full bg-blue-600 animate-bounce [animation-delay:0.2s]" />
              <span className="w-2 h-2 rounded-full bg-blue-600 animate-bounce [animation-delay:0.4s]" />
            </div>
          </div>
        </div>
      )}

      <div ref={bottomRef} />
    </div>
  );
};
