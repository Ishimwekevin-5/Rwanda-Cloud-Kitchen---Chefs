import type { Timestamp } from 'firebase/firestore';
import type { LanguageCode } from './i18n';

const RW_MONTHS = [
  'Mut',
  'Gas',
  'Wer',
  'Mat',
  'Gic',
  'Kam',
  'Nya',
  'Kan',
  'Nze',
  'Ukw',
  'Ugu',
  'Uku',
] as const;

export function timestampToMillis(ts?: Timestamp | null): number | null {
  if (!ts) return null;
  if (typeof ts.toMillis === 'function') {
    const ms = ts.toMillis();
    return Number.isFinite(ms) ? ms : null;
  }
  return null;
}

export function formatRequestTimestamp(ts?: Timestamp | null, lang: LanguageCode = 'rw'): string {
  const ms = timestampToMillis(ts);
  if (ms === null) {
    if (lang === 'fr') return 'À l’instant';
    if (lang === 'en') return 'Just now';
    return 'Ako kanya';
  }

  const date = new Date(ms);
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');

  if (lang === 'rw') {
    const day = String(date.getDate()).padStart(2, '0');
    const month = RW_MONTHS[date.getMonth()];
    const year = date.getFullYear();
    return `${day} ${month} ${year} · ${hh}:${mm}`;
  }

  const locale = lang === 'fr' ? 'fr-FR' : 'en-US';
  return new Intl.DateTimeFormat(locale, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function formatRelativeTime(ts?: Timestamp | null, lang: LanguageCode = 'rw'): string {
  const ms = timestampToMillis(ts);
  if (ms === null) {
    if (lang === 'fr') return 'À l’instant';
    if (lang === 'en') return 'Just now';
    return 'Ako kanya';
  }

  const diffSeconds = Math.max(0, Math.floor((Date.now() - ms) / 1000));
  if (diffSeconds < 60) {
    if (lang === 'fr') return 'À l’instant';
    if (lang === 'en') return 'Just now';
    return 'Ako kanya';
  }

  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) {
    if (lang === 'fr') return `il y a ${diffMinutes} min`;
    if (lang === 'en') return `${diffMinutes}m ago`;
    return `hashize iminota ${diffMinutes}`;
  }

  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) {
    if (lang === 'fr') return `il y a ${diffHours} h`;
    if (lang === 'en') return `${diffHours}h ago`;
    return `hashize amasaha ${diffHours}`;
  }

  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 30) {
    if (lang === 'fr') return `il y a ${diffDays} j`;
    if (lang === 'en') return `${diffDays}d ago`;
    return `hashize iminsi ${diffDays}`;
  }

  const diffMonths = Math.floor(diffDays / 30);
  if (lang === 'fr') return `il y a ${diffMonths} mois`;
  if (lang === 'en') return `${diffMonths}mo ago`;
  return `hashize amezi ${diffMonths}`;
}
