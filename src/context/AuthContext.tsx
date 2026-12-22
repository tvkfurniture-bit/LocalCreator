import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { APP_CONFIG } from '../config/appConfig';
import {
  apiClient,
  getStoredSessionToken,
  setStoredSessionToken,
} from '../services/apiClient';
import type {
  ApiResponse,
  AuthSessionData,
  BrandProfile,
  CreatorProfile,
  CurrencyCode,
  LanguageCode,
  ThemeMode,
  UserProfile,
} from '../types';

const LANG_STORAGE_KEY = 'localcreator_lang';
const THEME_STORAGE_KEY = 'localcreator_theme';
const CURRENCY_STORAGE_KEY = 'localcreator_currency';

interface AuthContextValue {
  user: UserProfile | null;
  brandProfile: BrandProfile | null;
  creatorProfile: CreatorProfile | null;
  isAuthenticated: boolean;
  isInitializing: boolean;
  lang: LanguageCode;
  theme: ThemeMode;
  currency: CurrencyCode;
  setLang: (lang: LanguageCode) => void;
  setCurrency: (currency: CurrencyCode) => void;
  toggleTheme: () => void;
  login: (email: string, password: string) => Promise<ApiResponse<AuthSessionData>>;
  registerBrand: Parameters<typeof apiClient.registerBrand>[0] extends infer P
    ? (input: P) => Promise<ApiResponse<AuthSessionData>>
    : never;
  registerCreator: Parameters<typeof apiClient.registerCreator>[0] extends infer P
    ? (input: P) => Promise<ApiResponse<AuthSessionData>>
    : never;
  logout: () => Promise<void>;
  refreshSession: () => Promise<void>;
  updateLocalUser: (user: UserProfile) => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function getInitialLang(): LanguageCode {
  try {
    const saved =
      localStorage.getItem(LANG_STORAGE_KEY) || localStorage.getItem('pinreach_lang');
    return saved === 'bn' ? 'bn' : 'en';
  } catch {
    return 'en';
  }
}

function getInitialTheme(): ThemeMode {
  try {
    if (typeof document !== 'undefined' && document.documentElement.classList.contains('dark')) {
      return 'dark';
    }
    const saved =
      localStorage.getItem(THEME_STORAGE_KEY) || localStorage.getItem('pinreach_theme');
    return saved === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

function getInitialCurrency(): CurrencyCode {
  try {
    const saved = localStorage.getItem(CURRENCY_STORAGE_KEY) as CurrencyCode | null;
    if (saved && APP_CONFIG.currency.supportedCodes.includes(saved)) {
      return saved;
    }
    return APP_CONFIG.currency.defaultCode;
  } catch {
    return APP_CONFIG.currency.defaultCode;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [brandProfile, setBrandProfile] = useState<BrandProfile | null>(null);
  const [creatorProfile, setCreatorProfile] = useState<CreatorProfile | null>(null);
  const [isInitializing, setIsInitializing] = useState<boolean>(true);
  const [lang, setLangState] = useState<LanguageCode>(getInitialLang);
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);
  const [currency, setCurrencyState] = useState<CurrencyCode>(getInitialCurrency);

  const applySession = useCallback((session: AuthSessionData | null) => {
    if (!session) {
      setUser(null);
      setBrandProfile(null);
      setCreatorProfile(null);
      setStoredSessionToken('');
      return;
    }
    setStoredSessionToken(session.sessionToken);
    setUser(session.user);
    setBrandProfile(session.brandProfile ?? null);
    setCreatorProfile(session.creatorProfile ?? null);
    if (session.user.preferredLang) {
      setLangState(session.user.preferredLang);
    }
  }, []);

  const refreshSession = useCallback(async () => {
    const token = getStoredSessionToken();
    if (!token) {
      setIsInitializing(false);
      return;
    }
    const res = await apiClient.getCurrentSession();
    if (res.success && res.data) {
      applySession(res.data);
    } else {
      applySession(null);
    }
    setIsInitializing(false);
  }, [applySession]);

  useEffect(() => {
    void refreshSession();
  }, [refreshSession]);

  const setLang = useCallback((nextLang: LanguageCode) => {
    setLangState(nextLang);
    try {
      localStorage.setItem(LANG_STORAGE_KEY, nextLang);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const setCurrency = useCallback((nextCurrency: CurrencyCode) => {
    setCurrencyState(nextCurrency);
    try {
      localStorage.setItem(CURRENCY_STORAGE_KEY, nextCurrency);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next: ThemeMode = prev === 'dark' ? 'light' : 'dark';
      try {
        localStorage.setItem(THEME_STORAGE_KEY, next);
      } catch {
        // Ignore storage errors
      }
      if (typeof document !== 'undefined') {
        document.documentElement.classList.toggle('dark', next === 'dark');
      }
      return next;
    });
  }, []);

  const login = useCallback(
    async (email: string, password: string) => {
      const res = await apiClient.login({ email, password });
      if (res.success && res.data) {
        applySession(res.data);
      }
      return res;
    },
    [applySession]
  );

  const registerBrand = useCallback(
    async (input: Parameters<typeof apiClient.registerBrand>[0]) => {
      const res = await apiClient.registerBrand(input);
      if (res.success && res.data) {
        applySession(res.data);
      }
      return res;
    },
    [applySession]
  );

  const registerCreator = useCallback(
    async (input: Parameters<typeof apiClient.registerCreator>[0]) => {
      const res = await apiClient.registerCreator(input);
      if (res.success && res.data) {
        applySession(res.data);
      }
      return res;
    },
    [applySession]
  );

  const logout = useCallback(async () => {
    try {
      if (getStoredSessionToken()) {
        await apiClient.logout();
      }
    } finally {
      applySession(null);
    }
  }, [applySession]);

  const updateLocalUser = useCallback(
    (nextUser: UserProfile) => {
      setUser(nextUser);
      if (nextUser.preferredLang) {
        setLang(nextUser.preferredLang);
      }
    },
    [setLang]
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      brandProfile,
      creatorProfile,
      isAuthenticated: Boolean(user),
      isInitializing,
      lang,
      theme,
      currency,
      setLang,
      setCurrency,
      toggleTheme,
      login,
      registerBrand,
      registerCreator,
      logout,
      refreshSession,
      updateLocalUser,
    }),
    [
      user,
      brandProfile,
      creatorProfile,
      isInitializing,
      lang,
      theme,
      currency,
      setLang,
      setCurrency,
      toggleTheme,
      login,
      registerBrand,
      registerCreator,
      logout,
      refreshSession,
      updateLocalUser,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
