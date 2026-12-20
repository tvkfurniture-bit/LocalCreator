import { describe, expect, it } from 'vitest';
import { APP_CONFIG } from '../src/config/appConfig';
import { TRANSLATIONS } from '../src/i18n/translations';
import { apiClient, isBackendConfigured } from '../src/services/apiClient';
import {
  buildWhatsAppShareUrl,
  calculateDeterministicFinancials,
  formatCompactCount,
  formatINR,
  isValidEmail,
  isValidIndianPhone,
  isValidIndianPincode,
  sanitizeSafeUrl,
  sanitizeSpreadsheetInput,
} from '../src/utils/formatters';

describe('Deterministic Commission & Financial Calculations', () => {
  it('maintains strict accounting invariants for standard campaign budgets', () => {
    const res = calculateDeterministicFinancials(8500, 20, 1500);
    expect(res.grossBudgetINR).toBe(8500);
    expect(res.platformCommissionINR).toBe(1700);
    expect(res.creatorPayoutINR).toBe(6800);
    expect(res.managementFeeINR).toBe(1500);
    expect(res.totalBrandPayableINR).toBe(10000);
    expect(res.platformTotalRevenueINR).toBe(3200);

    // Accounting identities
    expect(res.platformCommissionINR + res.creatorPayoutINR).toBe(res.grossBudgetINR);
    expect(res.grossBudgetINR + res.managementFeeINR).toBe(res.totalBrandPayableINR);
  });

  it('safely clamps negative inputs and out-of-range commission percentages', () => {
    const res = calculateDeterministicFinancials(-5000, 120, -300);
    expect(res.grossBudgetINR).toBe(0);
    expect(res.commissionPct).toBe(50);
    expect(res.managementFeeINR).toBe(0);
    expect(res.totalBrandPayableINR).toBe(0);
  });

  it('handles odd budgets with deterministic rounding without penny drift', () => {
    const res = calculateDeterministicFinancials(9999, 15, 0);
    expect(res.platformCommissionINR + res.creatorPayoutINR).toBe(9999);
  });

  it('formats INR and YouTube compact metric counts cleanly', () => {
    expect(formatINR(22000)).toContain('22,000');
    expect(formatCompactCount(850)).toBe('850');
    expect(formatCompactCount(12400)).toBe('12.4K');
    expect(formatCompactCount(1500000)).toBe('1.5M');
  });
});

describe('Input Validation & Security Sanitization', () => {
  it('validates 6-digit Indian pincodes including Kolkata 700084', () => {
    expect(isValidIndianPincode('700084')).toBe(true);
    expect(isValidIndianPincode('700032')).toBe(true);
    expect(isValidIndianPincode('000084')).toBe(false);
    expect(isValidIndianPincode('70008')).toBe(false);
    expect(isValidIndianPincode('70008A')).toBe(false);
  });

  it('validates Indian mobile numbers and emails', () => {
    expect(isValidIndianPhone('9830000084')).toBe(true);
    expect(isValidIndianPhone('+91 98300 00084')).toBe(true);
    expect(isValidIndianPhone('1234567890')).toBe(false);
    expect(isValidEmail('owner@patulicafe.in')).toBe(true);
    expect(isValidEmail('invalid-email')).toBe(false);
  });

  it('blocks XSS javascript: and data: URLs while allowing https:// URLs', () => {
    expect(sanitizeSafeUrl('https://youtube.com/@localcreator')).toBe(
      'https://youtube.com/@localcreator'
    );
    expect(sanitizeSafeUrl('javascript:alert(1)')).toBe('');
    expect(sanitizeSafeUrl('data:text/html,<script>alert(1)</script>')).toBe('');
  });

  it('neutralizes Google Sheets formula injection prefixes', () => {
    expect(sanitizeSpreadsheetInput('=SUM(A1:A5)')).toBe("'=SUM(A1:A5)");
    expect(sanitizeSpreadsheetInput('+cmd|calc')).toBe("'+cmd|calc");
    expect(sanitizeSpreadsheetInput('-100')).toBe("'-100");
    expect(sanitizeSpreadsheetInput('@IMPORTXML')).toBe("'@IMPORTXML");
    expect(sanitizeSpreadsheetInput('Patuli Bakery 700084')).toBe('Patuli Bakery 700084');
  });

  it('builds safe WhatsApp share URLs', () => {
    const url = buildWhatsAppShareUrl('Hello 700084', '+91 98300 00084');
    expect(url).toBe('https://wa.me/919830000084?text=Hello%20700084');
  });
});

describe('Bilingual Translations & Configuration Integrity', () => {
  it('ensures English and Bengali translation sections match structurally', () => {
    expect(Object.keys(TRANSLATIONS.en)).toEqual(Object.keys(TRANSLATIONS.bn));
    expect(Object.keys(TRANSLATIONS.en.nav)).toEqual(Object.keys(TRANSLATIONS.bn.nav));
    expect(Object.keys(TRANSLATIONS.en.hero)).toEqual(Object.keys(TRANSLATIONS.bn.hero));
    expect(Object.keys(TRANSLATIONS.en.footer)).toEqual(Object.keys(TRANSLATIONS.bn.footer));
  });

  it('configures Kolkata 700084 pilot defaults without exposing backend secrets', () => {
    expect(APP_CONFIG.pilotPincode).toBe('700084');
    expect(APP_CONFIG.defaultServicePackages.length).toBeGreaterThanOrEqual(3);
    expect(JSON.stringify(APP_CONFIG)).not.toContain('GEMINI_API_KEY');
  });
});

describe('API Client Honest Unconfigured Behavior', () => {
  it('does not fabricate customer stats or fake login success when GAS URL is unset', async () => {
    if (!isBackendConfigured()) {
      const stats = await apiClient.getPublicStats();
      expect(stats.backendConnected).toBe(false);
      expect(stats.verifiedCreatorsCount).toBe(0);
      expect(stats.sampledCreators).toEqual([]);

      const loginRes = await apiClient.login({
        email: 'test@example.com',
        password: 'password123',
      });
      expect(loginRes.success).toBe(false);
      expect(loginRes.error?.code).toBe('BACKEND_NOT_CONFIGURED');
    }
  });
});
