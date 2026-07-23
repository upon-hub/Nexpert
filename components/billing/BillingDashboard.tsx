import React, { useState, useEffect } from 'react';
import {
  CreditCard,
  Calendar,
  Download,
  ExternalLink,
  Loader2,
  AlertCircle,
  Check,
  Clock,
  Settings,
} from 'lucide-react';
import { subscriptionsApi } from '../../services/apiClient';
import type { SubscriptionStatus, Invoice } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { formatPrice } from '../../utils/currency';

interface BillingDashboardProps {
  onUpgrade?: () => void;
  onAdminAi?: () => void;
}

export function BillingDashboard({ onUpgrade, onAdminAi }: BillingDashboardProps) {
  const { user } = useAuth();
  const [subscription, setSubscription] = useState<SubscriptionStatus | null>(null);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCanceling, setIsCanceling] = useState(false);
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);
  const [portalLoading, setPortalLoading] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [subData, invoiceData] = await Promise.all([
        subscriptionsApi.getStatus(),
        subscriptionsApi.getInvoices(),
      ]);
      setSubscription(subData);
      setInvoices(invoiceData);
    } catch (error) {
      console.error('Failed to load billing data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleManageBilling = async () => {
    setPortalLoading(true);
    try {
      const response = await subscriptionsApi.createBillingPortal();
      window.location.href = response.url;
    } catch (error) {
      console.error('Failed to open billing portal:', error);
      setPortalLoading(false);
    }
  };

  const handleCancel = async () => {
    setIsCanceling(true);
    try {
      await subscriptionsApi.cancel(false);
      await loadData();
      setShowCancelConfirm(false);
    } catch (error) {
      console.error('Failed to cancel subscription:', error);
    } finally {
      setIsCanceling(false);
    }
  };

  const formatDate = (date: Date | string | undefined) => {
    if (!date) return 'N/A';
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const getTierDisplay = (tier: string) => {
    switch (tier) {
      case 'family':
        return { name: 'Family Plan', price: `${formatPrice(199)}/year`, color: 'purple' };
      case 'premium':
        return { name: 'Premium Plan', price: `${formatPrice(99.99)}/year`, color: 'indigo' };
      default:
        return { name: 'Free Plan', price: 'Free', color: 'gray' };
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
      </div>
    );
  }

  const tierInfo = getTierDisplay(subscription?.tier || 'free');
  const isPaid = subscription?.tier !== 'free';

  return (
    <div className="max-w-4xl mx-auto p-6">
      {/* Header */}
      <div className="mb-4 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-xl font-medium text-gray-900 flex items-center gap-3">
            <CreditCard className="w-8 h-8 text-indigo-600" />
            Billing & Subscription
          </h1>
          <p className="mt-1 text-gray-600">
            Manage your subscription and billing information
          </p>
        </div>
        {onAdminAi && (
          <button
            onClick={onAdminAi}
            className="inline-flex items-center gap-2 px-3 py-2 text-sm text-slate-600 hover:text-indigo-600 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
          >
            <Settings className="w-4 h-4" />
            AI & SMTP config
          </button>
        )}
      </div>

      {/* Current Plan Card */}
      <div className={`bg-gradient-to-r ${
        tierInfo.color === 'purple' ? 'from-purple-600 to-purple-700' :
          tierInfo.color === 'indigo' ? 'from-indigo-600 to-indigo-700' :
            'from-gray-600 to-gray-700'
      } rounded-xl p-6 text-white mb-4`}>
        <div className="flex items-start justify-between">
          <div>
            <p className="text-white/80 text-sm mb-1">Current Plan</p>
            <h2 className="text-lg font-medium">{tierInfo.name}</h2>
            <p className="text-white/90 mt-1">{tierInfo.price}</p>

            {isPaid && subscription?.currentPeriodEnd && (
              <div className="mt-4 flex items-center gap-2 text-white/80">
                <Calendar className="w-4 h-4" />
                <span>
                  {subscription.cancelAtPeriodEnd
                    ? `Cancels on ${formatDate(subscription.currentPeriodEnd)}`
                    : `Renews on ${formatDate(subscription.currentPeriodEnd)}`}
                </span>
              </div>
            )}
          </div>

          <div className="flex gap-3">
            {isPaid && (
              <button
                onClick={handleManageBilling}
                disabled={portalLoading}
                className="px-4 py-2 bg-white/20 hover:bg-white/30 rounded-lg transition-colors flex items-center gap-2"
              >
                {portalLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <ExternalLink className="w-4 h-4" />
                )}
                Manage
              </button>
            )}
            {!isPaid && (
              <button
                onClick={onUpgrade}
                className="px-6 py-2 bg-white text-indigo-600 font-semibold rounded-lg hover:bg-indigo-50 transition-colors"
              >
                Upgrade
              </button>
            )}
          </div>
        </div>

        {subscription?.cancelAtPeriodEnd && (
          <div className="mt-4 p-3 bg-white/10 rounded-lg flex items-center gap-3">
            <Clock className="w-5 h-5" />
            <span>Your subscription is set to cancel at the end of the billing period.</span>
          </div>
        )}
      </div>

      {/* Plan Features */}
      {isPaid && (
        <div className="bg-white rounded-xl border border-gray-200 p-6 mb-4">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Plan Features</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-center gap-3">
              <Check className="w-5 h-5 text-green-500" />
              <span className="text-gray-700">
                {subscription?.limits.maxProfiles === -1 ? 'Unlimited' : subscription?.limits.maxProfiles} student profiles
              </span>
            </div>
            <div className="flex items-center gap-3">
              <Check className="w-5 h-5 text-green-500" />
              <span className="text-gray-700">
                {subscription?.limits.aiRequestsPerDay} AI requests per day
              </span>
            </div>
            <div className="flex items-center gap-3">
              <Check className="w-5 h-5 text-green-500" />
              <span className="text-gray-700">
                {subscription?.limits.historyDays}-day profile history
              </span>
            </div>
            <div className="flex items-center gap-3">
              <Check className="w-5 h-5 text-green-500" />
              <span className="text-gray-700">Priority support</span>
            </div>
          </div>
        </div>
      )}

      {/* Invoices */}
      {invoices.length > 0 && (
        <div className="bg-white rounded-xl border border-gray-200 p-6 mb-4">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Billing History</h3>
          <div className="space-y-3">
            {invoices.map((invoice) => (
              <div
                key={invoice.id}
                className="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
              >
                <div>
                  <p className="font-medium text-gray-900">
                    Invoice #{invoice.number}
                  </p>
                  <p className="text-sm text-gray-500">{invoice.date}</p>
                </div>
                <div className="flex items-center gap-4">
                  <span className={`px-2 py-1 rounded text-sm font-medium ${
                    invoice.status === 'paid'
                      ? 'bg-green-100 text-green-700'
                      : 'bg-amber-100 text-amber-700'
                  }`}>
                    {invoice.status}
                  </span>
                  <span className="font-semibold text-gray-900">
                    ${invoice.amount.toFixed(2)}
                  </span>
                  {invoice.pdfUrl && (
                    <a
                      href={invoice.pdfUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                      <Download className="w-5 h-5" />
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Cancel Subscription */}
      {isPaid && !subscription?.cancelAtPeriodEnd && (
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Cancel Subscription</h3>
          <p className="text-gray-600 mb-4">
            If you cancel, you'll still have access until {formatDate(subscription?.currentPeriodEnd)}.
          </p>

          {showCancelConfirm ? (
            <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-red-800 mb-4 flex items-center gap-2">
                <AlertCircle className="w-5 h-5" />
                Are you sure you want to cancel? You'll lose access to premium features.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowCancelConfirm(false)}
                  className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
                >
                  Keep Subscription
                </button>
                <button
                  onClick={handleCancel}
                  disabled={isCanceling}
                  className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors flex items-center gap-2"
                >
                  {isCanceling ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Canceling...
                    </>
                  ) : (
                    'Yes, Cancel'
                  )}
                </button>
              </div>
            </div>
          ) : (
            <button
              onClick={() => setShowCancelConfirm(true)}
              className="text-red-600 hover:text-red-700 font-medium"
            >
              Cancel subscription
            </button>
          )}
        </div>
      )}
    </div>
  );
}
