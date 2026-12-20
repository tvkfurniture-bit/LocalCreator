import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  MapPin,
  PlayCircle,
  ShieldCheck,
  Sparkles,
  Store,
  TrendingUp,
  Users,
  Video,
} from 'lucide-react';
import { APP_CONFIG } from '../../config/appConfig';
import { useAuth } from '../../context/AuthContext';
import { getTranslations } from '../../i18n/translations';
import { apiClient } from '../../services/apiClient';
import type { PublicNetworkStats } from '../../types';
import { formatCompactCount, formatINR, formatUSDRef } from '../../utils/formatters';
import { HeroIllustration } from '../../components/illustrations/HeroIllustration';
import {
  CommissionLedgerIllustration,
  ContentDeliveryIllustration,
  MatchmakingIllustration,
  StudioShowcaseIllustration,
  VettingIllustration,
} from '../../components/illustrations/FeatureIllustrations';
import { Button, ShareButtons } from '../../components/ui/CommonUI';

interface HomePageProps {
  onNavigate: (path: string) => void;
}

const USE_CASES = [
  {
    category: 'Cafe & Bakery',
    title: 'Weekend Menu & Walk-In Reels',
    area: 'Patuli · Garia · Baghajatin',
    format: '45s Tasting Walkthrough + Location Pin',
    goal: 'Drive weekend footfall from nearby college students & families.',
  },
  {
    category: 'Salon & Wellness',
    title: 'Festive Makeover Transformations',
    area: 'Baishnabghata · Kamalgazi',
    format: '60s Before/After Short + Offer Code',
    goal: 'Convert local residents searching for trusted neighbourhood stylists.',
  },
  {
    category: 'Fashion & Boutique',
    title: 'Puja & Wedding Ethnic Lookbooks',
    area: 'Garia More · South Kolkata 700084',
    format: 'Multi-Creator Try-On Reels',
    goal: 'Showcase boutique collections to hyperlocal shoppers before festive seasons.',
  },
  {
    category: 'Clinic & Healthcare',
    title: 'Doctor Awareness & Diagnostic Trust',
    area: '700084 & Adjacent Pincodes',
    format: 'Credible Local Creator Q&A Short',
    goal: 'Build local trust for dental, skin, and diagnostic centres.',
  },
  {
    category: 'Coaching & Education',
    title: 'Campus Tour & Demo Class Invites',
    area: 'Jadavpur · Baghajatin · Garia',
    format: 'Student-Voice Micro-Reel',
    goal: 'Attract admissions from students living within 3–5 km.',
  },
  {
    category: 'Grocery & Supermarket',
    title: 'Monthly Combo & Fresh Arrival Alerts',
    area: '700084 Residential Pockets',
    format: 'Store Haul & Price Check Short',
    goal: 'Increase repeat neighbourhood basket value.',
  },
];

const HOME_FAQS = [
  {
    q: 'Why start in Kolkata Pincode 700084 before expanding across India?',
    a: 'Hyperlocal marketing succeeds on density, not spread. By vetting at least 10 active micro-influencers and partnering with pioneering local businesses in 700084 first, we perfect creator quality and audience relevance before replicating the playbook pincode by pincode.',
  },
  {
    q: 'How are creators verified before joining campaigns?',
    a: 'Every creator application enters a Pending queue. Our operations team checks pincode presence, local audience concentration, realistic engagement vs. view counts, and content quality before assigning a 0–100 score and Verified status.',
  },
  {
    q: 'How does the commission and management fee pricing work?',
    a: 'Every campaign displays a deterministic breakdown upfront: Creator Payout (Gross Budget minus Platform Commission %), Platform Commission, and any applicable fixed Campaign Management Fee. There are zero hidden charges.',
  },
  {
    q: 'Do brands get to review video content before it goes live?',
    a: 'Yes. Creators submit draft videos or Drive links into the campaign vault. Brands can approve the deliverable for publishing or request edits before the post goes live.',
  },
];

export function HomePage({ onNavigate }: HomePageProps) {
  const { lang } = useAuth();
  const t = getTranslations(lang);
  const [stats, setStats] = useState<PublicNetworkStats | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('All Categories');
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  useEffect(() => {
    let mounted = true;
    void apiClient.getPublicStats().then((res) => {
      if (mounted) setStats(res);
    });
    return () => {
      mounted = false;
    };
  }, []);

  const packages = useMemo(() => {
    if (stats?.packages?.length) return stats.packages;
    return APP_CONFIG.defaultServicePackages.map((p, idx) => ({
      packageId: p.packageId,
      slug: p.slug,
      title: p.title,
      tagline: p.tagline,
      description: p.description,
      scopeJson: JSON.stringify(p.scope),
      eligibility: p.eligibility,
      basePriceINR: p.basePriceINR,
      commissionPct: p.commissionPct,
      managementFeeINR: p.managementFeeINR,
      isSubscription: p.isSubscription,
      billingCycle: p.billingCycle,
      isActive: true,
      sortOrder: idx + 1,
    }));
  }, [stats]);

  const filteredCreators = useMemo(() => {
    const list = stats?.sampledCreators || [];
    if (selectedCategory === 'All Categories') return list;
    return list.filter((c) => c.niche.toLowerCase().includes(selectedCategory.toLowerCase()));
  }, [stats, selectedCategory]);

  const currentOriginUrl = typeof window !== 'undefined' ? window.location.origin : 'https://pinreach.in';

  return (
    <div className="bg-[#F9F9F9] dark:bg-[#0F0F0F]">
      {/* 1. HERO SECTION */}
      <section className="border-b border-neutral-200 bg-white py-10 sm:py-14 lg:py-20 dark:border-neutral-800 dark:bg-[#0F0F0F]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-red-200 bg-red-50 px-3.5 py-1.5 text-xs font-extrabold tracking-wide text-[#CC0000] dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-400">
                <span className="h-2 w-2 rounded-full bg-[#FF0000] animate-live-dot" />
                <span>{t.hero.liveBadge}</span>
              </div>

              <h1 className="mt-5 text-3xl font-extrabold leading-tight tracking-tight text-neutral-900 sm:text-4xl lg:text-5xl dark:text-white">
                {t.hero.headlineLine1}{' '}
                <span className="text-[#FF0000]">{t.hero.headlineHighlight}</span>
              </h1>

              <p className="mt-4 max-w-xl text-base leading-relaxed text-neutral-600 sm:text-lg dark:text-neutral-300">
                {t.hero.subheadline}
              </p>

              <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <Button size="lg" onClick={() => onNavigate('/register/brand')} icon={<Store className="h-4 w-4" />}>
                  {t.hero.ctaBrand}
                </Button>
                <Button
                  size="lg"
                  variant="secondary"
                  onClick={() => onNavigate('/register/creator')}
                  icon={<Video className="h-4 w-4" />}
                >
                  {t.hero.ctaCreator}
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  onClick={() => onNavigate('/how-it-works')}
                  icon={<PlayCircle className="h-4 w-4 text-[#FF0000]" />}
                >
                  {t.hero.ctaWatchFlow}
                </Button>
              </div>

              {/* Factual Trust Anchors */}
              <div className="mt-7 flex flex-wrap gap-x-6 gap-y-2 text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                  {t.hero.trustItem1}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-[#065FD4] dark:text-[#3EA6FF]" />
                  {t.hero.trustItem2}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-[#FF0000]" />
                  {t.hero.trustItem3}
                </span>
              </div>
            </div>

            <div className="lg:col-span-6">
              <HeroIllustration />
            </div>
          </div>
        </div>
      </section>

      {/* 2. LIVE NETWORK STATUS BAR (Strict zero-fabrication: shows real Sheets numbers or honest setup state) */}
      <section className="border-b border-neutral-200 bg-neutral-50 py-6 dark:border-neutral-800 dark:bg-[#141414]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            <div className="rounded-xl border border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-[#181818]">
              <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                Pilot Pincode Hub
              </p>
              <p className="mt-1 font-mono-nums text-xl font-extrabold text-[#FF0000]">
                {APP_CONFIG.pilotPincode}
              </p>
              <p className="mt-0.5 text-xs text-neutral-500 dark:text-neutral-400">
                Garia · Patuli · Baghajatin
              </p>
            </div>

            <div className="rounded-xl border border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-[#181818]">
              <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                Verified Creators (Live)
              </p>
              <p className="mt-1 font-mono-nums text-xl font-extrabold text-neutral-900 dark:text-white">
                {stats?.backendConnected ? stats.verifiedCreatorsCount : '0 (Live Sync Pending)'}
              </p>
              <p className="mt-0.5 text-xs text-neutral-500 dark:text-neutral-400">
                48h Launch Target: {APP_CONFIG.launchSprintTargets.initialCreatorsGoal} creators
              </p>
            </div>

            <div className="rounded-xl border border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-[#181818]">
              <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                Partnered Brands (Live)
              </p>
              <p className="mt-1 font-mono-nums text-xl font-extrabold text-neutral-900 dark:text-white">
                {stats?.backendConnected ? stats.activeBrandsCount : '0 (Live Sync Pending)'}
              </p>
              <p className="mt-0.5 text-xs text-neutral-500 dark:text-neutral-400">
                48h Pitch Target: {APP_CONFIG.launchSprintTargets.initialRetailersGoal} retailers
              </p>
            </div>

            <div className="rounded-xl border border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-[#181818]">
              <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                Completed Campaigns
              </p>
              <p className="mt-1 font-mono-nums text-xl font-extrabold text-neutral-900 dark:text-white">
                {stats?.backendConnected ? stats.completedCampaignsCount : '0 (Live Sync Pending)'}
              </p>
              <p className="mt-0.5 text-xs text-neutral-500 dark:text-neutral-400">
                Backed by Google Sheets Ledger
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. PROBLEM VS SOLUTION */}
      <section className="py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-2xl font-extrabold tracking-tight text-neutral-900 sm:text-3xl dark:text-white">
              {t.sections.problemTitle}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-neutral-600 sm:text-base dark:text-neutral-400">
              {t.sections.problemSubtitle}
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="rounded-2xl border border-rose-200 bg-white p-6 dark:border-rose-900/50 dark:bg-[#181818]">
              <span className="inline-block rounded-full bg-rose-50 px-3 py-1 text-xs font-bold text-rose-700 dark:bg-rose-950/60 dark:text-rose-300">
                Without Hyperlocal Network
              </span>
              <ul className="mt-4 space-y-3 text-sm text-neutral-700 dark:text-neutral-300">
                <li>• Paying big-city influencers whose followers live 20+ km away and never visit your store.</li>
                <li>• No reliable way to check whether a creator’s views and engagement come from local residents.</li>
                <li>• Manual DM chasing, missed deadlines, unapproved video edits, and messy cash settlements.</li>
              </ul>
            </div>

            <div className="rounded-2xl border border-emerald-200 bg-white p-6 dark:border-emerald-900/50 dark:bg-[#181818]">
              <span className="inline-block rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                With {APP_CONFIG.brandName} Studio
              </span>
              <ul className="mt-4 space-y-3 text-sm text-neutral-700 dark:text-neutral-300">
                <li>• Curated creator pool filtered by exact pincode ({APP_CONFIG.pilotPincode}+), niche, and engagement.</li>
                <li>• Automated brief matchmaking, Google Calendar deadline sync, and Drive content pre-approval.</li>
                <li>• Transparent, deterministic commission calculation with verified payout ledger.</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* 4. YOUTUBE-STYLE INTERACTIVE CREATOR DIRECTORY PREVIEW */}
      <section className="border-y border-neutral-200 bg-white py-14 sm:py-16 dark:border-neutral-800 dark:bg-[#141414]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-2xl font-extrabold tracking-tight text-neutral-900 sm:text-3xl dark:text-white">
                Explore Vetted Local Creators by Category
              </h2>
              <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-400">
                Filter real verified creators synced live from our curated database.
              </p>
            </div>
            <Button variant="outline" size="sm" onClick={() => onNavigate('/register/creator')}>
              Apply to Join Pool
            </Button>
          </div>

          {/* Horizontal Scrollable YouTube Filter Chips */}
          <div className="mt-6 flex gap-2 overflow-x-auto pb-2 no-scrollbar">
            {APP_CONFIG.retailCategories.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className={`shrink-0 rounded-xl px-4 py-2 text-xs font-semibold transition ${
                    active ? 'yt-chip-active' : 'yt-chip'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>

          {filteredCreators.length > 0 ? (
            <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {filteredCreators.map((creator) => (
                <div key={creator.creatorId} className="yt-card-interactive overflow-hidden rounded-2xl p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-neutral-100 px-2.5 py-1 text-[11px] font-bold text-neutral-800 dark:bg-[#272727] dark:text-neutral-200">
                      <MapPin className="h-3 w-3 text-[#FF0000]" />
                      {creator.pincode} · {creator.locality}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#065FD4] dark:text-[#3EA6FF]">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      Score {creator.qualityScore}
                    </span>
                  </div>
                  <h3 className="mt-3 truncate text-base font-bold text-neutral-900 dark:text-white">
                    {creator.handlePrimary}
                  </h3>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400">
                    {creator.platform} · {creator.niche}
                  </p>
                  <div className="mt-4 grid grid-cols-2 gap-2 border-t border-neutral-100 pt-3 text-xs dark:border-neutral-800">
                    <div>
                      <span className="text-neutral-500 dark:text-neutral-400">Followers: </span>
                      <strong className="font-mono-nums text-neutral-900 dark:text-white">
                        {formatCompactCount(creator.followersCount)}
                      </strong>
                    </div>
                    <div>
                      <span className="text-neutral-500 dark:text-neutral-400">Eng. Rate: </span>
                      <strong className="font-mono-nums text-emerald-600 dark:text-emerald-400">
                        {creator.engagementRatePct}%
                      </strong>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-6 rounded-2xl border border-dashed border-neutral-300 bg-neutral-50 p-8 text-center dark:border-neutral-800 dark:bg-[#181818]">
              <Users className="mx-auto h-9 w-9 text-[#FF0000]" />
              <h3 className="mt-3 text-base font-bold text-neutral-900 dark:text-white">
                {stats?.backendConnected
                  ? `No verified creators found in "${selectedCategory}" yet`
                  : 'Curated 700084 Creator Pool Opening Now'}
              </h3>
              <p className="mx-auto mt-1 max-w-lg text-sm text-neutral-600 dark:text-neutral-400">
                {stats?.backendConnected
                  ? 'Try switching category chips above or apply as a local micro-influencer to be featured here.'
                  : 'We display only real, Admin-verified creators from Google Sheets. Connect your backend or apply as one of the first 10 micro-influencers in Kolkata 700084.'}
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-3">
                <Button size="sm" onClick={() => onNavigate('/register/creator')}>
                  Apply as Local Creator
                </Button>
                <Button size="sm" variant="outline" onClick={() => onNavigate('/register/brand')}>
                  Pre-Register Local Business
                </Button>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 5. KEY FEATURES WITH ALTERNATING CUSTOM ILLUSTRATIONS */}
      <section className="py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-2xl font-extrabold tracking-tight text-neutral-900 sm:text-3xl dark:text-white">
              {t.sections.featuresTitle}
            </h2>
            <p className="mt-3 text-sm text-neutral-600 sm:text-base dark:text-neutral-400">
              {t.sections.featuresSubtitle}
            </p>
          </div>

          <div className="mt-12 space-y-12">
            {/* Feature 1 */}
            <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
              <div className="lg:col-span-6">
                <span className="text-xs font-extrabold uppercase tracking-wider text-[#FF0000]">
                  01 · Verified Supply Moat
                </span>
                <h3 className="mt-2 text-xl font-extrabold text-neutral-900 sm:text-2xl dark:text-white">
                  Pincode-Level Creator Vetting &amp; Scoring
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-neutral-600 sm:text-base dark:text-neutral-400">
                  Every creator is evaluated on local pincode presence, local audience ratio, engagement consistency, and content craft before appearing in brand match recommendations.
                </p>
              </div>
              <div className="lg:col-span-6">
                <VettingIllustration />
              </div>
            </div>

            {/* Feature 2 */}
            <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
              <div className="order-2 lg:order-1 lg:col-span-6">
                <MatchmakingIllustration />
              </div>
              <div className="order-1 lg:order-2 lg:col-span-6">
                <span className="text-xs font-extrabold uppercase tracking-wider text-[#065FD4] dark:text-[#3EA6FF]">
                  02 · Automated Matchmaking + Gemini AI
                </span>
                <h3 className="mt-2 text-xl font-extrabold text-neutral-900 sm:text-2xl dark:text-white">
                  Instant Ranked Matches &amp; Regional Brief Hooks
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-neutral-600 sm:text-base dark:text-neutral-400">
                  Submit a campaign brief once—our deterministic scoring engine ranks matching local creators while Gemini free-tier AI helps craft Bengali &amp; English video angles.
                </p>
              </div>
            </div>

            {/* Feature 3 */}
            <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
              <div className="lg:col-span-6">
                <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                  03 · Content Vault &amp; Calendar Sync
                </span>
                <h3 className="mt-2 text-xl font-extrabold text-neutral-900 sm:text-2xl dark:text-white">
                  Google Drive Deliverable Review Before Go-Live
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-neutral-600 sm:text-base dark:text-neutral-400">
                  Deadlines sync automatically to Google Calendar. Creators upload drafts to your campaign Drive folder so businesses review and approve messaging before publishing.
                </p>
              </div>
              <div className="lg:col-span-6">
                <ContentDeliveryIllustration />
              </div>
            </div>

            {/* Feature 4 */}
            <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
              <div className="order-2 lg:order-1 lg:col-span-6">
                <CommissionLedgerIllustration />
              </div>
              <div className="order-1 lg:order-2 lg:col-span-6">
                <span className="text-xs font-extrabold uppercase tracking-wider text-[#FF0000]">
                  04 · Deterministic Financial Ledger
                </span>
                <h3 className="mt-2 text-xl font-extrabold text-neutral-900 sm:text-2xl dark:text-white">
                  Auditable Commission &amp; Creator Payout Splits
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-neutral-600 sm:text-base dark:text-neutral-400">
                  Every rupee is accounted for with deterministic math, human admin approval checkpoints, and full audit logging in Google Sheets.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. HOW IT WORKS 4-STEP VISUAL WORKFLOW */}
      <section className="border-y border-neutral-200 bg-white py-14 sm:py-16 dark:border-neutral-800 dark:bg-[#141414]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-2xl font-extrabold tracking-tight text-neutral-900 sm:text-3xl dark:text-white">
              {t.sections.howItWorksTitle}
            </h2>
            <p className="mt-3 text-sm text-neutral-600 sm:text-base dark:text-neutral-400">
              {t.sections.howItWorksSubtitle}
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                step: '01',
                title: 'Submit Local Brief',
                desc: 'Choose your target pincode (e.g., 700084), budget, and video deliverable format.',
              },
              {
                step: '02',
                title: 'Match Vetted Creators',
                desc: 'Review ranked local micro-influencers invited automatically based on fit score.',
              },
              {
                step: '03',
                title: 'Approve Draft Video',
                desc: 'Inspect the draft video in Drive, request caption edits if needed, and approve.',
              },
              {
                step: '04',
                title: 'Publish & Settle',
                desc: 'Track live post views/engagement and settle payouts transparently in the ledger.',
              },
            ].map((item) => (
              <div key={item.step} className="yt-card-interactive rounded-2xl p-5">
                <span className="font-mono-nums inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#FF0000] text-xs font-extrabold text-white">
                  {item.step}
                </span>
                <h3 className="mt-4 text-base font-bold text-neutral-900 dark:text-white">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-400">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. STUDIO DASHBOARD SHOWCASE */}
      <section className="py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto mb-8 max-w-2xl text-center">
            <h2 className="text-2xl font-extrabold tracking-tight text-neutral-900 sm:text-3xl dark:text-white">
              {t.sections.showcaseTitle}
            </h2>
            <p className="mt-3 text-sm text-neutral-600 sm:text-base dark:text-neutral-400">
              {t.sections.showcaseSubtitle}
            </p>
          </div>
          <StudioShowcaseIllustration />
        </div>
      </section>

      {/* 8. LOCAL RETAIL USE CASES */}
      <section className="border-y border-neutral-200 bg-white py-14 sm:py-16 dark:border-neutral-800 dark:bg-[#141414]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-2xl font-extrabold tracking-tight text-neutral-900 sm:text-3xl dark:text-white">
              {t.sections.useCasesTitle}
            </h2>
            <p className="mt-3 text-sm text-neutral-600 sm:text-base dark:text-neutral-400">
              {t.sections.useCasesSubtitle}
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {USE_CASES.map((uc) => (
              <div key={uc.category} className="yt-card-interactive rounded-2xl p-5">
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-neutral-100 px-3 py-1 text-[11px] font-bold text-neutral-800 dark:bg-[#272727] dark:text-neutral-200">
                    {uc.category}
                  </span>
                  <MapPin className="h-4 w-4 text-[#FF0000]" />
                </div>
                <h3 className="mt-3 text-base font-bold text-neutral-900 dark:text-white">
                  {uc.title}
                </h3>
                <p className="mt-1 text-xs font-semibold text-[#065FD4] dark:text-[#3EA6FF]">
                  {uc.format}
                </p>
                <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-400">{uc.goal}</p>
                <p className="mt-3 text-[11px] font-medium text-neutral-500 dark:text-neutral-400">
                  Target Belt: {uc.area}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 9. PRICING & PACKAGES PREVIEW */}
      <section className="py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-2xl font-extrabold tracking-tight text-neutral-900 sm:text-3xl dark:text-white">
              {t.sections.pricingTitle}
            </h2>
            <p className="mt-3 text-sm text-neutral-600 sm:text-base dark:text-neutral-400">
              {t.sections.pricingSubtitle}
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-3">
            {packages.map((pkg) => {
              let scopeItems: string[] = [];
              try {
                scopeItems = JSON.parse(pkg.scopeJson) as string[];
              } catch {
                scopeItems = [];
              }
              return (
                <div
                  key={pkg.packageId}
                  className={`yt-card-interactive flex flex-col justify-between rounded-2xl p-6 ${
                    pkg.slug.includes('blitz') ? 'ring-2 ring-[#FF0000]' : ''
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
                    <h3 className="mt-4 text-lg font-extrabold text-neutral-900 dark:text-white">
                      {pkg.title}
                    </h3>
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
                      {scopeItems.slice(0, 4).map((line) => (
                        <li key={line} className="flex items-start gap-2">
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                          <span>{line}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-6 flex flex-col gap-2">
                    <Button
                      variant={pkg.slug.includes('blitz') ? 'primary' : 'secondary'}
                      onClick={() => onNavigate(`/services/${pkg.slug}`)}
                      icon={<ArrowRight className="h-4 w-4" />}
                    >
                      {t.common.viewDetails}
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-8 text-center">
            <Button variant="outline" onClick={() => onNavigate('/pricing')} icon={<TrendingUp className="h-4 w-4" />}>
              Open Interactive Commission &amp; ROI Estimator
            </Button>
          </div>
        </div>
      </section>

      {/* 10. HONEST PILOT FEEDBACK PLACEHOLDER (Zero Fabricated Testimonials) */}
      <section className="border-y border-neutral-200 bg-white py-12 dark:border-neutral-800 dark:bg-[#141414]">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <Sparkles className="mx-auto h-7 w-7 text-[#FF0000]" />
          <h2 className="mt-3 text-xl font-extrabold text-neutral-900 sm:text-2xl dark:text-white">
            {t.sections.testimonialsTitle}
          </h2>
          <p className="mt-2 rounded-2xl border border-dashed border-neutral-300 bg-neutral-50 p-5 text-sm text-neutral-600 dark:border-neutral-700 dark:bg-[#181818] dark:text-neutral-300">
            {t.sections.testimonialsNotice}
          </p>
        </div>
      </section>

      {/* 11. INTERACTIVE FAQ ACCORDION */}
      <section className="py-14 sm:py-16">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-center text-2xl font-extrabold tracking-tight text-neutral-900 sm:text-3xl dark:text-white">
            {t.sections.faqTitle}
          </h2>
          <div className="mt-8 space-y-3">
            {HOME_FAQS.map((item, idx) => {
              const isOpen = openFaqIdx === idx;
              return (
                <div
                  key={item.q}
                  className="overflow-hidden rounded-2xl border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-[#181818]"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="flex min-h-[52px] w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-bold text-neutral-900 dark:text-white"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 transition-transform ${
                        isOpen ? 'rotate-180 text-[#FF0000]' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="border-t border-neutral-100 px-5 py-4 text-sm leading-relaxed text-neutral-600 dark:border-neutral-800 dark:text-neutral-300">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 12. FINAL CONVERSION CTA + WHATSAPP SHARING */}
      <section className="border-t border-neutral-200 bg-[#0F0F0F] py-14 text-white dark:border-neutral-800">
        <div className="mx-auto max-w-5xl px-4 text-center sm:px-6 lg:px-8">
          <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
            {t.sections.finalCtaTitle}
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm text-neutral-300 sm:text-base">
            {t.sections.finalCtaSubtitle}
          </p>
          <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Button size="lg" onClick={() => onNavigate('/register/brand')}>
              {t.nav.registerBrand}
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="border-neutral-700 bg-transparent text-white hover:bg-neutral-800"
              onClick={() => onNavigate('/register/creator')}
            >
              {t.nav.applyCreator}
            </Button>
          </div>
          <div className="mt-6 flex flex-col items-center gap-2">
            <span className="text-xs text-neutral-400">
              Know a local shop or creator in Kolkata {APP_CONFIG.pilotPincode}?
            </span>
            <ShareButtons
              shareText={`Check out ${APP_CONFIG.brandName} — connecting local businesses & micro-influencers in Kolkata 700084!`}
              shareUrl={currentOriginUrl}
            />
          </div>
        </div>
      </section>
    </div>
  );
}
