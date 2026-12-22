export type SupportedCurrencyCode = 'USD' | 'EUR' | 'GBP' | 'INR';

export interface SocialLinksConfig {
  youtube: string;
  instagram: string;
  facebook: string;
  linkedin: string;
  whatsapp: string;
}

export interface ServicePackageSeed {
  packageId: string;
  slug: string;
  title: string;
  tagline: string;
  description: string;
  scope: string[];
  eligibility: string;
  basePrice: number;
  commissionPct: number;
  managementFee: number;
  isSubscription: boolean;
  billingCycle: 'One-Time' | 'Monthly';
  badge?: string;
}

export const APP_CONFIG = {
  brandName: 'Local Creator',
  brandTagline: 'Global Hyperlocal Creator Network',
  legalEntityName: 'Local Creator Network',
  defaultPostalExample: 'e.g., 10001, SW1A 1AA, 700084',
  defaultRegionLabel: 'Global Postal & City Network',

  // Set via environment variable during local dev / GitHub Actions deploy; never hardcode secrets
  gasApiUrl: (import.meta.env.VITE_GAS_API_URL as string | undefined)?.trim() || '',

  // Global Multi-Currency Configuration (USD authoritative default + live display switcher)
  currency: {
    defaultCode: 'USD' as SupportedCurrencyCode,
    supportedCodes: ['USD', 'EUR', 'GBP', 'INR'] as const,
    ratesFromUSD: {
      USD: 1,
      EUR: 0.92,
      GBP: 0.79,
      INR: 85,
    } satisfies Record<SupportedCurrencyCode, number>,
    symbols: {
      USD: '$',
      EUR: '€',
      GBP: '£',
      INR: '₹',
    } satisfies Record<SupportedCurrencyCode, string>,
  },

  // Deterministic financial defaults in base USD (mirrored in Google Apps Script BusinessWorkflows.gs)
  financials: {
    defaultCommissionPct: 20,
    minCommissionPct: 10,
    maxCommissionPct: 40,
    defaultManagementFee: 35,
    referralRewardAmount: 25,
    minCampaignBudget: 50,
    maxDirectUploadBytes: 4 * 1024 * 1024, // 4 MB GAS-safe Web App upload cap
  },

  // Launch & Regional Expansion Targets (Tracked live against Sheets records)
  launchSprintTargets: {
    initialCreatorsGoal: 10,
    initialRetailersGoal: 5,
    monthlyCampaignGoal: 5,
    monthlyRevenueGoalMin: 1000,
    monthlyRevenueGoalMax: 2500,
  },

  // Global Contact & Support Details (Configurable)
  contact: {
    email: 'hello@localcreator.app',
    phoneDisplay: '+1 (555) 019-2026',
    whatsappNumber: '15550192026',
    officeArea: 'Global Operations Desk · Supporting Cities & Postal Zones Worldwide',
    supportHours: 'Mon–Sat, 9:00 AM – 6:00 PM (Regional Desk Hours)',
  },

  // Configurable Footer & Share Social Links
  socialLinks: {
    youtube: 'https://youtube.com',
    instagram: 'https://instagram.com',
    facebook: 'https://facebook.com',
    linkedin: 'https://linkedin.com',
    whatsapp: 'https://wa.me/15550192026',
  } satisfies SocialLinksConfig,

  // YouTube-style Interactive Filter Categories for Creators & Campaigns
  retailCategories: [
    'All Categories',
    'Cafe & Bakery',
    'Fashion & Boutique',
    'Salon & Wellness',
    'Clinic & Healthcare',
    'Electronics & Tech',
    'Education & Coaching',
    'Grocery & Retail',
    'Home & Decor',
  ] as const,

  creatorPlatforms: ['YouTube Shorts', 'Instagram Reels', 'TikTok', 'Facebook Reels', 'Multi-Platform'] as const,

  // Default Global Service Catalog (synced with Google Sheets ServicePackages)
  defaultServicePackages: [
    {
      packageId: 'PKG-LOCAL-SPARK',
      slug: 'local-spark-single-creator',
      title: 'Local Spark Video Campaign',
      tagline: '1 vetted micro-influencer in your exact postal zone',
      description:
        'Ideal for local shops, cafes, salons, and clinics launching a promotion or store walkthrough using 1 verified creator in your neighborhood.',
      scope: [
        '1 Hyperlocal Creator Match (Postal & City Verified)',
        '1 Short-Form Video (YouTube Short / Reel / TikTok)',
        'Brief Planning & Localized Story Hook',
        'Pre-Publish Content Review & Google Drive Vault',
        'Post-Campaign Reach & Engagement Report',
      ],
      eligibility: 'Local retailers, cafes, salons, clinics, and SMBs in any city or postal code worldwide.',
      basePrice: 200,
      commissionPct: 20,
      managementFee: 35,
      isSubscription: false,
      billingCycle: 'One-Time',
      badge: 'Launch Special',
    },
    {
      packageId: 'PKG-NEIGHBOURHOOD-BLITZ',
      slug: 'neighbourhood-blitz-3-creators',
      title: 'Neighborhood Blitz Sprint',
      tagline: '3 local micro-influencers creating hyperlocal buzz',
      description:
        'Amplify your local neighborhood presence with 3 distinct creator voices in a coordinated 7-day push for store openings, seasonal sales, or new launches.',
      scope: [
        '3 Vetted Micro-Influencers in Target & Adjacent Postal Zones',
        '3 Short Videos + 6 Story Mentions with Store Location Tag',
        'Full Brand-Creator Coordination & Calendar Deadlines',
        'Google Drive Draft Approval Workflow',
        'Deterministic ROI & Performance Summary',
      ],
      eligibility: 'Growing SMBs, multi-service clinics, fitness studios, and regional retail outlets.',
      basePrice: 500,
      commissionPct: 20,
      managementFee: 75,
      isSubscription: false,
      billingCycle: 'One-Time',
      badge: 'Most Popular',
    },
    {
      packageId: 'PKG-GROWTH-MONTHLY',
      slug: 'hyperlocal-growth-subscription',
      title: 'Always-On Local Growth Plan',
      tagline: 'Monthly subscription for continuous local customer discovery',
      description:
        'Designed for local brands committed to turning neighborhood creator storytelling into a predictable monthly acquisition channel.',
      scope: [
        '4 Managed Local Creator Campaigns Every Month',
        'Priority Access to Top-Rated Local Creators in Your City',
        'Automated Monthly Content Calendar & Renewal Tracking',
        'Dedicated Campaign Coordination & Gemini Brief Optimization',
        'Reduced Platform Commission Rate',
      ],
      eligibility: 'Established local businesses and multi-location brands operating globally.',
      basePrice: 750,
      commissionPct: 15,
      managementFee: 50,
      isSubscription: true,
      billingCycle: 'Monthly',
      badge: 'Subscription',
    },
  ] satisfies ServicePackageSeed[],
} as const;
