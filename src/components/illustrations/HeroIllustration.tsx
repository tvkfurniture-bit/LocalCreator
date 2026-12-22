import { useState } from 'react';
import { CheckCircle2, MapPin, Play, Sparkles, TrendingUp, Users } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { calculateDeterministicFinancials, formatCurrency } from '../../utils/formatters';

interface ScenarioPreview {
  id: string;
  chipLabel: string;
  businessType: string;
  postalLabel: string;
  zoneNodes: [string, string, string, string];
  formatLabel: string;
  sampleBudgetUSD: number;
  hookIdea: string;
}

const PREVIEW_SCENARIOS: ScenarioPreview[] = [
  {
    id: 'cafe',
    chipLabel: 'Cafe & Bakery',
    businessType: 'Neighborhood Cafe · New York',
    postalLabel: '10001 · Chelsea & Midtown',
    zoneNodes: ['10001', 'Chelsea', 'Midtown', 'Hudson'],
    formatLabel: '45s Store Walkthrough Short',
    sampleBudgetUSD: 200,
    hookIdea: '"Hidden artisan espresso & pastry spot right around 10001!"',
  },
  {
    id: 'salon',
    chipLabel: 'Salon & Wellness',
    businessType: 'Hair & Beauty Studio · London',
    postalLabel: 'SW1A · Central London',
    zoneNodes: ['SW1A', 'Westmin', 'Victoria', 'Soho'],
    formatLabel: '60s Before/After Reel',
    sampleBudgetUSD: 350,
    hookIdea: '"Quick weekend glow-up 5 minutes from Victoria Station!"',
  },
  {
    id: 'boutique',
    chipLabel: 'Retail Boutique',
    businessType: 'Neighborhood Boutique · Global',
    postalLabel: 'Any City · Any Postal Code',
    zoneNodes: ['NORTH', 'CENTRAL', 'EAST', 'WEST'],
    formatLabel: '3-Creator Lookbook Sprint',
    sampleBudgetUSD: 500,
    hookIdea: '"3 verified local creators styling neighborhood seasonal picks"',
  },
];

export function HeroIllustration() {
  const { currency } = useAuth();
  const [activeIndex, setActiveIndex] = useState(0);
  const scenario = PREVIEW_SCENARIOS[activeIndex];
  const financials = calculateDeterministicFinancials(scenario.sampleBudgetUSD, 20, 0);

  return (
    <div className="relative w-full overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-xl dark:border-neutral-800 dark:bg-[#181818]">
      {/* YouTube Studio Top Chrome */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-200 bg-neutral-50 px-4 py-3 dark:border-neutral-800 dark:bg-[#212121]">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-2.5 w-2.5 rounded-full bg-[#FF0000] animate-live-dot" />
          <span className="text-xs font-bold tracking-wide text-neutral-900 dark:text-neutral-100">
            LOCAL CREATOR STUDIO · GLOBAL
          </span>
        </div>
        <span className="rounded-full bg-neutral-200/80 px-2.5 py-0.5 text-[11px] font-semibold text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300">
          Interactive Workflow Preview
        </span>
      </div>

      {/* Interactive YouTube-Style Filter Pills */}
      <div className="flex gap-2 overflow-x-auto border-b border-neutral-200 px-4 py-2.5 no-scrollbar dark:border-neutral-800">
        {PREVIEW_SCENARIOS.map((item, idx) => {
          const isActive = idx === activeIndex;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                isActive ? 'yt-chip-active shadow-xs' : 'yt-chip'
              }`}
            >
              {item.chipLabel}
            </button>
          );
        })}
      </div>

      {/* Main Split Visual Stage */}
      <div className="grid grid-cols-1 gap-4 p-4 sm:grid-cols-12 sm:p-5">
        {/* Left: Custom SVG Hyperlocal Postal Network */}
        <div className="relative overflow-hidden rounded-xl border border-neutral-200 bg-neutral-100 p-3 sm:col-span-5 dark:border-neutral-800 dark:bg-[#0F0F0F]">
          <div className="mb-2 flex items-center justify-between">
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-neutral-700 dark:text-neutral-300">
              <MapPin className="h-3.5 w-3.5 text-[#FF0000]" />
              Postal Radius Map
            </span>
            <span className="font-mono-nums text-[11px] font-semibold text-[#065FD4] dark:text-[#3EA6FF]">
              {scenario.zoneNodes[0]}
            </span>
          </div>

          <svg
            viewBox="0 0 260 200"
            className="h-44 w-full select-none"
            role="img"
            aria-label="Global hyperlocal creator network map"
          >
            <defs>
              <pattern id="pinGridGlobal" width="26" height="26" patternUnits="userSpaceOnUse">
                <path
                  d="M 26 0 L 0 0 0 26"
                  fill="none"
                  stroke="currentColor"
                  strokeOpacity="0.09"
                  strokeWidth="1"
                />
              </pattern>
            </defs>
            <rect width="260" height="200" rx="10" fill="url(#pinGridGlobal)" className="text-neutral-500" />

            <circle
              cx="130"
              cy="102"
              r="76"
              fill="#FF0000"
              fillOpacity="0.05"
              stroke="#FF0000"
              strokeOpacity="0.25"
              strokeDasharray="4 4"
            />
            <circle
              cx="130"
              cy="102"
              r="45"
              fill="#FF0000"
              fillOpacity="0.08"
              stroke="#FF0000"
              strokeOpacity="0.4"
            />

            <line x1="130" y1="102" x2="62" y2="54" stroke="#FF0000" strokeWidth="1.5" strokeOpacity="0.65" />
            <line x1="130" y1="102" x2="202" y2="58" stroke="#FF0000" strokeWidth="1.5" strokeOpacity="0.65" />
            <line x1="130" y1="102" x2="72" y2="154" stroke="#3EA6FF" strokeWidth="1.5" strokeOpacity="0.7" />
            <line x1="130" y1="102" x2="196" y2="148" stroke="#10B981" strokeWidth="1.5" strokeOpacity="0.7" />

            <g>
              <circle cx="62" cy="54" r="15" className="fill-white dark:fill-neutral-800" stroke="#FF0000" strokeWidth="2" />
              <text x="62" y="57" textAnchor="middle" className="fill-neutral-800 dark:fill-neutral-100 text-[7.5px] font-bold">
                {scenario.zoneNodes[1]}
              </text>
            </g>
            <g>
              <circle cx="202" cy="58" r="15" className="fill-white dark:fill-neutral-800" stroke="#FF0000" strokeWidth="2" />
              <text x="202" y="61" textAnchor="middle" className="fill-neutral-800 dark:fill-neutral-100 text-[7.5px] font-bold">
                {scenario.zoneNodes[2]}
              </text>
            </g>
            <g>
              <circle cx="72" cy="154" r="16" className="fill-white dark:fill-neutral-800" stroke="#3EA6FF" strokeWidth="2" />
              <text x="72" y="157" textAnchor="middle" className="fill-neutral-800 dark:fill-neutral-100 text-[7.5px] font-bold">
                {scenario.zoneNodes[3]}
              </text>
            </g>
            <g>
              <circle cx="196" cy="148" r="16" className="fill-white dark:fill-neutral-800" stroke="#10B981" strokeWidth="2" />
              <text x="196" y="151" textAnchor="middle" className="fill-neutral-800 dark:fill-neutral-100 text-[7.5px] font-bold">
                LOCAL
              </text>
            </g>

            <circle cx="130" cy="102" r="21" fill="#FF0000" />
            <text x="130" y="100" textAnchor="middle" fill="#FFFFFF" className="text-[8.5px] font-extrabold">
              {scenario.zoneNodes[0]}
            </text>
            <text x="130" y="111" textAnchor="middle" fill="#FFE4E6" className="text-[7px] font-semibold">
              HUB
            </text>
          </svg>

          <p className="mt-1 truncate text-[11px] font-medium text-neutral-600 dark:text-neutral-400">
            Zone: <strong className="text-neutral-900 dark:text-white">{scenario.postalLabel}</strong>
          </p>
        </div>

        {/* Right: YouTube 16:9 Video Deliverable Mockup & Deterministic Split */}
        <div className="flex flex-col justify-between gap-3 sm:col-span-7">
          <div className="group relative overflow-hidden rounded-xl bg-gradient-to-br from-neutral-900 via-[#1f1212] to-black p-4 text-white">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1 rounded-md bg-[#FF0000] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                {scenario.formatLabel}
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-400">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Drive Approval Ready
              </span>
            </div>

            <div className="my-4 flex items-center gap-3.5">
              <div className="flex h-12 w-16 shrink-0 items-center justify-center rounded-xl bg-[#FF0000] shadow-lg transition-transform duration-200 group-hover:scale-105">
                <Play className="h-5 w-5 fill-white text-white" />
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-white">{scenario.businessType}</p>
                <p className="mt-0.5 line-clamp-2 text-xs text-neutral-300">
                  <Sparkles className="mr-1 inline h-3 w-3 text-amber-400" />
                  {scenario.hookIdea}
                </p>
              </div>
            </div>

            <div className="h-1 w-full overflow-hidden rounded-full bg-white/20">
              <div className="h-full w-2/3 rounded-full bg-[#FF0000]" />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 rounded-xl border border-neutral-200 bg-neutral-50 p-3 dark:border-neutral-800 dark:bg-[#212121]">
            <div>
              <p className="text-[10px] font-semibold uppercase text-neutral-500 dark:text-neutral-400">
                Sample Budget
              </p>
              <p className="mt-0.5 font-mono-nums text-sm font-bold text-neutral-900 dark:text-white">
                {formatCurrency(financials.grossBudget, currency)}
              </p>
            </div>
            <div>
              <p className="flex items-center gap-1 text-[10px] font-semibold uppercase text-neutral-500 dark:text-neutral-400">
                <Users className="h-3 w-3 text-emerald-500" /> Creator
              </p>
              <p className="mt-0.5 font-mono-nums text-xs font-bold text-emerald-600 dark:text-emerald-400">
                {formatCurrency(financials.creatorPayout, currency)} (80%)
              </p>
            </div>
            <div>
              <p className="flex items-center gap-1 text-[10px] font-semibold uppercase text-neutral-500 dark:text-neutral-400">
                <TrendingUp className="h-3 w-3 text-[#FF0000]" /> Commission
              </p>
              <p className="mt-0.5 font-mono-nums text-xs font-bold text-neutral-900 dark:text-neutral-200">
                {formatCurrency(financials.platformCommission, currency)} (20%)
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
