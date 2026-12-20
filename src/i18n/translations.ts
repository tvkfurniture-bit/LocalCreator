import type { LanguageCode } from '../types';

export interface TranslationDictionary {
  nav: {
    home: string;
    howItWorks: string;
    pricing: string;
    about: string;
    contact: string;
    faqs: string;
    login: string;
    registerBrand: string;
    applyCreator: string;
    dashboard: string;
    logout: string;
    themeLight: string;
    themeDark: string;
  };
  hero: {
    liveBadge: string;
    headlineLine1: string;
    headlineHighlight: string;
    subheadline: string;
    ctaBrand: string;
    ctaCreator: string;
    ctaWatchFlow: string;
    trustItem1: string;
    trustItem2: string;
    trustItem3: string;
  };
  sections: {
    problemTitle: string;
    problemSubtitle: string;
    featuresTitle: string;
    featuresSubtitle: string;
    howItWorksTitle: string;
    howItWorksSubtitle: string;
    showcaseTitle: string;
    showcaseSubtitle: string;
    useCasesTitle: string;
    useCasesSubtitle: string;
    pricingTitle: string;
    pricingSubtitle: string;
    testimonialsTitle: string;
    testimonialsNotice: string;
    faqTitle: string;
    finalCtaTitle: string;
    finalCtaSubtitle: string;
  };
  common: {
    loading: string;
    submit: string;
    cancel: string;
    save: string;
    shareWhatsApp: string;
    copyLink: string;
    copied: string;
    learnMore: string;
    getStarted: string;
    pincodeLabel: string;
    viewDetails: string;
  };
  footer: {
    tagline: string;
    quickLinks: string;
    solutions: string;
    legal: string;
    contactTitle: string;
    privacyPolicy: string;
    termsConditions: string;
    cookiePolicy: string;
    copyrightPrefix: string;
  };
}

export const TRANSLATIONS: Record<LanguageCode, TranslationDictionary> = {
  en: {
    nav: {
      home: 'Home',
      howItWorks: 'How It Works',
      pricing: 'Services & Pricing',
      about: '700084 Network',
      contact: 'Contact',
      faqs: 'FAQs',
      login: 'Sign In',
      registerBrand: 'Join as Local Business',
      applyCreator: 'Join as Creator',
      dashboard: 'Studio Dashboard',
      logout: 'Sign Out',
      themeLight: 'Light Studio',
      themeDark: 'Dark Studio',
    },
    hero: {
      liveBadge: 'LIVE PILOT · KOLKATA PINCODE 700084',
      headlineLine1: 'Turn Local Creators Into Your',
      headlineHighlight: 'Neighbourhood Video Sales Engine',
      subheadline:
        'Connect your retail shop, cafe, salon, or brand with pincode-verified micro-influencers. Stop paying for irrelevant city-wide reach—reach real buyers within 3 km of your storefront.',
      ctaBrand: 'Launch a Local Campaign',
      ctaCreator: 'Monetize as Local Creator',
      ctaWatchFlow: 'See How It Works',
      trustItem1: 'Pincode-Verified Creators',
      trustItem2: 'Drive-Backed Content Approval',
      trustItem3: 'Deterministic Commission Split',
    },
    sections: {
      problemTitle: 'Why Traditional Ads Waste Local Retail Budgets',
      problemSubtitle:
        'Most local businesses struggle to find genuine creators, verify local audience concentration, and manage campaign deliverables without agency overhead.',
      featuresTitle: 'Built Like a Modern Creator Studio for Hyperlocal Growth',
      featuresSubtitle:
        'Every workflow—from pincode verification to Drive content review and commission calculation—is structured and automated.',
      howItWorksTitle: 'From Brief to Live Neighbourhood Reels in 4 Steps',
      howItWorksSubtitle:
        'Zero guesswork for local retailers. Clear deliverables and reliable payouts for local creators.',
      showcaseTitle: 'Inside the PinReach Studio Experience',
      showcaseSubtitle:
        'Separate command views for Local Businesses, Micro-Influencers, and Network Operations—powered by Google Sheets, Drive, Gmail & Gemini.',
      useCasesTitle: 'Designed for Every Local Business Around 700084 & Beyond',
      useCasesSubtitle:
        'Hyperlocal short-form video storytelling built for high-intent neighborhood discovery.',
      pricingTitle: 'Transparent Campaign Packages & Commission Pricing',
      pricingSubtitle:
        'Deterministic math with zero hidden fees. Start with a single campaign or scale into a monthly local marketing plan.',
      testimonialsTitle: 'Pilot Partner Feedback',
      testimonialsNotice:
        'Genuine verified merchant and creator reviews will appear here as pilot campaigns in Kolkata 700084 complete. We never publish fabricated testimonials.',
      faqTitle: 'Frequently Asked Questions',
      finalCtaTitle: 'Ready to Own Your Pincode Feed?',
      finalCtaSubtitle:
        'Starting with 10 vetted micro-influencers and 5 pioneering retailers in Kolkata 700084—reserve your spot today.',
    },
    common: {
      loading: 'Loading...',
      submit: 'Submit',
      cancel: 'Cancel',
      save: 'Save Changes',
      shareWhatsApp: 'Share on WhatsApp',
      copyLink: 'Copy Link',
      copied: 'Copied!',
      learnMore: 'Learn More',
      getStarted: 'Get Started',
      pincodeLabel: 'Pincode',
      viewDetails: 'View Full Scope',
    },
    footer: {
      tagline:
        'Commission-based hyperlocal influencer marketing network connecting local retailers with vetted neighbourhood video creators—starting in Kolkata 700084.',
      quickLinks: 'Platform',
      solutions: 'Growth Portals',
      legal: 'Trust & Legal',
      contactTitle: 'Kolkata Pilot Desk',
      privacyPolicy: 'Privacy Policy',
      termsConditions: 'Terms & Conditions',
      cookiePolicy: 'Cookie & Storage Policy',
      copyrightPrefix: 'All rights reserved.',
    },
  },
  bn: {
    nav: {
      home: 'হোম',
      howItWorks: 'কীভাবে কাজ করে',
      pricing: 'পরিষেবা ও মূল্য',
      about: '৭০০০৮৪ নেটওয়ার্ক',
      contact: 'যোগাযোগ',
      faqs: 'প্রশ্নোত্তর',
      login: 'লগইন',
      registerBrand: 'ব্যবসা হিসেবে যোগ দিন',
      applyCreator: 'ক্রিয়েটর হিসেবে যোগ দিন',
      dashboard: 'স্টুডিও ড্যাশবোর্ড',
      logout: 'লগআউট',
      themeLight: 'লাইট থিম',
      themeDark: 'ডার্ক থিম',
    },
    hero: {
      liveBadge: 'লাইভ পাইলট · কলকাতা পিনকোড ৭০০০৮৪',
      headlineLine1: 'আপনার এলাকার ক্রিয়েটরদের মাধ্যমে',
      headlineHighlight: 'স্থানীয় ব্যবসায় নতুন গ্রাহক আনুন',
      subheadline:
        'আপনার দোকান, ক্যাফে, স্যালন বা স্থানীয় ব্র্যান্ডকে পিনকোড-যাচাইকৃত মাইক্রো-ইনফ্লুয়েন্সারদের সাথে সংযুক্ত করুন। অপ্রাসঙ্গিক বড় অডিয়েন্সের বদলে নিজের এলাকার প্রকৃত ক্রেতাদের কাছে পৌঁছান।',
      ctaBrand: 'ক্যাম্পেইন শুরু করুন',
      ctaCreator: 'ক্রিয়েটর হিসেবে আয় করুন',
      ctaWatchFlow: 'প্রক্রিয়া দেখুন',
      trustItem1: 'পিনকোড-যাচাইকৃত ক্রিয়েটর',
      trustItem2: 'গুগল ড্রাইভ কনটেন্ট অনুমোদন',
      trustItem3: 'স্বচ্ছ কমিশন হিসাব',
    },
    sections: {
      problemTitle: 'স্থানীয় ব্যবসার জন্য প্রচলিত বিজ্ঞাপন কেন ব্যয়বহুল?',
      problemSubtitle:
        'সঠিক লোকাল ইনফ্লুয়েন্সার খুঁজে বের করা, স্থানীয় অডিয়েন্স যাচাই করা এবং ক্যাম্পেইন পরিচালনা করা স্থানীয় ব্যবসার জন্য কঠিন।',
      featuresTitle: 'হাইপারলোকাল গ্রোথের জন্য আধুনিক ক্রিয়েটর স্টুডিও',
      featuresSubtitle:
        'ক্রিয়েটর বাছাই থেকে শুরু করে কনটেন্ট ডেলিভারি ও কমিশন হিসাব—সবকিছুই স্বয়ংক্রিয় ও স্বচ্ছ।',
      howItWorksTitle: '৪টি সহজ ধাপে স্থানীয় প্রচার শুরু করুন',
      howItWorksSubtitle:
        'স্থানীয় ব্যবসার জন্য নিশ্চিত রিচ এবং স্থানীয় ক্রিয়েটরদের জন্য নিয়মিত আয়ের সুযোগ।',
      showcaseTitle: 'PinReach স্টুডিও প্ল্যাটফর্মের ভেতরের চিত্র',
      showcaseSubtitle:
        'ব্যবসা, ক্রিয়েটর এবং অ্যাডমিন পরিচালনার জন্য আলাদা ড্যাশবোর্ড—Google Sheets, Drive ও Gemini-এর মাধ্যমে চালিত।',
      useCasesTitle: '৭০০০৮৪ এবং আশপাশের প্রতিটি স্থানীয় ব্যবসার জন্য উপযুক্ত',
      useCasesSubtitle:
        'আপনার দোকানের পাশের গ্রাহকদের আকৃষ্ট করতে ছোট ও কার্যকর ভিডিও গল্প।',
      pricingTitle: 'স্বচ্ছ ক্যাম্পেইন প্যাকেজ ও কমিশন কাঠামো',
      pricingSubtitle:
        'কোনো গোপন চার্জ নেই। একটি ক্যাম্পেইন দিয়ে শুরু করুন অথবা মাসিক সাবস্ক্রিপশনে যুক্ত হোন।',
      testimonialsTitle: 'পাইলট পার্টনারদের মতামত',
      testimonialsNotice:
        'কলকাতা ৭০০০৮৪-এ পাইলট ক্যাম্পেইন সম্পন্ন হওয়ার পর প্রকৃত ব্যবসা ও ক্রিয়েটরদের রিভিউ এখানে যুক্ত করা হবে। আমরা কোনো কাল্পনিক রিভিউ প্রকাশ করি না।',
      faqTitle: 'সাধারণ জিজ্ঞাসিত প্রশ্নাবলী',
      finalCtaTitle: 'আপনার পিনকোডে ব্র্যান্ড প্রচার শুরু করতে প্রস্তুত?',
      finalCtaSubtitle:
        'কলকাতা ৭০০০৮৪-এ ১০ জন বাছাইকৃত ক্রিয়েটর ও ৫টি স্থানীয় ব্যবসার প্রথম ব্যাচে আজই যুক্ত হোন।',
    },
    common: {
      loading: 'লোড হচ্ছে...',
      submit: 'জমা দিন',
      cancel: 'বাতিল',
      save: 'সংরক্ষণ করুন',
      shareWhatsApp: 'হোয়াটসঅ্যাপে শেয়ার করুন',
      copyLink: 'লিংক কপি করুন',
      copied: 'কপি হয়েছে!',
      learnMore: 'বিস্তারিত জানুন',
      getStarted: 'শুরু করুন',
      pincodeLabel: 'পিনকোড',
      viewDetails: 'সম্পূর্ণ বিবরণ দেখুন',
    },
    footer: {
      tagline:
        'কমিশনভিত্তিক হাইপারলোকাল ইনফ্লুয়েন্সার মার্কেটিং নেটওয়ার্ক—কলকাতা ৭০০০৮৪ থেকে শুরু করে সমগ্র ভারতে সম্প্রসারণশীল।',
      quickLinks: 'প্ল্যাটফর্ম',
      solutions: 'গ্রোথ পোর্টাল',
      legal: 'নীতি ও শর্তাবলী',
      contactTitle: 'কলকাতা পাইলট ডেস্ক',
      privacyPolicy: 'গোপনীয়তা নীতি',
      termsConditions: 'শর্তাবলী',
      cookiePolicy: 'কুকি ও স্টোরেজ নীতি',
      copyrightPrefix: 'সর্বস্বত্ব সংরক্ষিত।',
    },
  },
};

export function getTranslations(lang: LanguageCode): TranslationDictionary {
  return TRANSLATIONS[lang] ?? TRANSLATIONS.en;
}
