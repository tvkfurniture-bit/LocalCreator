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
  basePriceINR: number;
  commissionPct: number;
  managementFeeINR: number;
  isSubscription: boolean;
  billingCycle: 'One-Time' | 'Monthly';
  badge?: string;
}

export const APP_CONFIG = {
  brandName: 'PinReach',
  brandTagline: 'Hyperlocal Creator Network',
  legalEntityName: 'PinReach Hyperlocal Marketing Network',
  pilotPincode: '700084',
  pilotAreaName: 'South Kolkata (Garia · Baghajatin · Patuli · Baishnabghata · Kamalgazi)',
  pilotCity: 'Kolkata',
  pilotState: 'West Bengal',

  // Set via environment variable during local dev / GitHub Actions deploy; never hardcode secrets
  gasApiUrl: (import.meta.env.VITE_GAS_API_URL as string | undefined)?.trim() || '',

  // Currency configuration (deterministic INR primary with USD reference conversion)
  currency: {
    primary: 'INR' as const,
    symbol: '₹',
    usdReferenceRate: 85, // 1 USD = ₹85 reference rate for international/plan comparison
  },

  // Deterministic financial defaults (mirrored in Google Apps Script BusinessWorkflows.gs)
  financials: {
    defaultCommissionPct: 20,
    minCommissionPct: 10,
    maxCommissionPct: 40,
    defaultManagementFeeINR: 1500,
    referralRewardINR: 500,
    maxDirectUploadBytes: 4 * 1024 * 1024, // 4 MB GAS-safe Web App upload cap
  },

  // 48-Hour Launch Sprint Benchmarks (Targets tracked against real Sheets records)
  launchSprintTargets: {
    initialCreatorsGoal: 10,
    initialRetailersGoal: 5,
    monthlyCampaignGoal: 5,
    monthlyRevenueGoalUSDMin: 1000,
    monthlyRevenueGoalUSDMax: 2500,
  },

  // Public Contact & Support Details (Configurable)
  contact: {
    email: 'hello@pinreach.in',
    phoneDisplay: '+91 98300 00084',
    whatsappNumber: '919830000084',
    officeArea: 'Pincode 700084, South Kolkata, West Bengal, India',
    supportHours: 'Mon–Sat, 10:00 AM – 7:00 PM IST',
  },

  // Configurable Footer & Share Social Links
  socialLinks: {
    youtube: 'https://youtube.com',
    instagram: 'https://instagram.com',
    facebook: 'https://facebook.com',
    linkedin: 'https://linkedin.com',
    whatsapp: 'https://wa.me/919830000084',
  } satisfies SocialLinksConfig,

  // YouTube-style Interactive Filter Categories for Creators & Campaigns
  retailCategories: [
    'All Categories',
    'Cafe & Bakery',
    'Fashion & Boutique',
    'Salon & Wellness',
    'Clinic & Healthcare',
    'Electronics & Mobile',
    'Coaching & Education',
    'Grocery & Supermarket',
    'Home & Decor',
  ] as const,

  creatorPlatforms: ['YouTube Shorts', 'Instagram Reels', 'Facebook Reels', 'Multi-Platform'] as const,

  // Default Service Catalog (used as initial schema structure and synced with Google Sheets ServicePackages)
  defaultServicePackages: [
    {
      packageId: 'PKG-LOCAL-SPARK',
      slug: 'local-spark-single-creator',
      title: 'Local Spark Video Campaign',
      tagline: '1 vetted micro-influencer in your exact pincode',
      description:
        'Ideal for local shops, cafes, and salons in 700084 launching a weekend offer or store walkthrough using 1 verified local creator.',
      scope: [
        '1 Hyperlocal Creator Match (Pincode-Verified)',
        '1 Short-Form Video (YouTube Short / Instagram Reel)',
        'Brief Planning & Regional Bengali/English Hook',
        'Pre-Publish Content Review & Drive Vault',
        'Post-Campaign Reach & Engagement Report',
      ],
      eligibility: 'Local retailers, cafes, salons & clinics operating within active pilot pincodes.',
      basePriceINR: 8500,
      commissionPct: 20,
      managementFeeINR: 1500,
      isSubscription: false,
      billingCycle: 'One-Time',
      badge: '48h Launch Special',
    },
    {
      packageId: 'PKG-NEIGHBOURHOOD-BLITZ',
      slug: 'neighbourhood-blitz-3-creators',
      title: 'Neighbourhood Blitz Sprint',
      tagline: '3 local micro-influencers creating hyperlocal buzz',
      description:
        'Flood your local pincode feed with 3 distinct creator voices in a coordinated 7-day retail push for store openings, festive sales, or new menus.',
      scope: [
        '3 Vetted Micro-Influencers in Target & Adjacent Pincodes',
        '3 Reels / Shorts + 6 Story Mentions with Store Location Tag',
        'Full Brand-Creator Coordination & Calendar Deadlines',
        'Google Drive Draft Approval Workflow',
        'Deterministic ROI & Performance Summary',
      ],
      eligibility: 'Growing SMBs, clinics, coaching centres, and multi-category retail outlets.',
      basePriceINR: 22000,
      commissionPct: 20,
      managementFeeINR: 3000,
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
        'Designed for businesses ready to turn hyperlocal creator storytelling into a predictable monthly customer acquisition channel.',
      scope: [
        '4 Managed Local Creator Campaigns Every Month',
        'Priority Access to Top-Rated 700084+ Creators',
        'Automated Monthly Content Calendar & Renewal Tracking',
        'Dedicated Campaign Manager & Gemini Brief Optimization',
        'Reduced Platform Management Fee',
      ],
      eligibility: 'Established local brands and multi-outlet retailers committed to monthly growth.',
      basePriceINR: 30000,
      commissionPct: 15,
      managementFeeINR: 2500,
      isSubscription: true,
      billingCycle: 'Monthly',
      badge: 'Subscription',
    },
  ] satisfies ServicePackageSeed[],
} as const;
