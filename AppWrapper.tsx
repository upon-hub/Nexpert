import { Suspense, lazy, useEffect, useState } from 'react';
import {
  BrowserRouter,
  Navigate,
  Outlet,
  Route,
  Routes,
  useNavigate,
  useParams,
} from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import App from './App';
import { MedGuideRoute, QualGuideRoute } from './components/guides/GuideRoutes';

// Lazy-load heavy auth/billing/dashboard chunks so they don't bloat the
// initial bundle (each comes in only when the user navigates to that route).
const AuthLayout = lazy(() => import('./components/auth/AuthLayout').then((m) => ({ default: m.AuthLayout })));
const LoginForm = lazy(() => import('./components/auth/LoginForm').then((m) => ({ default: m.LoginForm })));
const SignupWizard = lazy(() => import('./components/auth/SignupWizard').then((m) => ({ default: m.SignupWizard })));
const ForgotPassword = lazy(() => import('./components/auth/ForgotPassword').then((m) => ({ default: m.ForgotPassword })));
const ReferralLanding = lazy(() => import('./components/referral/ReferralLanding').then((m) => ({ default: m.ReferralLanding })));
const ReferralDashboard = lazy(() => import('./components/referral/ReferralDashboard').then((m) => ({ default: m.ReferralDashboard })));
const PricingPage = lazy(() => import('./components/billing/PricingPage').then((m) => ({ default: m.PricingPage })));
const BillingDashboard = lazy(() => import('./components/billing/BillingDashboard').then((m) => ({ default: m.BillingDashboard })));
const AdminAISettings = lazy(() => import('./components/admin/AdminAISettings'));
const CounsellorApp = lazy(() => import('./components/counsellor/CounsellorApp'));
const HowItWorksPage = lazy(() => import('./components/landing/HowItWorksPage').then((m) => ({ default: m.HowItWorksPage })));
const PrivacyPolicy = lazy(() => import('./components/legal/PrivacyPolicy').then((m) => ({ default: m.PrivacyPolicy })));
const TermsAndConditions = lazy(() => import('./components/legal/TermsAndConditions').then((m) => ({ default: m.TermsAndConditions })));
const AboutPage = lazy(() => import('./components/legal/AboutPage').then((m) => ({ default: m.AboutPage })));
const ContactPage = lazy(() => import('./components/legal/ContactPage').then((m) => ({ default: m.ContactPage })));

/** Public legal/info pages — linked from the landing footer. Back returns home. */
function LegalRoute({ page }: { page: 'privacy' | 'terms' | 'about' | 'contact' }) {
  const navigate = useNavigate();
  const onBack = () => navigate('/');
  if (page === 'privacy') return <PrivacyPolicy onBack={onBack} />;
  if (page === 'terms') return <TermsAndConditions onBack={onBack} />;
  if (page === 'about') return <AboutPage onBack={onBack} />;
  return <ContactPage onBack={onBack} />;
}

function FullPageSpinner() {
  return (
    <div
      className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 flex items-center justify-center"
      role="status"
      aria-label="Loading"
    >
      <div className="animate-spin w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full" />
    </div>
  );
}

/**
 * Centralized referral-code state. The code arrives via /r/:code (public link),
 * is persisted in localStorage so it survives navigation through auth/pricing,
 * and is consumed by SignupWizard + PricingPage.
 */
function useReferralCode(): {
  code: string | null;
  discount: number | null;
  setReferral: (code: string, discount: number | null) => void;
} {
  const [code, setCode] = useState<string | null>(() => localStorage.getItem('referral_code'));
  const [discount, setDiscount] = useState<number | null>(() => {
    const v = localStorage.getItem('referral_discount');
    return v ? parseInt(v, 10) : null;
  });

  const setReferral = (newCode: string, newDiscount: number | null) => {
    localStorage.setItem('referral_code', newCode);
    if (newDiscount != null) {
      localStorage.setItem('referral_discount', String(newDiscount));
    }
    setCode(newCode);
    setDiscount(newDiscount);
  };

  return { code, discount, setReferral };
}

function ReferralLandingRoute({
  setReferral,
}: {
  setReferral: (code: string, discount: number | null) => void;
}) {
  const { code } = useParams<{ code: string }>();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  if (!code) return <Navigate to="/" replace />;

  return (
    <ReferralLanding
      referralCode={code}
      onContinue={(c, discount) => {
        setReferral(c, discount);
        navigate(isAuthenticated ? '/pricing' : '/register');
      }}
    />
  );
}

function LoginRoute() {
  const navigate = useNavigate();
  return (
    <AuthLayout>
      <LoginForm
        onSuccess={() => navigate('/')}
        onSwitchToRegister={() => navigate('/register')}
        onForgotPassword={() => navigate('/forgot-password')}
      />
    </AuthLayout>
  );
}

function RegisterRoute({ initialReferralCode }: { initialReferralCode?: string }) {
  const navigate = useNavigate();
  return (
    <AuthLayout>
      <SignupWizard
        onSuccess={() => navigate('/')}
        onSwitchToLogin={() => navigate('/login')}
        initialReferralCode={initialReferralCode}
      />
    </AuthLayout>
  );
}

function ForgotPasswordRoute() {
  const navigate = useNavigate();
  return (
    <AuthLayout>
      <ForgotPassword onBack={() => navigate('/login')} />
    </AuthLayout>
  );
}

function PricingRoute({
  referralCode,
  referralDiscount,
}: {
  referralCode?: string;
  referralDiscount?: number;
}) {
  const navigate = useNavigate();
  return (
    <PricingPage
      referralCode={referralCode}
      referralDiscount={referralDiscount ?? undefined}
      onClose={() => navigate('/')}
    />
  );
}

function BillingRoute() {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen bg-gray-50">
      <BillingDashboard onUpgrade={() => navigate('/pricing')} onAdminAi={() => navigate('/admin/ai')} />
    </div>
  );
}

function AdminAIRoute() {
  return (
    <div className="min-h-screen bg-gray-50">
      <AdminAISettings />
    </div>
  );
}

function ReferralsRoute() {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen bg-gray-50">
      <ReferralDashboard onBack={() => navigate('/')} />
    </div>
  );
}

function RequireAuth() {
  const { isAuthenticated, isLoading } = useAuth();
  if (isLoading) return <FullPageSpinner />;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <Outlet />;
}

function RouteTree() {
  const { isLoading } = useAuth();
  const { code, discount, setReferral } = useReferralCode();

  // Capture /r/:code referral arrivals before AuthContext resolves so the
  // landing handoff is preserved through any redirects.
  useEffect(() => {
    // No-op: useReferralCode reads localStorage on mount, which is enough for
    // direct navigations. The /r/:code route below handles fresh arrivals.
  }, []);

  if (isLoading) return <FullPageSpinner />;

  return (
    <Suspense fallback={<FullPageSpinner />}>
      <Routes>
        {/* Public referral entry point: /r/<code> */}
        <Route path="/r/:code" element={<ReferralLandingRoute setReferral={setReferral} />} />

        {/* Public auth pages */}
        <Route path="/login" element={<LoginRoute />} />
        <Route path="/register" element={<RegisterRoute initialReferralCode={code ?? undefined} />} />
        <Route path="/forgot-password" element={<ForgotPasswordRoute />} />
        <Route
          path="/pricing"
          element={
            <PricingRoute
              referralCode={code ?? undefined}
              referralDiscount={discount ?? undefined}
            />
          }
        />

        {/* Authenticated-only routes */}
        <Route element={<RequireAuth />}>
          <Route path="/billing" element={<BillingRoute />} />
          <Route path="/referrals" element={<ReferralsRoute />} />
          <Route path="/admin/ai" element={<AdminAIRoute />} />
        </Route>

        {/* Counsellor MVP — uses its own session token, independent of consumer AuthContext */}
        <Route path="/counsellor/*" element={<CounsellorApp />} />

        {/* SEO guide routes — real URLs so the medicine/qualification content is indexable */}
        <Route path="/medicine" element={<Navigate to="/medicine/ucat" replace />} />
        <Route path="/medicine/:tab" element={<MedGuideRoute />} />
        <Route path="/qualifications" element={<Navigate to="/qualifications/ncea" replace />} />
        <Route path="/qualifications/:tab" element={<QualGuideRoute />} />

        {/* Educational detail page — the "how it works" long-tail content moved off the landing page */}
        <Route path="/how-it-works" element={<HowItWorksPage />} />

        {/* Public legal/info pages — required for Privacy Act 2020 transparency */}
        <Route path="/privacy" element={<LegalRoute page="privacy" />} />
        <Route path="/terms" element={<LegalRoute page="terms" />} />
        <Route path="/about" element={<LegalRoute page="about" />} />
        <Route path="/contact" element={<LegalRoute page="contact" />} />

        {/* Default: main app (handles its own auth/landing internally for now) */}
        <Route path="*" element={<App />} />
      </Routes>
    </Suspense>
  );
}

export default function AppWrapper() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ErrorBoundary>
          <RouteTree />
        </ErrorBoundary>
      </AuthProvider>
    </BrowserRouter>
  );
}
