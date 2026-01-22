import { UserAccount, UserSession } from '../types';

const SESSION_DURATION_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

// Simple password hashing (in production, use bcrypt or similar)
const hashPassword = (password: string): string => {
  // Simple hash for demo - in production use proper hashing
  return btoa(password).split('').reverse().join('');
};

const verifyPassword = (password: string, hash: string): boolean => {
  return hashPassword(password) === hash;
};

export const authService = {
  // Register a new user
  register: (email: string, password: string, name: string, accountType: 'parent' | 'student'): UserAccount => {
    const accounts = authService.getAllAccounts();
    
    // Check if email already exists
    if (accounts.find(a => a.email === email)) {
      throw new Error('Email already registered');
    }

    const newAccount: UserAccount = {
      id: `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      email: email.toLowerCase().trim(),
      name,
      passwordHash: hashPassword(password),
      accountType,
      createdAt: new Date().toISOString(),
      isActive: true
    };

    accounts.push(newAccount);
    localStorage.setItem('nexpert_accounts', JSON.stringify(accounts));
    
    return newAccount;
  },

  // Login user
  login: (email: string, password: string, rememberMe: boolean = false): UserSession => {
    const accounts = authService.getAllAccounts();
    const account = accounts.find(a => a.email === email.toLowerCase().trim() && a.isActive);

    if (!account) {
      throw new Error('Invalid email or password');
    }

    if (!verifyPassword(password, account.passwordHash)) {
      throw new Error('Invalid email or password');
    }

    // Update last login
    account.lastLoginAt = new Date().toISOString();
    const accountIndex = accounts.findIndex(a => a.id === account.id);
    accounts[accountIndex] = account;
    localStorage.setItem('nexpert_accounts', JSON.stringify(accounts));

    // Create session
    const expiresAt = new Date(Date.now() + (rememberMe ? SESSION_DURATION_MS * 2 : SESSION_DURATION_MS));
    const session: UserSession = {
      userId: account.id,
      accountType: account.accountType,
      parentId: account.accountType === 'parent' ? account.id : undefined,
      expiresAt: expiresAt.toISOString(),
      createdAt: new Date().toISOString()
    };

    authService.saveSession(session);
    return session;
  },

  // Logout user
  logout: (): void => {
    localStorage.removeItem('nexpert_session');
  },

  // Get current session
  getCurrentSession: (): UserSession | null => {
    const sessionStr = localStorage.getItem('nexpert_session');
    if (!sessionStr) return null;

    try {
      const session: UserSession = JSON.parse(sessionStr);
      
      // Check if session expired
      if (new Date(session.expiresAt) < new Date()) {
        authService.logout();
        return null;
      }

      return session;
    } catch {
      return null;
    }
  },

  // Get current user account
  getCurrentUser: (): UserAccount | null => {
    const session = authService.getCurrentSession();
    if (!session) return null;

    const accounts = authService.getAllAccounts();
    return accounts.find(a => a.id === session.userId) || null;
  },

  // Check if user is authenticated
  isAuthenticated: (): boolean => {
    return authService.getCurrentSession() !== null;
  },

  // Save session
  saveSession: (session: UserSession): void => {
    localStorage.setItem('nexpert_session', JSON.stringify(session));
  },

  // Get all accounts (for admin/debugging - in production, this would be server-side only)
  getAllAccounts: (): UserAccount[] => {
    const saved = localStorage.getItem('nexpert_accounts');
    return saved ? JSON.parse(saved) : [];
  },

  // Get account by ID
  getAccountById: (id: string): UserAccount | null => {
    const accounts = authService.getAllAccounts();
    return accounts.find(a => a.id === id) || null;
  },

  // Update account
  updateAccount: (accountId: string, updates: Partial<UserAccount>): UserAccount => {
    const accounts = authService.getAllAccounts();
    const index = accounts.findIndex(a => a.id === accountId);
    
    if (index === -1) {
      throw new Error('Account not found');
    }

    accounts[index] = { ...accounts[index], ...updates };
    localStorage.setItem('nexpert_accounts', JSON.stringify(accounts));
    
    return accounts[index];
  },

  // Request password reset (mock implementation)
  requestPasswordReset: (email: string): void => {
    const accounts = authService.getAllAccounts();
    const account = accounts.find(a => a.email === email.toLowerCase().trim());
    
    if (!account) {
      // Don't reveal if email exists for security
      return;
    }

    // In production, send email with reset token
    // For now, just log (in production, this would be handled server-side)
    console.log(`Password reset requested for ${email}`);
  },

  // Reset password
  resetPassword: (email: string, newPassword: string, resetToken?: string): void => {
    const accounts = authService.getAllAccounts();
    const account = accounts.find(a => a.email === email.toLowerCase().trim());
    
    if (!account) {
      throw new Error('Account not found');
    }

    // In production, verify reset token
    account.passwordHash = hashPassword(newPassword);
    const index = accounts.findIndex(a => a.id === account.id);
    accounts[index] = account;
    localStorage.setItem('nexpert_accounts', JSON.stringify(accounts));
  }
};
