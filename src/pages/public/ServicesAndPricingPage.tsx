import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Calculator,
  CheckCircle2,
  ShieldCheck,
  Sparkles,
  Tag,
} from 'lucide-react';
import { APP_CONFIG } from '../../config/appConfig';
import { apiClient } from '../../services/apiClient';
import type { ServicePackageRecord } from '../../types';
import {
  calculateDeterministicFinancials,
  formatINR,
  formatUSDRef,
} from '../../utils/formatters';
import { Button, ShareButtons, Skeleton } from '../../components/ui/CommonUI';

interface ServicesAndPricingPageProps {
  selectedSlug?: string;
  onNavigate: (path: string) => void;
}

function parseScopeList(scopeJson: string): string[] {
  try {
    const parsed = JSON.parse(scopeJson);
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
}

export function ServicesAndPricingPage({
  selectedSlug,
  onNavigate,
}: ServicesAndPricingPageProps) {
  const [packages, setPackages] = useState<ServicePackageRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterMode, setFilterMode] = useState<'all' | 'one-time' | 'subscription'>('all');

  // Interactive Deterministic Calculator State
  const [calcBudget, setCalcBudget] = useState<number>(10000);
  const [calcCommissionPct, setCalcCommissionPct] = useState<number>(
    APP_CONFIG.financials.defaultCommissionPct
  );
  const [calcMgmtFee, setCalcMgmtFee] = useState<number>(
    APP_CONFIG.financials.defaultManagementFeeINR
  );

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    void apiClient.getPublicStats().then((res) => {
      if (!mounted) return;
      setPackages(res.packages.filter((p) => p.isActive !== false));
      setLoading(false);
    });
    return () => {
      mounted = false;
    };
  }, []);

  const calcResult = useMemo(
    () => calculateDeterministicFinancials(calcBudget, calcCommissionPct, calcMgmtFee),
    [calcBudget, calcCommissionPct, calcMgmtFee]
  );

  const selectedPackage = useMemo(() => {
    if (!selectedSlug) return null;
    return packages.find((p) => p.slug === selectedSlug) || null;
  }, [packages, selectedSlug]);

  const filteredPackages = useMemo(() => {
    if (filterMode === 'one-time') return packages.filter((p) => !p.isSubscription);
    if (filterMode === 'subscription') return packages.filter((p) => p.isSubscription);
    return packages;
  }, [packages, filterMode]);

  const shareBaseUrl =
    typeof window !== 'undefined' ? window.location.href : 'https://pinreach.in/#/pricing';

  // ---------------- DETAILED SERVICE PACKAGE VIEW (/services/:slug) ----------------
  if (selectedSlug) {
    if (loading) {
      return (
        <div className="mx-auto max-w-5xl space-y-4 px-4 py-12 sm:px-6 lg:px-8">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-44 w-full rounded-2xl" />
          <Skeleton className="h-64 w-full rounded-2xl" />
        </div>
      );
    }

    if (!selectedPackage) {
      return (
        <div className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6">
          <h1 className="text-2xl font-extrabold text-neutral-900 dark:text-white">
            Service Package Not Found
          </h1>
          <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-400">
            The requested package may have been updated or moved. Explore all active packages below.
          </p>
          <div className="mt-6">
            <Button onClick={() => onNavigate('/pricing')} icon={<ArrowLeft className="h-4 w-4" />}>
              Back to Services &amp; Pricing
            </Button>
          </div>
        </div>
      );
    }

    const scopeItems = parseScopeList(selectedPackage.scopeJson);
    const pkgFinancials = calculateDeterministicFinancials(
      selectedPackage.basePriceINR,
      selectedPackage.commissionPct,
      selectedPackage.managementFeeINR
    );
    const relatedPackages = packages.filter((p) => p.packageId !== selectedPackage.packageId);

    return (
      <div className="bg-[#F9F9F9] py-10 sm:py-14 dark:bg-[#0F0F0F]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => onNavigate('/pricing')}
            className="mb-6 inline-flex items-center gap-1.5 text-sm font-semibold text-neutral-600 hover:text-[#FF0000] dark:text-neutral-400 dark:hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>All Services &amp; Pricing</span>
          </button>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Left Details */}
            <div className="space-y-6 lg:col-span-8">
              <div className="yt-surface rounded-2xl border p-6 sm:p-8">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-[#FF0000] px-3 py-1 text-xs font-bold text-white">
                    {selectedPackage.billingCycle}
                  </span>
                  <span className="rounded-full bg-neutral-100 px-3 py-1 font-mono-nums text-xs font-semibold text-neutral-800 dark:bg-[#272727] dark:text-neutral-200">
                    {selectedPackage.commissionPct}% Platform Commission
                  </span>
                </div>

                <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-neutral-900 sm:text-3xl dark:text-white">
                  {selectedPackage.title}
                </h1>
                <p className="mt-2 text-base font-medium text-neutral-700 dark:text-neutral-300">
                  {selectedPackage.tagline}
                </p>
                <p className="mt-4 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
                  {selectedPackage.description}
                </p>

                <div className="mt-6 border-t border-neutral-200 pt-6 dark:border-neutral-800">
                  <h2 className="text-base font-bold text-neutral-900 dark:text-white">
                    Included Deliverables &amp; Automation Scope
                  </h2>
                  <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {scopeItems.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2.5 rounded-xl border border-neutral-200 bg-neutral-50 p-3 text-sm text-neutral-800 dark:border-neutral-800 dark:bg-[#212121] dark:text-neutral-200"
                      >
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 rounded-xl border border-blue-200 bg-blue-50/70 p-4 dark:border-blue-900/50 dark:bg-blue-950/20">
                  <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#065FD4] dark:text-[#3EA6FF]">
                    <ShieldCheck className="h-4 w-4" />
                    Eligibility &amp; Suitability
                  </h3>
                  <p className="mt-1.5 text-sm text-neutral-700 dark:text-neutral-300">
                    {selectedPackage.eligibility}
                  </p>
                </div>
              </div>

              {/* Package FAQs & Honest Reviews Notice */}
              <div className="yt-surface rounded-2xl border p-6">
                <h2 className="text-base font-bold text-neutral-900 dark:text-white">
                  Package Terms &amp; Verified Reviews
                </h2>
                <div className="mt-4 space-y-3 text-sm text-neutral-600 dark:text-neutral-400">
                  <p>
                    <strong className="text-neutral-900 dark:text-white">Content Ownership:</strong>{' '}
                    Local businesses receive pre-publish Drive review access and permission to repost approved campaign deliverables on their own store handles.
                  </p>
                  <p>
                    <strong className="text-neutral-900 dark:text-white">Verified Reviews:</strong>{' '}
                    Real merchant reviews for this offering will be displayed here once pilot campaigns complete in Kolkata {APP_CONFIG.pilotPincode}.
                  </p>
                </div>
                <div className="mt-5 border-t border-neutral-200 pt-4 dark:border-neutral-800">
                  <p className="mb-2 text-xs font-semibold text-neutral-500 dark:text-neutral-400">
                    Share this package with a local business owner:
                  </p>
                  <ShareButtons
                    shareText={`Check out ${selectedPackage.title} on ${APP_CONFIG.brandName}`}
                    shareUrl={shareBaseUrl}
                  />
                </div>
              </div>
            </div>

            {/* Right Sticky Conversion Card */}
            <div className="lg:col-span-4">
              <div className="yt-surface sticky top-24 rounded-2xl border p-6 shadow-md">
                <p className="text-xs font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                  Deterministic Cost Breakdown
                </p>
                <div className="mt-3 flex items-baseline gap-2">
                  <span className="font-mono-nums text-3xl font-extrabold text-neutral-900 dark:text-white">
                    {formatINR(pkgFinancials.totalBrandPayableINR)}
                  </span>
                  <span className="font-mono-nums text-xs text-neutral-500 dark:text-neutral-400">
                    ({formatUSDRef(pkgFinancials.totalBrandPayableINR)})
                  </span>
                </div>
                <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
                  Total Brand Payable ({selectedPackage.billingCycle})
                </p>

                <dl className="mt-5 space-y-2.5 border-y border-neutral-200 py-4 text-xs dark:border-neutral-800">
                  <div className="flex justify-between">
                    <dt className="text-neutral-600 dark:text-neutral-400">Campaign Gross Budget</dt>
                    <dd className="font-mono-nums font-bold text-neutral-900 dark:text-white">
                      {formatINR(pkgFinancials.grossBudgetINR)}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-neutral-600 dark:text-neutral-400">
                      Creator Net Payout ({100 - pkgFinancials.commissionPct}%)
                    </dt>
                    <dd className="font-mono-nums font-bold text-emerald-600 dark:text-emerald-400">
                      {formatINR(pkgFinancials.creatorPayoutINR)}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-neutral-600 dark:text-neutral-400">
                      Platform Commission ({pkgFinancials.commissionPct}%)
                    </dt>
                    <dd className="font-mono-nums font-bold text-neutral-900 dark:text-white">
                      {formatINR(pkgFinancials.platformCommissionINR)}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-neutral-600 dark:text-neutral-400">Fixed Management Fee</dt>
                    <dd className="font-mono-nums font-bold text-neutral-900 dark:text-white">
                      {formatINR(pkgFinancials.managementFeeINR)}
                    </dd>
                  </div>
                </dl>

                <div className="mt-5 flex flex-col gap-2.5">
                  <Button onClick={() => onNavigate('/register/brand')}>
                    Launch This Package
                  </Button>
                  <Button variant="outline" onClick={() => onNavigate('/contact')}>
                    Request Custom Quote
                  </Button>
                </div>
              </div>
            </div>
          </div>

          {/* Related Offerings */}
          {relatedPackages.length > 0 && (
            <div className="mt-12">
              <h2 className="text-lg font-extrabold text-neutral-900 dark:text-white">
                Related Packages
              </h2>
              <div className="mt-4 grid grid-cols-1 gap-5 md:grid-cols-2">
                {relatedPackages.map((rel) => (
                  <div key={rel.packageId} className="yt-card-interactive rounded-2xl p-5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[#FF0000]">{rel.billingCycle}</span>
                      <span className="font-mono-nums text-sm font-extrabold text-neutral-900 dark:text-white">
                        {formatINR(rel.basePriceINR)}
                      </span>
                    </div>
                    <h3 className="mt-2 text-base font-bold text-neutral-900 dark:text-white">
                      {rel.title}
                    </h3>
                    <p className="mt-1 text-xs text-neutral-600 dark:text-neutral-400">
                      {rel.tagline}
                    </p>
                    <div className="mt-4">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => onNavigate(`/services/${rel.slug}`)}
                      >
                        View Details
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // ---------------- CATALOGUE & DETERMINISTIC ESTIMATOR (/pricing) ----------------
  return (
    <div className="bg-[#F9F9F9] py-12 sm:py-16 dark:bg-[#0F0F0F]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-3 py-1 text-xs font-bold text-[#FF0000] dark:bg-red-950/50">
            <Tag className="h-3.5 w-3.5" />
            Transparent Commission &amp; Subscription Pricing
          </span>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-neutral-900 sm:text-4xl dark:text-white">
            Services &amp; Pricing Built for Local ROI
          </h1>
          <p className="mt-3 text-sm text-neutral-600 sm:text-base dark:text-neutral-400">
            Start with a single hyperlocal campaign in {APP_CONFIG.pilotPincode} or lock in ongoing monthly momentum.
          </p>
        </div>

        {/* YouTube-Style Filter Chips */}
        <div className="mt-8 flex justify-center gap-2 overflow-x-auto pb-2 no-scrollbar">
          {[
            { id: 'all' as const, label: 'All Offerings' },
            { id: 'one-time' as const, label: 'One-Time Campaigns' },
            { id: 'subscription' as const, label: 'Monthly Subscriptions' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilterMode(tab.id)}
              className={`shrink-0 rounded-full px-5 py-2 text-xs font-bold transition ${
                filterMode === tab.id ? 'yt-chip-active' : 'yt-chip'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Service Cards */}
        {loading ? (
          <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-96 w-full rounded-2xl" />
            ))}
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
            {filteredPackages.map((pkg) => {
              const scopeItems = parseScopeList(pkg.scopeJson);
              return (
                <div
                  key={pkg.packageId}
                  className={`yt-card-interactive flex flex-col justify-between rounded-2xl p-6 ${
                    pkg.isSubscription ? 'ring-1 ring-[#065FD4]/40 dark:ring-[#3EA6FF]/40' : ''
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-full bg-neutral-100 px-3 py-1 text-[11px] font-bold text-neutral-800 dark:bg-[#272727] dark:text-neutral-200">
                        {pkg.billingCycle}
                      </span>
                      <span className="font-mono-nums text-xs font-bold text-[#FF0000]">
                        {pkg.commissionPct}% Commission
                      </span>
                    </div>

                    <h2 className="mt-4 text-xl font-extrabold text-neutral-900 dark:text-white">
                      {pkg.title}
                    </h2>
                    <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
                      {pkg.tagline}
                    </p>

                    <div className="mt-4 flex items-baseline gap-2">
                      <span className="font-mono-nums text-3xl font-extrabold text-neutral-900 dark:text-white">
                        {formatINR(pkg.basePriceINR)}
                      </span>
                      <span className="font-mono-nums text-xs text-neutral-500 dark:text-neutral-400">
                        ({formatUSDRef(pkg.basePriceINR)})
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
                      + {formatINR(pkg.managementFeeINR)} fixed management fee
                    </p>

                    <ul className="mt-5 space-y-2.5 text-sm text-neutral-700 dark:text-neutral-300">
                      {scopeItems.map((line) => (
                        <li key={line} className="flex items-start gap-2">
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                          <span>{line}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-6 flex flex-col gap-2">
                    <Button
                      onClick={() => onNavigate(`/services/${pkg.slug}`)}
                      icon={<ArrowRight className="h-4 w-4" />}
                    >
                      Inspect Full Scope
                    </Button>
                    <Button variant="outline" onClick={() => onNavigate('/register/brand')}>
                      Start With This Plan
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Deterministic Commission & Budget Estimator */}
        <section className="yt-surface mt-14 rounded-2xl border p-6 shadow-sm sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-200 pb-4 dark:border-neutral-800">
            <div>
              <h2 className="flex items-center gap-2 text-xl font-extrabold text-neutral-900 dark:text-white">
                <Calculator className="h-5 w-5 text-[#FF0000]" />
                Interactive Deterministic Commission Calculator
              </h2>
              <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
                Test custom campaign budgets—uses the exact deterministic formula enforced in our backend ledger.
              </p>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
              <Sparkles className="h-3.5 w-3.5" />
              Zero Hidden Fees
            </span>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="space-y-5 lg:col-span-6">
              <div>
                <div className="mb-1.5 flex justify-between text-xs font-bold">
                  <label htmlFor="calc-budget" className="text-neutral-700 dark:text-neutral-300">
                    Campaign Gross Budget (INR)
                  </label>
                  <span className="font-mono-nums text-[#FF0000]">{formatINR(calcBudget)}</span>
                </div>
                <input
                  id="calc-budget"
                  type="range"
                  min={2000}
                  max={100000}
                  step={500}
                  value={calcBudget}
                  onChange={(e) => setCalcBudget(Number(e.target.value))}
                  className="w-full accent-[#FF0000]"
                />
              </div>

              <div>
                <div className="mb-1.5 flex justify-between text-xs font-bold">
                  <label htmlFor="calc-comm" className="text-neutral-700 dark:text-neutral-300">
                    Platform Commission (%)
                  </label>
                  <span className="font-mono-nums text-neutral-900 dark:text-white">
                    {calcCommissionPct}%
                  </span>
                </div>
                <input
                  id="calc-comm"
                  type="range"
                  min={10}
                  max={40}
                  step={1}
                  value={calcCommissionPct}
                  onChange={(e) => setCalcCommissionPct(Number(e.target.value))}
                  className="w-full accent-[#FF0000]"
                />
              </div>

              <div>
                <div className="mb-1.5 flex justify-between text-xs font-bold">
                  <label htmlFor="calc-mgmt" className="text-neutral-700 dark:text-neutral-300">
                    Fixed Management Fee (INR)
                  </label>
                  <span className="font-mono-nums text-neutral-900 dark:text-white">
                    {formatINR(calcMgmtFee)}
                  </span>
                </div>
                <input
                  id="calc-mgmt"
                  type="range"
                  min={0}
                  max={10000}
                  step={250}
                  value={calcMgmtFee}
                  onChange={(e) => setCalcMgmtFee(Number(e.target.value))}
                  className="w-full accent-[#FF0000]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:col-span-6">
              <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-4 dark:border-neutral-800 dark:bg-[#212121]">
                <p className="text-xs font-semibold text-neutral-500 dark:text-neutral-400">
                  Total Brand Payable
                </p>
                <p className="mt-1 font-mono-nums text-2xl font-extrabold text-neutral-900 dark:text-white">
                  {formatINR(calcResult.totalBrandPayableINR)}
                </p>
                <p className="mt-0.5 font-mono-nums text-xs text-neutral-500 dark:text-neutral-400">
                  {formatUSDRef(calcResult.totalBrandPayableINR)}
                </p>
              </div>

              <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-4 dark:border-neutral-800 dark:bg-[#212121]">
                <p className="text-xs font-semibold text-neutral-500 dark:text-neutral-400">
                  Creator Net Payout
                </p>
                <p className="mt-1 font-mono-nums text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">
                  {formatINR(calcResult.creatorPayoutINR)}
                </p>
                <p className="mt-0.5 font-mono-nums text-xs text-neutral-500 dark:text-neutral-400">
                  {100 - calcResult.commissionPct}% of gross budget
                </p>
              </div>

              <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-4 dark:border-neutral-800 dark:bg-[#212121]">
                <p className="text-xs font-semibold text-neutral-500 dark:text-neutral-400">
                  Platform Commission
                </p>
                <p className="mt-1 font-mono-nums text-xl font-extrabold text-[#FF0000]">
                  {formatINR(calcResult.platformCommissionINR)}
                </p>
                <p className="mt-0.5 text-xs text-neutral-500 dark:text-neutral-400">
                  {calcResult.commissionPct}% of gross budget
                </p>
              </div>

              <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-4 dark:border-neutral-800 dark:bg-[#212121]">
                <p className="text-xs font-semibold text-neutral-500 dark:text-neutral-400">
                  Total Platform Revenue
                </p>
                <p className="mt-1 font-mono-nums text-xl font-extrabold text-neutral-900 dark:text-white">
                  {formatINR(calcResult.platformTotalRevenueINR)}
                </p>
                <p className="mt-0.5 font-mono-nums text-xs text-neutral-500 dark:text-neutral-400">
                  Commission + Management Fee
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
