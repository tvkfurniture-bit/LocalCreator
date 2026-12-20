import { useState } from 'react';
import { CheckCircle2, MapPin, Play, Sparkles, TrendingUp, Users } from 'lucide-react';

interface ScenarioPreview {
  id: string;
  chipLabel: string;
  businessType: string;
  locality: string;
  formatLabel: string;
  sampleBudget: string;
  creatorShare: string;
  commissionShare: string;
  hookIdea: string;
}

const PREVIEW_SCENARIOS: ScenarioPreview[] = [
  {
    id: 'cafe',
    chipLabel: 'Cafe & Bakery',
    businessType: 'Neighborhood Cafe · 700084',
    locality: 'Patuli · Garia Belt',
    formatLabel: '45s Store Walkthrough Short',
    sampleBudget: '₹8,500',
    creatorShare: '₹6,800 (80%)',
    commissionShare: '₹1,700 (20%)',
    hookIdea: '"Best evening cold coffee spot near Patuli Jheel under ₹199!"',
  },
  {
    id: 'salon',
    chipLabel: 'Salon & Wellness',
    businessType: 'Unisex Studio · 700084',
    locality: 'Baghajatin · Baishnabghata',
    formatLabel: '60s Before/After Reel',
    sampleBudget: '₹12,000',
    creatorShare: '₹9,600 (80%)',
    commissionShare: '₹2,400 (20%)',
    hookIdea: '"Festive hair transformation right here in Baghajatin—no town travel!"',
  },
  {
    id: 'boutique',
    chipLabel: 'Fashion Boutique',
    businessType: 'Ethnic Boutique · 700084',
    locality: 'Kamalgazi · Garia More',
    formatLabel: '3-Creator Lookbook Sprint',
    sampleBudget: '₹22,000',
    creatorShare: '₹17,600 (80%)',
    commissionShare: '₹4,400 (20%)',
    hookIdea: '"3 creators styling handloom kurtis sourced locally in 700084"',
  },
];

export function HeroIllustration() {
  const [activeIndex, setActiveIndex] = useState(0);
  const scenario = PREVIEW_SCENARIOS[activeIndex];

  return (
    <div className="relative w-full overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-xl dark:border-neutral-800 dark:bg-[#181818]">
      {/* YouTube Studio Top Chrome */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-200 bg-neutral-50 px-4 py-3 dark:border-neutral-800 dark:bg-[#212121]">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-2.5 w-2.5 rounded-full bg-[#FF0000] animate-live-dot" />
          <span className="text-xs font-bold tracking-wide text-neutral-900 dark:text-neutral-100">
            PINREACH STUDIO · 700084 NETWORK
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
        {/* Left: Custom SVG Kolkata 700084 Pin-Map Network */}
        <div className="relative overflow-hidden rounded-xl border border-neutral-200 bg-neutral-100 p-3 sm:col-span-5 dark:border-neutral-800 dark:bg-[#0F0F0F]">
          <div className="mb-2 flex items-center justify-between">
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-neutral-700 dark:text-neutral-300">
              <MapPin className="h-3.5 w-3.5 text-[#FF0000]" />
              Pincode Radius Map
            </span>
            <span className="font-mono-nums text-[11px] font-semibold text-[#065FD4] dark:text-[#3EA6FF]">
              700084
            </span>
          </div>

          <svg
            viewBox="0 0 260 200"
            className="h-44 w-full select-none"
            role="img"
            aria-label="Hyperlocal creator network map centered on Kolkata pincode 700084"
          >
            {/* Subtle Map Grid */}
            <defs>
              <pattern id="pinGrid" width="26" height="26" patternUnits="userSpaceOnUse">
                <path
                  d="M 26 0 L 0 0 0 26"
                  fill="none"
                  stroke="currentColor"
                  strokeOpacity="0.09"
                  strokeWidth="1"
                />
              </pattern>
            </defs>
            <rect width="260" height="200" rx="10" fill="url(#pinGrid)" className="text-neutral-500" />

            {/* Hyperlocal Catchment Rings */}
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

            {/* Connecting Creator Lines */}
            <line x1="130" y1="102" x2="62" y2="54" stroke="#FF0000" strokeWidth="1.5" strokeOpacity="0.65" />
            <line x1="130" y1="102" x2="202" y2="58" stroke="#FF0000" strokeWidth="1.5" strokeOpacity="0.65" />
            <line x1="130" y1="102" x2="72" y2="154" stroke="#3EA6FF" strokeWidth="1.5" strokeOpacity="0.7" />
            <line x1="130" y1="102" x2="196" y2="148" stroke="#10B981" strokeWidth="1.5" strokeOpacity="0.7" />

            {/* Locality Nodes */}
            <g>
              <circle cx="62" cy="54" r="14" className="fill-white dark:fill-neutral-800" stroke="#FF0000" strokeWidth="2" />
              <text x="62" y="57" textAnchor="middle" className="fill-neutral-800 dark:fill-neutral-100 text-[9px] font-bold">
                Patuli
              </text>
            </g>
            <g>
              <circle cx="202" cy="58" r="15" className="fill-white dark:fill-neutral-800" stroke="#FF0000" strokeWidth="2" />
              <text x="202" y="61" textAnchor="middle" className="fill-neutral-800 dark:fill-neutral-100 text-[8.5px] font-bold">
                Garia
              </text>
            </g>
            <g>
              <circle cx="72" cy="154" r="16" className="fill-white dark:fill-neutral-800" stroke="#3EA6FF" strokeWidth="2" />
              <text x="72" y="157" textAnchor="middle" className="fill-neutral-800 dark:fill-neutral-100 text-[7.5px] font-bold">
                Bagha-J
              </text>
            </g>
            <g>
              <circle cx="196" cy="148" r="16" className="fill-white dark:fill-neutral-800" stroke="#10B981" strokeWidth="2" />
              <text x="196" y="151" textAnchor="middle" className="fill-neutral-800 dark:fill-neutral-100 text-[7.5px] font-bold">
                Kamal-G
              </text>
            </g>

            {/* Central Storefront Pin */}
            <circle cx="130" cy="102" r="20" fill="#FF0000" />
            <text x="130" y="100" textAnchor="middle" fill="#FFFFFF" className="text-[9px] font-extrabold">
              700084
            </text>
            <text x="130" y="111" textAnchor="middle" fill="#FFE4E6" className="text-[7px] font-semibold">
              HUB
            </text>
          </svg>

          <p className="mt-1 text-[11px] font-medium text-neutral-600 dark:text-neutral-400">
            Active Zone: <strong className="text-neutral-900 dark:text-white">{scenario.locality}</strong>
          </p>
        </div>

        {/* Right: YouTube 16:9 Video Deliverable Mockup & Deterministic Split */}
        <div className="flex flex-col justify-between gap-3 sm:col-span-7">
          {/* 16:9 Creator Video Frame */}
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

            {/* Simulated Video Progress Bar */}
            <div className="h-1 w-full overflow-hidden rounded-full bg-white/20">
              <div className="h-full w-2/3 rounded-full bg-[#FF0000]" />
            </div>
          </div>

          {/* Deterministic Transparent Commission Breakdown */}
          <div className="grid grid-cols-3 gap-2 rounded-xl border border-neutral-200 bg-neutral-50 p-3 dark:border-neutral-800 dark:bg-[#212121]">
            <div>
              <p className="text-[10px] font-semibold uppercase text-neutral-500 dark:text-neutral-400">
                Sample Budget
              </p>
              <p className="mt-0.5 font-mono-nums text-sm font-bold text-neutral-900 dark:text-white">
                {scenario.sampleBudget}
              </p>
            </div>
            <div>
              <p className="flex items-center gap-1 text-[10px] font-semibold uppercase text-neutral-500 dark:text-neutral-400">
                <Users className="h-3 w-3 text-emerald-500" /> Creator
              </p>
              <p className="mt-0.5 font-mono-nums text-xs font-bold text-emerald-600 dark:text-emerald-400">
                {scenario.creatorShare}
              </p>
            </div>
            <div>
              <p className="flex items-center gap-1 text-[10px] font-semibold uppercase text-neutral-500 dark:text-neutral-400">
                <TrendingUp className="h-3 w-3 text-[#FF0000]" /> Commission
              </p>
              <p className="mt-0.5 font-mono-nums text-xs font-bold text-neutral-900 dark:text-neutral-200">
                {scenario.commissionShare}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
