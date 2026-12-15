import type { Locale } from 'src/presentation/locale';
const key = 'dust-wars:language';
export function readLanguage(): Locale {
  try {
    return localStorage.getItem(key) === 'bg-BG' ? 'bg-BG' : 'en-US';
  } catch {
    return 'en-US';
  }
}
export function saveLanguage(language: Locale) {
  try {
    localStorage.setItem(key, language);
  } catch {
    /* Private browsing can disable storage. Keep the session preference. */
  }
}
