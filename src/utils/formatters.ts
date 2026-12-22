import { APP_CONFIG } from '../config/appConfig';
import type { CurrencyCode, DeterministicFinancialBreakdown } from '../types';

/**
 * Deterministic financial & commission breakdown (base currency units).
 * Invariant 1: platformCommission + creatorPayout === grossBudget
 * Invariant 2: totalBrandPayable === grossBudget + managementFee
 * Invariant 3: platformTotalRevenue === platformCommission + managementFee
 */
export function calculateDeterministicFinancials(
  grossBudget: number,
  commissionPct: number = APP_CONFIG.financials.defaultCommissionPct,
  managementFee: number = APP_CONFIG.financials.defaultManagementFee
): DeterministicFinancialBreakdown {
  const safeBudget = Number.isFinite(grossBudget) ? Math.max(0, Math.round(grossBudget)) : 0;
  const safePct = Number.isFinite(commissionPct)
    ? Math.min(50, Math.max(0, Number(commissionPct)))
    : APP_CONFIG.financials.defaultCommissionPct;
  const safeMgmtFee = Number.isFinite(managementFee)
    ? Math.max(0, Math.round(managementFee))
    : 0;

  const platformCommission = Math.round((safeBudget * safePct) / 100);
  const creatorPayout = safeBudget - platformCommission;
  const totalBrandPayable = safeBudget + safeMgmtFee;
  const platformTotalRevenue = platformCommission + safeMgmtFee;

  return {
    grossBudget: safeBudget,
    commissionPct: safePct,
    platformCommission,
    managementFee: safeMgmtFee,
    creatorPayout,
    totalBrandPayable,
    platformTotalRevenue,
  };
}

export function formatCurrency(
  amountInBaseUSD: number,
  currencyCode: CurrencyCode = APP_CONFIG.currency.defaultCode
): string {
  const safeUSD = Number.isFinite(amountInBaseUSD) ? amountInBaseUSD : 0;
  const rate = APP_CONFIG.currency.ratesFromUSD[currencyCode] ?? 1;
  const converted = Math.round(safeUSD * rate);

  const localeMap: Record<CurrencyCode, string> = {
    USD: 'en-US',
    EUR: 'en-IE',
    GBP: 'en-GB',
    INR: 'en-IN',
  };

  return new Intl.NumberFormat(localeMap[currencyCode] || 'en-US', {
    style: 'currency',
    currency: currencyCode,
    maximumFractionDigits: 0,
  }).format(converted);
}

/**
 * Formats view/follower counts in clean YouTube style (e.g., 12.4K, 1.2M).
 */
export function formatCompactCount(count: number): string {
  const safe = Number.isFinite(count) ? Math.max(0, count) : 0;
  if (safe >= 1_000_000) {
    return `${(safe / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`;
  }
  if (safe >= 1_000) {
    return `${(safe / 1_000).toFixed(1).replace(/\.0$/, '')}K`;
  }
  return String(Math.round(safe));
}

export function formatDateLocal(isoDate: string): string {
  if (!isoDate) return '—';
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return new Intl.DateTimeFormat(undefined, {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(parsed);
}

export function formatDateTimeLocal(isoDate: string): string {
  if (!isoDate) return '—';
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return new Intl.DateTimeFormat(undefined, {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(parsed);
}

/**
 * Global postal / ZIP code validator (accepts US 10001, UK SW1A 1AA, CA M5V 2T6, IN 700084, EU 10115, etc.)
 */
export function isValidPostalCode(postalCode: string): boolean {
  const trimmed = postalCode.trim();
  return /^[A-Za-z0-9][A-Za-z0-9\s\-]{1,10}[A-Za-z0-9]$/.test(trimmed);
}

export function isValidEmail(email: string): boolean {
  const clean = email.trim();
  return clean.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(clean);
}

/**
 * Global international phone validator (7 to 18 digits with optional +, spaces, hyphens, parentheses)
 */
export function isValidGlobalPhone(phone: string): boolean {
  const trimmed = phone.trim();
  if (!/^\+?[0-9\s\-()]{7,20}$/.test(trimmed)) return false;
  const digits = trimmed.replace(/\D/g, '');
  return digits.length >= 7 && digits.length <= 15;
}

/**
 * Blocks javascript:, data:, and vbscript: URLs to prevent XSS in clickable links.
 */
export function sanitizeSafeUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (!trimmed) return '';
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return '';
  } catch {
    return '';
  }
}

/**
 * Neutralizes leading formula characters before sending strings destined for Google Sheets or CSV.
 */
export function sanitizeSpreadsheetInput(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (/^[=+\-@\t\r]/.test(trimmed)) {
    return `'${trimmed}`;
  }
  return trimmed;
}

export function buildWhatsAppShareUrl(message: string, rawPhone?: string): string {
  const encodedText = encodeURIComponent(message);
  if (rawPhone) {
    const cleanDigits = rawPhone.replace(/\D/g, '');
    if (cleanDigits.length >= 7) {
      return `https://wa.me/${cleanDigits}?text=${encodedText}`;
    }
  }
  return `https://wa.me/?text=${encodedText}`;
}

export function exportRowsToCsv(
  filename: string,
  headers: string[],
  rows: Array<Array<string | number | boolean>>
): void {
  const escapeCell = (val: string | number | boolean): string => {
    const str = sanitizeSpreadsheetInput(String(val ?? ''));
    const escaped = str.replace(/"/g, '""');
    return `"${escaped}"`;
  };

  const lines = [
    headers.map(escapeCell).join(','),
    ...rows.map((row) => row.map(escapeCell).join(',')),
  ];

  const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename.endsWith('.csv') ? filename : `${filename}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
