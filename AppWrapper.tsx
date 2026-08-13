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
const AdminConsole = lazy(() => import('./components/admin/AdminConsole'));
const SecuritySettings = lazy(() => import('./components/auth/SecuritySettings'));
const CounsellorApp = lazy(() => import('./components/counsellor/CounsellorApp'));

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
      <BillingDashboard onUpgrade={() => navigate('/pricing')} onAdminAi={() => navigate('/admin')} />
    </div>
  );
}

function AdminRoute() {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen bg-gray-50">
      <AdminConsole onExit={() => navigate('/')} />
    </div>
  );
}

function SecurityRoute() {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen bg-gray-50">
      <SecuritySettings onBack={() => navigate('/')} />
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
          <Route path="/admin" element={<AdminRoute />} />
          {/* The AI settings page folded into the console; keep the old link working. */}
          <Route path="/admin/ai" element={<Navigate to="/admin" replace />} />
          <Route path="/security" element={<SecurityRoute />} />
        </Route>

        {/* Counsellor MVP — uses its own session token, independent of consumer AuthContext */}
        <Route path="/counsellor/*" element={<CounsellorApp />} />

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
