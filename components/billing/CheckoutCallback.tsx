import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { CheckCircle, XCircle, Loader2, ArrowRight, Home } from 'lucide-react';
import { paypalApi } from '../../services/apiClient';

type CheckoutStatus = 'processing' | 'success' | 'error';

interface CheckoutCallbackProps {
  onGoToDashboard?: () => void;
  onGoHome?: () => void;
}

export function CheckoutCallback({ onGoToDashboard, onGoHome }: CheckoutCallbackProps) {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [status, setStatus] = useState<CheckoutStatus>('processing');
  const [message, setMessage] = useState('Processing your payment...');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    handleCallback();
  }, []);

  const handleCallback = async () => {
    const provider = searchParams.get('provider');
    const token = searchParams.get('token'); // PayPal order ID
    const payerId = searchParams.get('PayerID');
    const sessionId = searchParams.get('session_id'); // Stripe session ID
    const cancelled = searchParams.get('cancelled');

    // Handle cancellation
    if (cancelled === 'true') {
      setStatus('error');
      setMessage('Payment Cancelled');
      setErrorMessage('Your payment was cancelled. No charges were made.');
      return;
    }

    // Handle Stripe success (redirected from Stripe Checkout)
    if (provider === 'stripe' || sessionId) {
      // Stripe handles everything via webhook, just show success
      setStatus('success');
      setMessage('Payment Successful!');
      return;
    }

    // Handle PayPal success
    if (provider === 'paypal' && token) {
      try {
        setMessage('Completing your PayPal payment...');

        const result = await paypalApi.captureOrder(token);

        if (result.success) {
          setStatus('success');
          setMessage('Payment Successful!');
        } else {
          throw new Error('Payment capture failed');
        }
      } catch (error: any) {
        console.error('PayPal capture error:', error);
        setStatus('error');
        setMessage('Payment Failed');
        setErrorMessage(
          error.message || 'There was an error processing your PayPal payment. Please try again.'
        );
      }
      return;
    }

    // Handle PayPal cancellation
    if (provider === 'paypal' && !token) {
      setStatus('error');
      setMessage('Payment Cancelled');
      setErrorMessage('Your PayPal payment was cancelled. No charges were made.');
      return;
    }

    // Default success (for unknown cases, assume success from Stripe)
    setStatus('success');
    setMessage('Payment Successful!');
  };

  const handleGoToDashboard = () => {
    if (onGoToDashboard) {
      onGoToDashboard();
    } else {
      navigate('/dashboard');
    }
  };

  const handleGoHome = () => {
    if (onGoHome) {
      onGoHome();
    } else {
      navigate('/');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-xl shadow-md shadow-slate-200/50 p-5 text-center">
        {/* Processing State */}
        {status === 'processing' && (
          <>
            <div className="w-11 h-11 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <Loader2 className="w-10 h-10 text-indigo-600 animate-spin" />
            </div>
            <h1 className="text-lg font-medium text-slate-900 mb-2">
              {message}
            </h1>
            <p className="text-slate-500">
              Please wait while we confirm your payment...
            </p>
          </>
        )}

        {/* Success State */}
        {status === 'success' && (
          <>
            <div className="w-11 h-11 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle className="w-10 h-10 text-green-600" />
            </div>
            <h1 className="text-lg font-medium text-slate-900 mb-2">
              {message}
            </h1>
            <p className="text-slate-500 mb-4">
              Thank you for subscribing to Nexpert! Your account has been upgraded and all premium features are now available.
            </p>

            <div className="space-y-3">
              <button
                onClick={handleGoToDashboard}
                className="w-full py-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-medium rounded-xl hover:shadow-sm hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2"
              >
                Go to Dashboard
                <ArrowRight className="w-5 h-5" />
              </button>
              <button
                onClick={handleGoHome}
                className="w-full py-4 bg-slate-100 text-slate-700 font-medium rounded-xl hover:bg-slate-200 transition-colors flex items-center justify-center gap-2"
              >
                <Home className="w-5 h-5" />
                Back to Home
              </button>
            </div>

            <div className="mt-4 p-4 bg-indigo-50 rounded-xl">
              <p className="text-sm text-indigo-700">
                A confirmation email has been sent to your email address with your subscription details.
              </p>
            </div>
          </>
        )}

        {/* Error State */}
        {status === 'error' && (
          <>
            <div className="w-11 h-11 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <XCircle className="w-10 h-10 text-red-600" />
            </div>
            <h1 className="text-lg font-medium text-slate-900 mb-2">
              {message}
            </h1>
            <p className="text-slate-500 mb-4">
              {errorMessage || 'There was a problem processing your payment.'}
            </p>

            <div className="space-y-3">
              <button
                onClick={() => navigate('/pricing')}
                className="w-full py-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-medium rounded-xl hover:shadow-sm hover:-translate-y-0.5 transition-all"
              >
                Try Again
              </button>
              <button
                onClick={handleGoHome}
                className="w-full py-4 bg-slate-100 text-slate-700 font-medium rounded-xl hover:bg-slate-200 transition-colors flex items-center justify-center gap-2"
              >
                <Home className="w-5 h-5" />
                Back to Home
              </button>
            </div>

            <div className="mt-4 p-4 bg-amber-50 rounded-xl">
              <p className="text-sm text-amber-700">
                If you continue to experience issues, please contact our support team for assistance.
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default CheckoutCallback;
