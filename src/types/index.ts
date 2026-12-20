export type UserRole = 'Brand' | 'Creator' | 'Admin';
export type UserStatus = 'Active' | 'Suspended' | 'Pending';
export type LanguageCode = 'en' | 'bn';
export type ThemeMode = 'light' | 'dark';

export type VerificationStatus = 'Pending' | 'Verified' | 'Rejected';
export type LeadOutreachStage =
  | 'New'
  | 'Contacted'
  | 'Pitch_Sent'
  | 'Meeting_Booked'
  | 'Converted'
  | 'Lost';

export type CampaignStatus =
  | 'Draft'
  | 'Brief_Submitted'
  | 'Creators_Matched'
  | 'Brand_Approved'
  | 'In_Production'
  | 'Content_Submitted'
  | 'Revision_Requested'
  | 'Content_Approved'
  | 'Published'
  | 'Completed_Settled'
  | 'Cancelled';

export type MatchInviteStatus = 'Suggested' | 'Invited' | 'Accepted' | 'Declined' | 'Selected';
export type DeliverableReviewStatus = 'Pending' | 'Revision_Requested' | 'Approved' | 'Published';
export type BrandPaymentStatus = 'Pending' | 'Verified';
export type CreatorPayoutStatus = 'Pending_Approval' | 'Approved' | 'Paid';
export type SubscriptionStatus = 'Requested' | 'Active' | 'Past_Due' | 'Cancelled';
export type TicketStatus = 'Open' | 'In_Progress' | 'Resolved';

export interface UserProfile {
  userId: string;
  email: string;
  role: UserRole;
  fullName: string;
  phone: string;
  status: UserStatus;
  preferredLang: LanguageCode;
  createdAt: string;
  lastLoginAt: string;
}

export interface BrandProfile {
  brandId: string;
  userId: string;
  businessName: string;
  category: string;
  pincode: string;
  locality: string;
  city: string;
  state: string;
  gstOrRegNo: string;
  monthlyBudgetINR: number;
  subscriptionPlan: string;
  referralCodeUsed: string;
  referralCode: string;
  createdAt: string;
}

export interface CreatorProfile {
  creatorId: string;
  userId: string;
  fullName?: string;
  handlePrimary: string;
  platform: string;
  profileUrl: string;
  pincode: string;
  locality: string;
  city: string;
  niche: string;
  followersCount: number;
  avgViews: number;
  engagementRatePct: number;
  localAudiencePct: number;
  baseRateINR: number;
  qualityScore: number;
  verificationStatus: VerificationStatus;
  completedCampaigns: number;
  referralCode: string;
  verifiedBy: string;
  verifiedAt: string;
}

export interface LeadRecord {
  leadId: string;
  businessName: string;
  contactName: string;
  phone: string;
  email: string;
  pincode: string;
  category: string;
  source: string;
  outreachStage: LeadOutreachStage;
  nextFollowUpDate: string;
  notes: string;
  assignedAdmin: string;
  createdAt: string;
}

export interface CampaignRecord {
  campaignId: string;
  brandId: string;
  businessName?: string;
  title: string;
  objective: string;
  targetPincode: string;
  category: string;
  deliverableType: string;
  briefText: string;
  campaignBudgetINR: number;
  commissionPct: number;
  managementFeeINR: number;
  assignedCreatorId: string;
  assignedCreatorHandle?: string;
  status: CampaignStatus;
  dueDate: string;
  calendarEventId: string;
  createdAt: string;
  updatedAt: string;
}

export interface CampaignMatchRecord {
  matchId: string;
  campaignId: string;
  creatorId: string;
  creatorHandle?: string;
  creatorPlatform?: string;
  creatorPincode?: string;
  followersCount?: number;
  engagementRatePct?: number;
  matchScore: number;
  aiRationale: string;
  inviteStatus: MatchInviteStatus;
  quotedRateINR: number;
  updatedAt: string;
}

export interface DeliverableRecord {
  deliverableId: string;
  campaignId: string;
  creatorId: string;
  draftFileUrl: string;
  driveFileId: string;
  captionText: string;
  livePostUrl: string;
  reportedViews: number;
  reportedLikes: number;
  reportedComments: number;
  reviewStatus: DeliverableReviewStatus;
  reviewNotes: string;
  submittedAt: string;
  approvedAt: string;
}

export interface TransactionRecord {
  transactionId: string;
  campaignId: string;
  brandId: string;
  creatorId: string;
  grossBudgetINR: number;
  commissionPct: number;
  platformCommissionINR: number;
  managementFeeINR: number;
  creatorPayoutINR: number;
  totalBrandPayableINR: number;
  paymentRef: string;
  brandPaymentStatus: BrandPaymentStatus;
  creatorPayoutStatus: CreatorPayoutStatus;
  approvedBy: string;
  createdAt: string;
  settledAt: string;
}

export interface ExpenseRecord {
  expenseId: string;
  date: string;
  category: string;
  description: string;
  amountINR: number;
  campaignId: string;
  approvedBy: string;
  receiptDriveUrl: string;
  createdAt: string;
}

export interface SubscriptionRecord {
  subscriptionId: string;
  brandId: string;
  businessName?: string;
  planName: string;
  monthlyFeeINR: number;
  includedCampaigns: number;
  usedCampaigns: number;
  status: SubscriptionStatus;
  startDate: string;
  renewalDate: string;
  approvedBy: string;
}

export interface ReferralRecord {
  referralId: string;
  referrerUserId: string;
  referralCode: string;
  referredUserId: string;
  referredRole: UserRole;
  status: 'Registered' | 'Qualified_Campaign' | 'Reward_Approved';
  rewardINR: number;
  createdAt: string;
}

export interface ServicePackageRecord {
  packageId: string;
  slug: string;
  title: string;
  tagline: string;
  description: string;
  scopeJson: string;
  eligibility: string;
  basePriceINR: number;
  commissionPct: number;
  managementFeeINR: number;
  isSubscription: boolean;
  billingCycle: 'One-Time' | 'Monthly';
  isActive: boolean;
  sortOrder: number;
}

export interface SupportTicketRecord {
  ticketId: string;
  userId: string;
  role: UserRole;
  subject: string;
  category: string;
  priority: 'Low' | 'Medium' | 'High';
  message: string;
  status: TicketStatus;
  adminReply: string;
  updatedAt: string;
  createdAt: string;
}

export interface NotificationRecord {
  notificationId: string;
  userId: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'alert';
  isRead: boolean;
  emailSent: boolean;
  createdAt: string;
}

export interface AuditLogRecord {
  logId: string;
  timestamp: string;
  actorUserId: string;
  actorRole: string;
  action: string;
  entityType: string;
  entityId: string;
  detailsJson: string;
}

export interface SystemLogRecord {
  sysLogId: string;
  timestamp: string;
  module: string;
  severity: 'INFO' | 'WARN' | 'ERROR';
  message: string;
  metadataJson: string;
}

export interface DeterministicFinancialBreakdown {
  grossBudgetINR: number;
  commissionPct: number;
  platformCommissionINR: number;
  managementFeeINR: number;
  creatorPayoutINR: number;
  totalBrandPayableINR: number;
  platformTotalRevenueINR: number;
}

export interface PublicNetworkStats {
  backendConnected: boolean;
  verifiedCreatorsCount: number;
  activePincodesCount: number;
  pilot700084CreatorsCount: number;
  completedCampaignsCount: number;
  activeBrandsCount: number;
  packages: ServicePackageRecord[];
  sampledCreators: Array<{
    creatorId: string;
    handlePrimary: string;
    platform: string;
    pincode: string;
    locality: string;
    niche: string;
    followersCount: number;
    engagementRatePct: number;
    qualityScore: number;
  }>;
}

export interface AuthSessionData {
  sessionToken: string;
  expiresAt: string;
  user: UserProfile;
  brandProfile?: BrandProfile | null;
  creatorProfile?: CreatorProfile | null;
}

export interface ApiErrorDetail {
  code: string;
  message: string;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: ApiErrorDetail;
  meta?: {
    timestamp: string;
    source?: 'gas' | 'unconfigured';
  };
}

export interface BrandDashboardPayload {
  brand: BrandProfile;
  campaigns: CampaignRecord[];
  matches: CampaignMatchRecord[];
  deliverables: DeliverableRecord[];
  transactions: TransactionRecord[];
  subscriptions: SubscriptionRecord[];
  verifiedCreatorsPool: CreatorProfile[];
  referrals: ReferralRecord[];
  notifications: NotificationRecord[];
}

export interface CreatorDashboardPayload {
  creator: CreatorProfile;
  invites: Array<CampaignMatchRecord & { campaign?: CampaignRecord }>;
  activeCampaigns: CampaignRecord[];
  deliverables: DeliverableRecord[];
  transactions: TransactionRecord[];
  referrals: ReferralRecord[];
  notifications: NotificationRecord[];
}

export interface AdminDashboardPayload {
  kpis: {
    totalBrands: number;
    totalCreators: number;
    verifiedCreators: number;
    pilot700084Creators: number;
    pilot700084Leads: number;
    activeCampaigns: number;
    completedCampaigns: number;
    grossPlatformRevenueINR: number;
    totalExpensesINR: number;
    netProfitINR: number;
    pendingApprovalsCount: number;
  };
  leads: LeadRecord[];
  creators: CreatorProfile[];
  brands: BrandProfile[];
  campaigns: CampaignRecord[];
  matches: CampaignMatchRecord[];
  deliverables: DeliverableRecord[];
  transactions: TransactionRecord[];
  expenses: ExpenseRecord[];
  subscriptions: SubscriptionRecord[];
  packages: ServicePackageRecord[];
  tickets: SupportTicketRecord[];
  auditLogs: AuditLogRecord[];
  systemLogs: SystemLogRecord[];
  notifications: NotificationRecord[];
}
