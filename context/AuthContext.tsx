import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { AuthUser, LoginCredentials, RegisterData, SubscriptionTier } from '../types';
import { authApi } from '../services/apiClient';

interface AuthContextType {
  user: AuthUser | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  subscriptionTier: SubscriptionTier;
  login: (credentials: LoginCredentials) => Promise<void>;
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

  const login = async (credentials: LoginCredentials) => {
    const response = await authApi.login(credentials);
    setUser(response.user);
  };

  const loginWithGoogle = async (idToken: string, rememberMe: boolean = false) => {
    const response = await authApi.loginWithGoogle(idToken, rememberMe);
    setUser(response.user);
  };

  const loginWithApple = async (idToken: string, name?: string, rememberMe: boolean = false) => {
    const response = await authApi.loginWithApple(idToken, name, rememberMe);
    setUser(response.user);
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
    login,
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
