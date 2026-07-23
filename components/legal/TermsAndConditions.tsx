import React from 'react';
import { FileText, AlertCircle, CreditCard, Shield, Scale, Mail, ArrowLeft } from 'lucide-react';

interface TermsAndConditionsProps {
  companyName?: string;
  website?: string;
  supportEmail?: string;
  onBack?: () => void;
}

export function TermsAndConditions({
  companyName = 'Nexpert',
  website = 'nexpert.co.nz',
  supportEmail = 'support@nexpert.co.nz',
  onBack,
}: TermsAndConditionsProps) {
  const lastUpdated = '2 March 2026';

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="bg-gradient-to-r from-emerald-700 to-teal-700 text-white py-4">
        <div className="max-w-4xl mx-auto px-6">
          {onBack && (
            <button
              onClick={onBack}
              className="inline-flex items-center gap-2 text-sm font-semibold text-white/90 hover:text-white mb-6"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to home
            </button>
          )}
          <div className="flex items-center gap-3 mb-4">
            <FileText className="w-8 h-8" />
            <span className="text-sm font-medium bg-white/20 px-3 py-1 rounded-full">AU/NZ Terms</span>
          </div>
          <h1 className="text-lg font-medium mb-3">Terms and Conditions</h1>
          <p className="text-emerald-100">Last updated: {lastUpdated}</p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-6 py-3 space-y-4">
        <section className="bg-white rounded-2xl border border-slate-200 p-5">
          <h2 className="text-lg font-medium text-slate-900 mb-4">1. Acceptance and Scope</h2>
          <p className="text-slate-600">
            These Terms apply to your use of {companyName} services, including planning tools, assessment insights,
            account features, and related support available through {website}. By creating an account or using our
            services, you agree to these Terms and our Privacy Policy.
          </p>
        </section>

        <section className="bg-white rounded-2xl border border-slate-200 p-5">
          <h2 className="text-lg font-medium text-slate-900 mb-4">2. Eligibility and Account Responsibilities</h2>
          <ul className="list-disc list-inside text-slate-600 space-y-2">
            <li>You must provide accurate, current information and keep account credentials secure.</li>
            <li>Users under the applicable age threshold must use a parent or guardian-approved account.</li>
            <li>You are responsible for activity performed under your account unless caused by our security failure.</li>
          </ul>
        </section>

        <section className="bg-white rounded-2xl border border-slate-200 p-5">
          <h2 className="text-lg font-medium text-slate-900 mb-4 flex items-center gap-2">
            <AlertCircle className="w-6 h-6 text-amber-600" />
            3. Service Nature and Important Disclaimer
          </h2>
          <p className="text-slate-600 mb-3">
            {companyName} provides educational planning and guidance tools. Content is general information and does not
            replace independent legal, migration, financial, or professional advice.
          </p>
          <p className="text-slate-600">
            Admissions decisions, scholarship outcomes, and career results depend on many external factors, so we do
            not guarantee specific outcomes.
          </p>
        </section>

        <section className="bg-white rounded-2xl border border-slate-200 p-5">
          <h2 className="text-lg font-medium text-slate-900 mb-4 flex items-center gap-2">
            <CreditCard className="w-6 h-6 text-indigo-600" />
            4. Fees, Billing, and Cancellations
          </h2>
          <ul className="list-disc list-inside text-slate-600 space-y-2">
            <li>Paid plans are billed as disclosed at checkout, in the shown currency and period.</li>
            <li>Payments are processed by third-party providers (including Stripe or PayPal).</li>
            <li>You can cancel future renewals at any time before the next billing cycle.</li>
            <li>Refund handling follows applicable consumer law and any posted refund policy.</li>
          </ul>
        </section>

        <section className="bg-white rounded-2xl border border-slate-200 p-5">
          <h2 className="text-lg font-medium text-slate-900 mb-4 flex items-center gap-2">
            <Shield className="w-6 h-6 text-emerald-600" />
            5. Privacy and Data Handling
          </h2>
          <p className="text-slate-600 mb-3">
            We handle personal information in line with our Privacy Policy and with AU/NZ privacy frameworks,
            including the NZ Privacy Act 2020 and the Australian Privacy Act 1988 (APPs), where applicable.
          </p>
          <p className="text-slate-600">
            We do not sell personal data. You may request access, correction, deletion, and complaint handling through
            our support channels.
          </p>
        </section>

        <section className="bg-white rounded-2xl border border-slate-200 p-5">
          <h2 className="text-lg font-medium text-slate-900 mb-4">6. Acceptable Use</h2>
          <ul className="list-disc list-inside text-slate-600 space-y-2">
            <li>No unlawful use, abuse, harassment, or interference with platform security.</li>
            <li>No reverse engineering, scraping, or automated extraction without written permission.</li>
            <li>No upload of malware, harmful content, or data you are not authorized to provide.</li>
          </ul>
        </section>

        <section className="bg-white rounded-2xl border border-slate-200 p-5">
          <h2 className="text-lg font-medium text-slate-900 mb-4">7. Intellectual Property</h2>
          <p className="text-slate-600">
            All platform content, software, branding, and documentation remain the property of {companyName} or its
            licensors. We grant you a limited, non-exclusive, revocable right to use the service for personal or
            internal educational planning purposes.
          </p>
        </section>

        <section className="bg-white rounded-2xl border border-slate-200 p-5">
          <h2 className="text-lg font-medium text-slate-900 mb-4">8. Suspension and Termination</h2>
          <p className="text-slate-600">
            We may suspend or terminate access for material breaches, fraud, abuse, or security risks. You may stop
            using the service at any time and request account closure through support.
          </p>
        </section>

        <section className="bg-white rounded-2xl border border-slate-200 p-5">
          <h2 className="text-lg font-medium text-slate-900 mb-4">9. Liability and Consumer Rights</h2>
          <p className="text-slate-600 mb-3">
            To the extent permitted by law, our liability is limited to the amount paid by you for the affected
            service period or re-supply of services. Nothing in these Terms excludes rights that cannot be excluded
            under mandatory consumer laws.
          </p>
          <div className="bg-slate-50 rounded-lg p-4 text-sm text-slate-600">
            Mandatory protections may include the New Zealand Consumer Guarantees Act 1993 and Australian Consumer Law
            where applicable.
          </div>
        </section>

        <section className="bg-white rounded-2xl border border-slate-200 p-5">
          <h2 className="text-lg font-medium text-slate-900 mb-4 flex items-center gap-2">
            <Scale className="w-6 h-6 text-slate-700" />
            10. Governing Law and Disputes
          </h2>
          <p className="text-slate-600 mb-3">
            Unless otherwise required by mandatory law, these Terms are governed by New Zealand law. Disputes should
            first be raised with us in good faith so we can attempt resolution quickly.
          </p>
          <p className="text-slate-600">
            If unresolved, either party may use courts or complaint pathways available under applicable AU/NZ laws.
          </p>
        </section>

        <section className="bg-white rounded-2xl border border-slate-200 p-5">
          <h2 className="text-lg font-medium text-slate-900 mb-4">11. Changes to These Terms</h2>
          <p className="text-slate-600">
            We may update these Terms to reflect legal, product, or operational changes. Material changes will be
            communicated through in-product notice, email, or both before taking effect where required.
          </p>
        </section>

        <section className="bg-white rounded-2xl border border-slate-200 p-5">
          <h2 className="text-lg font-medium text-slate-900 mb-4 flex items-center gap-2">
            <Mail className="w-6 h-6 text-indigo-600" />
            12. Contact
          </h2>
          <p className="text-slate-600">
            Terms questions, legal requests, and complaints: <span className="font-semibold text-slate-900">{supportEmail}</span>
          </p>
        </section>
      </div>
    </div>
  );
}

export default TermsAndConditions;
