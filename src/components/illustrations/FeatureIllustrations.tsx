import {
  CheckCircle2,
  FolderCheck,
  MapPin,
  Play,
  ShieldCheck,
  Sparkles,
  TrendingUp,
} from 'lucide-react';

/**
 * 1. Hyperlocal Creator Vetting & Pincode Verification Visual
 */
export function VettingIllustration() {
  return (
    <div className="yt-surface overflow-hidden rounded-2xl border p-5 shadow-sm">
      <div className="mb-3 flex items-center justify-between">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-neutral-800 dark:text-neutral-200">
          <ShieldCheck className="h-4 w-4 text-[#065FD4] dark:text-[#3EA6FF]" />
          4-Point Creator Vetting Engine
        </span>
        <span className="font-mono-nums rounded-full bg-neutral-100 px-2.5 py-0.5 text-[11px] font-semibold text-neutral-700 dark:bg-[#272727] dark:text-neutral-300">
          Score: 0–100
        </span>
      </div>

      <svg
        viewBox="0 0 340 175"
        className="w-full select-none"
        role="img"
        aria-label="Creator vetting radar checking pincode match, local audience, engagement, and content quality"
      >
        {/* Radar Background */}
        <rect
          x="4"
          y="4"
          width="332"
          height="167"
          rx="14"
          className="fill-neutral-50 dark:fill-[#0F0F0F]"
        />
        <circle cx="92" cy="88" r="56" fill="#FF0000" fillOpacity="0.06" stroke="#FF0000" strokeOpacity="0.25" />
        <circle cx="92" cy="88" r="34" fill="#FF0000" fillOpacity="0.1" stroke="#FF0000" strokeOpacity="0.45" />
        <circle cx="92" cy="88" r="14" fill="#FF0000" />
        <text x="92" y="91" textAnchor="middle" fill="#FFFFFF" className="text-[8px] font-bold">
          PIN
        </text>

        {/* Check Pillars */}
        <g transform="translate(172, 22)">
          <rect width="146" height="28" rx="8" className="fill-white dark:fill-[#212121]" stroke="#E5E5E5" strokeOpacity="0.5" />
          <circle cx="16" cy="14" r="6" fill="#10B981" />
          <text x="30" y="17" className="fill-neutral-800 dark:fill-neutral-100 text-[10px] font-semibold">
            Pincode Presence Check
          </text>
        </g>
        <g transform="translate(172, 57)">
          <rect width="146" height="28" rx="8" className="fill-white dark:fill-[#212121]" stroke="#E5E5E5" strokeOpacity="0.5" />
          <circle cx="16" cy="14" r="6" fill="#3EA6FF" />
          <text x="30" y="17" className="fill-neutral-800 dark:fill-neutral-100 text-[10px] font-semibold">
            Local Audience Density
          </text>
        </g>
        <g transform="translate(172, 92)">
          <rect width="146" height="28" rx="8" className="fill-white dark:fill-[#212121]" stroke="#E5E5E5" strokeOpacity="0.5" />
          <circle cx="16" cy="14" r="6" fill="#FF0000" />
          <text x="30" y="17" className="fill-neutral-800 dark:fill-neutral-100 text-[10px] font-semibold">
            Engagement &amp; Avg Views
          </text>
        </g>
        <g transform="translate(172, 127)">
          <rect width="146" height="28" rx="8" className="fill-white dark:fill-[#212121]" stroke="#E5E5E5" strokeOpacity="0.5" />
          <circle cx="16" cy="14" r="6" fill="#F59E0B" />
          <text x="30" y="17" className="fill-neutral-800 dark:fill-neutral-100 text-[10px] font-semibold">
            Admin Quality Sign-Off
          </text>
        </g>
      </svg>
    </div>
  );
}

/**
 * 2. Gemini-Assisted Hyperlocal Matchmaking Graph
 */
export function MatchmakingIllustration() {
  return (
    <div className="yt-surface overflow-hidden rounded-2xl border p-5 shadow-sm">
      <div className="mb-3 flex items-center justify-between">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-neutral-800 dark:text-neutral-200">
          <Sparkles className="h-4 w-4 text-[#FF0000]" />
          Automated Brief-to-Creator Matching
        </span>
        <span className="rounded-full bg-red-50 px-2.5 py-0.5 text-[11px] font-semibold text-[#FF0000] dark:bg-red-950/50">
          Gemini + Rules
        </span>
      </div>

      <svg
        viewBox="0 0 340 175"
        className="w-full select-none"
        role="img"
        aria-label="Workflow matching a local business brief to top ranked creators in the same pincode"
      >
        <rect x="4" y="4" width="332" height="167" rx="14" className="fill-neutral-50 dark:fill-[#0F0F0F]" />

        {/* Connection Curves */}
        <path d="M 96 88 C 130 88, 130 44, 175 44" fill="none" stroke="#FF0000" strokeWidth="2" />
        <path d="M 96 88 C 130 88, 130 88, 175 88" fill="none" stroke="#3EA6FF" strokeWidth="2" />
        <path d="M 96 88 C 130 88, 130 132, 175 132" fill="none" stroke="#10B981" strokeWidth="2" />

        {/* Brand Brief Node */}
        <rect x="16" y="54" width="84" height="68" rx="12" fill="#0F0F0F" />
        <text x="58" y="82" textAnchor="middle" fill="#FFFFFF" className="text-[10px] font-bold">
          Retail Brief
        </text>
        <text x="58" y="96" textAnchor="middle" fill="#AAAAAA" className="text-[8px]">
          Pin · Budget · Niche
        </text>

        {/* Ranked Creator Nodes */}
        <g transform="translate(176, 26)">
          <rect width="146" height="34" rx="9" className="fill-white dark:fill-[#212121]" stroke="#FF0000" strokeWidth="1.5" />
          <text x="12" y="21" className="fill-neutral-900 dark:fill-white text-[10px] font-bold">
            Rank #1 · Exact Pin
          </text>
        </g>
        <g transform="translate(176, 71)">
          <rect width="146" height="34" rx="9" className="fill-white dark:fill-[#212121]" stroke="#3EA6FF" strokeWidth="1.5" />
          <text x="12" y="21" className="fill-neutral-900 dark:fill-white text-[10px] font-bold">
            Rank #2 · Niche Match
          </text>
        </g>
        <g transform="translate(176, 116)">
          <rect width="146" height="34" rx="9" className="fill-white dark:fill-[#212121]" stroke="#10B981" strokeWidth="1.5" />
          <text x="12" y="21" className="fill-neutral-900 dark:fill-white text-[10px] font-bold">
            Rank #3 · High Eng.
          </text>
        </g>
      </svg>
    </div>
  );
}

/**
 * 3. YouTube 16:9 Content Review & Google Drive Approval Vault
 */
export function ContentDeliveryIllustration() {
  return (
    <div className="yt-surface overflow-hidden rounded-2xl border p-5 shadow-sm">
      <div className="mb-3 flex items-center justify-between">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-neutral-800 dark:text-neutral-200">
          <FolderCheck className="h-4 w-4 text-emerald-500" />
          Drive Draft Review &amp; Publish Gate
        </span>
        <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
          Brand Approved
        </span>
      </div>

      <div className="rounded-xl bg-neutral-900 p-4 text-white">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-16 shrink-0 items-center justify-center rounded-lg bg-[#FF0000]">
            <Play className="h-5 w-5 fill-white text-white" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-bold text-white">
              Draft_Reel_Store_Walkthrough.mp4
            </p>
            <p className="mt-0.5 text-[11px] text-neutral-400">
              Stored in Campaign Drive Folder · Calendar Due Reminder Synced
            </p>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600/20 px-3 py-1 text-[11px] font-semibold text-emerald-300">
            <CheckCircle2 className="h-3.5 w-3.5" /> Approve to Publish
          </span>
          <span className="inline-flex items-center rounded-full bg-white/10 px-3 py-1 text-[11px] font-medium text-neutral-300">
            Request Caption Edit
          </span>
        </div>
      </div>
    </div>
  );
}

/**
 * 4. Deterministic Commission & Payout Split Visual
 */
export function CommissionLedgerIllustration() {
  return (
    <div className="yt-surface overflow-hidden rounded-2xl border p-5 shadow-sm">
      <div className="mb-3 flex items-center justify-between">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-neutral-800 dark:text-neutral-200">
          <TrendingUp className="h-4 w-4 text-[#FF0000]" />
          Deterministic Commission Ledger
        </span>
        <span className="font-mono-nums text-[11px] font-semibold text-neutral-500 dark:text-neutral-400">
          100% Auditable
        </span>
      </div>

      <div className="space-y-3 rounded-xl bg-neutral-50 p-4 dark:bg-[#0F0F0F]">
        <div>
          <div className="mb-1.5 flex justify-between text-xs font-semibold">
            <span className="text-neutral-700 dark:text-neutral-300">Budget Allocation Formula</span>
            <span className="font-mono-nums text-neutral-900 dark:text-white">80% / 20% Split</span>
          </div>
          <div className="flex h-3.5 w-full overflow-hidden rounded-full bg-neutral-200 dark:bg-neutral-800">
            <div className="h-full w-4/5 bg-emerald-500" title="Creator Payout" />
            <div className="h-full w-1/5 bg-[#FF0000]" title="Platform Commission" />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="rounded-lg border border-neutral-200 bg-white p-2.5 dark:border-neutral-800 dark:bg-[#181818]">
            <p className="text-[10px] font-semibold uppercase text-neutral-500 dark:text-neutral-400">
              Creator Payout
            </p>
            <p className="mt-0.5 font-mono-nums font-bold text-emerald-600 dark:text-emerald-400">
              Gross − Commission
            </p>
          </div>
          <div className="rounded-lg border border-neutral-200 bg-white p-2.5 dark:border-neutral-800 dark:bg-[#181818]">
            <p className="text-[10px] font-semibold uppercase text-neutral-500 dark:text-neutral-400">
              Human Sign-Off
            </p>
            <p className="mt-0.5 font-mono-nums font-bold text-neutral-900 dark:text-white">
              Admin Verified
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * 5. Realistic YouTube-Studio SaaS Dashboard Showcase (Schema Structure Preview)
 */
export function StudioShowcaseIllustration() {
  return (
    <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-xl dark:border-neutral-800 dark:bg-[#181818]">
      {/* Window Chrome */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-200 bg-neutral-50 px-4 py-3 dark:border-neutral-800 dark:bg-[#212121]">
        <div className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-full bg-[#FF0000]" />
          <span className="h-3 w-3 rounded-full bg-amber-400" />
          <span className="h-3 w-3 rounded-full bg-emerald-500" />
          <span className="ml-2 text-xs font-bold text-neutral-800 dark:text-neutral-200">
            PinReach Studio · Multi-Role Command Workspace
          </span>
        </div>
        <span className="rounded-full bg-neutral-200 px-2.5 py-0.5 text-[11px] font-semibold text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300">
          Interface Preview (Populates From Live Google Sheets)
        </span>
      </div>

      {/* Responsive Studio Layout Mockup */}
      <div className="grid grid-cols-1 md:grid-cols-12">
        {/* Mini YouTube Studio Rail */}
        <div className="border-b border-neutral-200 bg-neutral-50/70 p-4 md:col-span-3 md:border-r md:border-b-0 dark:border-neutral-800 dark:bg-[#141414]">
          <div className="mb-3 flex items-center gap-2 text-xs font-extrabold text-[#FF0000]">
            <MapPin className="h-4 w-4" />
            <span>PIN 700084 PILOT</span>
          </div>
          <div className="flex gap-2 overflow-x-auto md:flex-col no-scrollbar">
            {[
              'Command Overview',
              '48h Launch Leads',
              'Creator Vetting',
              'Campaign Matches',
              'Drive Content Vault',
              'Commission Ledger',
              'Gemini AI Assistant',
            ].map((item, idx) => (
              <div
                key={item}
                className={`shrink-0 rounded-xl px-3 py-2 text-xs font-semibold ${
                  idx === 0
                    ? 'bg-[#0F0F0F] text-white dark:bg-[#272727]'
                    : 'text-neutral-600 dark:text-neutral-400'
                }`}
              >
                {item}
              </div>
            ))}
          </div>
        </div>

        {/* Workspace Preview Content */}
        <div className="p-5 md:col-span-9">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { label: 'Target Creators', val: '10 (48h Goal)' },
              { label: 'Target Retailers', val: '5 (48h Goal)' },
              { label: 'Commission Split', val: 'Deterministic' },
              { label: 'Data Store', val: 'Google Sheets' },
            ].map((card) => (
              <div
                key={card.label}
                className="rounded-xl border border-neutral-200 bg-neutral-50 p-3 dark:border-neutral-800 dark:bg-[#212121]"
              >
                <p className="text-[10px] font-semibold uppercase text-neutral-500 dark:text-neutral-400">
                  {card.label}
                </p>
                <p className="mt-1 font-mono-nums text-xs font-bold text-neutral-900 sm:text-sm dark:text-white">
                  {card.val}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-4 rounded-xl border border-neutral-200 p-4 dark:border-neutral-800">
            <p className="text-xs font-bold text-neutral-900 dark:text-white">
              Live Campaign State Machine Pipeline
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              {[
                '1. Brief Submitted',
                '2. Pincode Match',
                '3. Calendar Synced',
                '4. Drive Draft Review',
                '5. Published & Settled',
              ].map((step, i) => (
                <div key={step} className="flex items-center gap-2">
                  <span className="rounded-full bg-neutral-100 px-3 py-1 text-[11px] font-semibold text-neutral-800 dark:bg-[#272727] dark:text-neutral-200">
                    {step}
                  </span>
                  {i < 4 && <span className="text-xs text-neutral-400">→</span>}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
