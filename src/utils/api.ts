import { Language } from '../types';
import { TRANSLATIONS } from '../i18n/translations';

export async function safeFetchJson<T>(
  input: RequestInfo | URL,
  init?: RequestInit,
  lang: Language = 'fr'
): Promise<{ ok: boolean; status: number; data: T | null; error?: string }> {
  const response = await fetch(input, init);
  const contentType = response.headers.get('content-type') || '';

  if (!contentType.toLowerCase().includes('application/json')) {
    const preview = await response.text().catch(() => '');
    const isHtml = preview.trim().toLowerCase().startsWith('<!doctype') || preview.trim().startsWith('<html');
    return {
      ok: false,
      status: response.status,
      data: null,
      error: isHtml
        ? TRANSLATIONS[lang].serverRestartingError
        : `${TRANSLATIONS[lang].serverRestartingError} (HTTP ${response.status})`,
    };
  }

  const data = (await response.json()) as T & { error?: string };
  if (!response.ok) {
    return {
      ok: false,
      status: response.status,
      data,
      error: data?.error || `HTTP ${response.status}`,
    };
  }

  return {
    ok: true,
    status: response.status,
    data,
  };
}
