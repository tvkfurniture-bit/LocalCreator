import { useState, type FormEvent } from 'react';
import { ArrowLeft, LifeBuoy, Lock, Settings, User } from 'lucide-react';
import { APP_CONFIG } from '../../config/appConfig';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { apiClient } from '../../services/apiClient';
import type { CurrencyCode, LanguageCode } from '../../types';
import { isValidGlobalPhone } from '../../utils/formatters';
import { DashboardLayout, type DashboardNavItem } from '../../components/layout/DashboardLayout';
import { Button, Input, Select, TextArea } from '../../components/ui/CommonUI';

interface AccountSettingsPageProps {
  onNavigate: (path: string) => void;
}

export function AccountSettingsPage({ onNavigate }: AccountSettingsPageProps) {
  const { user, theme, toggleTheme, currency, setCurrency, updateLocalUser } = useAuth();
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState('profile');

  // Profile State
  const [fullName, setFullName] = useState(user?.fullName || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [preferredLang, setPreferredLang] = useState<LanguageCode>(user?.preferredLang || 'en');
  const [savingProfile, setSavingProfile] = useState(false);

  // Password State
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);

  // Support Ticket State
  const [subject, setSubject] = useState('');
  const [category, setCategory] = useState('Campaign Coordination');
  const [priority, setPriority] = useState<'Low' | 'Medium' | 'High'>('Medium');
  const [message, setMessage] = useState('');
  const [submittingTicket, setSubmittingTicket] = useState(false);
  const [createdTicketId, setCreatedTicketId] = useState('');

  const getRoleDashboardPath = () => {
    if (user?.role === 'Admin') return '/admin';
    if (user?.role === 'Creator') return '/creator';
    return '/brand';
  };

  const navItems: DashboardNavItem[] = [
    { id: 'profile', label: 'Profile & Preferences', icon: <User className="h-4 w-4" /> },
    { id: 'security', label: 'Password & Security', icon: <Lock className="h-4 w-4" /> },
    { id: 'support', label: 'Support Ticket', icon: <LifeBuoy className="h-4 w-4" /> },
  ];

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) {
      showToast('Full name is required.', 'error');
      return;
    }
    if (!isValidGlobalPhone(phone)) {
      showToast('Enter a valid phone number (7-15 digits with optional country code).', 'error');
      return;
    }

    setSavingProfile(true);
    const res = await apiClient.updateProfile({
      fullName: fullName.trim(),
      phone: phone.trim(),
      preferredLang,
    });
    setSavingProfile(false);

    if (res.success && res.data?.user) {
      updateLocalUser(res.data.user);
      showToast('Account profile saved.', 'success');
    } else {
      showToast(res.error?.message || 'Unable to save profile.', 'error');
    }
  };

  const handleChangePassword = async (e: FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 8) {
      showToast('New password must be at least 8 characters.', 'error');
      return;
    }
    if (newPassword !== confirmPassword) {
      showToast('New password and confirmation do not match.', 'error');
      return;
    }

    setSavingPassword(true);
    const res = await apiClient.changePassword({ currentPassword, newPassword });
    setSavingPassword(false);

    if (res.success) {
      showToast('Password updated securely.', 'success');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } else {
      showToast(res.error?.message || 'Failed to update password.', 'error');
    }
  };

  const handleCreateTicket = async (e: FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !message.trim()) {
      showToast('Subject and message are required.', 'error');
      return;
    }

    setSubmittingTicket(true);
    const res = await apiClient.createSupportTicket({
      subject: subject.trim(),
      category,
      priority,
      message: message.trim(),
    });
    setSubmittingTicket(false);

    if (res.success && res.data?.ticket) {
      setCreatedTicketId(res.data.ticket.ticketId);
      setSubject('');
      setMessage('');
      showToast('Support ticket submitted! Our operations team has been alerted.', 'success');
    } else {
      showToast(res.error?.message || 'Unable to submit support ticket.', 'error');
    }
  };

  return (
    <DashboardLayout
      title="Account Settings & Support"
      subtitle={`Signed in as ${user?.email || ''} (${user?.role || 'Member'})`}
      navItems={navItems}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      onNavigate={onNavigate}
      headerActions={
        <Button
          size="sm"
          variant="outline"
          onClick={() => onNavigate(getRoleDashboardPath())}
          icon={<ArrowLeft className="h-3.5 w-3.5" />}
        >
          Back to {user?.role || ''} Dashboard
        </Button>
      }
    >
      {activeTab === 'profile' && (
        <div className="yt-surface max-w-2xl rounded-2xl border p-6">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#FF0000]">
            <Settings className="h-4 w-4" />
            <span>Personal &amp; Interface Preferences</span>
          </div>

          <form onSubmit={(e) => void handleSaveProfile(e)} className="mt-5 space-y-4">
            <Input
              label="Full Name"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
            <Input
              label="Phone / Mobile Number"
              required
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+1 555 0192"
            />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Select
                label="Preferred Language"
                value={preferredLang}
                onChange={(e) => setPreferredLang(e.target.value as LanguageCode)}
                options={[
                  { value: 'en', label: 'English' },
                  { value: 'bn', label: 'বাংলা (Bengali)' },
                ]}
              />
              <Select
                label="Preferred Display Currency"
                value={currency}
                onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                options={APP_CONFIG.currency.supportedCodes.map((code) => ({
                  value: code,
                  label: `${code} (${APP_CONFIG.currency.symbols[code]})`,
                }))}
              />
            </div>

            <div className="flex items-center justify-between rounded-xl border border-neutral-200 p-4 dark:border-neutral-800">
              <div>
                <p className="text-sm font-bold text-neutral-900 dark:text-white">
                  Studio Appearance
                </p>
                <p className="text-xs text-neutral-500">
                  Current theme: {theme === 'dark' ? 'Dark Studio' : 'Light Studio'}
                </p>
              </div>
              <Button size="sm" variant="outline" onClick={toggleTheme}>
                Switch to {theme === 'dark' ? 'Light' : 'Dark'}
              </Button>
            </div>

            <Button type="submit" loading={savingProfile}>
              Save Profile Changes
            </Button>
          </form>
        </div>
      )}

      {activeTab === 'security' && (
        <div className="yt-surface max-w-2xl rounded-2xl border p-6">
          <h2 className="text-lg font-extrabold text-neutral-900 dark:text-white">
            Change Password
          </h2>
          <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
            Passwords are re-salted and hashed with SHA-256 on Google Apps Script.
          </p>

          <form onSubmit={(e) => void handleChangePassword(e)} className="mt-5 space-y-4">
            <Input
              label="Current Password"
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
            />
            <Input
              label="New Password (min 8 chars)"
              type="password"
              required
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
            <Input
              label="Confirm New Password"
              type="password"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
            <Button type="submit" loading={savingPassword}>
              Update Password
            </Button>
          </form>
        </div>
      )}

      {activeTab === 'support' && (
        <div className="yt-surface max-w-2xl rounded-2xl border p-6">
          <h2 className="text-lg font-extrabold text-neutral-900 dark:text-white">
            Submit a Support Ticket
          </h2>
          <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
            Need help with creator matching, Drive uploads, or campaign settlement?
          </p>

          {createdTicketId && (
            <div className="mt-4 rounded-xl border border-emerald-300 bg-emerald-50 p-3 text-xs font-semibold text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200">
              Ticket Created: <span className="font-mono-nums">{createdTicketId}</span>
            </div>
          )}

          <form onSubmit={(e) => void handleCreateTicket(e)} className="mt-5 space-y-4">
            <Input
              label="Subject"
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="e.g., Question about campaign deliverable review"
            />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Select
                label="Category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                options={[
                  { value: 'Campaign Coordination', label: 'Campaign Coordination' },
                  { value: 'Creator Verification', label: 'Creator Verification' },
                  { value: 'Payouts & Commissions', label: 'Payouts & Commissions' },
                  { value: 'Technical Issue', label: 'Technical Issue' },
                ]}
              />
              <Select
                label="Priority"
                value={priority}
                onChange={(e) => setPriority(e.target.value as 'Low' | 'Medium' | 'High')}
                options={[
                  { value: 'Low', label: 'Low' },
                  { value: 'Medium', label: 'Medium' },
                  { value: 'High', label: 'High' },
                ]}
              />
            </div>
            <TextArea
              label="Message"
              required
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Include your Campaign ID or details..."
            />
            <Button type="submit" loading={submittingTicket}>
              Submit Support Ticket
            </Button>
          </form>
        </div>
      )}
    </DashboardLayout>
  );
}
