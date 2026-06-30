/**
 * Legacy auth service shim — delegates to the modern JWT-based auth system.
 *
 * This file wraps the server-side JWT auth (stored in localStorage as
 * 'auth_token' by apiClient.ts) so that legacy components (App.tsx,
 * ProfileHistory.tsx) continue to work without rewriting their authService.*
 * call sites. All actual auth happens server-side via the Express API.
 *
 * Eventually App.tsx should be decomposed to use useAuth() directly and this
 * file can be deleted.
 */

import { authApi } from './apiClient';

// Re-export types for backward compatibility
import type { UserAccount, UserSession } from '../types';

const TOKEN_KEY = 'auth_token';

// Cache the decoded user so we don't parse JWT on every call
let cachedUser: UserAccount | null = null;

function decodeJwt(token: string): Record<string, any> | null {
  try {
    const payload = token.split('.')[1];
    return JSON.parse(atob(payload));
  } catch {
    return null;
  }
}

function userFromToken(token: string): UserAccount | null {
  const claims = decodeJwt(token);
  if (!claims) return null;
  return {
    id: claims.sub || claims.userId || '',
    email: claims.email || '',
    name: claims.name || claims.email?.split('@')[0] || '',
    passwordHash: '', // not available client-side (good!)
    accountType: claims.accountType || claims.role || 'student',
    createdAt: claims.iat ? new Date(claims.iat * 1000).toISOString() : new Date().toISOString(),
    isActive: true,
  };
}

function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export const authService = {
  // Register via the real API
  register: async (email: string, password: string, name: string, accountType: 'parent' | 'student'): Promise<UserAccount> => {
    const response = await authApi.register({ email, password, name, accountType });
    const user = response.user;
    cachedUser = {
      id: user.id,
      email: user.email,
      name: user.name,
      passwordHash: '',
      accountType: user.accountType as 'parent' | 'student',
      createdAt: user.createdAt || new Date().toISOString(),
      isActive: true,
    };
    return cachedUser;
  },

  // Login via the real API
  login: async (email: string, password: string, _rememberMe: boolean = false): Promise<UserSession> => {
    const response = await authApi.login({ email, password });
    const user = response.user;
    cachedUser = {
      id: user.id,
      email: user.email,
      name: user.name,
      passwordHash: '',
      accountType: user.accountType as 'parent' | 'student',
      createdAt: user.createdAt || new Date().toISOString(),
      isActive: true,
    };
    // Return a session object for backward compatibility
    return {
      userId: response.user.id,
      accountType: response.user.accountType as 'parent' | 'student',
      parentId: response.user.accountType === 'parent' ? response.user.id : undefined,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
      createdAt: new Date().toISOString(),
    };
  },

  // Logout: clear the JWT token
  logout: (): void => {
    localStorage.removeItem(TOKEN_KEY);
    cachedUser = null;
    // Best-effort server logout (fire and forget)
    authApi.logout().catch(() => {});
  },

  // Get current session (from JWT token)
  getCurrentSession: (): UserSession | null => {
    const token = getToken();
    if (!token) return null;
    const claims = decodeJwt(token);
    if (!claims) return null;
    // Check expiry
    if (claims.exp && claims.exp * 1000 < Date.now()) {
      localStorage.removeItem(TOKEN_KEY);
      return null;
    }
    return {
      userId: claims.sub || claims.userId || '',
      accountType: claims.accountType || claims.role || 'student',
      parentId: claims.accountType === 'parent' ? claims.sub : undefined,
      expiresAt: claims.exp ? new Date(claims.exp * 1000).toISOString() : new Date(Date.now() + 86400000).toISOString(),
      createdAt: claims.iat ? new Date(claims.iat * 1000).toISOString() : new Date().toISOString(),
    };
  },

  // Get current user (from JWT token)
  getCurrentUser: (): UserAccount | null => {
    if (cachedUser) return cachedUser;
    const token = getToken();
    if (!token) return null;
    cachedUser = userFromToken(token);
    return cachedUser;
  },

  // Check if user is authenticated
  isAuthenticated: (): boolean => {
    return authService.getCurrentSession() !== null;
  },

  // Save session — no-op (JWT is managed by apiClient)
  saveSession: (_session: UserSession): void => {
    // No-op: the JWT token is already stored by apiClient
  },

  // Get all accounts — returns empty (admin via API only)
  getAllAccounts: (): UserAccount[] => {
    return [];
  },

  // Get account by ID — returns cached user or null
  getAccountById: (id: string): UserAccount | null => {
    const user = authService.getCurrentUser();
    if (user && user.id === id) return user;
    return null;
  },

  // Update account — delegates to API
  updateAccount: async (_accountId: string, _updates: Partial<UserAccount>): Promise<UserAccount> => {
    throw new Error('Use the API to update account');
  },

  // Request password reset via API
  requestPasswordReset: (email: string): void => {
    authApi.forgotPassword(email).catch(() => {
      // Silent fail — don't reveal if email exists
    });
  },

  // Reset password via API
  resetPassword: async (email: string, newPassword: string, resetToken?: string): Promise<void> => {
    if (resetToken) {
      await authApi.resetPassword(resetToken, newPassword);
    } else {
      throw new Error('Reset token required');
    }
  },
};
