import { useCallback, useEffect, useMemo, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  Award,
  CheckCircle2,
  FileUp,
  Globe,
  Inbox,
  IndianRupee,
  LayoutDashboard,
  Share2,
  ShieldCheck,
  UploadCloud,
  UserCheck,
  Video,
} from 'lucide-react';
import { APP_CONFIG } from '../../config/appConfig';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { apiClient } from '../../services/apiClient';
import type { CreatorDashboardPayload } from '../../types';
import {
  formatCompactCount,
  formatCurrency,
  formatDateLocal,
  isValidPostalCode,
  sanitizeSafeUrl,
} from '../../utils/formatters';
import { DashboardLayout, type DashboardNavItem } from '../../components/layout/DashboardLayout';
import {
  Button,
  EmptyState,
  Input,
  Modal,
  ShareButtons,
  Skeleton,
  StatCard,
  StatusBadge,
  TextArea,
} from '../../components/ui/CommonUI';

interface CreatorDashboardPageProps {
  onNavigate: (path: string) => void;
}

export function CreatorDashboardPage({ onNavigate }: CreatorDashboardPageProps) {
  const { currency } = useAuth();
  const { showToast, confirmAction } = useToast();
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [data, setData] = useState<CreatorDashboardPayload | null>(null);
  const [busyId, setBusyId] = useState('');

  // Invite Quote Map
  const [quoteMap, setQuoteMap] = useState<Record<string, string>>({});

  // Deliverable Submission Modal State
  const [uploadCampaignId, setUploadCampaignId] = useState('');
  const [captionText, setCaptionText] = useState('');
  const [externalDraftUrl, setExternalDraftUrl] = useState('');
  const [livePostUrl, setLivePostUrl] = useState('');
  const [reportedViews, setReportedViews] = useState('0');
  const [reportedLikes, setReportedLikes] = useState('0');
  const [reportedComments, setReportedComments] = useState('0');
  const [fileBase64, setFileBase64] = useState('');
  const [fileName, setFileName] = useState('');
  const [mimeType, setMimeType] = useState('');
  const [uploading, setUploading] = useState(false);

  // Profile Metrics Update State
  const [editPostalCode, setEditPostalCode] = useState('');
  const [editLocality, setEditLocality] = useState('');
  const [editCity, setEditCity] = useState('');
  const [editCountry, setEditCountry] = useState('United States');
  const [editFollowers, setEditFollowers] = useState('');
  const [editAvgViews, setEditAvgViews] = useState('');
  const [editEngRate, setEditEngRate] = useState('');
  const [editLocalAud, setEditLocalAud] = useState('');
  const [editBaseRate, setEditBaseRate] = useState('');
  const [savingMetrics, setSavingMetrics] = useState(false);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    const res = await apiClient.getCreatorDashboard();
    if (res.success && res.data) {
      setData(res.data);
      const cr = res.data.creator;
      setEditPostalCode(cr.postalCode || '');
      setEditLocality(cr.locality || '');
      setEditCity(cr.city || '');
      setEditCountry(cr.country || 'United States');
      setEditFollowers(String(cr.followersCount || 0));
      setEditAvgViews(String(cr.avgViews || 0));
      setEditEngRate(String(cr.engagementRatePct || 0));
      setEditLocalAud(String(cr.localAudiencePct || 0));
      setEditBaseRate(String(cr.baseRate || 0));
    } else {
      setErrorMsg(res.error?.message || 'Unable to load Creator Studio.');
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  const pendingInvitesCount = useMemo(
    () => (data?.invites || []).filter((i) => i.inviteStatus === 'Suggested' || i.inviteStatus === 'Invited').length,
    [data]
  );

  const totalPaid = useMemo(
    () =>
      (data?.transactions || [])
        .filter((t) => t.creatorPayoutStatus === 'Paid')
        .reduce((sum, t) => sum + (t.creatorPayout || 0), 0),
    [data]
  );

  const pendingPayout = useMemo(
    () =>
      (data?.transactions || [])
        .filter((t) => t.creatorPayoutStatus !== 'Paid')
        .reduce((sum, t) => sum + (t.creatorPayout || 0), 0),
    [data]
  );

  const navItems: DashboardNavItem[] = [
    { id: 'overview', label: 'Creator Overview', icon: <LayoutDashboard className="h-4 w-4" /> },
    {
      id: 'invites',
      label: 'Campaign Invites',
      icon: <Inbox className="h-4 w-4" />,
      badgeCount: pendingInvitesCount,
    },
    { id: 'deliverables', label: 'Active & Uploads', icon: <Video className="h-4 w-4" /> },
    { id: 'earnings', label: 'Earnings Ledger', icon: <IndianRupee className="h-4 w-4" /> },
    { id: 'profile', label: 'Verification Profile', icon: <UserCheck className="h-4 w-4" /> },
    { id: 'referrals', label: 'Referrals', icon: <Share2 className="h-4 w-4" /> },
  ];

  const handleRespondInvite = async (matchId: string, decision: 'Accepted' | 'Declined') => {
    if (decision === 'Declined') {
      const ok = await confirmAction({
        title: 'Decline Campaign Invite?',
        message: 'Declining frees this slot for another local creator in your area.',
        confirmLabel: 'Decline Invite',
        destructive: true,
      });
      if (!ok) return;
    }

    const quoted = Number(quoteMap[matchId]);
    setBusyId(matchId);
    const res = await apiClient.respondToInvite({
      matchId,
      decision,
      quotedRate: Number.isFinite(quoted) && quoted > 0 ? Math.round(quoted) : undefined,
    });
    setBusyId('');

    if (res.success) {
      showToast(
        decision === 'Accepted' ? 'Invite accepted! Awaiting brand confirmation.' : 'Invite declined.',
        'success'
      );
      await loadDashboard();
    } else {
      showToast(res.error?.message || 'Unable to respond to invite.', 'error');
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) {
      setFileBase64('');
      setFileName('');
      setMimeType('');
      return;
    }

    if (file.size > APP_CONFIG.financials.maxDirectUploadBytes) {
      showToast(
        'File exceeds the 4 MB Google Apps Script direct upload limit. Please paste an unlisted Drive/YouTube/video link instead.',
        'warning'
      );
      e.target.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || '');
      const commaIdx = result.indexOf(',');
      setFileBase64(commaIdx >= 0 ? result.slice(commaIdx + 1) : result);
      setFileName(file.name);
      setMimeType(file.type || 'application/octet-stream');
    };
    reader.readAsDataURL(file);
  };

  const handleSubmitDeliverable = async (e: FormEvent) => {
    e.preventDefault();
    if (!uploadCampaignId) return;

    const safeExternal = externalDraftUrl.trim() ? sanitizeSafeUrl(externalDraftUrl) : '';
    const safeLive = livePostUrl.trim() ? sanitizeSafeUrl(livePostUrl) : '';

    if (externalDraftUrl.trim() && !safeExternal) {
      showToast('External draft URL must start with https:// or http://', 'error');
      return;
    }
    if (livePostUrl.trim() && !safeLive) {
      showToast('Live post URL must start with https:// or http://', 'error');
      return;
    }
    if (!fileBase64 && !safeExternal && !safeLive) {
      showToast('Upload a draft file (<= 4 MB) or provide a draft/live post link.', 'error');
      return;
    }

    setUploading(true);
    const res = await apiClient.submitDeliverable({
      campaignId: uploadCampaignId,
      captionText: captionText.trim(),
      externalDraftUrl: safeExternal,
      livePostUrl: safeLive,
      fileBase64: fileBase64 || undefined,
      fileName: fileName || undefined,
      mimeType: mimeType || undefined,
      reportedViews: Math.max(0, Number(reportedViews) || 0),
      reportedLikes: Math.max(0, Number(reportedLikes) || 0),
      reportedComments: Math.max(0, Number(reportedComments) || 0),
    });
    setUploading(false);

    if (res.success) {
      showToast('Deliverable saved to Google Drive & submitted for Brand review!', 'success');
      setUploadCampaignId('');
      setCaptionText('');
      setExternalDraftUrl('');
      setLivePostUrl('');
      setFileBase64('');
      setFileName('');
      await loadDashboard();
    } else {
      showToast(res.error?.message || 'Deliverable submission failed.', 'error');
    }
  };

  const handleSaveMetrics = async (e: FormEvent) => {
    e.preventDefault();
    if (!isValidPostalCode(editPostalCode)) {
      showToast('Enter a valid postal or ZIP code.', 'error');
      return;
    }

    setSavingMetrics(true);
    const res = await apiClient.updateCreatorMetrics({
      postalCode: editPostalCode.trim(),
      locality: editLocality.trim(),
      city: editCity.trim(),
      country: editCountry.trim(),
      followersCount: Math.max(0, Number(editFollowers) || 0),
      avgViews: Math.max(0, Number(editAvgViews) || 0),
      engagementRatePct: Math.max(0, Number(editEngRate) || 0),
      localAudiencePct: Math.min(100, Math.max(0, Number(editLocalAud) || 0)),
      baseRate: Math.max(0, Number(editBaseRate) || 0),
    });
    setSavingMetrics(false);

    if (res.success) {
      showToast('Creator profile metrics updated.', 'success');
      await loadDashboard();
    } else {
      showToast(res.error?.message || 'Failed to update metrics.', 'error');
    }
  };

  const handleMarkNotification = async (notificationId: string) => {
    await apiClient.markNotificationRead({ notificationId });
    await loadDashboard();
  };

  const shareOrigin = typeof window !== 'undefined' ? window.location.origin : 'https://localcreator.app';
  const creatorReferralUrl = `${shareOrigin}/#/register/creator?ref=${data?.creator?.referralCode || ''}`;

  return (
    <DashboardLayout
      title={data?.creator?.handlePrimary || 'Creator Studio'}
      subtitle={
        data?.creator
          ? `${data.creator.platform} · Postal ${data.creator.postalCode} (${data.creator.city}, ${data.creator.country})`
          : 'Manage local brand invites, Drive deliverables & payouts'
      }
      navItems={navItems}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      onNavigate={onNavigate}
      notifications={data?.notifications || []}
      onMarkNotificationRead={(id) => void handleMarkNotification(id)}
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
          icon={<Video className="h-6 w-6 text-[#FF0000]" />}
          title="Could Not Load Creator Studio"
          description={errorMsg}
          action={
            <Button size="sm" onClick={() => void loadDashboard()}>
              Retry Sync
            </Button>
          }
        />
      ) : (
        data && (
          <div className="space-y-6">
            {/* Verification Status Banner */}
            {data.creator.verificationStatus !== 'Verified' && (
              <div className="flex flex-col justify-between gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 sm:flex-row sm:items-center dark:border-amber-800/60 dark:bg-amber-950/30">
                <div className="flex items-start gap-3">
                  <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" />
                  <div>
                    <p className="text-sm font-bold text-amber-900 dark:text-amber-200">
                      Verification Status: {data.creator.verificationStatus}
                    </p>
                    <p className="text-xs text-amber-800 dark:text-amber-300">
                      Our operations team verifies your postal presence and local audience density before enabling campaign invites.
                    </p>
                  </div>
                </div>
                <Button size="sm" variant="outline" onClick={() => setActiveTab('profile')}>
                  Review Metrics
                </Button>
              </div>
            )}

            {/* ---------------- OVERVIEW TAB ---------------- */}
            {activeTab === 'overview' && (
              <>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <StatCard
                    label="Quality Score"
                    value={`${data.creator.qualityScore}/100`}
                    subtext={`Status: ${data.creator.verificationStatus}`}
                    icon={<Award className="h-5 w-5 text-[#065FD4] dark:text-[#3EA6FF]" />}
                  />
                  <StatCard
                    label="Pending Invites"
                    value={pendingInvitesCount}
                    subtext="Local campaigns awaiting response"
                    icon={<Inbox className="h-5 w-5 text-[#FF0000]" />}
                    accentRed
                  />
                  <StatCard
                    label="Active Campaigns"
                    value={data.activeCampaigns.length}
                    subtext={`${data.creator.completedCampaigns} completed`}
                    icon={<Video className="h-5 w-5 text-amber-500" />}
                  />
                  <StatCard
                    label={`Earned (${currency})`}
                    value={formatCurrency(totalPaid, currency)}
                    subtext={`Pending payout: ${formatCurrency(pendingPayout, currency)}`}
                    icon={<Globe className="h-5 w-5 text-emerald-500" />}
                  />
                </div>

                <div className="yt-surface rounded-2xl border p-5">
                  <h2 className="text-base font-bold text-neutral-900 dark:text-white">
                    Channel Snapshot
                  </h2>
                  <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
                    <div>
                      <p className="text-xs text-neutral-500">Followers</p>
                      <p className="font-mono-nums text-lg font-extrabold">
                        {formatCompactCount(data.creator.followersCount)}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-neutral-500">Avg Views</p>
                      <p className="font-mono-nums text-lg font-extrabold">
                        {formatCompactCount(data.creator.avgViews)}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-neutral-500">Engagement Rate</p>
                      <p className="font-mono-nums text-lg font-extrabold text-emerald-600 dark:text-emerald-400">
                        {data.creator.engagementRatePct}%
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-neutral-500">Local Audience</p>
                      <p className="font-mono-nums text-lg font-extrabold">
                        {data.creator.localAudiencePct}%
                      </p>
                    </div>
                  </div>
                </div>
              </>
            )}

            {/* ---------------- INVITES TAB ---------------- */}
            {activeTab === 'invites' && (
              <div className="space-y-4">
                {data.invites.length === 0 ? (
                  <EmptyState
                    icon={<Inbox className="h-6 w-6 text-neutral-400" />}
                    title="No Campaign Invitations Yet"
                    description="When a local business in your postal code or city launches a brief matching your niche, it will appear here."
                  />
                ) : (
                  data.invites.map((inv) => (
                    <div key={inv.matchId} className="yt-card-interactive rounded-2xl p-5">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <span className="font-mono-nums text-xs font-semibold text-neutral-500">
                            {inv.campaignId} · Fit Score {inv.matchScore}/100
                          </span>
                          <h3 className="mt-1 text-base font-extrabold text-neutral-900 dark:text-white">
                            {inv.campaign?.title || `Campaign ${inv.campaignId}`}
                          </h3>
                          {inv.campaign && (
                            <p className="mt-1 text-xs text-neutral-600 dark:text-neutral-400">
                              {inv.campaign.targetPostalCode}, {inv.campaign.targetCity} · {inv.campaign.deliverableType} · Due{' '}
                              {formatDateLocal(inv.campaign.dueDate)}
                            </p>
                          )}
                        </div>
                        <StatusBadge status={inv.inviteStatus} />
                      </div>

                      {inv.campaign?.briefText && (
                        <p className="mt-3 rounded-xl bg-neutral-50 p-3 text-xs text-neutral-700 dark:bg-[#212121] dark:text-neutral-300">
                          {inv.campaign.briefText}
                        </p>
                      )}

                      {(inv.inviteStatus === 'Suggested' || inv.inviteStatus === 'Invited') && (
                        <div className="mt-4 flex flex-col gap-3 border-t border-neutral-100 pt-4 sm:flex-row sm:items-center sm:justify-between dark:border-neutral-800">
                          <div className="flex items-center gap-2">
                            <label
                              htmlFor={`quote-${inv.matchId}`}
                              className="text-xs font-semibold text-neutral-600 dark:text-neutral-400"
                            >
                              Your Quote ({currency}):
                            </label>
                            <input
                              id={`quote-${inv.matchId}`}
                              type="number"
                              min={10}
                              placeholder={String(data.creator.baseRate)}
                              value={quoteMap[inv.matchId] ?? String(inv.quotedRate || data.creator.baseRate)}
                              onChange={(e) =>
                                setQuoteMap((prev) => ({ ...prev, [inv.matchId]: e.target.value }))
                              }
                              className="min-h-[38px] w-28 rounded-xl border border-neutral-300 bg-white px-3 font-mono-nums text-xs dark:border-neutral-700 dark:bg-[#121212]"
                            />
                          </div>
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              loading={busyId === inv.matchId}
                              onClick={() => void handleRespondInvite(inv.matchId, 'Accepted')}
                              icon={<CheckCircle2 className="h-3.5 w-3.5" />}
                            >
                              Accept Brief
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              loading={busyId === inv.matchId}
                              onClick={() => void handleRespondInvite(inv.matchId, 'Declined')}
                            >
                              Decline
                            </Button>
                          </div>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            )}

            {/* ---------------- DELIVERABLES & DRIVE UPLOADS TAB ---------------- */}
            {activeTab === 'deliverables' && (
              <div className="space-y-6">
                {data.activeCampaigns.length === 0 ? (
                  <EmptyState
                    icon={<UploadCloud className="h-6 w-6 text-neutral-400" />}
                    title="No Active Assigned Campaigns"
                    description="Once a brand confirms your accepted match, you can upload Drive drafts and post metrics here."
                  />
                ) : (
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {data.activeCampaigns.map((c) => (
                      <div key={c.campaignId} className="yt-card-interactive rounded-2xl p-5">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <span className="font-mono-nums text-xs text-neutral-500">
                              {c.campaignId} · {c.targetPostalCode}, {c.targetCity}
                            </span>
                            <h3 className="mt-1 text-base font-extrabold text-neutral-900 dark:text-white">
                              {c.title}
                            </h3>
                          </div>
                          <StatusBadge status={c.status} />
                        </div>
                        <p className="mt-2 text-xs text-neutral-600 dark:text-neutral-400">
                          {c.deliverableType} · Due {formatDateLocal(c.dueDate)}
                        </p>
                        <div className="mt-4">
                          <Button
                            size="sm"
                            icon={<FileUp className="h-4 w-4" />}
                            onClick={() => setUploadCampaignId(c.campaignId)}
                          >
                            Submit Draft / Live Post
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {data.deliverables.length > 0 && (
                  <div className="yt-surface rounded-2xl border p-5">
                    <h2 className="text-base font-bold text-neutral-900 dark:text-white">
                      Submission History
                    </h2>
                    <div className="mt-3 space-y-3">
                      {data.deliverables.map((d) => {
                        const safeDraft = sanitizeSafeUrl(d.draftFileUrl);
                        return (
                          <div
                            key={d.deliverableId}
                            className="flex flex-col justify-between gap-2 rounded-xl border border-neutral-200 p-4 sm:flex-row sm:items-center dark:border-neutral-800"
                          >
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="font-mono-nums text-xs font-bold">{d.campaignId}</span>
                                <StatusBadge status={d.reviewStatus} />
                              </div>
                              <p className="mt-1 text-xs text-neutral-600 dark:text-neutral-300">
                                {d.reviewNotes || d.captionText}
                              </p>
                            </div>
                            {safeDraft && (
                              <a
                                href={safeDraft}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-xs font-bold text-[#065FD4] dark:text-[#3EA6FF]"
                              >
                                View Drive File
                              </a>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* ---------------- EARNINGS LEDGER TAB ---------------- */}
            {activeTab === 'earnings' && (
              <div className="yt-surface overflow-hidden rounded-2xl border">
                <div className="border-b border-neutral-200 px-5 py-4 dark:border-neutral-800">
                  <h2 className="text-base font-bold text-neutral-900 dark:text-white">
                    Deterministic Creator Payout Ledger ({currency})
                  </h2>
                </div>
                {data.transactions.length === 0 ? (
                  <p className="p-6 text-sm text-neutral-500">No payouts recorded yet.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[600px] text-left text-sm">
                      <thead className="bg-neutral-50 text-xs font-bold uppercase text-neutral-500 dark:bg-[#212121] dark:text-neutral-400">
                        <tr>
                          <th className="px-5 py-3">Transaction</th>
                          <th className="px-5 py-3">Campaign</th>
                          <th className="px-5 py-3">Gross</th>
                          <th className="px-5 py-3">Net Payout</th>
                          <th className="px-5 py-3">Payout Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800">
                        {data.transactions.map((tx) => (
                          <tr key={tx.transactionId}>
                            <td className="px-5 py-3.5 font-mono-nums text-xs">{tx.transactionId}</td>
                            <td className="px-5 py-3.5 font-mono-nums text-xs">{tx.campaignId}</td>
                            <td className="px-5 py-3.5 font-mono-nums">{formatCurrency(tx.grossBudget, currency)}</td>
                            <td className="px-5 py-3.5 font-mono-nums font-bold text-emerald-600 dark:text-emerald-400">
                              {formatCurrency(tx.creatorPayout, currency)}
                            </td>
                            <td className="px-5 py-3.5">
                              <StatusBadge status={tx.creatorPayoutStatus} />
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* ---------------- PROFILE METRICS TAB ---------------- */}
            {activeTab === 'profile' && (
              <div className="yt-surface rounded-2xl border p-6">
                <h2 className="text-lg font-extrabold text-neutral-900 dark:text-white">
                  Update Postal &amp; Channel Metrics
                </h2>
                <form onSubmit={(e) => void handleSaveMetrics(e)} className="mt-5 space-y-4">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <Input
                      label="Postal / ZIP Code"
                      required
                      value={editPostalCode}
                      onChange={(e) => setEditPostalCode(e.target.value)}
                    />
                    <Input
                      label="City"
                      required
                      value={editCity}
                      onChange={(e) => setEditCity(e.target.value)}
                    />
                    <Input
                      label="Country"
                      required
                      value={editCountry}
                      onChange={(e) => setEditCountry(e.target.value)}
                    />
                  </div>
                  <Input
                    label="Neighborhood / Locality"
                    value={editLocality}
                    onChange={(e) => setEditLocality(e.target.value)}
                  />
                  <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                    <Input
                      label="Followers"
                      type="number"
                      min={0}
                      value={editFollowers}
                      onChange={(e) => setEditFollowers(e.target.value)}
                    />
                    <Input
                      label="Avg Views"
                      type="number"
                      min={0}
                      value={editAvgViews}
                      onChange={(e) => setEditAvgViews(e.target.value)}
                    />
                    <Input
                      label="Eng. Rate (%)"
                      type="number"
                      step="0.1"
                      min={0}
                      value={editEngRate}
                      onChange={(e) => setEditEngRate(e.target.value)}
                    />
                    <Input
                      label="Local Aud. (%)"
                      type="number"
                      min={0}
                      max={100}
                      value={editLocalAud}
                      onChange={(e) => setEditLocalAud(e.target.value)}
                    />
                  </div>
                  <Input
                    label={`Base Rate per Video (${currency})`}
                    type="number"
                    min={0}
                    value={editBaseRate}
                    onChange={(e) => setEditBaseRate(e.target.value)}
                  />
                  <Button type="submit" loading={savingMetrics}>
                    Save Profile Metrics
                  </Button>
                </form>
              </div>
            )}

            {/* ---------------- REFERRALS TAB ---------------- */}
            {activeTab === 'referrals' && (
              <div className="yt-surface rounded-2xl border p-6">
                <h2 className="text-lg font-extrabold text-neutral-900 dark:text-white">
                  Refer Fellow Local Creators
                </h2>
                <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
                  Help grow your neighborhood creator community. Earn {formatCurrency(APP_CONFIG.financials.referralRewardAmount, currency)} referral credit when an invited creator completes their first verified campaign.
                </p>
                <div className="mt-4 rounded-xl bg-neutral-50 p-4 dark:bg-[#212121]">
                  <p className="font-mono-nums break-all text-xs font-bold text-neutral-900 dark:text-white">
                    {creatorReferralUrl}
                  </p>
                </div>
                <div className="mt-4">
                  <ShareButtons
                    shareText={`Join ${APP_CONFIG.brandName} as a local micro-influencer and get paid for brand deals in your city!`}
                    shareUrl={creatorReferralUrl}
                  />
                </div>
              </div>
            )}
          </div>
        )
      )}

      {/* ---------------- DELIVERABLE UPLOAD MODAL ---------------- */}
      <Modal
        isOpen={Boolean(uploadCampaignId)}
        onClose={() => setUploadCampaignId('')}
        title={`Submit Deliverable (${uploadCampaignId})`}
      >
        <form onSubmit={(e) => void handleSubmitDeliverable(e)} className="space-y-4">
          <TextArea
            label="Post Caption & Location Tagging Notes"
            required
            rows={2}
            value={captionText}
            onChange={(e) => setCaptionText(e.target.value)}
            placeholder="Caption draft, relevant tags, and store location pin..."
          />

          <div className="rounded-xl border border-dashed border-neutral-300 p-4 dark:border-neutral-700">
            <label
              htmlFor="draft-file-upload"
              className="block text-xs font-bold text-neutral-800 dark:text-neutral-200"
            >
              Upload Draft Preview to Google Drive (Max 4 MB)
            </label>
            <input
              id="draft-file-upload"
              type="file"
              accept="video/*,image/*,.pdf"
              onChange={handleFileChange}
              className="mt-2 block w-full text-xs text-neutral-600 file:mr-3 file:rounded-full file:border-0 file:bg-[#FF0000] file:px-4 file:py-2 file:text-xs file:font-bold file:text-white"
            />
            {fileName && (
              <p className="mt-1.5 text-xs font-semibold text-emerald-600">Selected: {fileName}</p>
            )}
          </div>

          <Input
            label="Or Paste Unlisted Google Drive / Video Link (Recommended for > 4 MB HD Video)"
            type="url"
            value={externalDraftUrl}
            onChange={(e) => setExternalDraftUrl(e.target.value)}
            placeholder="https://drive.google.com/file/d/..."
          />

          <Input
            label="Live Published Reel / Short URL (Once Approved)"
            type="url"
            value={livePostUrl}
            onChange={(e) => setLivePostUrl(e.target.value)}
            placeholder="https://youtube.com/shorts/..."
          />

          <div className="grid grid-cols-3 gap-3">
            <Input
              label="Views"
              type="number"
              min={0}
              value={reportedViews}
              onChange={(e) => setReportedViews(e.target.value)}
            />
            <Input
              label="Likes"
              type="number"
              min={0}
              value={reportedLikes}
              onChange={(e) => setReportedLikes(e.target.value)}
            />
            <Input
              label="Comments"
              type="number"
              min={0}
              value={reportedComments}
              onChange={(e) => setReportedComments(e.target.value)}
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setUploadCampaignId('')}>
              Cancel
            </Button>
            <Button type="submit" loading={uploading}>
              Submit Deliverable
            </Button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
}
