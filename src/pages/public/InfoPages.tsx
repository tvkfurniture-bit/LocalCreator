import { useMemo, useState, type FormEvent } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  Globe,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Search,
  Shield,
  Sparkles,
  Store,
  Video,
} from 'lucide-react';
import { APP_CONFIG } from '../../config/appConfig';
import { useToast } from '../../context/ToastContext';
import { apiClient } from '../../services/apiClient';
import {
  buildWhatsAppShareUrl,
  isValidEmail,
  isValidGlobalPhone,
  isValidPostalCode,
} from '../../utils/formatters';
import {
  ContentDeliveryIllustration,
  MatchmakingIllustration,
} from '../../components/illustrations/FeatureIllustrations';
import { Button, Input, Select, TextArea } from '../../components/ui/CommonUI';

export type InfoPageKind =
  | 'how-it-works'
  | 'about'
  | 'contact'
  | 'faqs'
  | 'privacy'
  | 'terms'
  | 'cookie-policy';

interface InfoPagesProps {
  page: InfoPageKind;
  onNavigate: (path: string) => void;
}

const ALL_FAQS = [
  {
    group: 'Businesses',
    q: 'How quickly can my local business launch a campaign?',
    a: 'Submit your brief after registering as a Brand. Once verified creators in your postal code or city accept the invitation and your selected creator is confirmed, production drafts typically arrive within 48 to 72 hours.',
  },
  {
    group: 'Businesses',
    q: 'What if there are few creators in my exact postal / ZIP code?',
    a: 'Our matchmaking engine prioritizes your exact postal code first and automatically expands to adjacent postal areas and your broader city so your campaign never stalls.',
  },
  {
    group: 'Creators',
    q: 'How many followers do I need to apply as a local creator?',
    a: 'We welcome nano- and micro-creators (typically 1,000 to 50,000 followers) whose audience is concentrated in their local city and neighborhood.',
  },
  {
    group: 'Creators',
    q: 'How do creators submit draft videos and receive payouts?',
    a: 'Lightweight drafts (up to 4 MB) upload directly to your campaign Google Drive folder through the Creator Portal, or you can attach an unlisted Drive or video link for large 4K files. Once approved and published, the payout is recorded and settled via the verified platform ledger.',
  },
  {
    group: 'Pricing',
    q: 'How are platform commissions and management fees calculated?',
    a: 'All math is deterministic: Creator Payout = Gross Budget − (Gross Budget × Commission %). Total Brand Payable = Gross Budget + Fixed Management Fee.',
  },
  {
    group: 'Platform',
    q: 'Where is my campaign data and uploaded media stored?',
    a: 'Structured campaign records are stored in Google Sheets and uploaded deliverables are stored in access-controlled Google Drive folders managed securely by Google Apps Script.',
  },
];

export function InfoPages({ page, onNavigate }: InfoPagesProps) {
  const { showToast } = useToast();

  // Contact / Lead Form State
  const [businessName, setBusinessName] = useState('');
  const [contactName, setContactName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [city, setCity] = useState('');
  const [country, setCountry] = useState('United States');
  const [category, setCategory] = useState<string>(APP_CONFIG.retailCategories[1]);
  const [notes, setNotes] = useState('');
  const [submittingLead, setSubmittingLead] = useState(false);
  const [leadSubmittedId, setLeadSubmittedId] = useState('');

  // FAQ Search & Filter State
  const [faqQuery, setFaqQuery] = useState('');
  const [faqGroup, setFaqGroup] = useState('All');
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const filteredFaqs = useMemo(() => {
    return ALL_FAQS.filter((item) => {
      const groupOk = faqGroup === 'All' || item.group === faqGroup;
      const qLower = faqQuery.trim().toLowerCase();
      const textOk =
        !qLower ||
        item.q.toLowerCase().includes(qLower) ||
        item.a.toLowerCase().includes(qLower);
      return groupOk && textOk;
    });
  }, [faqGroup, faqQuery]);

  const handleLeadSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!businessName.trim() || !contactName.trim()) {
      showToast('Please enter your business and contact name.', 'error');
      return;
    }
    if (!isValidGlobalPhone(phone)) {
      showToast('Please enter a valid phone number (7-15 digits with optional country code).', 'error');
      return;
    }
    if (!isValidEmail(email)) {
      showToast('Please enter a valid email address.', 'error');
      return;
    }
    if (!isValidPostalCode(postalCode)) {
      showToast('Please enter a valid postal or ZIP code.', 'error');
      return;
    }

    setSubmittingLead(true);
    const res = await apiClient.submitLeadInquiry({
      businessName: businessName.trim(),
      contactName: contactName.trim(),
      phone: phone.trim(),
      email: email.trim(),
      postalCode: postalCode.trim(),
      city: city.trim() || 'Local City',
      country: country.trim(),
      category,
      notes: notes.trim(),
      source: 'Public_Contact_Page',
    });
    setSubmittingLead(false);

    if (res.success && res.data) {
      setLeadSubmittedId(res.data.leadId);
      showToast('Inquiry submitted! Our local desk will follow up shortly.', 'success');
      setBusinessName('');
      setContactName('');
      setPhone('');
      setEmail('');
      setNotes('');
    } else {
      showToast(res.error?.message || 'Unable to submit inquiry right now.', 'error');
    }
  };

  if (page === 'how-it-works') {
    return (
      <div className="bg-[#F9F9F9] py-12 sm:py-16 dark:bg-[#0F0F0F]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h1 className="text-3xl font-extrabold tracking-tight text-neutral-900 sm:text-4xl dark:text-white">
              How {APP_CONFIG.brandName} Works
            </h1>
            <p className="mt-3 text-sm text-neutral-600 sm:text-base dark:text-neutral-400">
              Two purpose-built portals—one for Local Businesses and one for Micro-Influencers—coordinated automatically through Google Apps Script.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-2">
            <div className="yt-surface rounded-2xl border p-6 sm:p-8">
              <div className="inline-flex items-center gap-2 rounded-full bg-red-50 px-3 py-1 text-xs font-bold text-[#FF0000] dark:bg-red-950/50">
                <Store className="h-4 w-4" />
                For Local Businesses &amp; Brands
              </div>
              <ol className="mt-5 space-y-4 text-sm text-neutral-700 dark:text-neutral-300">
                <li>
                  <strong className="text-neutral-900 dark:text-white">1. Register &amp; Submit Brief:</strong>{' '}
                  Specify your target postal code, city, budget, and goal (walk-ins, offer awareness, store tour).
                </li>
                <li>
                  <strong className="text-neutral-900 dark:text-white">2. Review Ranked Creator Matches:</strong>{' '}
                  See verified local creators scored by postal proximity, engagement rate, and past delivery.
                </li>
                <li>
                  <strong className="text-neutral-900 dark:text-white">3. Approve Draft in Drive Vault:</strong>{' '}
                  Inspect uploaded draft Shorts/Reels before publishing and request edits if required.
                </li>
                <li>
                  <strong className="text-neutral-900 dark:text-white">4. Track Results &amp; Settle:</strong>{' '}
                  Review live post URLs, engagement metrics, and transparent commission receipts.
                </li>
              </ol>
              <div className="mt-6">
                <Button onClick={() => onNavigate('/register/brand')}>Join as Local Business</Button>
              </div>
            </div>

            <div className="yt-surface rounded-2xl border p-6 sm:p-8">
              <div className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-[#065FD4] dark:bg-blue-950/50 dark:text-[#3EA6FF]">
                <Video className="h-4 w-4" />
                For Micro-Influencers &amp; Creators
              </div>
              <ol className="mt-5 space-y-4 text-sm text-neutral-700 dark:text-neutral-300">
                <li>
                  <strong className="text-neutral-900 dark:text-white">1. Apply With Local Metrics:</strong>{' '}
                  Submit your postal code, city, social handles, average views, and base rate.
                </li>
                <li>
                  <strong className="text-neutral-900 dark:text-white">2. Get Verified:</strong>{' '}
                  Admin reviews audience locality and content craft to assign your verified quality score.
                </li>
                <li>
                  <strong className="text-neutral-900 dark:text-white">3. Accept Invites &amp; Deliver:</strong>{' '}
                  Accept neighborhood briefs, sync deadlines to Google Calendar, and upload drafts for review.
                </li>
                <li>
                  <strong className="text-neutral-900 dark:text-white">4. Earn Transparently:</strong>{' '}
                  Receive deterministic payouts and earn referral rewards for onboarding fellow local creators.
                </li>
              </ol>
              <div className="mt-6">
                <Button variant="secondary" onClick={() => onNavigate('/register/creator')}>
                  Apply as Local Creator
                </Button>
              </div>
            </div>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-2">
            <MatchmakingIllustration />
            <ContentDeliveryIllustration />
          </div>
        </div>
      </div>
    );
  }

  if (page === 'about') {
    return (
      <div className="bg-[#F9F9F9] py-12 sm:py-16 dark:bg-[#0F0F0F]">
        <div className="mx-auto max-w-5xl space-y-10 px-4 sm:px-6 lg:px-8">
          <div className="yt-surface rounded-2xl border p-6 sm:p-10">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-3 py-1 text-xs font-bold text-[#FF0000] dark:bg-red-950/50">
              <Globe className="h-3.5 w-3.5" />
              Global Hyperlocal Vision
            </span>
            <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-neutral-900 sm:text-4xl dark:text-white">
              Connecting Local Businesses and Neighborhood Creators Worldwide
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-neutral-600 sm:text-base dark:text-neutral-300">
              {APP_CONFIG.brandName} is built on a simple insight: marketing delivers the highest ROI when it reaches the community right outside a storefront. While conventional influencer marketing focuses on global vanity metrics, local businesses need buyers within their immediate neighborhood.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {[
              {
                phase: 'Neighborhood Density',
                title: 'Postal-Level Curation',
                desc: 'Onboard and verify micro-influencers with verified neighborhood followers in each target postal code and district.',
              },
              {
                phase: 'City Scale',
                title: 'Multi-City Network',
                desc: 'Expand city-by-city across regional retail hubs with standardized matching, calendar sync, and Drive approval vaults.',
              },
              {
                phase: 'Global Marketplace',
                title: 'Every Local Streetfront',
                desc: 'Empower retail businesses anywhere in the world to activate nearby creators through automated, deterministic campaigns.',
              },
            ].map((item) => (
              <div key={item.phase} className="yt-card-interactive rounded-2xl p-6">
                <span className="text-xs font-extrabold uppercase tracking-wider text-[#FF0000]">
                  {item.phase}
                </span>
                <h2 className="mt-2 text-lg font-extrabold text-neutral-900 dark:text-white">
                  {item.title}
                </h2>
                <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-400">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (page === 'contact') {
    const waDirect = buildWhatsAppShareUrl(
      `Hello ${APP_CONFIG.brandName} Team, I would like to discuss a local creator campaign for my business.`,
      APP_CONFIG.contact.whatsappNumber
    );

    return (
      <div className="bg-[#F9F9F9] py-12 sm:py-16 dark:bg-[#0F0F0F]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-5">
              <h1 className="text-3xl font-extrabold tracking-tight text-neutral-900 dark:text-white">
                Contact {APP_CONFIG.brandName} Operations
              </h1>
              <p className="text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
                Own a local shop, cafe, clinic, or service business? Submit your details to receive a tailored local creator shortlist and campaign proposal.
              </p>

              <div className="yt-surface space-y-4 rounded-2xl border p-5 text-sm">
                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#FF0000]" />
                  <div>
                    <p className="font-bold text-neutral-900 dark:text-white">Coverage Area</p>
                    <p className="text-neutral-600 dark:text-neutral-400">
                      {APP_CONFIG.contact.officeArea}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Phone className="mt-0.5 h-5 w-5 shrink-0 text-[#FF0000]" />
                  <div>
                    <p className="font-bold text-neutral-900 dark:text-white">Phone &amp; Hours</p>
                    <p className="font-mono-nums text-neutral-600 dark:text-neutral-400">
                      {APP_CONFIG.contact.phoneDisplay}
                    </p>
                    <p className="text-xs text-neutral-500">{APP_CONFIG.contact.supportHours}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Mail className="mt-0.5 h-5 w-5 shrink-0 text-[#FF0000]" />
                  <div>
                    <p className="font-bold text-neutral-900 dark:text-white">Email</p>
                    <p className="text-neutral-600 dark:text-neutral-400">
                      {APP_CONFIG.contact.email}
                    </p>
                  </div>
                </div>
              </div>

              <a
                href={waDirect}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-700"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Chat on WhatsApp</span>
              </a>
            </div>

            <div className="lg:col-span-7">
              <div className="yt-surface rounded-2xl border p-6 shadow-sm sm:p-8">
                <h2 className="text-xl font-extrabold text-neutral-900 dark:text-white">
                  Request a Local Partnership Proposal
                </h2>
                {leadSubmittedId && (
                  <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-emerald-300 bg-emerald-50 p-4 text-sm text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200">
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
                    <div>
                      <p className="font-bold">Inquiry Logged Successfully</p>
                      <p className="font-mono-nums text-xs">Reference ID: {leadSubmittedId}</p>
                    </div>
                  </div>
                )}

                <form onSubmit={(e) => void handleLeadSubmit(e)} className="mt-5 space-y-4">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <Input
                      label="Business / Shop Name"
                      required
                      value={businessName}
                      onChange={(e) => setBusinessName(e.target.value)}
                      placeholder="e.g., Downtown Coffee Co."
                    />
                    <Input
                      label="Contact Name"
                      required
                      value={contactName}
                      onChange={(e) => setContactName(e.target.value)}
                      placeholder="e.g., Alex Morgan"
                    />
                  </div>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <Input
                      label="Phone / Mobile Number"
                      required
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="With country code (e.g., +1...)"
                    />
                    <Input
                      label="Email Address"
                      required
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="contact@business.com"
                    />
                  </div>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <Input
                      label="Postal / ZIP Code"
                      required
                      value={postalCode}
                      onChange={(e) => setPostalCode(e.target.value)}
                      placeholder={APP_CONFIG.defaultPostalExample}
                    />
                    <Input
                      label="City"
                      required
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="City name"
                    />
                    <Input
                      label="Country"
                      required
                      value={country}
                      onChange={(e) => setCountry(e.target.value)}
                      placeholder="Country"
                    />
                  </div>
                  <Select
                    label="Business Category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    options={APP_CONFIG.retailCategories
                      .filter((c) => c !== 'All Categories')
                      .map((c) => ({ value: c, label: c }))}
                  />
                  <TextArea
                    label="Campaign Goal or Promotional Focus"
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Tell us about your upcoming offer, target audience, and preferred video formats..."
                  />
                  <Button type="submit" loading={submittingLead} className="w-full sm:w-auto">
                    Send Proposal Request
                  </Button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (page === 'faqs') {
    return (
      <div className="bg-[#F9F9F9] py-12 sm:py-16 dark:bg-[#0F0F0F]">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-3xl font-extrabold text-neutral-900 dark:text-white">
              Frequently Asked Questions
            </h1>
            <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-400">
              Everything you need to know about Local Creator matching, verification, and pricing.
            </p>
          </div>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-neutral-400" />
              <input
                type="search"
                value={faqQuery}
                onChange={(e) => setFaqQuery(e.target.value)}
                placeholder="Search FAQs..."
                aria-label="Search frequently asked questions"
                className="min-h-[44px] w-full rounded-full border border-neutral-300 bg-white pl-10 pr-4 text-sm text-neutral-900 dark:border-neutral-700 dark:bg-[#181818] dark:text-white"
              />
            </div>
            <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
              {['All', 'Businesses', 'Creators', 'Pricing', 'Platform'].map((grp) => (
                <button
                  key={grp}
                  type="button"
                  onClick={() => setFaqGroup(grp)}
                  className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold ${
                    faqGroup === grp ? 'yt-chip-active' : 'yt-chip'
                  }`}
                >
                  {grp}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-6 space-y-3">
            {filteredFaqs.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={item.q}
                  className="overflow-hidden rounded-2xl border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-[#181818]"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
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
      </div>
    );
  }

  // Legal Pages: Privacy, Terms, Cookie & Storage Policy
  const legalContent: Record<'privacy' | 'terms' | 'cookie-policy', { title: string; sections: Array<{ heading: string; body: string }> }> = {
    privacy: {
      title: 'Privacy Policy',
      sections: [
        {
          heading: '1. Information We Collect',
          body: 'When you register as a Local Business, apply as a Creator, or submit an inquiry, we collect business contact details, postal/ZIP codes, city, social channel URLs, campaign briefs, and submitted deliverable links.',
        },
        {
          heading: '2. How Your Data Is Stored & Secured',
          body: 'Authoritative records are stored in access-restricted Google Sheets managed by Google Apps Script, and campaign deliverables are stored in Google Drive. Passwords are salted and hashed with SHA-256 prior to storage. We never sell user data.',
        },
        {
          heading: '3. AI Processing Boundaries',
          body: 'Where Gemini AI assistance is used for brief structuring or match rationales, personal phone numbers, passwords, and payment references are strictly excluded from prompts.',
        },
      ],
    },
    terms: {
      title: 'Terms & Conditions',
      sections: [
        {
          heading: '1. Marketplace Role & Approvals',
          body: `${APP_CONFIG.brandName} operates as a curated coordination and commission-based hyperlocal marketing network. Creator verification, deliverable approval, and financial settlement require explicit confirmation steps.`,
        },
        {
          heading: '2. Commission & Fee Transparency',
          body: 'Every campaign clearly discloses the applicable Platform Commission percentage and Fixed Management Fee prior to approval. Financial settlements are logged deterministically in the platform ledger.',
        },
        {
          heading: '3. Authentic Engagement Policy',
          body: 'Creators must disclose genuine audience metrics and may not use automated bots or fake engagement. Misrepresentation results in immediate removal from the verified pool.',
        },
      ],
    },
    'cookie-policy': {
      title: 'Cookie & Local Storage Policy',
      sections: [
        {
          heading: '1. Zero Third-Party Advertising Cookies',
          body: 'This application does not set third-party ad-tracking or cross-site surveillance cookies.',
        },
        {
          heading: '2. Essential Browser Storage Only',
          body: 'We use browser sessionStorage solely to hold your temporary opaque authentication session token (localcreator_session_token) during an active login, and localStorage solely to remember your Light/Dark Studio theme (localcreator_theme), preferred currency (localcreator_currency), and language choice (localcreator_lang).',
        },
      ],
    },
  };

  const doc = legalContent[page];

  return (
    <div className="bg-[#F9F9F9] py-12 sm:py-16 dark:bg-[#0F0F0F]">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <div className="yt-surface rounded-2xl border p-6 sm:p-10">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#FF0000]">
            <Shield className="h-4 w-4" />
            <span>{APP_CONFIG.legalEntityName}</span>
          </div>
          <h1 className="mt-3 text-3xl font-extrabold text-neutral-900 dark:text-white">
            {doc.title}
          </h1>
          <div className="mt-6 space-y-6">
            {doc.sections.map((s) => (
              <div key={s.heading}>
                <h2 className="text-base font-bold text-neutral-900 dark:text-white">
                  {s.heading}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-neutral-600 dark:text-neutral-300">
                  {s.body}
                </p>
              </div>
            ))}
          </div>
          <div className="mt-8 border-t border-neutral-200 pt-5 dark:border-neutral-800">
            <Button variant="outline" size="sm" onClick={() => onNavigate('/contact')} icon={<Sparkles className="h-4 w-4" />}>
              Questions? Contact Our Global Desk
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
