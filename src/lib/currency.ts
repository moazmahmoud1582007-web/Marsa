import { Currency, Language } from '../types';

export const CURRENCY_RATES: Record<Currency, number> = {
  USD: 1,
  EUR: 0.92,
  GBP: 0.79,
  EGP: 49.5,
};

export const CURRENCY_LABELS: Record<Currency, { symbol: string; labelEn: string; labelAr: string }> = {
  USD: { symbol: '$', labelEn: 'USD', labelAr: 'دولار' },
  EUR: { symbol: '€', labelEn: 'EUR', labelAr: 'يورو' },
  GBP: { symbol: '£', labelEn: 'GBP', labelAr: 'إسترليني' },
  EGP: { symbol: 'EGP ', labelEn: 'EGP', labelAr: 'ج.م' },
};

export function formatMoney(amountUsd: number, currency: Currency, lang: Language = 'en'): string {
  const rate = CURRENCY_RATES[currency] ?? 1;
  const converted = Math.round(amountUsd * rate);
  const formatted = new Intl.NumberFormat(lang === 'ar' ? 'ar-EG' : 'en-US', {
    maximumFractionDigits: 0,
  }).format(converted);

  if (currency === 'EGP') {
    return lang === 'ar' ? `${formatted} ج.م` : `${formatted} EGP`;
  }
  return `${CURRENCY_LABELS[currency].symbol}${formatted}`;
}

export function calculateNights(checkIn: string, checkOut: string): number {
  const start = new Date(checkIn);
  const end = new Date(checkOut);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return 3;
  const diffMs = end.getTime() - start.getTime();
  const days = Math.round(diffMs / (1000 * 60 * 60 * 24));
  return Math.max(1, Math.min(365, days));
}

export function formatDateRange(checkIn: string, checkOut: string, lang: Language): string {
  const opts: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric', year: 'numeric' };
  const locale = lang === 'ar' ? 'ar-EG' : 'en-US';
  try {
    const a = new Date(checkIn).toLocaleDateString(locale, opts);
    const b = new Date(checkOut).toLocaleDateString(locale, opts);
    return `${a} — ${b}`;
  } catch {
    return `${checkIn} — ${checkOut}`;
  }
}

export function formatDateTime(iso: string, lang: Language): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString(lang === 'ar' ? 'ar-EG' : 'en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function generateCode(prefix: string): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  for (let i = 0; i < 6; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return `${prefix}-${out}`;
}

export function getInitials(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'GV';
  if (parts.length === 1) return `${parts[0][0].toUpperCase()}.`;
  return `${parts[0][0].toUpperCase()}.${parts[parts.length - 1][0].toUpperCase()}.`;
}

export function getTodayPlus(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().split('T')[0];
}
