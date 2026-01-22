import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import App from './App';

// New Components
import { AuthLayout } from './components/auth/AuthLayout';
import { LoginForm } from './components/auth/LoginForm';
import { SignupWizard } from './components/auth/SignupWizard';
import { ForgotPassword } from './components/auth/ForgotPassword';
import { ReferralLanding } from './components/referral/ReferralLanding';
import { ReferralDashboard } from './components/referral/ReferralDashboard';
import { PricingPage } from './components/billing/PricingPage';
import { BillingDashboard } from './components/billing/BillingDashboard';
import { ParentDashboard } from './components/dashboard/ParentDashboard';
import { IndividualDashboard } from './components/dashboard/IndividualDashboard';

type RouteView =
  | 'app'
  | 'login'
  | 'register'
  | 'forgot-password'
  | 'referral-landing'
  | 'referrals'
  | 'pricing'
  | 'billing';

function AppContent() {
  const { isAuthenticated, isLoading, user } = useAuth();
  const [currentView, setCurrentView] = useState<RouteView>('app');
  const [referralCode, setReferralCode] = useState<string | null>(null);
  const [referralDiscount, setReferralDiscount] = useState<number | null>(null);

  // Handle URL-based routing
  useEffect(() => {
    const handleRouting = () => {
      const hash = window.location.hash.slice(1);
      const path = window.location.pathname;

      // Check for referral links
      if (path.startsWith('/r/')) {
        const code = path.slice(3);
        if (code) {
          setReferralCode(code);
          setCurrentView('referral-landing');
          return;
        }
      }

      // Check for stored referral from landing
      const storedCode = localStorage.getItem('referral_code');
      const storedDiscount = localStorage.getItem('referral_discount');
      if (storedCode) {
        setReferralCode(storedCode);
        if (storedDiscount) {
          setReferralDiscount(parseInt(storedDiscount, 10));
        }
      }

      // Handle hash-based routing
      switch (hash) {
        case 'login':
          setCurrentView('login');
          break;
        case 'register':
          setCurrentView('register');
          break;
        case 'forgot-password':
          setCurrentView('forgot-password');
          break;
        case 'referrals':
          setCurrentView('referrals');
          break;
        case 'pricing':
          setCurrentView('pricing');
          break;
        case 'billing':
          setCurrentView('billing');
          break;
        default:
          setCurrentView('app');
      }
    };

    handleRouting();
    window.addEventListener('hashchange', handleRouting);
    return () => window.removeEventListener('hashchange', handleRouting);
  }, []);

  const navigateTo = (view: RouteView) => {
    if (view === 'app') {
      window.location.hash = '';
    } else {
      window.location.hash = view;
    }
    setCurrentView(view);
  };

  // Loading state
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 flex items-center justify-center">
        <div className="animate-spin w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full"></div>
      </div>
    );
  }

  // Referral landing page (public)
  if (currentView === 'referral-landing' && referralCode) {
    return (
      <ReferralLanding
        referralCode={referralCode}
        onContinue={(code, discount) => {
          setReferralCode(code);
          setReferralDiscount(discount);
          navigateTo(isAuthenticated ? 'pricing' : 'register');
        }}
      />
    );
  }

  // Auth pages (public)
  if (!isAuthenticated) {
    switch (currentView) {
      case 'login':
        return (
          <AuthLayout>
            <LoginForm
              onSuccess={() => navigateTo('app')}
              onSwitchToRegister={() => navigateTo('register')}
              onForgotPassword={() => navigateTo('forgot-password')}
            />
          </AuthLayout>
        );

      case 'register':
        return (
          <AuthLayout>
            <SignupWizard
              onSuccess={() => navigateTo('app')}
              onSwitchToLogin={() => navigateTo('login')}
              initialReferralCode={referralCode || undefined}
            />
          </AuthLayout>
        );

      case 'forgot-password':
        return (
          <AuthLayout>
            <ForgotPassword
              onBack={() => navigateTo('login')}
            />
          </AuthLayout>
        );

      case 'pricing':
        return (
          <PricingPage
            referralCode={referralCode || undefined}
            referralDiscount={referralDiscount || undefined}
            onClose={() => navigateTo('app')}
          />
        );

      default:
        // Continue to main App for landing page
        return <App />;
    }
  }

  // Authenticated routes
  switch (currentView) {
    case 'referrals':
      return (
        <div className="min-h-screen bg-gray-50">
          <ReferralDashboard onBack={() => navigateTo('app')} />
        </div>
      );

    case 'pricing':
      return (
        <PricingPage
          referralCode={referralCode || undefined}
          referralDiscount={referralDiscount || undefined}
          onClose={() => navigateTo('app')}
        />
      );

    case 'billing':
      return (
        <div className="min-h-screen bg-gray-50">
          <BillingDashboard onUpgrade={() => navigateTo('pricing')} />
        </div>
      );

    default:
      // Main app
      return <App />;
  }
}

export default function AppWrapper() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
