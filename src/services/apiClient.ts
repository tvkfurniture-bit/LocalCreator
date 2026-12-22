import { APP_CONFIG } from '../config/appConfig';
import type {
  AdminDashboardPayload,
  ApiResponse,
  AuthSessionData,
  BrandDashboardPayload,
  CampaignMatchRecord,
  CampaignRecord,
  CreatorDashboardPayload,
  DeliverableRecord,
  ExpenseRecord,
  LanguageCode,
  LeadOutreachStage,
  LeadRecord,
  PublicNetworkStats,
  ServicePackageRecord,
  SupportTicketRecord,
  TransactionRecord,
  UserProfile,
  VerificationStatus,
} from '../types';

const SESSION_TOKEN_KEY = 'localcreator_session_token';
const REQUEST_TIMEOUT_MS = 25_000;

export function getStoredSessionToken(): string {
  try {
    return (
      sessionStorage.getItem(SESSION_TOKEN_KEY) ||
      sessionStorage.getItem('pinreach_session_token') ||
      ''
    );
  } catch {
    return '';
  }
}

export function setStoredSessionToken(token: string): void {
  try {
    sessionStorage.removeItem('pinreach_session_token');
    if (token) {
      sessionStorage.setItem(SESSION_TOKEN_KEY, token);
    } else {
      sessionStorage.removeItem(SESSION_TOKEN_KEY);
    }
  } catch {
    // Ignore storage errors in restricted contexts
  }
}

export function isBackendConfigured(): boolean {
  return Boolean(APP_CONFIG.gasApiUrl && APP_CONFIG.gasApiUrl.startsWith('https://'));
}

function buildDefaultPackages(): ServicePackageRecord[] {
  return APP_CONFIG.defaultServicePackages.map((pkg, idx) => ({
    packageId: pkg.packageId,
    slug: pkg.slug,
    title: pkg.title,
    tagline: pkg.tagline,
    description: pkg.description,
    scopeJson: JSON.stringify(pkg.scope),
    eligibility: pkg.eligibility,
    basePrice: pkg.basePrice,
    commissionPct: pkg.commissionPct,
    managementFee: pkg.managementFee,
    isSubscription: pkg.isSubscription,
    billingCycle: pkg.billingCycle,
    isActive: true,
    sortOrder: idx + 1,
  }));
}

async function callGasPost<T>(
  action: string,
  payload: Record<string, unknown> = {},
  includeSession = true
): Promise<ApiResponse<T>> {
  if (!isBackendConfigured()) {
    return {
      success: false,
      error: {
        code: 'BACKEND_NOT_CONFIGURED',
        message:
          'Google Apps Script Web App URL (VITE_GAS_API_URL) is not configured yet. Deploy gas/Code.gs and set VITE_GAS_API_URL to enable live database operations.',
      },
      meta: {
        timestamp: new Date().toISOString(),
        source: 'unconfigured',
      },
    };
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const body = JSON.stringify({
      action,
      sessionToken: includeSession ? getStoredSessionToken() : '',
      payload,
    });

    const response = await fetch(APP_CONFIG.gasApiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8',
      },
      body,
      redirect: 'follow',
      signal: controller.signal,
    });

    if (!response.ok) {
      return {
        success: false,
        error: {
          code: `HTTP_${response.status}`,
          message: `Backend returned HTTP status ${response.status}.`,
        },
        meta: { timestamp: new Date().toISOString(), source: 'gas' },
      };
    }

    const parsed = (await response.json()) as ApiResponse<T>;
    if (!parsed || typeof parsed.success !== 'boolean') {
      return {
        success: false,
        error: {
          code: 'INVALID_RESPONSE',
          message: 'Received malformed JSON response from Google Apps Script backend.',
        },
        meta: { timestamp: new Date().toISOString(), source: 'gas' },
      };
    }

    return parsed;
  } catch (err) {
    const isAbort = err instanceof Error && err.name === 'AbortError';
    return {
      success: false,
      error: {
        code: isAbort ? 'REQUEST_TIMEOUT' : 'NETWORK_ERROR',
        message: isAbort
          ? 'The Google Apps Script server took too long to respond. Please try again.'
          : err instanceof Error
            ? err.message
            : 'Unable to reach Google Apps Script backend.',
      },
      meta: { timestamp: new Date().toISOString(), source: 'gas' },
    };
  } finally {
    clearTimeout(timeoutId);
  }
}

export const apiClient = {
  // ---------------- PUBLIC ENDPOINTS ----------------
  async getPublicStats(): Promise<PublicNetworkStats> {
    if (!isBackendConfigured()) {
      return {
        backendConnected: false,
        verifiedCreatorsCount: 0,
        activePostalCodesCount: 0,
        activeCitiesCount: 0,
        completedCampaignsCount: 0,
        activeBrandsCount: 0,
        packages: buildDefaultPackages(),
        sampledCreators: [],
      };
    }

    const res = await callGasPost<PublicNetworkStats>('getPublicStats', {}, false);
    if (res.success && res.data) {
      return {
        ...res.data,
        backendConnected: true,
        packages: res.data.packages?.length ? res.data.packages : buildDefaultPackages(),
      };
    }

    return {
      backendConnected: false,
      verifiedCreatorsCount: 0,
      activePostalCodesCount: 0,
      activeCitiesCount: 0,
      completedCampaignsCount: 0,
      activeBrandsCount: 0,
      packages: buildDefaultPackages(),
      sampledCreators: [],
    };
  },

  submitLeadInquiry(input: {
    businessName: string;
    contactName: string;
    phone: string;
    email: string;
    postalCode: string;
    city: string;
    country: string;
    category: string;
    notes: string;
    source?: string;
  }): Promise<ApiResponse<{ leadId: string; message: string }>> {
    return callGasPost('submitLeadInquiry', input, false);
  },

  // ---------------- AUTHENTICATION ----------------
  login(input: { email: string; password: string }): Promise<ApiResponse<AuthSessionData>> {
    return callGasPost('login', input, false);
  },

  registerBrand(input: {
    fullName: string;
    email: string;
    phone: string;
    password: string;
    preferredLang: LanguageCode;
    businessName: string;
    category: string;
    postalCode: string;
    locality: string;
    city: string;
    country: string;
    regNo?: string;
    monthlyBudget: number;
    referralCodeUsed?: string;
  }): Promise<ApiResponse<AuthSessionData>> {
    return callGasPost('registerBrand', input, false);
  },

  registerCreator(input: {
    fullName: string;
    email: string;
    phone: string;
    password: string;
    preferredLang: LanguageCode;
    handlePrimary: string;
    platform: string;
    profileUrl: string;
    postalCode: string;
    locality: string;
    city: string;
    country: string;
    niche: string;
    followersCount: number;
    avgViews: number;
    engagementRatePct: number;
    localAudiencePct: number;
    baseRate: number;
    referralCodeUsed?: string;
  }): Promise<ApiResponse<AuthSessionData>> {
    return callGasPost('registerCreator', input, false);
  },

  getCurrentSession(): Promise<ApiResponse<AuthSessionData>> {
    return callGasPost('getCurrentSession', {}, true);
  },

  logout(): Promise<ApiResponse<{ loggedOut: boolean }>> {
    return callGasPost('logout', {}, true);
  },

  updateProfile(input: {
    fullName: string;
    phone: string;
    preferredLang: LanguageCode;
  }): Promise<ApiResponse<{ user: UserProfile }>> {
    return callGasPost('updateProfile', input, true);
  },

  changePassword(input: {
    currentPassword: string;
    newPassword: string;
  }): Promise<ApiResponse<{ updated: boolean }>> {
    return callGasPost('changePassword', input, true);
  },

  // ---------------- BRAND PORTAL ----------------
  getBrandDashboard(): Promise<ApiResponse<BrandDashboardPayload>> {
    return callGasPost('getBrandDashboard', {}, true);
  },

  createCampaign(input: {
    title: string;
    objective: string;
    targetPostalCode: string;
    targetCity: string;
    targetCountry: string;
    category: string;
    deliverableType: string;
    briefText: string;
    campaignBudget: number;
    dueDate: string;
  }): Promise<ApiResponse<{ campaign: CampaignRecord; matches: CampaignMatchRecord[] }>> {
    return callGasPost('createCampaign', input, true);
  },

  selectCreatorMatch(input: {
    campaignId: string;
    matchId: string;
  }): Promise<ApiResponse<{ campaign: CampaignRecord; match: CampaignMatchRecord }>> {
    return callGasPost('selectCreatorMatch', input, true);
  },

  reviewDeliverable(input: {
    deliverableId: string;
    decision: 'Approved' | 'Revision_Requested';
    reviewNotes: string;
  }): Promise<ApiResponse<{ deliverable: DeliverableRecord }>> {
    return callGasPost('reviewDeliverable', input, true);
  },

  submitBrandPaymentRef(input: {
    transactionId: string;
    paymentRef: string;
  }): Promise<ApiResponse<{ transaction: TransactionRecord }>> {
    return callGasPost('submitBrandPaymentRef', input, true);
  },

  requestSubscription(input: {
    planName: string;
    monthlyFee: number;
    includedCampaigns: number;
  }): Promise<ApiResponse<{ subscriptionId: string }>> {
    return callGasPost('requestSubscription', input, true);
  },

  // ---------------- CREATOR PORTAL ----------------
  getCreatorDashboard(): Promise<ApiResponse<CreatorDashboardPayload>> {
    return callGasPost('getCreatorDashboard', {}, true);
  },

  respondToInvite(input: {
    matchId: string;
    decision: 'Accepted' | 'Declined';
    quotedRate?: number;
  }): Promise<ApiResponse<{ match: CampaignMatchRecord }>> {
    return callGasPost('respondToInvite', input, true);
  },

  submitDeliverable(input: {
    campaignId: string;
    captionText: string;
    livePostUrl?: string;
    externalDraftUrl?: string;
    fileBase64?: string;
    fileName?: string;
    mimeType?: string;
    reportedViews: number;
    reportedLikes: number;
    reportedComments: number;
  }): Promise<ApiResponse<{ deliverable: DeliverableRecord }>> {
    return callGasPost('submitDeliverable', input, true);
  },

  updateCreatorMetrics(input: {
    postalCode: string;
    locality: string;
    city: string;
    country: string;
    followersCount: number;
    avgViews: number;
    engagementRatePct: number;
    localAudiencePct: number;
    baseRate: number;
  }): Promise<ApiResponse<{ updated: boolean }>> {
    return callGasPost('updateCreatorMetrics', input, true);
  },

  // ---------------- ADMIN COMMAND CENTRE ----------------
  getAdminDashboard(): Promise<ApiResponse<AdminDashboardPayload>> {
    return callGasPost('getAdminDashboard', {}, true);
  },

  verifyCreator(input: {
    creatorId: string;
    verificationStatus: VerificationStatus;
    qualityScore: number;
  }): Promise<ApiResponse<{ creatorId: string; verificationStatus: VerificationStatus }>> {
    return callGasPost('verifyCreator', input, true);
  },

  createLead(input: {
    businessName: string;
    contactName: string;
    phone: string;
    email: string;
    postalCode: string;
    city: string;
    country: string;
    category: string;
    notes: string;
  }): Promise<ApiResponse<{ lead: LeadRecord }>> {
    return callGasPost('createLead', input, true);
  },

  updateLeadStage(input: {
    leadId: string;
    outreachStage: LeadOutreachStage;
    notes?: string;
    nextFollowUpDate?: string;
  }): Promise<ApiResponse<{ lead: LeadRecord }>> {
    return callGasPost('updateLeadStage', input, true);
  },

  runMatchmaking(input: {
    campaignId: string;
  }): Promise<ApiResponse<{ matches: CampaignMatchRecord[] }>> {
    return callGasPost('runMatchmaking', input, true);
  },

  approveTransaction(input: {
    transactionId: string;
    brandPaymentStatus: 'Pending' | 'Verified';
    creatorPayoutStatus: 'Pending_Approval' | 'Approved' | 'Paid';
  }): Promise<ApiResponse<{ transaction: TransactionRecord }>> {
    return callGasPost('approveTransaction', input, true);
  },

  addExpense(input: {
    date: string;
    category: string;
    description: string;
    amount: number;
    campaignId?: string;
    receiptDriveUrl?: string;
  }): Promise<ApiResponse<{ expense: ExpenseRecord }>> {
    return callGasPost('addExpense', input, true);
  },

  manageSubscription(input: {
    subscriptionId: string;
    status: 'Requested' | 'Active' | 'Past_Due' | 'Cancelled';
  }): Promise<ApiResponse<{ updated: boolean }>> {
    return callGasPost('manageSubscription', input, true);
  },

  saveServicePackage(input: {
    packageId?: string;
    slug: string;
    title: string;
    tagline: string;
    description: string;
    scope: string[];
    eligibility: string;
    basePrice: number;
    commissionPct: number;
    managementFee: number;
    isSubscription: boolean;
    billingCycle: 'One-Time' | 'Monthly';
    isActive: boolean;
  }): Promise<ApiResponse<{ packageRecord: ServicePackageRecord }>> {
    return callGasPost('saveServicePackage', input, true);
  },

  replySupportTicket(input: {
    ticketId: string;
    status: 'Open' | 'In_Progress' | 'Resolved';
    adminReply: string;
  }): Promise<ApiResponse<{ ticket: SupportTicketRecord }>> {
    return callGasPost('replySupportTicket', input, true);
  },

  runAutomationTrigger(input: {
    automationType: 'DAILY_SWEEP' | 'WEEKLY_BACKUP';
  }): Promise<ApiResponse<{ summary: string }>> {
    return callGasPost('runAutomationTrigger', input, true);
  },

  askGeminiAssistant(input: {
    mode: 'RETAIL_PITCH' | 'BRIEF_ENHANCER' | 'CREATOR_FIT';
    promptContext: Record<string, unknown>;
    language: LanguageCode;
  }): Promise<ApiResponse<{ generatedText: string; usedFallback: boolean }>> {
    return callGasPost('askGeminiAssistant', input, true);
  },

  // ---------------- SHARED UTILITIES ----------------
  markNotificationRead(input: { notificationId: string }): Promise<ApiResponse<{ ok: boolean }>> {
    return callGasPost('markNotificationRead', input, true);
  },

  createSupportTicket(input: {
    subject: string;
    category: string;
    priority: 'Low' | 'Medium' | 'High';
    message: string;
  }): Promise<ApiResponse<{ ticket: SupportTicketRecord }>> {
    return callGasPost('createSupportTicket', input, true);
  },
};
