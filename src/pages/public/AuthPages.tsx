import { useEffect, useState, type FormEvent } from 'react';
import { Eye, EyeOff, Lock, ShieldCheck, Store, Video } from 'lucide-react';
import { APP_CONFIG } from '../../config/appConfig';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import type { LanguageCode } from '../../types';
import {
  isValidEmail,
  isValidIndianPhone,
  isValidIndianPincode,
  sanitizeSafeUrl,
} from '../../utils/formatters';
import { Button, Input, Select } from '../../components/ui/CommonUI';

export type AuthPageKind = 'login' | 'register-brand' | 'register-creator';

interface AuthPagesProps {
  mode: AuthPageKind;
  onNavigate: (path: string) => void;
}

function readReferralFromLocation(): string {
  try {
    const hash = window.location.hash || '';
    const qIdx = hash.indexOf('?');
    const searchStr = qIdx >= 0 ? hash.slice(qIdx) : window.location.search;
    const params = new URLSearchParams(searchStr);
    return (params.get('ref') || '').trim().toUpperCase();
  } catch {
    return '';
  }
}

export function AuthPages({ mode, onNavigate }: AuthPagesProps) {
  const { login, registerBrand, registerCreator, lang } = useAuth();
  const { showToast } = useToast();

  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorBanner, setErrorBanner] = useState('');

  // Shared Fields
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [preferredLang, setPreferredLang] = useState<LanguageCode>(lang);
  const [referralCodeUsed, setReferralCodeUsed] = useState('');

  // Brand Fields
  const [businessName, setBusinessName] = useState('');
  const [brandCategory, setBrandCategory] = useState<string>(APP_CONFIG.retailCategories[1]);
  const [pincode, setPincode] = useState<string>(APP_CONFIG.pilotPincode);
  const [locality, setLocality] = useState('Patuli / Garia');
  const [city, setCity] = useState<string>(APP_CONFIG.pilotCity);
  const [stateName, setStateName] = useState<string>(APP_CONFIG.pilotState);
  const [gstOrRegNo, setGstOrRegNo] = useState('');
  const [monthlyBudgetINR, setMonthlyBudgetINR] = useState('10000');

  // Creator Fields
  const [handlePrimary, setHandlePrimary] = useState('');
  const [platform, setPlatform] = useState<string>(APP_CONFIG.creatorPlatforms[0]);
  const [profileUrl, setProfileUrl] = useState('');
  const [niche, setNiche] = useState<string>(APP_CONFIG.retailCategories[1]);
  const [followersCount, setFollowersCount] = useState('4500');
  const [avgViews, setAvgViews] = useState('1800');
  const [engagementRatePct, setEngagementRatePct] = useState('4.5');
  const [localAudiencePct, setLocalAudiencePct] = useState('65');
  const [baseRateINR, setBaseRateINR] = useState('2500');

  useEffect(() => {
    const ref = readReferralFromLocation();
    if (ref) setReferralCodeUsed(ref);
    setErrorBanner('');
  }, [mode]);

  const routeByRole = (role: 'Brand' | 'Creator' | 'Admin') => {
    if (role === 'Admin') onNavigate('/admin');
    else if (role === 'Creator') onNavigate('/creator');
    else onNavigate('/brand');
  };

  const handleLoginSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorBanner('');
    if (!isValidEmail(email) || password.length < 6) {
      setErrorBanner('Enter a valid email address and password (minimum 6 characters).');
      return;
    }

    setSubmitting(true);
    const res = await login(email.trim(), password);
    setSubmitting(false);

    if (res.success && res.data) {
      showToast(`Welcome back, ${res.data.user.fullName}!`, 'success');
      routeByRole(res.data.user.role);
    } else {
      setErrorBanner(res.error?.message || 'Sign in failed. Check your credentials.');
    }
  };

  const handleBrandSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorBanner('');

    if (!fullName.trim() || !businessName.trim()) {
      setErrorBanner('Full name and business name are required.');
      return;
    }
    if (!isValidEmail(email)) {
      setErrorBanner('Please enter a valid business email address.');
      return;
    }
    if (!isValidIndianPhone(phone)) {
      setErrorBanner('Please enter a valid 10-digit Indian mobile number.');
      return;
    }
    if (password.length < 8) {
      setErrorBanner('Password must be at least 8 characters long.');
      return;
    }
    if (!isValidIndianPincode(pincode)) {
      setErrorBanner('Please enter a valid 6-digit Indian pincode (e.g., 700084).');
      return;
    }

    setSubmitting(true);
    const res = await registerBrand({
      fullName: fullName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      password,
      preferredLang,
      businessName: businessName.trim(),
      category: brandCategory,
      pincode: pincode.trim(),
      locality: locality.trim(),
      city: city.trim(),
      state: stateName.trim(),
      gstOrRegNo: gstOrRegNo.trim(),
      monthlyBudgetINR: Math.max(0, Number(monthlyBudgetINR) || 0),
      referralCodeUsed: referralCodeUsed.trim(),
    });
    setSubmitting(false);

    if (res.success && res.data) {
      showToast('Business account created! Welcome to PinReach Studio.', 'success');
      routeByRole(res.data.user.role);
    } else {
      setErrorBanner(res.error?.message || 'Could not complete registration.');
    }
  };

  const handleCreatorSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorBanner('');

    if (!fullName.trim() || !handlePrimary.trim()) {
      setErrorBanner('Your full name and primary channel handle are required.');
      return;
    }
    if (!isValidEmail(email)) {
      setErrorBanner('Please enter a valid email address.');
      return;
    }
    if (!isValidIndianPhone(phone)) {
      setErrorBanner('Please enter a valid 10-digit Indian mobile number.');
      return;
    }
    if (password.length < 8) {
      setErrorBanner('Password must be at least 8 characters long.');
      return;
    }
    if (!isValidIndianPincode(pincode)) {
      setErrorBanner('Please enter a valid 6-digit Indian pincode (e.g., 700084).');
      return;
    }
    const safeUrl = sanitizeSafeUrl(profileUrl);
    if (!safeUrl) {
      setErrorBanner('Please enter a valid https:// URL for your YouTube/Instagram/Facebook profile.');
      return;
    }

    setSubmitting(true);
    const res = await registerCreator({
      fullName: fullName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      password,
      preferredLang,
      handlePrimary: handlePrimary.trim(),
      platform,
      profileUrl: safeUrl,
      pincode: pincode.trim(),
      locality: locality.trim(),
      city: city.trim(),
      niche,
      followersCount: Math.max(0, Number(followersCount) || 0),
      avgViews: Math.max(0, Number(avgViews) || 0),
      engagementRatePct: Math.max(0, Number(engagementRatePct) || 0),
      localAudiencePct: Math.min(100, Math.max(0, Number(localAudiencePct) || 0)),
      baseRateINR: Math.max(0, Number(baseRateINR) || 0),
      referralCodeUsed: referralCodeUsed.trim(),
    });
    setSubmitting(false);

    if (res.success && res.data) {
      showToast('Creator application submitted! Entered verification queue.', 'success');
      routeByRole(res.data.user.role);
    } else {
      setErrorBanner(res.error?.message || 'Could not submit creator application.');
    }
  };

  return (
    <div className="bg-[#F9F9F9] py-10 sm:py-16 dark:bg-[#0F0F0F]">
      <div className="mx-auto max-w-2xl px-4 sm:px-6">
        {/* Top Switcher Tabs */}
        <div className="mb-6 flex justify-center gap-2 overflow-x-auto pb-1 no-scrollbar">
          {[
            { id: 'login' as const, path: '/login', label: 'Sign In' },
            { id: 'register-brand' as const, path: '/register/brand', label: 'Brand Sign Up' },
            { id: 'register-creator' as const, path: '/register/creator', label: 'Creator Apply' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => onNavigate(tab.path)}
              className={`shrink-0 rounded-full px-5 py-2 text-xs font-bold transition ${
                mode === tab.id ? 'yt-chip-active' : 'yt-chip'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="yt-surface rounded-2xl border p-6 shadow-sm sm:p-8">
          {errorBanner && (
            <div
              role="alert"
              className="mb-5 rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800 dark:border-rose-800/70 dark:bg-rose-950/40 dark:text-rose-200"
            >
              {errorBanner}
            </div>
          )}

          {/* ---------------- LOGIN FORM ---------------- */}
          {mode === 'login' && (
            <div>
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#FF0000]">
                <Lock className="h-4 w-4" />
                <span>Secure Studio Access</span>
              </div>
              <h1 className="mt-2 text-2xl font-extrabold text-neutral-900 dark:text-white">
                Sign In to {APP_CONFIG.brandName}
              </h1>
              <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
                Access your Brand, Creator, or Operations Admin dashboard.
              </p>

              <form onSubmit={(e) => void handleLoginSubmit(e)} className="mt-6 space-y-4">
                <Input
                  label="Email Address"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@domain.in"
                  autoComplete="email"
                />

                <div className="relative">
                  <Input
                    label="Password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-8 inline-flex h-8 w-8 items-center justify-center rounded-lg text-neutral-500 hover:text-neutral-900 dark:hover:text-white"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>

                <Button type="submit" loading={submitting} className="w-full">
                  Sign In to Studio
                </Button>
              </form>

              <p className="mt-5 flex items-center justify-center gap-1.5 text-xs text-neutral-500 dark:text-neutral-400">
                <ShieldCheck className="h-4 w-4 text-emerald-500" />
                Salted SHA-256 authentication verified by Google Apps Script
              </p>
            </div>
          )}

          {/* ---------------- BRAND REGISTRATION ---------------- */}
          {mode === 'register-brand' && (
            <div>
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#FF0000]">
                <Store className="h-4 w-4" />
                <span>Local Business &amp; Retail Onboarding</span>
              </div>
              <h1 className="mt-2 text-2xl font-extrabold text-neutral-900 dark:text-white">
                Register Your Local Business
              </h1>
              <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
                Connect with verified micro-influencers in {APP_CONFIG.pilotPincode} and across India.
              </p>

              <form onSubmit={(e) => void handleBrandSubmit(e)} className="mt-6 space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Input
                    label="Owner / Contact Name"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g., Subhajit Das"
                  />
                  <Input
                    label="Business / Brand Name"
                    required
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    placeholder="e.g., Garia Heritage Cafe"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Input
                    label="Email Address"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="owner@shop.in"
                  />
                  <Input
                    label="Mobile / WhatsApp"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="10-digit Indian mobile"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="relative">
                    <Input
                      label="Password (min 8 chars)"
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Create a strong password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label="Toggle password visibility"
                      className="absolute right-3 top-8 inline-flex h-8 w-8 items-center justify-center text-neutral-500"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  <Select
                    label="Retail Category"
                    value={brandCategory}
                    onChange={(e) => setBrandCategory(e.target.value)}
                    options={APP_CONFIG.retailCategories
                      .filter((c) => c !== 'All Categories')
                      .map((c) => ({ value: c, label: c }))}
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <Input
                    label="Store Pincode"
                    required
                    maxLength={6}
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value)}
                    placeholder="700084"
                  />
                  <Input
                    label="Locality / Area"
                    required
                    value={locality}
                    onChange={(e) => setLocality(e.target.value)}
                    placeholder="Patuli / Baghajatin"
                  />
                  <Input
                    label="City"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <Input
                    label="State"
                    required
                    value={stateName}
                    onChange={(e) => setStateName(e.target.value)}
                  />
                  <Input
                    label="Monthly Budget (INR)"
                    type="number"
                    min={0}
                    value={monthlyBudgetINR}
                    onChange={(e) => setMonthlyBudgetINR(e.target.value)}
                  />
                  <Input
                    label="Referral Code (Optional)"
                    value={referralCodeUsed}
                    onChange={(e) => setReferralCodeUsed(e.target.value.toUpperCase())}
                    placeholder="PINXXXX"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Input
                    label="GST / Trade License (Optional)"
                    value={gstOrRegNo}
                    onChange={(e) => setGstOrRegNo(e.target.value)}
                  />
                  <Select
                    label="Preferred Language"
                    value={preferredLang}
                    onChange={(e) => setPreferredLang(e.target.value as LanguageCode)}
                    options={[
                      { value: 'en', label: 'English' },
                      { value: 'bn', label: 'বাংলা (Bengali)' },
                    ]}
                  />
                </div>

                <Button type="submit" loading={submitting} className="w-full">
                  Create Brand Studio Account
                </Button>
              </form>
            </div>
          )}

          {/* ---------------- CREATOR APPLICATION ---------------- */}
          {mode === 'register-creator' && (
            <div>
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#065FD4] dark:text-[#3EA6FF]">
                <Video className="h-4 w-4" />
                <span>Micro-Influencer Verification Application</span>
              </div>
              <h1 className="mt-2 text-2xl font-extrabold text-neutral-900 dark:text-white">
                Apply as a Local Creator
              </h1>
              <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
                Monetize your local Shorts &amp; Reels audience starting in Kolkata {APP_CONFIG.pilotPincode}.
              </p>

              <form onSubmit={(e) => void handleCreatorSubmit(e)} className="mt-6 space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Input
                    label="Full Name"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g., Riya Chatterjee"
                  />
                  <Input
                    label="Primary Channel Handle"
                    required
                    value={handlePrimary}
                    onChange={(e) => setHandlePrimary(e.target.value)}
                    placeholder="@riya_kolkata_vlogs"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Input
                    label="Email Address"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                  <Input
                    label="Mobile / WhatsApp"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="10-digit Indian mobile"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="relative">
                    <Input
                      label="Password (min 8 chars)"
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label="Toggle password visibility"
                      className="absolute right-3 top-8 inline-flex h-8 w-8 items-center justify-center text-neutral-500"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  <Select
                    label="Primary Platform"
                    value={platform}
                    onChange={(e) => setPlatform(e.target.value)}
                    options={APP_CONFIG.creatorPlatforms.map((p) => ({ value: p, label: p }))}
                  />
                </div>

                <Input
                  label="Channel / Profile URL (https://)"
                  type="url"
                  required
                  value={profileUrl}
                  onChange={(e) => setProfileUrl(e.target.value)}
                  placeholder="https://youtube.com/@yourchannel"
                />

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <Input
                    label="Home / Active Pincode"
                    required
                    maxLength={6}
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value)}
                    placeholder="700084"
                  />
                  <Input
                    label="Locality"
                    required
                    value={locality}
                    onChange={(e) => setLocality(e.target.value)}
                    placeholder="Baghajatin / Garia"
                  />
                  <Select
                    label="Content Niche"
                    value={niche}
                    onChange={(e) => setNiche(e.target.value)}
                    options={APP_CONFIG.retailCategories
                      .filter((c) => c !== 'All Categories')
                      .map((c) => ({ value: c, label: c }))}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                  <Input
                    label="Followers"
                    type="number"
                    min={0}
                    required
                    value={followersCount}
                    onChange={(e) => setFollowersCount(e.target.value)}
                  />
                  <Input
                    label="Avg Views"
                    type="number"
                    min={0}
                    required
                    value={avgViews}
                    onChange={(e) => setAvgViews(e.target.value)}
                  />
                  <Input
                    label="Eng. Rate (%)"
                    type="number"
                    step="0.1"
                    min={0}
                    required
                    value={engagementRatePct}
                    onChange={(e) => setEngagementRatePct(e.target.value)}
                  />
                  <Input
                    label="Local Aud. (%)"
                    type="number"
                    min={0}
                    max={100}
                    required
                    value={localAudiencePct}
                    onChange={(e) => setLocalAudiencePct(e.target.value)}
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <Input
                    label="Base Rate / Video (INR)"
                    type="number"
                    min={0}
                    required
                    value={baseRateINR}
                    onChange={(e) => setBaseRateINR(e.target.value)}
                  />
                  <Input
                    label="Referral Code (Optional)"
                    value={referralCodeUsed}
                    onChange={(e) => setReferralCodeUsed(e.target.value.toUpperCase())}
                    placeholder="PINXXXX"
                  />
                  <Select
                    label="Preferred Language"
                    value={preferredLang}
                    onChange={(e) => setPreferredLang(e.target.value as LanguageCode)}
                    options={[
                      { value: 'en', label: 'English' },
                      { value: 'bn', label: 'বাংলা (Bengali)' },
                    ]}
                  />
                </div>

                <Button type="submit" loading={submitting} className="w-full">
                  Submit Creator Application
                </Button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
