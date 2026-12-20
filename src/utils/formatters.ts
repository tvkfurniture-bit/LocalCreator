import { APP_CONFIG } from '../config/appConfig';
import type { DeterministicFinancialBreakdown } from '../types';

/**
 * Deterministic financial & commission breakdown.
 * Invariant 1: platformCommissionINR + creatorPayoutINR === grossBudgetINR
 * Invariant 2: totalBrandPayableINR === grossBudgetINR + managementFeeINR
 * Invariant 3: platformTotalRevenueINR === platformCommissionINR + managementFeeINR
 */
export function calculateDeterministicFinancials(
  grossBudgetINR: number,
  commissionPct: number = APP_CONFIG.financials.defaultCommissionPct,
  managementFeeINR: number = APP_CONFIG.financials.defaultManagementFeeINR
): DeterministicFinancialBreakdown {
  const safeBudget = Number.isFinite(grossBudgetINR) ? Math.max(0, Math.round(grossBudgetINR)) : 0;
  const safePct = Number.isFinite(commissionPct)
    ? Math.min(50, Math.max(0, Number(commissionPct)))
    : APP_CONFIG.financials.defaultCommissionPct;
  const safeMgmtFee = Number.isFinite(managementFeeINR)
    ? Math.max(0, Math.round(managementFeeINR))
    : 0;

  const platformCommissionINR = Math.round((safeBudget * safePct) / 100);
  const creatorPayoutINR = safeBudget - platformCommissionINR;
  const totalBrandPayableINR = safeBudget + safeMgmtFee;
  const platformTotalRevenueINR = platformCommissionINR + safeMgmtFee;

  return {
    grossBudgetINR: safeBudget,
    commissionPct: safePct,
    platformCommissionINR,
    managementFeeINR: safeMgmtFee,
    creatorPayoutINR,
    totalBrandPayableINR,
    platformTotalRevenueINR,
  };
}

export function formatINR(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(safe);
}

export function formatUSDRef(amountINR: number): string {
  const safe = Number.isFinite(amountINR) ? amountINR : 0;
  const usd = safe / APP_CONFIG.currency.usdReferenceRate;
  return `~$${usd.toFixed(usd >= 100 ? 0 : 1)} USD`;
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

export function formatDateIST(isoDate: string): string {
  if (!isoDate) return '—';
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(parsed);
}

export function formatDateTimeIST(isoDate: string): string {
  if (!isoDate) return '—';
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(parsed);
}

export function isValidIndianPincode(pincode: string): boolean {
  return /^[1-9][0-9]{5}$/.test(pincode.trim());
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
}

export function isValidIndianPhone(phone: string): boolean {
  const digits = phone.replace(/[\s\-+()]/g, '');
  return /^(?:91)?[6-9][0-9]{9}$/.test(digits);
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
    if (cleanDigits.length >= 10) {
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
