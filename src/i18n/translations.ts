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
    postalCodeLabel: string;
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
      about: 'Global Network',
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
      liveBadge: 'GLOBAL NETWORK · POSTAL & CITY VERIFIED',
      headlineLine1: 'Turn Local Creators Into Your',
      headlineHighlight: 'Neighborhood Video Sales Engine',
      subheadline:
        'Connect your retail shop, restaurant, salon, or regional brand with postal-verified micro-influencers in any city worldwide. Stop paying for irrelevant broad reach—reach real buyers right around your storefront.',
      ctaBrand: 'Launch a Local Campaign',
      ctaCreator: 'Monetize as Local Creator',
      ctaWatchFlow: 'See How It Works',
      trustItem1: 'Postal & City Verified Creators',
      trustItem2: 'Drive-Backed Content Approval',
      trustItem3: 'Deterministic Commission Split',
    },
    sections: {
      problemTitle: 'Why Broad Ads Waste Local Business Budgets',
      problemSubtitle:
        'Most neighborhood businesses struggle to find genuine local creators, verify local audience concentration, and manage campaign deliverables without agency overhead.',
      featuresTitle: 'Built Like a Modern Creator Studio for Hyperlocal Growth',
      featuresSubtitle:
        'Every workflow—from postal verification to Drive content review and commission calculation—is structured and automated.',
      howItWorksTitle: 'From Brief to Live Neighborhood Videos in 4 Steps',
      howItWorksSubtitle:
        'Zero guesswork for local businesses. Clear deliverables and reliable payouts for local creators.',
      showcaseTitle: 'Inside the Local Creator Studio Experience',
      showcaseSubtitle:
        'Separate command views for Local Businesses, Micro-Influencers, and Network Operations—powered by Google Sheets, Drive, Gmail & Gemini.',
      useCasesTitle: 'Built for Every Local Business Vertical Worldwide',
      useCasesSubtitle:
        'Hyperlocal short-form video storytelling built for high-intent neighborhood discovery in any city.',
      pricingTitle: 'Transparent Campaign Packages & Commission Pricing',
      pricingSubtitle:
        'Deterministic math with zero hidden fees. Start with a single local campaign or scale into a monthly growth subscription.',
      testimonialsTitle: 'Verified Partner Feedback',
      testimonialsNotice:
        'Genuine verified merchant and creator reviews appear here as campaigns complete across our active cities. We never publish fabricated testimonials.',
      faqTitle: 'Frequently Asked Questions',
      finalCtaTitle: 'Ready to Own Your Neighborhood Feed?',
      finalCtaSubtitle:
        'Launch hyperlocal creator partnerships in your postal code and city—join Local Creator today.',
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
      postalCodeLabel: 'Postal / ZIP Code',
      viewDetails: 'View Full Scope',
    },
    footer: {
      tagline:
        'Commission-based global hyperlocal influencer marketing network connecting local businesses with vetted neighborhood video creators across cities worldwide.',
      quickLinks: 'Platform',
      solutions: 'Growth Portals',
      legal: 'Trust & Legal',
      contactTitle: 'Global Operations Desk',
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
      about: 'গ্লোবাল নেটওয়ার্ক',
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
      liveBadge: 'গ্লোবাল নেটওয়ার্ক · লোকেশন-যাচাইকৃত ক্রিয়েটর',
      headlineLine1: 'আপনার এলাকার ক্রিয়েটরদের মাধ্যমে',
      headlineHighlight: 'স্থানীয় ব্যবসায় নতুন গ্রাহক আনুন',
      subheadline:
        'বিশ্বের যেকোনো শহর বা পোস্টাল কোডে আপনার দোকান, ক্যাফে, স্যালন বা স্থানীয় ব্র্যান্ডকে যাচাইকৃত মাইক্রো-ইনফ্লুয়েন্সারদের সাথে সংযুক্ত করুন। অপ্রাসঙ্গিক বড় অডিয়েন্সের বদলে নিজের এলাকার প্রকৃত ক্রেতাদের কাছে পৌঁছান।',
      ctaBrand: 'ক্যাম্পেইন শুরু করুন',
      ctaCreator: 'ক্রিয়েটর হিসেবে আয় করুন',
      ctaWatchFlow: 'প্রক্রিয়া দেখুন',
      trustItem1: 'লোকেশন-যাচাইকৃত ক্রিয়েটর',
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
      showcaseTitle: 'Local Creator স্টুডিও প্ল্যাটফর্মের ভেতরের চিত্র',
      showcaseSubtitle:
        'ব্যবসা, ক্রিয়েটর এবং অ্যাডমিন পরিচালনার জন্য আলাদা ড্যাশবোর্ড—Google Sheets, Drive ও Gemini-এর মাধ্যমে চালিত।',
      useCasesTitle: 'বিশ্বজুড়ে প্রতিটি স্থানীয় ব্যবসার জন্য উপযুক্ত',
      useCasesSubtitle:
        'আপনার দোকানের পাশের গ্রাহকদের আকৃষ্ট করতে ছোট ও কার্যকর ভিডিও গল্প।',
      pricingTitle: 'স্বচ্ছ ক্যাম্পেইন প্যাকেজ ও কমিশন কাঠামো',
      pricingSubtitle:
        'কোনো গোপন চার্জ নেই। একটি ক্যাম্পেইন দিয়ে শুরু করুন অথবা মাসিক সাবস্ক্রিপশনে যুক্ত হোন।',
      testimonialsTitle: 'যাচাইকৃত পার্টনারদের মতামত',
      testimonialsNotice:
        'বিভিন্ন শহরে ক্যাম্পেইন সম্পন্ন হওয়ার পর প্রকৃত ব্যবসা ও ক্রিয়েটরদের রিভিউ এখানে যুক্ত করা হবে। আমরা কোনো কাল্পনিক রিভিউ প্রকাশ করি না।',
      faqTitle: 'সাধারণ জিজ্ঞাসিত প্রশ্নাবলী',
      finalCtaTitle: 'আপনার এলাকায় ব্র্যান্ড প্রচার শুরু করতে প্রস্তুত?',
      finalCtaSubtitle:
        'যেকোনো শহর ও পোস্টাল কোডে স্থানীয় ক্রিয়েটরদের সাথে যুক্ত হোন—আজই Local Creator শুরু করুন।',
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
      postalCodeLabel: 'পোস্টাল / জিপ কোড',
      viewDetails: 'সম্পূর্ণ বিবরণ দেখুন',
    },
    footer: {
      tagline:
        'কমিশনভিত্তিক গ্লোবাল হাইপারলোকাল ইনফ্লুয়েন্সার মার্কেটিং নেটওয়ার্ক—বিশ্বজুড়ে স্থানীয় ব্যবসা ও মাইক্রো-ক্রিয়েটরদের সংযুক্ত করে।',
      quickLinks: 'প্ল্যাটফর্ম',
      solutions: 'গ্রোথ পোর্টাল',
      legal: 'নীতি ও শর্তাবলী',
      contactTitle: 'গ্লোবাল অপারেশনস ডেস্ক',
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
