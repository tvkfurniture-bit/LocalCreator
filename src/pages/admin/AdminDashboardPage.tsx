import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  Activity,
  Bot,
  CheckCircle2,
  Database,
  Download,
  Edit2,
  ExternalLink,
  FileText,
  LayoutDashboard,
  LifeBuoy,
  Megaphone,
  Package,
  Plus,
  RefreshCw,
  ShieldAlert,
  Target,
  TrendingUp,
  Users,
  Wallet,
} from 'lucide-react';
import { APP_CONFIG } from '../../config/appConfig';
import { useToast } from '../../context/ToastContext';
import { apiClient } from '../../services/apiClient';
import type {
  AdminDashboardPayload,
  LanguageCode,
  LeadOutreachStage,
  ServicePackageRecord,
  VerificationStatus,
} from '../../types';
import {
  buildWhatsAppShareUrl,
  exportRowsToCsv,
  formatDateIST,
  formatDateTimeIST,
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
  Skeleton,
  StatCard,
  StatusBadge,
  TextArea,
} from '../../components/ui/CommonUI';

interface AdminDashboardPageProps {
  onNavigate: (path: string) => void;
}

export function AdminDashboardPage({ onNavigate }: AdminDashboardPageProps) {
  const { showToast, confirmAction } = useToast();
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [data, setData] = useState<AdminDashboardPayload | null>(null);
  const [busyKey, setBusyKey] = useState('');

  // Creator Quality Score Map
  const [scoreMap, setScoreMap] = useState<Record<string, string>>({});

  // Lead Creation Modal State
  const [leadModalOpen, setLeadModalOpen] = useState(false);
  const [leadBiz, setLeadBiz] = useState('');
  const [leadContact, setLeadContact] = useState('');
  const [leadPhone, setLeadPhone] = useState('');
  const [leadEmail, setLeadEmail] = useState('');
  const [leadPincode, setLeadPincode] = useState<string>(APP_CONFIG.pilotPincode);
  const [leadCategory, setLeadCategory] = useState<string>(APP_CONFIG.retailCategories[1]);
  const [leadNotes, setLeadNotes] = useState('');

  // Expense Form State
  const [expModalOpen, setExpModalOpen] = useState(false);
  const [expDate, setExpDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [expCategory, setExpCategory] = useState('Local Outreach');
  const [expDesc, setExpDesc] = useState('');
  const [expAmount, setExpAmount] = useState('');
  const [expCampaignId, setExpCampaignId] = useState('');

  // Service Package Modal State (Create & Edit)
  const [pkgModalOpen, setPkgModalOpen] = useState(false);
  const [editingPackageId, setEditingPackageId] = useState<string | null>(null);
  const [pkgTitle, setPkgTitle] = useState('');
  const [pkgSlug, setPkgSlug] = useState('');
  const [pkgTagline, setPkgTagline] = useState('');
  const [pkgDesc, setPkgDesc] = useState('');
  const [pkgScopeLines, setPkgScopeLines] = useState('');
  const [pkgPrice, setPkgPrice] = useState('8500');
  const [pkgComm, setPkgComm] = useState('20');
  const [pkgMgmt, setPkgMgmt] = useState('1500');
  const [pkgCycle, setPkgCycle] = useState<'One-Time' | 'Monthly'>('One-Time');

  // Support Reply Map
  const [ticketReplyMap, setTicketReplyMap] = useState<Record<string, string>>({});

  // Gemini AI Assistant State
  const [aiMode, setAiMode] = useState<'RETAIL_PITCH' | 'BRIEF_ENHANCER' | 'CREATOR_FIT'>(
    'RETAIL_PITCH'
  );
  const [aiLang, setAiLang] = useState<LanguageCode>('en');
  const [aiPromptInput, setAiPromptInput] = useState(
    'Bakery & Cafe near Patuli / Garia 700084 launching weekend snack combos'
  );
  const [aiOutput, setAiOutput] = useState('');
  const [aiFallbackUsed, setAiFallbackUsed] = useState(false);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    const res = await apiClient.getAdminDashboard();
    if (res.success && res.data) {
      setData(res.data);
    } else {
      setErrorMsg(res.error?.message || 'Unable to load Admin Command Centre.');
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  const pendingCreatorCount = useMemo(
    () => (data?.creators || []).filter((c) => c.verificationStatus === 'Pending').length,
    [data]
  );

  const openTicketCount = useMemo(
    () => (data?.tickets || []).filter((t) => t.status !== 'Resolved').length,
    [data]
  );

  const navItems: DashboardNavItem[] = [
    { id: 'overview', label: 'Command Overview', icon: <LayoutDashboard className="h-4 w-4" /> },
    { id: 'leads', label: '48h Launch & Leads', icon: <Target className="h-4 w-4" /> },
    {
      id: 'vetting',
      label: 'Creator Vetting',
      icon: <Users className="h-4 w-4" />,
      badgeCount: pendingCreatorCount,
    },
    { id: 'campaigns', label: 'Campaigns & Match', icon: <Megaphone className="h-4 w-4" /> },
    { id: 'financials', label: 'Ledger & Expenses', icon: <Wallet className="h-4 w-4" /> },
    {
      id: 'catalog',
      label: 'Catalog & Support',
      icon: <Package className="h-4 w-4" />,
      badgeCount: openTicketCount,
    },
    { id: 'automation', label: 'Automation & AI', icon: <Bot className="h-4 w-4" /> },
    { id: 'audit', label: 'Audit & Vault', icon: <ShieldAlert className="h-4 w-4" /> },
  ];

  const handleVerifyCreator = async (creatorId: string, status: VerificationStatus) => {
    const scoreVal = Math.min(100, Math.max(0, Number(scoreMap[creatorId] ?? 80) || 80));
    const ok = await confirmAction({
      title: `${status === 'Verified' ? 'Verify' : 'Reject'} Creator?`,
      message: `Set creator ${creatorId} status to ${status} with quality score ${scoreVal}/100? This is logged in AuditLogs.`,
      confirmLabel: status === 'Verified' ? 'Verify Creator' : 'Reject Creator',
      destructive: status === 'Rejected',
    });
    if (!ok) return;

    setBusyKey(creatorId);
    const res = await apiClient.verifyCreator({
      creatorId,
      verificationStatus: status,
      qualityScore: scoreVal,
    });
    setBusyKey('');

    if (res.success) {
      showToast(`Creator ${creatorId} marked ${status}.`, 'success');
      await loadDashboard();
    } else {
      showToast(res.error?.message || 'Failed to update creator verification.', 'error');
    }
  };

  const handleCreateLead = async (e: FormEvent) => {
    e.preventDefault();
    if (!leadBiz.trim() || !isValidIndianPincode(leadPincode)) {
      showToast('Business name and valid 6-digit pincode are required.', 'error');
      return;
    }

    setBusyKey('create-lead');
    const res = await apiClient.createLead({
      businessName: leadBiz.trim(),
      contactName: leadContact.trim(),
      phone: leadPhone.trim(),
      email: leadEmail.trim(),
      pincode: leadPincode.trim(),
      category: leadCategory,
      notes: leadNotes.trim(),
    });
    setBusyKey('');

    if (res.success) {
      showToast('Lead added to 48h outreach pipeline.', 'success');
      setLeadModalOpen(false);
      setLeadBiz('');
      setLeadContact('');
      setLeadPhone('');
      setLeadEmail('');
      setLeadNotes('');
      await loadDashboard();
    } else {
      showToast(res.error?.message || 'Could not create lead.', 'error');
    }
  };

  const handleUpdateLeadStage = async (leadId: string, stage: LeadOutreachStage) => {
    setBusyKey(leadId);
    const res = await apiClient.updateLeadStage({ leadId, outreachStage: stage });
    setBusyKey('');
    if (res.success) {
      showToast(`Lead updated to ${stage.replace(/_/g, ' ')}.`, 'success');
      await loadDashboard();
    } else {
      showToast(res.error?.message || 'Failed to update lead stage.', 'error');
    }
  };

  const handleRunMatchmaking = async (campaignId: string) => {
    setBusyKey(`match-${campaignId}`);
    const res = await apiClient.runMatchmaking({ campaignId });
    setBusyKey('');
    if (res.success && res.data) {
      showToast(`Generated ${res.data.matches.length} hyperlocal match(es).`, 'success');
      await loadDashboard();
    } else {
      showToast(res.error?.message || 'Matchmaking failed.', 'error');
    }
  };

  const handleApproveTransaction = async (
    transactionId: string,
    brandPaymentStatus: 'Pending' | 'Verified',
    creatorPayoutStatus: 'Pending_Approval' | 'Approved' | 'Paid'
  ) => {
    const ok = await confirmAction({
      title: 'Confirm Financial Ledger Update',
      message: `Update transaction ${transactionId} to Brand Payment: ${brandPaymentStatus}, Creator Payout: ${creatorPayoutStatus}?`,
      confirmLabel: 'Approve & Log Audit',
    });
    if (!ok) return;

    setBusyKey(transactionId);
    const res = await apiClient.approveTransaction({
      transactionId,
      brandPaymentStatus,
      creatorPayoutStatus,
    });
    setBusyKey('');

    if (res.success) {
      showToast('Transaction ledger updated & audited.', 'success');
      await loadDashboard();
    } else {
      showToast(res.error?.message || 'Failed to update transaction.', 'error');
    }
  };

  const handleAddExpense = async (e: FormEvent) => {
    e.preventDefault();
    const amt = Number(expAmount);
    if (!expDesc.trim() || !Number.isFinite(amt) || amt <= 0) {
      showToast('Description and positive amount are required.', 'error');
      return;
    }

    setBusyKey('add-expense');
    const res = await apiClient.addExpense({
      date: expDate,
      category: expCategory,
      description: expDesc.trim(),
      amountINR: Math.round(amt),
      campaignId: expCampaignId.trim(),
    });
    setBusyKey('');

    if (res.success) {
      showToast('Operational expense logged.', 'success');
      setExpModalOpen(false);
      setExpDesc('');
      setExpAmount('');
      setExpCampaignId('');
      await loadDashboard();
    } else {
      showToast(res.error?.message || 'Could not log expense.', 'error');
    }
  };

  const handleManageSubscription = async (
    subscriptionId: string,
    status: 'Requested' | 'Active' | 'Past_Due' | 'Cancelled'
  ) => {
    setBusyKey(subscriptionId);
    const res = await apiClient.manageSubscription({ subscriptionId, status });
    setBusyKey('');
    if (res.success) {
      showToast(`Subscription status set to ${status}.`, 'success');
      await loadDashboard();
    } else {
      showToast(res.error?.message || 'Could not update subscription.', 'error');
    }
  };

  const handleOpenNewPackageModal = () => {
    setEditingPackageId(null);
    setPkgTitle('');
    setPkgSlug('');
    setPkgTagline('');
    setPkgDesc('');
    setPkgScopeLines('');
    setPkgPrice('8500');
    setPkgComm('20');
    setPkgMgmt('1500');
    setPkgCycle('One-Time');
    setPkgModalOpen(true);
  };

  const handleOpenEditPackageModal = (pkg: ServicePackageRecord) => {
    setEditingPackageId(pkg.packageId);
    setPkgTitle(pkg.title);
    setPkgSlug(pkg.slug);
    setPkgTagline(pkg.tagline || '');
    setPkgDesc(pkg.description || '');
    let parsedScope = '';
    try {
      const arr = JSON.parse(pkg.scopeJson);
      if (Array.isArray(arr)) parsedScope = arr.join('\n');
    } catch {
      parsedScope = pkg.scopeJson || '';
    }
    setPkgScopeLines(parsedScope);
    setPkgPrice(String(pkg.basePriceINR));
    setPkgComm(String(pkg.commissionPct));
    setPkgMgmt(String(pkg.managementFeeINR));
    setPkgCycle(pkg.billingCycle);
    setPkgModalOpen(true);
  };

  const handleSavePackage = async (e: FormEvent) => {
    e.preventDefault();
    if (!pkgTitle.trim() || !pkgSlug.trim()) {
      showToast('Package title and slug are required.', 'error');
      return;
    }

    setBusyKey('save-pkg');
    const res = await apiClient.saveServicePackage({
      packageId: editingPackageId || undefined,
      slug: pkgSlug.trim().toLowerCase().replace(/[^a-z0-9-]+/g, '-'),
      title: pkgTitle.trim(),
      tagline: pkgTagline.trim(),
      description: pkgDesc.trim(),
      scope: pkgScopeLines
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      eligibility: 'Local retailers & SMBs operating within active pincodes.',
      basePriceINR: Math.max(0, Math.round(Number(pkgPrice) || 0)),
      commissionPct: Math.min(50, Math.max(0, Number(pkgComm) || 20)),
      managementFeeINR: Math.max(0, Math.round(Number(pkgMgmt) || 0)),
      isSubscription: pkgCycle === 'Monthly',
      billingCycle: pkgCycle,
      isActive: true,
    });
    setBusyKey('');

    if (res.success) {
      showToast(
        editingPackageId ? 'Service package updated.' : 'Service package created.',
        'success'
      );
      setPkgModalOpen(false);
      setEditingPackageId(null);
      await loadDashboard();
    } else {
      showToast(res.error?.message || 'Could not save package.', 'error');
    }
  };

  const handleReplyTicket = async (ticketId: string, status: 'In_Progress' | 'Resolved') => {
    const reply = (ticketReplyMap[ticketId] || '').trim();
    if (!reply) {
      showToast('Enter an admin reply first.', 'warning');
      return;
    }
    setBusyKey(ticketId);
    const res = await apiClient.replySupportTicket({ ticketId, status, adminReply: reply });
    setBusyKey('');
    if (res.success) {
      showToast('Support ticket updated & user notified.', 'success');
      await loadDashboard();
    } else {
      showToast(res.error?.message || 'Failed to reply to ticket.', 'error');
    }
  };

  const handleRunAutomation = async (type: 'DAILY_SWEEP' | 'WEEKLY_BACKUP') => {
    setBusyKey(type);
    const res = await apiClient.runAutomationTrigger({ automationType: type });
    setBusyKey('');
    if (res.success && res.data) {
      showToast(res.data.summary, 'success');
      await loadDashboard();
    } else {
      showToast(res.error?.message || 'Automation run failed.', 'error');
    }
  };

  const handleAskGemini = async (e: FormEvent) => {
    e.preventDefault();
    if (!aiPromptInput.trim()) return;
    setBusyKey('gemini');
    const res = await apiClient.askGeminiAssistant({
      mode: aiMode,
      language: aiLang,
      promptContext: {
        input: aiPromptInput.trim(),
        pilotPincode: APP_CONFIG.pilotPincode,
      },
    });
    setBusyKey('');
    if (res.success && res.data) {
      setAiOutput(res.data.generatedText);
      setAiFallbackUsed(res.data.usedFallback);
    } else {
      showToast(res.error?.message || 'AI Assistant failed.', 'error');
    }
  };

  const handleExportFinancialCsv = () => {
    if (!data?.transactions.length) return;
    exportRowsToCsv(
      'pinreach-financial-ledger.csv',
      [
        'TransactionID',
        'CampaignID',
        'GrossBudgetINR',
        'CommissionPct',
        'PlatformCommissionINR',
        'ManagementFeeINR',
        'CreatorPayoutINR',
        'TotalBrandPayableINR',
        'BrandPaymentStatus',
        'CreatorPayoutStatus',
      ],
      data.transactions.map((t) => [
        t.transactionId,
        t.campaignId,
        t.grossBudgetINR,
        t.commissionPct,
        t.platformCommissionINR,
        t.managementFeeINR,
        t.creatorPayoutINR,
        t.totalBrandPayableINR,
        t.brandPaymentStatus,
        t.creatorPayoutStatus,
      ])
    );
  };

  const handleMarkNotification = async (notificationId: string) => {
    await apiClient.markNotificationRead({ notificationId });
    await loadDashboard();
  };

  return (
    <DashboardLayout
      title="Operations Command Centre"
      subtitle={`Hyperlocal Network Control · Pilot Pincode ${APP_CONFIG.pilotPincode}`}
      navItems={navItems}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      onNavigate={onNavigate}
      notifications={data?.notifications || []}
      onMarkNotificationRead={(id) => void handleMarkNotification(id)}
      headerActions={
        <Button
          size="sm"
          variant="outline"
          onClick={() => void loadDashboard()}
          icon={<RefreshCw className="h-3.5 w-3.5" />}
        >
          Sync Sheets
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
          <Skeleton className="h-72 w-full rounded-2xl" />
        </div>
      ) : errorMsg ? (
        <EmptyState
          icon={<ShieldAlert className="h-6 w-6 text-[#FF0000]" />}
          title="Could Not Load Admin Command Centre"
          description={errorMsg}
          action={
            <Button size="sm" onClick={() => void loadDashboard()}>
              Retry Connection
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
                    label="Platform Revenue"
                    value={formatINR(data.kpis.grossPlatformRevenueINR)}
                    subtext={`Net Profit: ${formatINR(data.kpis.netProfitINR)}`}
                    icon={<TrendingUp className="h-5 w-5 text-[#FF0000]" />}
                    accentRed
                  />
                  <StatCard
                    label="Verified Creators"
                    value={data.kpis.verifiedCreators}
                    subtext={`${data.kpis.totalCreators} total applications`}
                    icon={<Users className="h-5 w-5 text-[#065FD4] dark:text-[#3EA6FF]" />}
                  />
                  <StatCard
                    label="Active Campaigns"
                    value={data.kpis.activeCampaigns}
                    subtext={`${data.kpis.completedCampaigns} completed`}
                    icon={<Megaphone className="h-5 w-5 text-emerald-500" />}
                  />
                  <StatCard
                    label="Pending Approvals"
                    value={data.kpis.pendingApprovalsCount}
                    subtext="Creators, payouts & subscriptions"
                    icon={<CheckCircle2 className="h-5 w-5 text-amber-500" />}
                  />
                </div>

                {/* 48-Hour 700084 Launch Sprint Tracker */}
                <div className="yt-surface rounded-2xl border p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h2 className="text-base font-extrabold text-neutral-900 dark:text-white">
                        Kolkata {APP_CONFIG.pilotPincode} — 48-Hour Launch &amp; 60–90 Day Experiment Tracker
                      </h2>
                      <p className="text-xs text-neutral-500 dark:text-neutral-400">
                        Measured strictly from live Google Sheets rows (zero simulated metrics).
                      </p>
                    </div>
                    <Button size="sm" onClick={() => setActiveTab('leads')}>
                      Open Outreach Pipeline
                    </Button>
                  </div>

                  <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
                    <div className="rounded-xl border border-neutral-200 p-4 dark:border-neutral-800">
                      <div className="flex justify-between text-xs font-bold">
                        <span>700084 Creators Onboarded</span>
                        <span className="font-mono-nums text-[#FF0000]">
                          {data.kpis.pilot700084Creators} / {APP_CONFIG.launchSprintTargets.initialCreatorsGoal}
                        </span>
                      </div>
                      <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-neutral-200 dark:bg-neutral-800">
                        <div
                          className="h-full rounded-full bg-[#FF0000]"
                          style={{
                            width: `${Math.min(
                              100,
                              (data.kpis.pilot700084Creators /
                                APP_CONFIG.launchSprintTargets.initialCreatorsGoal) *
                                100
                            )}%`,
                          }}
                        />
                      </div>
                    </div>

                    <div className="rounded-xl border border-neutral-200 p-4 dark:border-neutral-800">
                      <div className="flex justify-between text-xs font-bold">
                        <span>700084 Retail Pitches</span>
                        <span className="font-mono-nums text-[#065FD4] dark:text-[#3EA6FF]">
                          {data.kpis.pilot700084Leads} / {APP_CONFIG.launchSprintTargets.initialRetailersGoal}
                        </span>
                      </div>
                      <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-neutral-200 dark:bg-neutral-800">
                        <div
                          className="h-full rounded-full bg-[#065FD4] dark:bg-[#3EA6FF]"
                          style={{
                            width: `${Math.min(
                              100,
                              (data.kpis.pilot700084Leads /
                                APP_CONFIG.launchSprintTargets.initialRetailersGoal) *
                                100
                            )}%`,
                          }}
                        />
                      </div>
                    </div>

                    <div className="rounded-xl border border-neutral-200 p-4 dark:border-neutral-800">
                      <div className="flex justify-between text-xs font-bold">
                        <span>Expenses vs. Revenue</span>
                        <span className="font-mono-nums text-emerald-600 dark:text-emerald-400">
                          Exp: {formatINR(data.kpis.totalExpensesINR)}
                        </span>
                      </div>
                      <p className="mt-2 font-mono-nums text-xs text-neutral-600 dark:text-neutral-300">
                        Net: {formatINR(data.kpis.netProfitINR)} (Goal: $1k–$2.5k/mo eq.)
                      </p>
                    </div>
                  </div>
                </div>
              </>
            )}

            {/* ---------------- 48H LAUNCH & LEADS TAB ---------------- */}
            {activeTab === 'leads' && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-lg font-extrabold text-neutral-900 dark:text-white">
                    Local Retailer Outreach &amp; Inbound Leads ({data.leads.length})
                  </h2>
                  <Button size="sm" onClick={() => setLeadModalOpen(true)} icon={<Plus className="h-4 w-4" />}>
                    Add Retailer Lead
                  </Button>
                </div>

                {data.leads.length === 0 ? (
                  <EmptyState
                    title="No Retail Leads Logged Yet"
                    description="Start your 48-hour Kolkata 700084 outreach sprint by logging your first 5 local retail prospects."
                    action={
                      <Button size="sm" onClick={() => setLeadModalOpen(true)}>
                        Log First Retailer
                      </Button>
                    }
                  />
                ) : (
                  <div className="yt-surface overflow-hidden rounded-2xl border">
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[720px] text-left text-sm">
                        <thead className="bg-neutral-50 text-xs font-bold uppercase text-neutral-500 dark:bg-[#212121] dark:text-neutral-400">
                          <tr>
                            <th className="px-4 py-3">Business</th>
                            <th className="px-4 py-3">Pin · Category</th>
                            <th className="px-4 py-3">Contact</th>
                            <th className="px-4 py-3">Stage</th>
                            <th className="px-4 py-3 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800">
                          {data.leads.map((l) => (
                            <tr key={l.leadId}>
                              <td className="px-4 py-3">
                                <p className="font-bold text-neutral-900 dark:text-white">{l.businessName}</p>
                                <p className="text-xs text-neutral-500">{l.notes}</p>
                              </td>
                              <td className="px-4 py-3 text-xs">
                                <span className="font-mono-nums font-bold">{l.pincode}</span> · {l.category}
                              </td>
                              <td className="px-4 py-3 text-xs">
                                <p>{l.contactName}</p>
                                <p className="font-mono-nums text-neutral-500">{l.phone}</p>
                              </td>
                              <td className="px-4 py-3">
                                <StatusBadge status={l.outreachStage} />
                              </td>
                              <td className="px-4 py-3 text-right">
                                <div className="inline-flex items-center gap-2">
                                  <select
                                    aria-label={`Change stage for ${l.businessName}`}
                                    disabled={busyKey === l.leadId}
                                    value={l.outreachStage}
                                    onChange={(e) =>
                                      void handleUpdateLeadStage(
                                        l.leadId,
                                        e.target.value as LeadOutreachStage
                                      )
                                    }
                                    className="min-h-[36px] rounded-xl border border-neutral-300 bg-white px-2 text-xs dark:border-neutral-700 dark:bg-[#121212]"
                                  >
                                    {[
                                      'New',
                                      'Contacted',
                                      'Pitch_Sent',
                                      'Meeting_Booked',
                                      'Converted',
                                      'Lost',
                                    ].map((st) => (
                                      <option key={st} value={st}>
                                        {st.replace(/_/g, ' ')}
                                      </option>
                                    ))}
                                  </select>
                                  {l.phone && (
                                    <a
                                      href={buildWhatsAppShareUrl(
                                        `Hello ${l.contactName || l.businessName}, sharing our ${APP_CONFIG.brandName} local creator partnership proposal for ${l.pincode}!`,
                                        l.phone
                                      )}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex min-h-[36px] items-center rounded-full bg-emerald-600 px-3 text-xs font-bold text-white"
                                    >
                                      WhatsApp
                                    </a>
                                  )}
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* ---------------- CREATOR VETTING TAB ---------------- */}
            {activeTab === 'vetting' && (
              <div className="space-y-4">
                <h2 className="text-lg font-extrabold text-neutral-900 dark:text-white">
                  Micro-Influencer Verification Queue ({data.creators.length})
                </h2>
                {data.creators.length === 0 ? (
                  <EmptyState
                    title="No Creator Applications Yet"
                    description="Recruit your first 10 micro-influencers in Kolkata 700084 via /register/creator."
                  />
                ) : (
                  <div className="space-y-3">
                    {data.creators.map((cr) => {
                      const safeProfile = sanitizeSafeUrl(cr.profileUrl);
                      return (
                        <div
                          key={cr.creatorId}
                          className="yt-surface flex flex-col justify-between gap-4 rounded-2xl border p-4 lg:flex-row lg:items-center"
                        >
                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-base font-extrabold text-neutral-900 dark:text-white">
                                {cr.handlePrimary}
                              </span>
                              <StatusBadge status={cr.verificationStatus} />
                              <span className="font-mono-nums rounded-full bg-neutral-100 px-2.5 py-0.5 text-xs font-bold dark:bg-[#272727]">
                                Pin {cr.pincode} ({cr.locality})
                              </span>
                            </div>
                            <p className="text-xs text-neutral-600 dark:text-neutral-400">
                              {cr.platform} · {cr.niche} · Followers: {cr.followersCount} · Avg Views: {cr.avgViews} · Eng: {cr.engagementRatePct}% · Local Aud: {cr.localAudiencePct}%
                            </p>
                            {safeProfile && (
                              <a
                                href={safeProfile}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-xs font-bold text-[#065FD4] dark:text-[#3EA6FF]"
                              >
                                <ExternalLink className="h-3.5 w-3.5" /> Inspect Channel
                              </a>
                            )}
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            <input
                              type="number"
                              min={0}
                              max={100}
                              aria-label={`Quality score for ${cr.handlePrimary}`}
                              value={scoreMap[cr.creatorId] ?? String(cr.qualityScore || 80)}
                              onChange={(e) =>
                                setScoreMap((prev) => ({ ...prev, [cr.creatorId]: e.target.value }))
                              }
                              className="min-h-[40px] w-20 rounded-xl border border-neutral-300 bg-white px-2.5 font-mono-nums text-xs dark:border-neutral-700 dark:bg-[#121212]"
                            />
                            <Button
                              size="sm"
                              loading={busyKey === cr.creatorId}
                              onClick={() => void handleVerifyCreator(cr.creatorId, 'Verified')}
                            >
                              Verify
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              loading={busyKey === cr.creatorId}
                              onClick={() => void handleVerifyCreator(cr.creatorId, 'Rejected')}
                            >
                              Reject
                            </Button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* ---------------- CAMPAIGNS & MATCHMAKING TAB ---------------- */}
            {activeTab === 'campaigns' && (
              <div className="space-y-4">
                <h2 className="text-lg font-extrabold text-neutral-900 dark:text-white">
                  All Marketplace Campaigns ({data.campaigns.length})
                </h2>
                {data.campaigns.length === 0 ? (
                  <EmptyState
                    title="No Campaigns Created Yet"
                    description="Campaigns submitted by local brands appear here for matchmaking and SLA tracking."
                  />
                ) : (
                  <div className="yt-surface overflow-hidden rounded-2xl border">
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[700px] text-left text-sm">
                        <thead className="bg-neutral-50 text-xs font-bold uppercase text-neutral-500 dark:bg-[#212121] dark:text-neutral-400">
                          <tr>
                            <th className="px-4 py-3">Campaign</th>
                            <th className="px-4 py-3">Pin · Budget</th>
                            <th className="px-4 py-3">Assigned Creator</th>
                            <th className="px-4 py-3">Status</th>
                            <th className="px-4 py-3 text-right">Matchmaking</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800">
                          {data.campaigns.map((c) => (
                            <tr key={c.campaignId}>
                              <td className="px-4 py-3">
                                <p className="font-bold text-neutral-900 dark:text-white">{c.title}</p>
                                <p className="font-mono-nums text-xs text-neutral-500">
                                  {c.campaignId} · Due {formatDateIST(c.dueDate)}
                                </p>
                              </td>
                              <td className="px-4 py-3 font-mono-nums text-xs">
                                {c.targetPincode} · {formatINR(c.campaignBudgetINR)}
                              </td>
                              <td className="px-4 py-3 text-xs">
                                {c.assignedCreatorHandle || c.assignedCreatorId || 'Unassigned'}
                              </td>
                              <td className="px-4 py-3">
                                <StatusBadge status={c.status} />
                              </td>
                              <td className="px-4 py-3 text-right">
                                <Button
                                  size="sm"
                                  variant="outline"
                                  loading={busyKey === `match-${c.campaignId}`}
                                  onClick={() => void handleRunMatchmaking(c.campaignId)}
                                >
                                  Re-Run Match
                                </Button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* ---------------- FINANCIAL LEDGER, EXPENSES & SUBSCRIPTIONS TAB ---------------- */}
            {activeTab === 'financials' && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-lg font-extrabold text-neutral-900 dark:text-white">
                    Deterministic Commission &amp; Payout Approvals
                  </h2>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={handleExportFinancialCsv}
                      icon={<Download className="h-3.5 w-3.5" />}
                    >
                      Export Ledger CSV
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => setExpModalOpen(true)}
                      icon={<Plus className="h-3.5 w-3.5" />}
                    >
                      Log Expense
                    </Button>
                  </div>
                </div>

                {data.transactions.length === 0 ? (
                  <EmptyState
                    title="No Transactions Recorded Yet"
                    description="Transactions appear automatically when campaigns move to Brand Approved or Published."
                  />
                ) : (
                  <div className="yt-surface overflow-hidden rounded-2xl border">
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[780px] text-left text-sm">
                        <thead className="bg-neutral-50 text-xs font-bold uppercase text-neutral-500 dark:bg-[#212121] dark:text-neutral-400">
                          <tr>
                            <th className="px-4 py-3">Tx / Campaign</th>
                            <th className="px-4 py-3">Brand Payable</th>
                            <th className="px-4 py-3">Platform Rev</th>
                            <th className="px-4 py-3">Creator Payout</th>
                            <th className="px-4 py-3">Payment / Payout Status</th>
                            <th className="px-4 py-3 text-right">Human Approval</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800">
                          {data.transactions.map((tx) => (
                            <tr key={tx.transactionId}>
                              <td className="px-4 py-3 text-xs">
                                <p className="font-mono-nums font-bold">{tx.transactionId}</p>
                                <p className="font-mono-nums text-neutral-500">
                                  {tx.campaignId} {tx.paymentRef ? `· UTR: ${tx.paymentRef}` : ''}
                                </p>
                              </td>
                              <td className="px-4 py-3 font-mono-nums font-bold">
                                {formatINR(tx.totalBrandPayableINR)}
                              </td>
                              <td className="px-4 py-3 font-mono-nums text-[#FF0000] font-bold">
                                {formatINR(tx.platformCommissionINR + tx.managementFeeINR)}
                              </td>
                              <td className="px-4 py-3 font-mono-nums text-emerald-600 font-bold">
                                {formatINR(tx.creatorPayoutINR)}
                              </td>
                              <td className="px-4 py-3 space-x-1">
                                <StatusBadge status={tx.brandPaymentStatus} />
                                <StatusBadge status={tx.creatorPayoutStatus} />
                              </td>
                              <td className="px-4 py-3 text-right">
                                <div className="inline-flex gap-1.5">
                                  {tx.brandPaymentStatus === 'Pending' && (
                                    <Button
                                      size="sm"
                                      variant="outline"
                                      loading={busyKey === tx.transactionId}
                                      onClick={() =>
                                        void handleApproveTransaction(
                                          tx.transactionId,
                                          'Verified',
                                          'Approved'
                                        )
                                      }
                                    >
                                      Verify Payment
                                    </Button>
                                  )}
                                  {tx.creatorPayoutStatus !== 'Paid' && (
                                    <Button
                                      size="sm"
                                      loading={busyKey === tx.transactionId}
                                      onClick={() =>
                                        void handleApproveTransaction(
                                          tx.transactionId,
                                          'Verified',
                                          'Paid'
                                        )
                                      }
                                    >
                                      Mark Paid
                                    </Button>
                                  )}
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* Expenses & Subscriptions */}
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                  <div className="yt-surface rounded-2xl border p-5">
                    <h3 className="text-base font-bold text-neutral-900 dark:text-white">
                      Operational Expenses ({data.expenses.length})
                    </h3>
                    {data.expenses.length === 0 ? (
                      <p className="mt-3 text-xs text-neutral-500">No expenses logged.</p>
                    ) : (
                      <div className="mt-3 space-y-2">
                        {data.expenses.map((ex) => (
                          <div
                            key={ex.expenseId}
                            className="flex items-center justify-between rounded-xl border border-neutral-200 p-3 text-xs dark:border-neutral-800"
                          >
                            <div>
                              <p className="font-bold text-neutral-900 dark:text-white">
                                {ex.category}: {ex.description}
                              </p>
                              <p className="text-neutral-500">{formatDateIST(ex.date)}</p>
                            </div>
                            <span className="font-mono-nums font-bold text-rose-600">
                              -{formatINR(ex.amountINR)}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="yt-surface rounded-2xl border p-5">
                    <h3 className="text-base font-bold text-neutral-900 dark:text-white">
                      Business Subscriptions ({data.subscriptions.length})
                    </h3>
                    {data.subscriptions.length === 0 ? (
                      <p className="mt-3 text-xs text-neutral-500">No subscription requests yet.</p>
                    ) : (
                      <div className="mt-3 space-y-2">
                        {data.subscriptions.map((sub) => (
                          <div
                            key={sub.subscriptionId}
                            className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-neutral-200 p-3 text-xs dark:border-neutral-800"
                          >
                            <div>
                              <p className="font-bold text-neutral-900 dark:text-white">
                                {sub.businessName || sub.brandId} · {sub.planName}
                              </p>
                              <p className="font-mono-nums text-neutral-500">
                                {formatINR(sub.monthlyFeeINR)}/mo · Renews {formatDateIST(sub.renewalDate)}
                              </p>
                            </div>
                            <div className="flex items-center gap-2">
                              <StatusBadge status={sub.status} />
                              {sub.status !== 'Active' && (
                                <Button
                                  size="sm"
                                  loading={busyKey === sub.subscriptionId}
                                  onClick={() =>
                                    void handleManageSubscription(sub.subscriptionId, 'Active')
                                  }
                                >
                                  Activate
                                </Button>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* ---------------- CATALOG & SUPPORT TAB ---------------- */}
            {activeTab === 'catalog' && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-lg font-extrabold text-neutral-900 dark:text-white">
                    Dynamic Service Catalogue ({data.packages.length})
                  </h2>
                  <Button size="sm" onClick={handleOpenNewPackageModal} icon={<Plus className="h-4 w-4" />}>
                    Add Package
                  </Button>
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                  {data.packages.map((pkg) => (
                    <div key={pkg.packageId} className="yt-card-interactive flex flex-col justify-between rounded-2xl p-4">
                      <div>
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-[#FF0000]">{pkg.billingCycle}</span>
                          <span className="font-mono-nums text-sm font-extrabold">
                            {formatINR(pkg.basePriceINR)}
                          </span>
                        </div>
                        <h3 className="mt-2 text-sm font-extrabold text-neutral-900 dark:text-white">
                          {pkg.title}
                        </h3>
                        <p className="mt-1 text-xs text-neutral-500">{pkg.tagline}</p>
                      </div>
                      <div className="mt-4 flex justify-end">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleOpenEditPackageModal(pkg)}
                          icon={<Edit2 className="h-3 w-3" />}
                        >
                          Edit
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Support Tickets Queue */}
                <div className="yt-surface rounded-2xl border p-5">
                  <h3 className="flex items-center gap-2 text-base font-bold text-neutral-900 dark:text-white">
                    <LifeBuoy className="h-4 w-4 text-[#FF0000]" />
                    Customer &amp; Creator Support Tickets ({data.tickets.length})
                  </h3>
                  {data.tickets.length === 0 ? (
                    <p className="mt-3 text-xs text-neutral-500">No open support tickets.</p>
                  ) : (
                    <div className="mt-4 space-y-3">
                      {data.tickets.map((tk) => (
                        <div
                          key={tk.ticketId}
                          className="rounded-xl border border-neutral-200 p-4 dark:border-neutral-800"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-sm font-bold text-neutral-900 dark:text-white">
                              [{tk.role}] {tk.subject}
                            </span>
                            <StatusBadge status={tk.status} />
                          </div>
                          <p className="mt-1 text-xs text-neutral-600 dark:text-neutral-300">
                            {tk.message}
                          </p>
                          {tk.adminReply && (
                            <p className="mt-2 rounded-lg bg-neutral-50 p-2 text-xs text-emerald-700 dark:bg-[#212121] dark:text-emerald-300">
                              Reply: {tk.adminReply}
                            </p>
                          )}
                          {tk.status !== 'Resolved' && (
                            <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                              <input
                                type="text"
                                placeholder="Write admin resolution..."
                                value={ticketReplyMap[tk.ticketId] || ''}
                                onChange={(e) =>
                                  setTicketReplyMap((prev) => ({
                                    ...prev,
                                    [tk.ticketId]: e.target.value,
                                  }))
                                }
                                className="min-h-[38px] flex-1 rounded-xl border border-neutral-300 bg-white px-3 text-xs dark:border-neutral-700 dark:bg-[#121212]"
                              />
                              <Button
                                size="sm"
                                loading={busyKey === tk.ticketId}
                                onClick={() => void handleReplyTicket(tk.ticketId, 'Resolved')}
                              >
                                Resolve Ticket
                              </Button>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* ---------------- AUTOMATION & GEMINI AI TAB ---------------- */}
            {activeTab === 'automation' && (
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <div className="space-y-4 lg:col-span-7">
                  <div className="yt-surface rounded-2xl border p-6">
                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#FF0000]">
                      <Bot className="h-4 w-4" />
                      <span>Gemini Free-Tier Operations Assistant</span>
                    </div>
                    <h2 className="mt-1 text-lg font-extrabold text-neutral-900 dark:text-white">
                      Draft Local Retail Pitches &amp; Campaign Briefs
                    </h2>
                    <form onSubmit={(e) => void handleAskGemini(e)} className="mt-4 space-y-3">
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <Select
                          label="Assistant Mode"
                          value={aiMode}
                          onChange={(e) =>
                            setAiMode(
                              e.target.value as 'RETAIL_PITCH' | 'BRIEF_ENHANCER' | 'CREATOR_FIT'
                            )
                          }
                          options={[
                            { value: 'RETAIL_PITCH', label: '48h Retailer Pitch Drafter' },
                            { value: 'BRIEF_ENHANCER', label: 'Campaign Brief Structurer' },
                            { value: 'CREATOR_FIT', label: 'Creator Fit Rationale' },
                          ]}
                        />
                        <Select
                          label="Output Language"
                          value={aiLang}
                          onChange={(e) => setAiLang(e.target.value as LanguageCode)}
                          options={[
                            { value: 'en', label: 'English' },
                            { value: 'bn', label: 'বাংলা (Bengali)' },
                          ]}
                        />
                      </div>
                      <TextArea
                        label="Context (Business category, locality, offer)"
                        rows={3}
                        value={aiPromptInput}
                        onChange={(e) => setAiPromptInput(e.target.value)}
                      />
                      <Button type="submit" loading={busyKey === 'gemini'}>
                        Generate With Gemini
                      </Button>
                    </form>

                    {aiOutput && (
                      <div className="mt-4 rounded-xl border border-neutral-200 bg-neutral-50 p-4 text-xs leading-relaxed whitespace-pre-wrap dark:border-neutral-800 dark:bg-[#212121]">
                        {aiFallbackUsed && (
                          <p className="mb-2 font-bold text-amber-600">
                            Note: Used deterministic template fallback (Gemini API key unset or quota reached).
                          </p>
                        )}
                        {aiOutput}
                      </div>
                    )}
                  </div>
                </div>

                <div className="space-y-4 lg:col-span-5">
                  <div className="yt-surface rounded-2xl border p-6">
                    <h2 className="flex items-center gap-2 text-base font-bold text-neutral-900 dark:text-white">
                      <Activity className="h-4 w-4 text-[#FF0000]" />
                      Automation Centre &amp; Backups
                    </h2>
                    <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
                      Run scheduled daily follow-up/deadline sweeps or export a full Google Drive JSON backup manually.
                    </p>
                    <div className="mt-4 flex flex-col gap-2.5">
                      <Button
                        variant="secondary"
                        loading={busyKey === 'DAILY_SWEEP'}
                        onClick={() => void handleRunAutomation('DAILY_SWEEP')}
                      >
                        Run Daily Follow-up &amp; Renewal Sweep
                      </Button>
                      <Button
                        variant="outline"
                        loading={busyKey === 'WEEKLY_BACKUP'}
                        onClick={() => void handleRunAutomation('WEEKLY_BACKUP')}
                        icon={<Database className="h-4 w-4" />}
                      >
                        Trigger Full Sheets Backup to Drive
                      </Button>
                    </div>
                  </div>

                  <div className="yt-surface rounded-2xl border p-5">
                    <h3 className="text-sm font-bold text-neutral-900 dark:text-white">
                      Recent System &amp; Trigger Logs
                    </h3>
                    <div className="mt-3 max-h-60 space-y-2 overflow-y-auto text-xs">
                      {data.systemLogs.slice(0, 12).map((log) => (
                        <div
                          key={log.sysLogId}
                          className="rounded-lg border border-neutral-100 p-2.5 dark:border-neutral-800"
                        >
                          <div className="flex justify-between">
                            <span className="font-bold">{log.module}</span>
                            <StatusBadge status={log.severity} />
                          </div>
                          <p className="mt-1 text-neutral-600 dark:text-neutral-300">{log.message}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ---------------- AUDIT LOGS & DOCUMENT VAULT TAB ---------------- */}
            {activeTab === 'audit' && (
              <div className="space-y-6">
                <div className="yt-surface rounded-2xl border p-5">
                  <h2 className="flex items-center gap-2 text-base font-bold text-neutral-900 dark:text-white">
                    <FileText className="h-4 w-4 text-[#FF0000]" />
                    Deliverable &amp; Document Vault ({data.deliverables.length})
                  </h2>
                  <div className="mt-3 space-y-2 text-xs">
                    {data.deliverables.map((d) => {
                      const safeUrl = sanitizeSafeUrl(d.draftFileUrl || d.livePostUrl);
                      return (
                        <div
                          key={d.deliverableId}
                          className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-neutral-200 p-3 dark:border-neutral-800"
                        >
                          <span>
                            <strong className="font-mono-nums">{d.deliverableId}</strong> ({d.campaignId})
                          </span>
                          <div className="flex items-center gap-2">
                            <StatusBadge status={d.reviewStatus} />
                            {safeUrl && (
                              <a
                                href={safeUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="font-bold text-[#065FD4] dark:text-[#3EA6FF]"
                              >
                                Open Link
                              </a>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="yt-surface overflow-hidden rounded-2xl border">
                  <div className="border-b border-neutral-200 px-5 py-4 dark:border-neutral-800">
                    <h2 className="text-base font-bold text-neutral-900 dark:text-white">
                      Immutable Security &amp; Financial Audit Trail
                    </h2>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[680px] text-left text-xs">
                      <thead className="bg-neutral-50 font-bold uppercase text-neutral-500 dark:bg-[#212121] dark:text-neutral-400">
                        <tr>
                          <th className="px-4 py-3">Time</th>
                          <th className="px-4 py-3">Actor</th>
                          <th className="px-4 py-3">Action</th>
                          <th className="px-4 py-3">Entity</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800">
                        {data.auditLogs.slice(0, 30).map((log) => (
                          <tr key={log.logId}>
                            <td className="px-4 py-2.5 font-mono-nums text-neutral-500">
                              {formatDateTimeIST(log.timestamp)}
                            </td>
                            <td className="px-4 py-2.5 font-mono-nums">
                              {log.actorRole} ({log.actorUserId})
                            </td>
                            <td className="px-4 py-2.5 font-bold text-neutral-900 dark:text-white">
                              {log.action}
                            </td>
                            <td className="px-4 py-2.5 font-mono-nums">
                              {log.entityType}:{log.entityId}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}
          </div>
        )
      )}

      {/* ---------------- ADD LEAD MODAL ---------------- */}
      <Modal
        isOpen={leadModalOpen}
        onClose={() => setLeadModalOpen(false)}
        title="Add Local Retail Lead (48h Sprint)"
      >
        <form onSubmit={(e) => void handleCreateLead(e)} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Business Name"
              required
              value={leadBiz}
              onChange={(e) => setLeadBiz(e.target.value)}
            />
            <Input
              label="Contact Person"
              value={leadContact}
              onChange={(e) => setLeadContact(e.target.value)}
            />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Phone / WhatsApp"
              value={leadPhone}
              onChange={(e) => setLeadPhone(e.target.value)}
            />
            <Input
              label="Email"
              type="email"
              value={leadEmail}
              onChange={(e) => setLeadEmail(e.target.value)}
            />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Pincode"
              required
              maxLength={6}
              value={leadPincode}
              onChange={(e) => setLeadPincode(e.target.value)}
            />
            <Select
              label="Category"
              value={leadCategory}
              onChange={(e) => setLeadCategory(e.target.value)}
              options={APP_CONFIG.retailCategories
                .filter((c) => c !== 'All Categories')
                .map((c) => ({ value: c, label: c }))}
            />
          </div>
          <TextArea
            label="Pitch Notes"
            rows={2}
            value={leadNotes}
            onChange={(e) => setLeadNotes(e.target.value)}
          />
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setLeadModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={busyKey === 'create-lead'}>
              Save Lead
            </Button>
          </div>
        </form>
      </Modal>

      {/* ---------------- ADD EXPENSE MODAL ---------------- */}
      <Modal
        isOpen={expModalOpen}
        onClose={() => setExpModalOpen(false)}
        title="Log Operational Expense"
      >
        <form onSubmit={(e) => void handleAddExpense(e)} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Date"
              type="date"
              required
              value={expDate}
              onChange={(e) => setExpDate(e.target.value)}
            />
            <Input
              label="Category"
              required
              value={expCategory}
              onChange={(e) => setExpCategory(e.target.value)}
            />
          </div>
          <Input
            label="Description"
            required
            value={expDesc}
            onChange={(e) => setExpDesc(e.target.value)}
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Amount (INR)"
              type="number"
              min={1}
              required
              value={expAmount}
              onChange={(e) => setExpAmount(e.target.value)}
            />
            <Input
              label="Campaign ID (Optional)"
              value={expCampaignId}
              onChange={(e) => setExpCampaignId(e.target.value)}
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setExpModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={busyKey === 'add-expense'}>
              Save Expense
            </Button>
          </div>
        </form>
      </Modal>

      {/* ---------------- ADD / EDIT SERVICE PACKAGE MODAL ---------------- */}
      <Modal
        isOpen={pkgModalOpen}
        onClose={() => {
          setPkgModalOpen(false);
          setEditingPackageId(null);
        }}
        title={editingPackageId ? 'Edit Service Package' : 'Create Service Package'}
      >
        <form onSubmit={(e) => void handleSavePackage(e)} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Title"
              required
              value={pkgTitle}
              onChange={(e) => setPkgTitle(e.target.value)}
            />
            <Input
              label="URL Slug"
              required
              value={pkgSlug}
              onChange={(e) => setPkgSlug(e.target.value)}
              placeholder="festive-combo-sprint"
            />
          </div>
          <Input
            label="Tagline"
            required
            value={pkgTagline}
            onChange={(e) => setPkgTagline(e.target.value)}
          />
          <TextArea
            label="Description"
            rows={2}
            value={pkgDesc}
            onChange={(e) => setPkgDesc(e.target.value)}
          />
          <TextArea
            label="Scope Items (one per line)"
            rows={3}
            value={pkgScopeLines}
            onChange={(e) => setPkgScopeLines(e.target.value)}
          />
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <Input
              label="Base Price (INR)"
              type="number"
              value={pkgPrice}
              onChange={(e) => setPkgPrice(e.target.value)}
            />
            <Input
              label="Commission %"
              type="number"
              value={pkgComm}
              onChange={(e) => setPkgComm(e.target.value)}
            />
            <Input
              label="Mgmt Fee (INR)"
              type="number"
              value={pkgMgmt}
              onChange={(e) => setPkgMgmt(e.target.value)}
            />
            <Select
              label="Cycle"
              value={pkgCycle}
              onChange={(e) => setPkgCycle(e.target.value as 'One-Time' | 'Monthly')}
              options={[
                { value: 'One-Time', label: 'One-Time' },
                { value: 'Monthly', label: 'Monthly' },
              ]}
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button
              variant="outline"
              onClick={() => {
                setPkgModalOpen(false);
                setEditingPackageId(null);
              }}
            >
              Cancel
            </Button>
            <Button type="submit" loading={busyKey === 'save-pkg'}>
              {editingPackageId ? 'Update Package' : 'Save to Catalog'}
            </Button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
}
