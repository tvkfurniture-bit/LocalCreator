import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  CheckCircle2,
  CreditCard,
  Download,
  ExternalLink,
  FileText,
  FolderOpen,
  LayoutDashboard,
  Megaphone,
  Plus,
  Share2,
  Sparkles,
  Users,
} from 'lucide-react';
import { APP_CONFIG } from '../../config/appConfig';
import { useToast } from '../../context/ToastContext';
import { apiClient } from '../../services/apiClient';
import type { BrandDashboardPayload, CampaignRecord } from '../../types';
import {
  calculateDeterministicFinancials,
  exportRowsToCsv,
  formatCompactCount,
  formatDateIST,
  formatINR,
  isValidIndianPincode,
  sanitizeSafeUrl,
} from '../../utils/formatters';
import { DashboardLayout, type DashboardNavItem } from '../../components/layout/DashboardLayout';
import {
  Button,
  EmptyState,
  Input,
  Modal,
  Select,
  ShareButtons,
  Skeleton,
  StatCard,
  StatusBadge,
  TextArea,
} from '../../components/ui/CommonUI';

interface BrandDashboardPageProps {
  onNavigate: (path: string) => void;
}

export function BrandDashboardPage({ onNavigate }: BrandDashboardPageProps) {
  const { showToast, confirmAction } = useToast();
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [data, setData] = useState<BrandDashboardPayload | null>(null);

  // Campaign Search & Filter
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedCampaign, setSelectedCampaign] = useState<CampaignRecord | null>(null);

  // New Campaign Modal State
  const [createOpen, setCreateOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [title, setTitle] = useState('');
  const [objective, setObjective] = useState('Store Walk-Ins & Local Offer');
  const [targetPincode, setTargetPincode] = useState<string>(APP_CONFIG.pilotPincode);
  const [category, setCategory] = useState<string>(APP_CONFIG.retailCategories[1]);
  const [deliverableType, setDeliverableType] = useState('1 Short-Form Reel / YouTube Short (45–60s)');
  const [briefText, setBriefText] = useState('');
  const [campaignBudgetINR, setCampaignBudgetINR] = useState('8500');
  const [dueDate, setDueDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 7);
    return d.toISOString().slice(0, 10);
  });

  // Deliverable Review Notes & Payment Ref State
  const [reviewNotesMap, setReviewNotesMap] = useState<Record<string, string>>({});
  const [paymentRefMap, setPaymentRefMap] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState('');

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    const res = await apiClient.getBrandDashboard();
    if (res.success && res.data) {
      setData(res.data);
      if (res.data.brand?.pincode) {
        setTargetPincode(res.data.brand.pincode);
      }
      if (res.data.brand?.category) {
        setCategory(res.data.brand.category);
      }
    } else {
      setErrorMsg(res.error?.message || 'Unable to load Brand Studio data.');
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  const budgetBreakdown = useMemo(
    () =>
      calculateDeterministicFinancials(
        Number(campaignBudgetINR) || 0,
        APP_CONFIG.financials.defaultCommissionPct,
        APP_CONFIG.financials.defaultManagementFeeINR
      ),
    [campaignBudgetINR]
  );

  const pendingReviewsCount = useMemo(
    () => (data?.deliverables || []).filter((d) => d.reviewStatus === 'Pending').length,
    [data]
  );

  const navItems: DashboardNavItem[] = [
    { id: 'overview', label: 'Studio Overview', icon: <LayoutDashboard className="h-4 w-4" /> },
    {
      id: 'campaigns',
      label: 'My Campaigns',
      icon: <Megaphone className="h-4 w-4" />,
      badgeCount: pendingReviewsCount,
    },
    { id: 'creators', label: 'Vetted Pool', icon: <Users className="h-4 w-4" /> },
    { id: 'billing', label: 'Billing & Plans', icon: <CreditCard className="h-4 w-4" /> },
    { id: 'documents', label: 'Drive Vault', icon: <FolderOpen className="h-4 w-4" /> },
    { id: 'referrals', label: 'Referrals', icon: <Share2 className="h-4 w-4" /> },
  ];

  const filteredCampaigns = useMemo(() => {
    const list = data?.campaigns || [];
    if (statusFilter === 'All') return list;
    return list.filter((c) => c.status === statusFilter);
  }, [data, statusFilter]);

  const handleCreateCampaign = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !briefText.trim()) {
      showToast('Campaign title and brief details are required.', 'error');
      return;
    }
    if (!isValidIndianPincode(targetPincode)) {
      showToast('Enter a valid 6-digit target Indian pincode.', 'error');
      return;
    }
    const budget = Number(campaignBudgetINR);
    if (!Number.isFinite(budget) || budget < 1000) {
      showToast('Minimum campaign budget is ₹1,000.', 'error');
      return;
    }

    setCreating(true);
    const res = await apiClient.createCampaign({
      title: title.trim(),
      objective,
      targetPincode: targetPincode.trim(),
      category,
      deliverableType,
      briefText: briefText.trim(),
      campaignBudgetINR: Math.round(budget),
      dueDate,
    });
    setCreating(false);

    if (res.success && res.data) {
      showToast(
        `Campaign launched! ${res.data.matches.length} local creator match(es) generated.`,
        'success'
      );
      setCreateOpen(false);
      setTitle('');
      setBriefText('');
      await loadDashboard();
      setActiveTab('campaigns');
    } else {
      showToast(res.error?.message || 'Could not create campaign.', 'error');
    }
  };

  const handleSelectCreator = async (campaignId: string, matchId: string, handle: string) => {
    const ok = await confirmAction({
      title: 'Confirm Creator Selection',
      message: `Assign ${handle || 'this creator'} to the campaign? A Google Calendar deadline event will be synced automatically.`,
      confirmLabel: 'Confirm & Sync Calendar',
    });
    if (!ok) return;

    setBusyId(matchId);
    const res = await apiClient.selectCreatorMatch({ campaignId, matchId });
    setBusyId('');

    if (res.success) {
      showToast('Creator selected & Google Calendar milestone created.', 'success');
      setSelectedCampaign(null);
      await loadDashboard();
    } else {
      showToast(res.error?.message || 'Failed to select creator.', 'error');
    }
  };

  const handleReviewDeliverable = async (
    deliverableId: string,
    decision: 'Approved' | 'Revision_Requested'
  ) => {
    const notes = (reviewNotesMap[deliverableId] || '').trim();
    if (decision === 'Revision_Requested' && !notes) {
      showToast('Please enter revision feedback before requesting edits.', 'warning');
      return;
    }

    setBusyId(deliverableId);
    const res = await apiClient.reviewDeliverable({
      deliverableId,
      decision,
      reviewNotes: notes || 'Approved by Brand',
    });
    setBusyId('');

    if (res.success) {
      showToast(
        decision === 'Approved'
          ? 'Content deliverable approved for publishing!'
          : 'Revision request sent to creator.',
        'success'
      );
      await loadDashboard();
    } else {
      showToast(res.error?.message || 'Failed to update deliverable.', 'error');
    }
  };

  const handleSubmitPaymentRef = async (transactionId: string) => {
    const ref = (paymentRefMap[transactionId] || '').trim();
    if (ref.length < 6) {
      showToast('Enter a valid UPI UTR or bank transaction reference (min 6 chars).', 'error');
      return;
    }
    setBusyId(transactionId);
    const res = await apiClient.submitBrandPaymentRef({ transactionId, paymentRef: ref });
    setBusyId('');

    if (res.success) {
      showToast('Payment reference logged for Admin verification.', 'success');
      await loadDashboard();
    } else {
      showToast(res.error?.message || 'Could not log payment reference.', 'error');
    }
  };

  const handleRequestSubscription = async (planName: string, monthlyFeeINR: number, includedCampaigns: number) => {
    const ok = await confirmAction({
      title: `Request ${planName.replace(/_/g, ' ')}`,
      message: `Submit a subscription activation request for ${formatINR(monthlyFeeINR)}/month (${includedCampaigns} managed campaigns)? Admin will activate after payment verification.`,
      confirmLabel: 'Submit Request',
    });
    if (!ok) return;

    setBusyId(planName);
    const res = await apiClient.requestSubscription({ planName, monthlyFeeINR, includedCampaigns });
    setBusyId('');

    if (res.success) {
      showToast('Subscription request submitted to Admin.', 'success');
      await loadDashboard();
    } else {
      showToast(res.error?.message || 'Could not submit subscription request.', 'error');
    }
  };

  const handleMarkNotification = async (notificationId: string) => {
    await apiClient.markNotificationRead({ notificationId });
    await loadDashboard();
  };

  const handleExportCampaignsCsv = () => {
    if (!data?.campaigns.length) return;
    exportRowsToCsv(
      'pinreach-brand-campaigns.csv',
      ['CampaignID', 'Title', 'TargetPincode', 'BudgetINR', 'CommissionPct', 'Status', 'DueDate'],
      data.campaigns.map((c) => [
        c.campaignId,
        c.title,
        c.targetPincode,
        c.campaignBudgetINR,
        c.commissionPct,
        c.status,
        c.dueDate,
      ])
    );
  };

  const shareOrigin = typeof window !== 'undefined' ? window.location.origin : 'https://pinreach.in';
  const brandReferralLink = `${shareOrigin}/#/register/brand?ref=${data?.brand?.referralCode || ''}`;

  return (
    <DashboardLayout
      title={data?.brand?.businessName || 'Brand Studio'}
      subtitle={
        data?.brand
          ? `Pincode ${data.brand.pincode} · ${data.brand.locality}, ${data.brand.city}`
          : 'Manage hyperlocal video campaigns & creator approvals'
      }
      navItems={navItems}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      onNavigate={onNavigate}
      notifications={data?.notifications || []}
      onMarkNotificationRead={(id) => void handleMarkNotification(id)}
      headerActions={
        <Button onClick={() => setCreateOpen(true)} icon={<Plus className="h-4 w-4" />}>
          New Campaign
        </Button>
      }
    >
      {loading ? (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-28 w-full rounded-2xl" />
            ))}
          </div>
          <Skeleton className="h-64 w-full rounded-2xl" />
        </div>
      ) : errorMsg ? (
        <EmptyState
          icon={<Megaphone className="h-6 w-6 text-[#FF0000]" />}
          title="Could Not Load Brand Studio"
          description={errorMsg}
          action={
            <Button onClick={() => void loadDashboard()} size="sm">
              Retry Sync
            </Button>
          }
        />
      ) : (
        data && (
          <div className="space-y-6">
            {/* ---------------- OVERVIEW TAB ---------------- */}
            {activeTab === 'overview' && (
              <>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <StatCard
                    label="Active Campaigns"
                    value={data.campaigns.filter((c) => !['Completed_Settled', 'Cancelled'].includes(c.status)).length}
                    subtext={`${data.campaigns.length} total campaigns`}
                    icon={<Megaphone className="h-5 w-5 text-[#FF0000]" />}
                    accentRed
                  />
                  <StatCard
                    label="Pending Reviews"
                    value={pendingReviewsCount}
                    subtext="Drafts waiting in Drive vault"
                    icon={<FileText className="h-5 w-5 text-amber-500" />}
                  />
                  <StatCard
                    label="Vetted Local Creators"
                    value={data.verifiedCreatorsPool.length}
                    subtext={`Verified across active pincodes`}
                    icon={<Users className="h-5 w-5 text-[#065FD4] dark:text-[#3EA6FF]" />}
                  />
                  <StatCard
                    label="Verified Spend"
                    value={formatINR(
                      data.transactions
                        .filter((t) => t.brandPaymentStatus === 'Verified')
                        .reduce((acc, t) => acc + t.totalBrandPayableINR, 0)
                    )}
                    subtext="Transparent ledger total"
                    icon={<CreditCard className="h-5 w-5 text-emerald-500" />}
                  />
                </div>

                {data.campaigns.length === 0 ? (
                  <EmptyState
                    icon={<Sparkles className="h-6 w-6 text-[#FF0000]" />}
                    title="Launch Your First Hyperlocal Campaign"
                    description={`Create a brief targeting pincode ${data.brand.pincode} and get automatically matched with verified local micro-influencers.`}
                    action={
                      <Button onClick={() => setCreateOpen(true)} icon={<Plus className="h-4 w-4" />}>
                        Create Campaign Brief
                      </Button>
                    }
                  />
                ) : (
                  <div className="yt-surface overflow-hidden rounded-2xl border">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-200 px-5 py-4 dark:border-neutral-800">
                      <h2 className="text-base font-bold text-neutral-900 dark:text-white">
                        Recent Campaigns
                      </h2>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleExportCampaignsCsv}
                        icon={<Download className="h-3.5 w-3.5" />}
                      >
                        Export CSV
                      </Button>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[640px] text-left text-sm">
                        <thead className="bg-neutral-50 text-xs font-bold uppercase text-neutral-500 dark:bg-[#212121] dark:text-neutral-400">
                          <tr>
                            <th className="px-5 py-3">Campaign</th>
                            <th className="px-5 py-3">Pincode</th>
                            <th className="px-5 py-3">Budget</th>
                            <th className="px-5 py-3">Status</th>
                            <th className="px-5 py-3">Due</th>
                            <th className="px-5 py-3 text-right">Action</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800">
                          {data.campaigns.slice(0, 6).map((c) => (
                            <tr key={c.campaignId} className="hover:bg-neutral-50 dark:hover:bg-[#212121]/60">
                              <td className="px-5 py-3.5 font-semibold text-neutral-900 dark:text-white">
                                {c.title}
                              </td>
                              <td className="px-5 py-3.5 font-mono-nums text-xs">{c.targetPincode}</td>
                              <td className="px-5 py-3.5 font-mono-nums font-bold">
                                {formatINR(c.campaignBudgetINR)}
                              </td>
                              <td className="px-5 py-3.5">
                                <StatusBadge status={c.status} />
                              </td>
                              <td className="px-5 py-3.5 text-xs text-neutral-500">
                                {formatDateIST(c.dueDate)}
                              </td>
                              <td className="px-5 py-3.5 text-right">
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => setSelectedCampaign(c)}
                                >
                                  Manage
                                </Button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </>
            )}

            {/* ---------------- CAMPAIGNS TAB ---------------- */}
            {activeTab === 'campaigns' && (
              <div className="space-y-4">
                <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
                  {[
                    'All',
                    'Brief_Submitted',
                    'Creators_Matched',
                    'Brand_Approved',
                    'Content_Submitted',
                    'Published',
                    'Completed_Settled',
                  ].map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setStatusFilter(st)}
                      className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-semibold ${
                        statusFilter === st ? 'yt-chip-active' : 'yt-chip'
                      }`}
                    >
                      {st.replace(/_/g, ' ')}
                    </button>
                  ))}
                </div>

                {filteredCampaigns.length === 0 ? (
                  <EmptyState
                    title="No Campaigns Match Filter"
                    description="Create a new campaign brief or switch status chips above."
                    action={
                      <Button size="sm" onClick={() => setCreateOpen(true)}>
                        New Campaign
                      </Button>
                    }
                  />
                ) : (
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {filteredCampaigns.map((c) => {
                      const cMatches = data.matches.filter((m) => m.campaignId === c.campaignId);
                      const cDeliv = data.deliverables.filter((d) => d.campaignId === c.campaignId);
                      return (
                        <div key={c.campaignId} className="yt-card-interactive rounded-2xl p-5">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <span className="font-mono-nums text-[11px] font-semibold text-neutral-500">
                                {c.campaignId} · Pin {c.targetPincode}
                              </span>
                              <h3 className="mt-1 truncate text-base font-extrabold text-neutral-900 dark:text-white">
                                {c.title}
                              </h3>
                            </div>
                            <StatusBadge status={c.status} />
                          </div>
                          <p className="mt-2 line-clamp-2 text-xs text-neutral-600 dark:text-neutral-400">
                            {c.briefText}
                          </p>
                          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-neutral-100 pt-3 text-xs dark:border-neutral-800">
                            <span className="font-mono-nums font-bold text-neutral-900 dark:text-white">
                              Budget: {formatINR(c.campaignBudgetINR)}
                            </span>
                            <span className="text-neutral-500">
                              {cMatches.length} Matches · {cDeliv.length} Deliverable(s)
                            </span>
                          </div>
                          <div className="mt-4 flex justify-end">
                            <Button size="sm" onClick={() => setSelectedCampaign(c)}>
                              Open Workspace
                            </Button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* ---------------- VETTED CREATOR POOL TAB ---------------- */}
            {activeTab === 'creators' && (
              <div className="space-y-4">
                <p className="text-sm text-neutral-600 dark:text-neutral-400">
                  Verified micro-influencers available for hyperlocal matchmaking.
                </p>
                {data.verifiedCreatorsPool.length === 0 ? (
                  <EmptyState
                    title="No Verified Creators in Pool Yet"
                    description="Creators appear here automatically once Admin completes 4-point pincode verification."
                  />
                ) : (
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {data.verifiedCreatorsPool.map((cr) => (
                      <div key={cr.creatorId} className="yt-card-interactive rounded-2xl p-5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono-nums rounded-full bg-neutral-100 px-2.5 py-1 text-[11px] font-bold dark:bg-[#272727]">
                            {cr.pincode} · {cr.locality}
                          </span>
                          <span className="font-mono-nums text-xs font-bold text-[#065FD4] dark:text-[#3EA6FF]">
                            Score {cr.qualityScore}/100
                          </span>
                        </div>
                        <h3 className="mt-3 text-base font-extrabold text-neutral-900 dark:text-white">
                          {cr.handlePrimary}
                        </h3>
                        <p className="text-xs text-neutral-500">
                          {cr.platform} · {cr.niche}
                        </p>
                        <div className="mt-4 grid grid-cols-3 gap-2 border-t border-neutral-100 pt-3 text-xs dark:border-neutral-800">
                          <div>
                            <p className="text-neutral-500">Followers</p>
                            <p className="font-mono-nums font-bold">{formatCompactCount(cr.followersCount)}</p>
                          </div>
                          <div>
                            <p className="text-neutral-500">Eng.</p>
                            <p className="font-mono-nums font-bold text-emerald-600">{cr.engagementRatePct}%</p>
                          </div>
                          <div>
                            <p className="text-neutral-500">Base Rate</p>
                            <p className="font-mono-nums font-bold">{formatINR(cr.baseRateINR)}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* ---------------- BILLING & SUBSCRIPTIONS TAB ---------------- */}
            {activeTab === 'billing' && (
              <div className="space-y-6">
                <div className="yt-surface rounded-2xl border p-5">
                  <h2 className="text-base font-bold text-neutral-900 dark:text-white">
                    Campaign Invoices &amp; UPI/Bank Payment References
                  </h2>
                  <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
                    Submit your UPI UTR / Bank Transfer reference below so Admin can verify and release creator payouts.
                  </p>
                  {data.transactions.length === 0 ? (
                    <p className="mt-4 text-sm text-neutral-500">No financial transactions generated yet.</p>
                  ) : (
                    <div className="mt-4 space-y-3">
                      {data.transactions.map((tx) => (
                        <div
                          key={tx.transactionId}
                          className="flex flex-col justify-between gap-4 rounded-xl border border-neutral-200 p-4 sm:flex-row sm:items-center dark:border-neutral-800"
                        >
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-mono-nums text-xs font-bold">{tx.transactionId}</span>
                              <StatusBadge status={tx.brandPaymentStatus} />
                            </div>
                            <p className="mt-1 text-sm font-bold text-neutral-900 dark:text-white">
                              Total Payable: {formatINR(tx.totalBrandPayableINR)}{' '}
                              <span className="text-xs font-normal text-neutral-500">
                                (Budget {formatINR(tx.grossBudgetINR)} + Mgmt {formatINR(tx.managementFeeINR)})
                              </span>
                            </p>
                            {tx.paymentRef && (
                              <p className="mt-0.5 font-mono-nums text-xs text-emerald-600 dark:text-emerald-400">
                                Submitted Ref: {tx.paymentRef}
                              </p>
                            )}
                          </div>

                          {tx.brandPaymentStatus === 'Pending' && (
                            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                              <input
                                type="text"
                                placeholder="Enter UPI UTR / Ref #"
                                value={paymentRefMap[tx.transactionId] || ''}
                                onChange={(e) =>
                                  setPaymentRefMap((prev) => ({
                                    ...prev,
                                    [tx.transactionId]: e.target.value,
                                  }))
                                }
                                className="min-h-[40px] rounded-xl border border-neutral-300 bg-white px-3 text-xs dark:border-neutral-700 dark:bg-[#121212]"
                              />
                              <Button
                                size="sm"
                                loading={busyId === tx.transactionId}
                                onClick={() => void handleSubmitPaymentRef(tx.transactionId)}
                              >
                                Submit Ref
                              </Button>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Monthly Marketing Subscription Plans */}
                <div className="yt-surface rounded-2xl border p-5">
                  <h2 className="text-base font-bold text-neutral-900 dark:text-white">
                    Monthly Marketing Subscriptions
                  </h2>
                  <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
                    Current Plan: <strong>{data.brand.subscriptionPlan || 'Pay-Per-Campaign'}</strong>
                  </p>
                  <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
                    {[
                      { name: 'Starter_Monthly', fee: 15000, count: 2 },
                      { name: 'Growth_Monthly', fee: 30000, count: 4 },
                      { name: 'MultiOutlet_Monthly', fee: 55000, count: 8 },
                    ].map((plan) => (
                      <div
                        key={plan.name}
                        className="rounded-xl border border-neutral-200 p-4 dark:border-neutral-800"
                      >
                        <h3 className="text-sm font-extrabold text-neutral-900 dark:text-white">
                          {plan.name.replace(/_/g, ' ')}
                        </h3>
                        <p className="mt-1 font-mono-nums text-xl font-extrabold text-[#FF0000]">
                          {formatINR(plan.fee)}
                          <span className="text-xs font-normal text-neutral-500">/mo</span>
                        </p>
                        <p className="mt-1 text-xs text-neutral-600 dark:text-neutral-400">
                          Includes {plan.count} managed local campaigns/month
                        </p>
                        <Button
                          size="sm"
                          variant="outline"
                          className="mt-4 w-full"
                          loading={busyId === plan.name}
                          onClick={() => void handleRequestSubscription(plan.name, plan.fee, plan.count)}
                        >
                          Request Plan
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* ---------------- DOCUMENT VAULT TAB ---------------- */}
            {activeTab === 'documents' && (
              <div className="yt-surface rounded-2xl border p-5">
                <h2 className="text-base font-bold text-neutral-900 dark:text-white">
                  Campaign Content &amp; Drive Deliverable Vault
                </h2>
                {data.deliverables.length === 0 ? (
                  <p className="mt-4 text-sm text-neutral-500">No creator deliverables uploaded yet.</p>
                ) : (
                  <div className="mt-4 space-y-3">
                    {data.deliverables.map((d) => {
                      const safeDraft = sanitizeSafeUrl(d.draftFileUrl);
                      const safeLive = sanitizeSafeUrl(d.livePostUrl);
                      return (
                        <div
                          key={d.deliverableId}
                          className="flex flex-col justify-between gap-3 rounded-xl border border-neutral-200 p-4 sm:flex-row sm:items-center dark:border-neutral-800"
                        >
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-mono-nums text-xs font-bold">{d.deliverableId}</span>
                              <StatusBadge status={d.reviewStatus} />
                            </div>
                            <p className="mt-1 text-xs text-neutral-600 dark:text-neutral-300">
                              {d.captionText || 'No caption attached'}
                            </p>
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {safeDraft && (
                              <a
                                href={safeDraft}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex min-h-[36px] items-center gap-1 rounded-full bg-neutral-100 px-3 text-xs font-semibold text-neutral-800 hover:bg-neutral-200 dark:bg-[#272727] dark:text-white"
                              >
                                <ExternalLink className="h-3.5 w-3.5" /> Draft File
                              </a>
                            )}
                            {safeLive && (
                              <a
                                href={safeLive}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex min-h-[36px] items-center gap-1 rounded-full bg-[#FF0000] px-3 text-xs font-semibold text-white"
                              >
                                <ExternalLink className="h-3.5 w-3.5" /> Live Post
                              </a>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* ---------------- REFERRALS TAB ---------------- */}
            {activeTab === 'referrals' && (
              <div className="yt-surface rounded-2xl border p-6">
                <h2 className="text-lg font-extrabold text-neutral-900 dark:text-white">
                  Invite Neighbouring Local Businesses
                </h2>
                <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
                  Share your unique referral link. Rewards are credited once the referred business completes a campaign.
                </p>
                <div className="mt-4 rounded-xl bg-neutral-50 p-4 dark:bg-[#212121]">
                  <p className="font-mono-nums break-all text-xs font-bold text-neutral-900 dark:text-white">
                    {brandReferralLink}
                  </p>
                </div>
                <div className="mt-4">
                  <ShareButtons
                    shareText={`We are using ${APP_CONFIG.brandName} to partner with verified local creators in Kolkata! Join with my link:`}
                    shareUrl={brandReferralLink}
                  />
                </div>
              </div>
            )}
          </div>
        )
      )}

      {/* ---------------- NEW CAMPAIGN MODAL ---------------- */}
      <Modal
        isOpen={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Launch New Hyperlocal Campaign"
      >
        <form onSubmit={(e) => void handleCreateCampaign(e)} className="space-y-4">
          <Input
            label="Campaign Title"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., Weekend Cold Coffee & Combo Reel"
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Target Pincode"
              required
              maxLength={6}
              value={targetPincode}
              onChange={(e) => setTargetPincode(e.target.value)}
            />
            <Select
              label="Category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              options={APP_CONFIG.retailCategories
                .filter((c) => c !== 'All Categories')
                .map((c) => ({ value: c, label: c }))}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Objective"
              required
              value={objective}
              onChange={(e) => setObjective(e.target.value)}
            />
            <Input
              label="Deliverable Format"
              required
              value={deliverableType}
              onChange={(e) => setDeliverableType(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Campaign Gross Budget (INR)"
              type="number"
              min={1000}
              required
              value={campaignBudgetINR}
              onChange={(e) => setCampaignBudgetINR(e.target.value)}
            />
            <Input
              label="Target Go-Live Date"
              type="date"
              required
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
            />
          </div>

          <TextArea
            label="Creative Brief & Store Offer Details"
            required
            rows={3}
            value={briefText}
            onChange={(e) => setBriefText(e.target.value)}
            placeholder="Describe key products/services to highlight, Bengali/English voiceover preference, and store address..."
          />

          {/* Live Deterministic Fee Summary */}
          <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-4 text-xs dark:border-neutral-800 dark:bg-[#212121]">
            <p className="font-bold text-neutral-900 dark:text-white">
              Deterministic Pricing Breakdown
            </p>
            <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
              <div>
                <span className="text-neutral-500">Creator Payout:</span>
                <p className="font-mono-nums font-bold text-emerald-600">
                  {formatINR(budgetBreakdown.creatorPayoutINR)}
                </p>
              </div>
              <div>
                <span className="text-neutral-500">Commission ({budgetBreakdown.commissionPct}%):</span>
                <p className="font-mono-nums font-bold">{formatINR(budgetBreakdown.platformCommissionINR)}</p>
              </div>
              <div>
                <span className="text-neutral-500">Mgmt Fee:</span>
                <p className="font-mono-nums font-bold">{formatINR(budgetBreakdown.managementFeeINR)}</p>
              </div>
              <div>
                <span className="text-neutral-500">Total Payable:</span>
                <p className="font-mono-nums font-bold text-[#FF0000]">
                  {formatINR(budgetBreakdown.totalBrandPayableINR)}
                </p>
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={creating}>
              Submit Brief &amp; Auto-Match
            </Button>
          </div>
        </form>
      </Modal>

      {/* ---------------- CAMPAIGN DETAIL & APPROVAL MODAL ---------------- */}
      <Modal
        isOpen={Boolean(selectedCampaign)}
        onClose={() => setSelectedCampaign(null)}
        title={selectedCampaign ? selectedCampaign.title : 'Campaign Workspace'}
      >
        {selectedCampaign && data && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-neutral-50 p-3 dark:bg-[#212121]">
              <span className="font-mono-nums text-xs font-semibold">
                Pin {selectedCampaign.targetPincode} · Budget {formatINR(selectedCampaign.campaignBudgetINR)}
              </span>
              <StatusBadge status={selectedCampaign.status} />
            </div>

            {/* Matched Creators */}
            <div>
              <h4 className="text-sm font-bold text-neutral-900 dark:text-white">
                Matched Local Creators
              </h4>
              <div className="mt-2 space-y-2.5">
                {data.matches
                  .filter((m) => m.campaignId === selectedCampaign.campaignId)
                  .map((m) => (
                    <div
                      key={m.matchId}
                      className="flex flex-col justify-between gap-3 rounded-xl border border-neutral-200 p-3 sm:flex-row sm:items-center dark:border-neutral-800"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold text-neutral-900 dark:text-white">
                            {m.creatorHandle || m.creatorId}
                          </span>
                          <StatusBadge status={m.inviteStatus} />
                          <span className="font-mono-nums text-xs font-bold text-[#065FD4] dark:text-[#3EA6FF]">
                            Fit {m.matchScore}/100
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-neutral-600 dark:text-neutral-400">
                          {m.aiRationale}
                        </p>
                      </div>
                      {!selectedCampaign.assignedCreatorId && m.inviteStatus !== 'Declined' && (
                        <Button
                          size="sm"
                          loading={busyId === m.matchId}
                          onClick={() =>
                            void handleSelectCreator(
                              selectedCampaign.campaignId,
                              m.matchId,
                              m.creatorHandle || m.creatorId
                            )
                          }
                          icon={<CheckCircle2 className="h-3.5 w-3.5" />}
                        >
                          Select Creator
                        </Button>
                      )}
                    </div>
                  ))}
              </div>
            </div>

            {/* Deliverables Review */}
            <div>
              <h4 className="text-sm font-bold text-neutral-900 dark:text-white">
                Submitted Content Deliverables
              </h4>
              <div className="mt-2 space-y-3">
                {data.deliverables.filter((d) => d.campaignId === selectedCampaign.campaignId).length === 0 ? (
                  <p className="text-xs text-neutral-500">No drafts uploaded yet.</p>
                ) : (
                  data.deliverables
                    .filter((d) => d.campaignId === selectedCampaign.campaignId)
                    .map((d) => {
                      const safeDraft = sanitizeSafeUrl(d.draftFileUrl);
                      const safeLive = sanitizeSafeUrl(d.livePostUrl);
                      return (
                        <div
                          key={d.deliverableId}
                          className="rounded-xl border border-neutral-200 p-4 dark:border-neutral-800"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono-nums text-xs font-bold">{d.deliverableId}</span>
                            <StatusBadge status={d.reviewStatus} />
                          </div>
                          <p className="mt-2 text-xs text-neutral-700 dark:text-neutral-300">
                            {d.captionText}
                          </p>
                          <div className="mt-3 flex flex-wrap gap-2 text-xs">
                            {safeDraft && (
                              <a
                                href={safeDraft}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 font-bold text-[#065FD4] dark:text-[#3EA6FF]"
                              >
                                <ExternalLink className="h-3.5 w-3.5" /> Open Drive Draft
                              </a>
                            )}
                            {safeLive && (
                              <a
                                href={safeLive}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 font-bold text-[#FF0000]"
                              >
                                <ExternalLink className="h-3.5 w-3.5" /> View Live Post
                              </a>
                            )}
                          </div>
                          <p className="mt-2 font-mono-nums text-[11px] text-neutral-500">
                            Reported Metrics: {d.reportedViews} views · {d.reportedLikes} likes · {d.reportedComments} comments
                          </p>

                          {d.reviewStatus === 'Pending' && (
                            <div className="mt-3 space-y-2 border-t border-neutral-100 pt-3 dark:border-neutral-800">
                              <input
                                type="text"
                                placeholder="Optional approval note or required revision feedback..."
                                value={reviewNotesMap[d.deliverableId] || ''}
                                onChange={(e) =>
                                  setReviewNotesMap((prev) => ({
                                    ...prev,
                                    [d.deliverableId]: e.target.value,
                                  }))
                                }
                                className="min-h-[40px] w-full rounded-xl border border-neutral-300 bg-white px-3 text-xs dark:border-neutral-700 dark:bg-[#121212]"
                              />
                              <div className="flex flex-wrap gap-2">
                                <Button
                                  size="sm"
                                  loading={busyId === d.deliverableId}
                                  onClick={() => void handleReviewDeliverable(d.deliverableId, 'Approved')}
                                >
                                  Approve Deliverable
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  loading={busyId === d.deliverableId}
                                  onClick={() =>
                                    void handleReviewDeliverable(d.deliverableId, 'Revision_Requested')
                                  }
                                >
                                  Request Revision
                                </Button>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })
                )}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </DashboardLayout>
  );
}
