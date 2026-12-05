import React, { useState, useRef, useEffect } from 'react';
import { Send, MapPin, Sparkles, X } from 'lucide-react';
import { AssistantRole, Language } from '../types';
import { TRANSLATIONS } from '../i18n/translations';

interface ChatInputProps {
  onSendMessage: (message: string) => void;
  isLoading: boolean;
  currentRole: AssistantRole;
  mapCenter: { lat: number; lng: number };
  zoom: number;
  focusedLocationName?: string;
  onClearLocationContext?: () => void;
  lang: Language;
}

export const ChatInput: React.FC<ChatInputProps> = ({
  onSendMessage,
  isLoading,
  currentRole,
  mapCenter,
  zoom,
  focusedLocationName,
  onClearLocationContext,
  lang,
}) => {
  const [text, setText] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const t = TRANSLATIONS[lang];

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(
        textareaRef.current.scrollHeight,
        140
      )}px`;
    }
  }, [text]);

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!text.trim() || isLoading) return;
    onSendMessage(text.trim());
    setText('');
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const placeholder =
    lang === 'ar' ? currentRole.promptPlaceholderAr : currentRole.promptPlaceholder;

  return (
    <div className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 shrink-0">
      <div className="flex items-center justify-between gap-2 mb-2 px-1 text-[11px] text-slate-500 dark:text-slate-400">
        <div className="flex items-center gap-1.5 truncate">
          <MapPin className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span className="truncate">
            {t.mapFocus}{' '}
            <strong className="text-slate-700 dark:text-slate-200">
              {focusedLocationName || `${mapCenter.lat.toFixed(3)}, ${mapCenter.lng.toFixed(3)}`}
            </strong>{' '}
            (Zoom {zoom})
          </span>
          {focusedLocationName && onClearLocationContext && (
            <button
              type="button"
              onClick={onClearLocationContext}
              className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-0.5"
              title={t.resetViewport}
            >
              <X className="w-3 h-3" />
            </button>
          )}
        </div>
        <span className="hidden sm:inline text-slate-400">{t.shiftEnterHint}</span>
      </div>

      <form onSubmit={handleSubmit} className="relative flex items-end gap-2">
        <div className="relative flex-1 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 focus-within:border-emerald-500 focus-within:bg-white dark:focus-within:bg-slate-900 rounded-xl transition-all">
          <textarea
            ref={textareaRef}
            rows={1}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            disabled={isLoading}
            className="w-full bg-transparent px-3.5 py-2.5 text-xs sm:text-sm text-slate-800 dark:text-slate-100 placeholder-slate-400 resize-none focus:outline-none max-h-36 min-h-[42px]"
          />
        </div>

        <button
          type="submit"
          disabled={!text.trim() || isLoading}
          className="h-[42px] px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-200 dark:disabled:bg-slate-800 disabled:text-slate-400 disabled:cursor-not-allowed text-white font-medium text-xs sm:text-sm flex items-center justify-center gap-1.5 shadow-sm transition shrink-0"
        >
          {isLoading ? (
            <Sparkles className="w-4 h-4 animate-spin" />
          ) : (
            <>
              <span>{t.send}</span>
              <Send className={`w-3.5 h-3.5 ${lang === 'ar' ? 'rotate-180' : ''}`} />
            </>
          )}
        </button>
      </form>
    </div>
  );
};
