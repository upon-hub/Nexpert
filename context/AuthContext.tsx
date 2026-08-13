import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { AuthUser, LoginCredentials, LoginResult, RegisterData, SubscriptionTier, UserRole } from '../types';
import { isMfaChallenge } from '../types';
import { authApi } from '../services/apiClient';

interface AuthContextType {
  user: AuthUser | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  subscriptionTier: SubscriptionTier;
  role: UserRole;
  /** Any role that can reach /admin — the server still decides what they may do there. */
  isAdmin: boolean;
  /**
   * Resolves to the raw result: a challenge when the account has a second
   * factor, otherwise the session (already applied to context).
   */
  login: (credentials: LoginCredentials) => Promise<LoginResult>;
  completeMfaLogin: (mfaToken: string, code: string, rememberMe?: boolean) => Promise<void>;
  loginWithGoogle: (idToken: string, rememberMe?: boolean) => Promise<void>;
  loginWithApple: (idToken: string, name?: string, rememberMe?: boolean) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  updateUser: (updates: Partial<AuthUser>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const loadUser = useCallback(async () => {
    try {
      const userData = await authApi.getCurrentUser();
      setUser(userData);
    } catch (error) {
      console.error('Failed to load user:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  const login = async (credentials: LoginCredentials): Promise<LoginResult> => {
    const response = await authApi.login(credentials);
    if (!isMfaChallenge(response)) {
      setUser(response.user);
    }
    return response;
  };

  const completeMfaLogin = async (mfaToken: string, code: string, rememberMe = false) => {
    const response = await authApi.completeMfaLogin(mfaToken, code, rememberMe);
    setUser(response.user);
  };

  const loginWithGoogle = async (idToken: string, rememberMe: boolean = false) => {
    throw new Error('OAuth login coming soon');
  };

  const loginWithApple = async (idToken: string, name?: string, rememberMe: boolean = false) => {
    throw new Error('OAuth login coming soon');
  };

  const register = async (data: RegisterData) => {
    const response = await authApi.register(data);
    setUser(response.user);
  };

  const logout = async () => {
    try {
      await authApi.logout();
    } finally {
      setUser(null);
    }
  };

  const refreshUser = async () => {
    try {
      const userData = await authApi.getCurrentUser();
      setUser(userData);
    } catch (error) {
      console.error('Failed to refresh user:', error);
    }
  };

  const updateUser = (updates: Partial<AuthUser>) => {
    if (user) {
      setUser({ ...user, ...updates });
    }
  };

  const value: AuthContextType = {
    user,
    isLoading,
    isAuthenticated: !!user,
    subscriptionTier: user?.subscriptionTier || 'free',
    role: user?.role ?? 'user',
    isAdmin: user?.role === 'admin' || user?.role === 'superadmin' || user?.role === 'support',
    login,
    completeMfaLogin,
    loginWithGoogle,
    loginWithApple,
    register,
    logout,
    refreshUser,
    updateUser,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export function useRequireAuth() {
  const auth = useAuth();

  useEffect(() => {
    if (!auth.isLoading && !auth.isAuthenticated) {
      // Redirect to login or show login modal
      window.location.href = '/login';
    }
  }, [auth.isLoading, auth.isAuthenticated]);

  return auth;
}

export function useSubscription() {
  const { user, subscriptionTier } = useAuth();

  const isPremium = subscriptionTier === 'premium' || subscriptionTier === 'family';
  const isFamily = subscriptionTier === 'family';
  const isFree = subscriptionTier === 'free';

  const limits = {
    maxProfiles: isFree ? 1 : isFamily ? -1 : 5,
    aiRequestsPerDay: isFree ? 5 : 100,
    historyDays: isFree ? 7 : 365,
  };

  return {
    tier: subscriptionTier,
    isPremium,
    isFamily,
    isFree,
    limits,
    user,
  };
}
