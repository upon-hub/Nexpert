import React from 'react';
import {
  Shield,
  Lock,
  Eye,
  Download,
  Trash2,
  Bell,
  Globe,
  Server,
  Clock,
  Mail,
  ChevronRight,
  ArrowLeft,
} from 'lucide-react';

interface PrivacyPolicyProps {
  onBack?: () => void;
}

export function PrivacyPolicy({ onBack }: PrivacyPolicyProps) {
  const lastUpdated = '26 March 2026';
  const version = '2.1.0';

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-4">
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
            <Shield className="w-8 h-8" />
            <span className="text-sm font-medium bg-white/20 px-3 py-1 rounded-full">
              AU/NZ Privacy Ready
            </span>
          </div>
          <h1 className="text-lg font-medium mb-4">Privacy Policy</h1>
          <p className="text-indigo-100">
            Last updated: {lastUpdated} | Version {version}
          </p>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-6 py-3">
        {/* Quick Summary */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5 mb-4">
          <h2 className="text-xl font-medium text-slate-900 mb-4">Quick Summary</h2>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center flex-shrink-0">
                <Lock className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <h3 className="font-semibold text-slate-900">Your Data is Secure</h3>
                <p className="text-sm text-slate-600">
                  We use AES-256 encryption for all personal information
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                <Eye className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <h3 className="font-semibold text-slate-900">Transparency</h3>
                <p className="text-sm text-slate-600">
                  You can view exactly what data we collect about you
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center flex-shrink-0">
                <Download className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <h3 className="font-semibold text-slate-900">Data Portability</h3>
                <p className="text-sm text-slate-600">
                  Export all your data anytime in a machine-readable format
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center flex-shrink-0">
                <Trash2 className="w-5 h-5 text-red-600" />
              </div>
              <div>
                <h3 className="font-semibold text-slate-900">Right to Erasure</h3>
                <p className="text-sm text-slate-600">
                  Delete your account and all associated data at any time
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Table of Contents */}
        <div className="bg-indigo-50 rounded-2xl p-6 mb-4">
          <h2 className="font-medium text-slate-900 mb-4">Contents</h2>
          <nav className="grid md:grid-cols-2 gap-2">
            {[
              { id: 'data-collection', label: '1. Data We Collect' },
              { id: 'data-use', label: '2. How We Use Your Data' },
              { id: 'data-sharing', label: '3. Data Sharing' },
              { id: 'google-oauth', label: '3.5. Google Sign-In Data' },
              { id: 'data-storage', label: '4. Data Storage & Security' },
              { id: 'your-rights', label: '5. Your Rights (AU/NZ Privacy Laws)' },
              { id: 'cookies', label: '6. Cookies & Tracking' },
              { id: 'children', label: '7. Children\'s Privacy' },
              { id: 'retention', label: '8. Data Retention' },
              { id: 'changes', label: '9. Policy Changes' },
              { id: 'contact', label: '10. Contact Us' },
            ].map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className="flex items-center gap-2 text-indigo-700 hover:text-indigo-900 transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
                {item.label}
              </a>
            ))}
          </nav>
        </div>

        {/* Sections */}
        <div className="space-y-4">
          {/* Section 1: Data Collection */}
          <section id="data-collection" className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5">
            <h2 className="text-lg font-medium text-slate-900 mb-6 flex items-center gap-3">
              <span className="w-8 h-8 bg-indigo-100 rounded-lg flex items-center justify-center text-indigo-600 font-medium">1</span>
              Data We Collect
            </h2>

            <div className="space-y-4">
              <div>
                <h3 className="font-semibold text-slate-900 mb-2">Information You Provide</h3>
                <ul className="list-disc list-inside text-slate-600 space-y-1">
                  <li>Account information (name, email, password)</li>
                  <li>When signing in with Google: your Google email address, display name, and profile picture URL (provided by Google OAuth — see Section 3.5)</li>
                  <li>Student profile data (name, age, school, curriculum)</li>
                  <li>Assessment responses and results</li>
                  <li>University preferences and goals</li>
                  <li>AI chatbot conversation history</li>
                  <li>Payment information (processed by Stripe/PayPal)</li>
                </ul>
              </div>

              <div>
                <h3 className="font-semibold text-slate-900 mb-2">Information Collected Automatically</h3>
                <ul className="list-disc list-inside text-slate-600 space-y-1">
                  <li>IP address and device information</li>
                  <li>Browser type and operating system</li>
                  <li>Usage patterns and feature interactions</li>
                  <li>Session duration and page views</li>
                </ul>
              </div>

              <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                <h4 className="font-semibold text-amber-800 mb-1">Sensitive Data</h4>
                <p className="text-sm text-amber-700">
                  We may process special category data including educational records and career assessments.
                  This data is processed with your explicit consent and is subject to enhanced security measures.
                </p>
              </div>
            </div>
          </section>

          {/* Section 2: Data Use */}
          <section id="data-use" className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5">
            <h2 className="text-lg font-medium text-slate-900 mb-6 flex items-center gap-3">
              <span className="w-8 h-8 bg-indigo-100 rounded-lg flex items-center justify-center text-indigo-600 font-medium">2</span>
              How We Use Your Data
            </h2>

            <div className="space-y-4">
              <div className="border-l-4 border-indigo-500 pl-4">
                <h3 className="font-semibold text-slate-900">Service Delivery</h3>
                <p className="text-slate-600">Providing personalized university and career recommendations</p>
              </div>
              <div className="border-l-4 border-green-500 pl-4">
                <h3 className="font-semibold text-slate-900">AI Processing</h3>
                <p className="text-slate-600">Powering our AI counselor with your assessment data (with consent)</p>
              </div>
              <div className="border-l-4 border-purple-500 pl-4">
                <h3 className="font-semibold text-slate-900">Analytics</h3>
                <p className="text-slate-600">Improving our services through anonymized usage analysis</p>
              </div>
              <div className="border-l-4 border-amber-500 pl-4">
                <h3 className="font-semibold text-slate-900">Communication</h3>
                <p className="text-slate-600">Sending service updates and marketing (with consent)</p>
              </div>
            </div>

            <div className="mt-6 bg-slate-50 rounded-lg p-4">
                <h4 className="font-semibold text-slate-900 mb-2">Lawful Basis for Processing</h4>
              <ul className="text-sm text-slate-600 space-y-1">
                <li><strong>Consent:</strong> Marketing, optional analytics, optional AI features</li>
                <li><strong>Contract:</strong> Service delivery, account management, support</li>
                <li><strong>Legitimate Interests:</strong> Security, platform integrity, fraud prevention</li>
                <li><strong>Legal Obligation:</strong> Tax, financial, and regulatory compliance</li>
              </ul>
            </div>
          </section>

          {/* Section 3: Data Sharing */}
          <section id="data-sharing" className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5">
            <h2 className="text-lg font-medium text-slate-900 mb-6 flex items-center gap-3">
              <span className="w-8 h-8 bg-indigo-100 rounded-lg flex items-center justify-center text-indigo-600 font-medium">3</span>
              Data Sharing
            </h2>

            <p className="text-slate-600 mb-4">We share your data only in the following circumstances:</p>

            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <Server className="w-5 h-5 text-slate-400 mt-1" />
                <div>
                  <h3 className="font-semibold text-slate-900">Service Providers</h3>
                  <p className="text-sm text-slate-600">
                    Stripe (payments), Resend (emails), Google (AI services) - all with DPAs in place
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Globe className="w-5 h-5 text-slate-400 mt-1" />
                <div>
                  <h3 className="font-semibold text-slate-900">International Transfers</h3>
                  <p className="text-sm text-slate-600">
                    Data may be processed outside NZ/AU using contractual and technical safeguards designed to meet
                    applicable privacy obligations.
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-6 bg-green-50 border border-green-200 rounded-lg p-4">
              <h4 className="font-semibold text-green-800 mb-1">We Never Sell Your Data</h4>
              <p className="text-sm text-green-700">
                Your personal information is never sold to third parties for marketing purposes.
              </p>
            </div>
          </section>

          {/* Section 3.5: Google Sign-In & Third-Party OAuth Data */}
          <section id="google-oauth" className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5">
            <h2 className="text-lg font-medium text-slate-900 mb-2 flex items-center gap-3">
              <span className="w-8 h-8 bg-indigo-100 rounded-lg flex items-center justify-center text-indigo-600 font-medium text-sm">3.5</span>
              Google Sign-In &amp; Third-Party OAuth Data
            </h2>
            <p className="text-sm text-slate-500 mb-6">
              This section specifically addresses Nexpert's use of Google user data in compliance with the{' '}
              <strong>Google API Services User Data Policy</strong>.
            </p>

            <div className="space-y-4">
              <div className="border-l-4 border-blue-500 pl-4">
                <h3 className="font-semibold text-slate-900 mb-1">Data Accessed from Google</h3>
                <p className="text-sm text-slate-600 mb-2">
                  When you choose "Sign in with Google", we receive the following data from Google via OAuth 2.0 /
                  OpenID Connect:
                </p>
                <ul className="list-disc list-inside text-sm text-slate-600 space-y-1">
                  <li><strong>Email address</strong> — used as your account identifier</li>
                  <li><strong>Display name</strong> — used to personalise your Nexpert profile</li>
                  <li><strong>Profile picture URL</strong> — used as your avatar in the app</li>
                </ul>
                <p className="text-sm text-slate-500 mt-2">
                  We request only the minimum OAuth scopes required: <code className="bg-slate-100 px-1 rounded">email</code> and{' '}
                  <code className="bg-slate-100 px-1 rounded">profile</code>. We do not access Google Drive, Gmail,
                  Calendar, or any other Google services.
                </p>
              </div>

              <div className="border-l-4 border-green-500 pl-4">
                <h3 className="font-semibold text-slate-900 mb-1">Data Usage</h3>
                <p className="text-sm text-slate-600">
                  Google user data is used <strong>exclusively</strong> to:
                </p>
                <ul className="list-disc list-inside text-sm text-slate-600 space-y-1 mt-1">
                  <li>Create or identify your Nexpert account (authentication only)</li>
                  <li>Pre-fill your profile name and avatar</li>
                </ul>
                <p className="text-sm text-slate-600 mt-2">
                  We do <strong>not</strong> use Google user data for advertising, behavioural profiling, training AI
                  models, or any purpose beyond account authentication and profile display.
                </p>
              </div>

              <div className="border-l-4 border-purple-500 pl-4">
                <h3 className="font-semibold text-slate-900 mb-1">Data Sharing</h3>
                <p className="text-sm text-slate-600">
                  Google user data obtained through OAuth is <strong>not shared with any third party</strong>. It is
                  stored solely within Nexpert's own database. Our other service providers (e.g. payment processors,
                  email providers) do not receive your Google-sourced data.
                </p>
              </div>

              <div className="border-l-4 border-amber-500 pl-4">
                <h3 className="font-semibold text-slate-900 mb-1">Data Storage &amp; Protection</h3>
                <p className="text-sm text-slate-600">
                  Your Google email, display name, and profile picture URL are stored in our encrypted database
                  (AES-256 at rest, TLS 1.3 in transit) subject to the same security controls described in Section 4.
                  Access is restricted to authorised Nexpert systems only.
                </p>
              </div>

              <div className="border-l-4 border-red-500 pl-4">
                <h3 className="font-semibold text-slate-900 mb-1">Data Retention &amp; Deletion</h3>
                <p className="text-sm text-slate-600">
                  Google-provided data is retained as part of your account profile for as long as your account is
                  active. To request deletion:
                </p>
                <ul className="list-disc list-inside text-sm text-slate-600 space-y-1 mt-1">
                  <li>In-app: <strong>Settings → Privacy → Delete Account</strong></li>
                  <li>By email: <strong>privacy@nexpert.co.nz</strong> with subject "Delete my account"</li>
                </ul>
                <p className="text-sm text-slate-600 mt-2">
                  Upon deletion, all Google-provided fields are permanently and irreversibly removed from our systems
                  within <strong>30 days</strong>.
                </p>
              </div>
            </div>

            <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
              <p className="text-sm text-blue-700">
                Nexpert's use of information received from Google APIs adheres to the{' '}
                <strong>Google API Services User Data Policy</strong>, including the Limited Use requirements.
              </p>
            </div>
          </section>

          {/* Section 4: Data Storage & Security */}
          <section id="data-storage" className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5">
            <h2 className="text-lg font-medium text-slate-900 mb-6 flex items-center gap-3">
              <span className="w-8 h-8 bg-indigo-100 rounded-lg flex items-center justify-center text-indigo-600 font-medium">4</span>
              Data Storage & Security
            </h2>

            <div className="grid md:grid-cols-2 gap-4">
              <div className="bg-slate-50 rounded-lg p-4">
                <Lock className="w-6 h-6 text-indigo-600 mb-2" />
                <h3 className="font-semibold text-slate-900">Encryption</h3>
                <p className="text-sm text-slate-600">
                  AES-256 encryption for PII at rest, TLS 1.3 in transit
                </p>
              </div>
              <div className="bg-slate-50 rounded-lg p-4">
                <Server className="w-6 h-6 text-indigo-600 mb-2" />
                <h3 className="font-semibold text-slate-900">Infrastructure</h3>
                <p className="text-sm text-slate-600">
                  Hosted on secure VPS with daily encrypted backups
                </p>
              </div>
              <div className="bg-slate-50 rounded-lg p-4">
                <Eye className="w-6 h-6 text-indigo-600 mb-2" />
                <h3 className="font-semibold text-slate-900">Access Control</h3>
                <p className="text-sm text-slate-600">
                  Role-based access with comprehensive audit logging
                </p>
              </div>
              <div className="bg-slate-50 rounded-lg p-4">
                <Bell className="w-6 h-6 text-indigo-600 mb-2" />
                <h3 className="font-semibold text-slate-900">Breach Response</h3>
                <p className="text-sm text-slate-600">
                  Notifiable privacy incident response under applicable AU/NZ legal requirements
                </p>
              </div>
            </div>
          </section>

          {/* Section 5: Your Rights */}
          <section id="your-rights" className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5">
            <h2 className="text-lg font-medium text-slate-900 mb-6 flex items-center gap-3">
              <span className="w-8 h-8 bg-indigo-100 rounded-lg flex items-center justify-center text-indigo-600 font-medium">5</span>
              Your Rights (AU/NZ Privacy Laws)
            </h2>

            <div className="space-y-4">
              {[
                { title: 'Right to Access', desc: 'Request details of the personal information we hold about you' },
                { title: 'Right to Correction', desc: 'Ask us to correct inaccurate, out-of-date, or incomplete data' },
                { title: 'Right to Deletion (where applicable)', desc: 'Request deletion where legal retention is not required' },
                { title: 'Right to Withdraw Consent', desc: 'Withdraw consent for optional processing at any time' },
                { title: 'Right to Complain', desc: 'Raise a complaint with us and, if unresolved, with a regulator' },
                { title: 'Right to Data Export', desc: 'Request a machine-readable copy of supported account data' },
              ].map((right, i) => (
                <div key={i} className="flex items-start gap-3 p-3 bg-slate-50 rounded-lg">
                  <div className="w-6 h-6 bg-indigo-600 rounded-full flex items-center justify-center text-white text-xs font-medium flex-shrink-0">
                    {i + 1}
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-900">{right.title}</h3>
                    <p className="text-sm text-slate-600">{right.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 p-4 bg-indigo-50 rounded-lg">
              <p className="text-sm text-indigo-700">
                To exercise any of these rights, go to Settings Privacy or contact us at privacy@nexpert.co.nz.
                We aim to respond promptly and within applicable legal timeframes.
              </p>
            </div>
          </section>

          {/* Section 6: Cookies */}
          <section id="cookies" className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5">
            <h2 className="text-lg font-medium text-slate-900 mb-6 flex items-center gap-3">
              <span className="w-8 h-8 bg-indigo-100 rounded-lg flex items-center justify-center text-indigo-600 font-medium">6</span>
              Cookies & Tracking
            </h2>

            <table className="w-full text-sm">
              <thead className="bg-slate-50">
                <tr>
                  <th className="text-left p-3 font-semibold">Cookie Type</th>
                  <th className="text-left p-3 font-semibold">Purpose</th>
                  <th className="text-left p-3 font-semibold">Duration</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                <tr>
                  <td className="p-3 font-medium">Essential</td>
                  <td className="p-3 text-slate-600">Authentication, security</td>
                  <td className="p-3 text-slate-600">Session</td>
                </tr>
                <tr>
                  <td className="p-3 font-medium">Functional</td>
                  <td className="p-3 text-slate-600">Remember preferences</td>
                  <td className="p-3 text-slate-600">1 year</td>
                </tr>
                <tr>
                  <td className="p-3 font-medium">Analytics</td>
                  <td className="p-3 text-slate-600">Usage statistics (with consent)</td>
                  <td className="p-3 text-slate-600">2 years</td>
                </tr>
              </tbody>
            </table>
          </section>

          {/* Section 7: Children's Privacy */}
          <section id="children" className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5">
            <h2 className="text-lg font-medium text-slate-900 mb-6 flex items-center gap-3">
              <span className="w-8 h-8 bg-indigo-100 rounded-lg flex items-center justify-center text-indigo-600 font-medium">7</span>
              Children's Privacy
            </h2>

            <p className="text-slate-600 mb-4">
              Nexpert is designed for students aged 13 and above. For users under 16 (or older where local law requires):
            </p>
            <ul className="list-disc list-inside text-slate-600 space-y-2">
              <li>Parent or guardian consent is required for account creation</li>
              <li>Parents can manage their child's data through Family accounts</li>
              <li>Enhanced data protection measures apply</li>
              <li>No marketing communications without explicit parental consent</li>
            </ul>
          </section>

          {/* Section 8: Data Retention */}
          <section id="retention" className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5">
            <h2 className="text-lg font-medium text-slate-900 mb-6 flex items-center gap-3">
              <span className="w-8 h-8 bg-indigo-100 rounded-lg flex items-center justify-center text-indigo-600 font-medium">8</span>
              Data Retention
            </h2>

            <div className="flex items-center gap-2 mb-4">
              <Clock className="w-5 h-5 text-indigo-600" />
              <span className="text-slate-600">How long we keep your data</span>
            </div>

            <table className="w-full text-sm">
              <thead className="bg-slate-50">
                <tr>
                  <th className="text-left p-3 font-semibold">Data Type</th>
                  <th className="text-left p-3 font-semibold">Retention Period</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                <tr>
                  <td className="p-3">Account & Profile Data</td>
                  <td className="p-3 text-slate-600">Until account deletion</td>
                </tr>
                <tr>
                  <td className="p-3">Assessment Results</td>
                  <td className="p-3 text-slate-600">Until account deletion</td>
                </tr>
                <tr>
                  <td className="p-3">AI Conversations</td>
                  <td className="p-3 text-slate-600">1 year (auto-deleted)</td>
                </tr>
                <tr>
                  <td className="p-3">Payment Records</td>
                  <td className="p-3 text-slate-600">7 years (legal requirement)</td>
                </tr>
                <tr>
                  <td className="p-3">Audit Logs</td>
                  <td className="p-3 text-slate-600">2 years (anonymized after)</td>
                </tr>
              </tbody>
            </table>
          </section>

          {/* Section 9: Changes */}
          <section id="changes" className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5">
            <h2 className="text-lg font-medium text-slate-900 mb-6 flex items-center gap-3">
              <span className="w-8 h-8 bg-indigo-100 rounded-lg flex items-center justify-center text-indigo-600 font-medium">9</span>
              Policy Changes
            </h2>

            <p className="text-slate-600">
              We may update this policy periodically. For significant changes:
            </p>
            <ul className="list-disc list-inside text-slate-600 space-y-2 mt-4">
              <li>We will notify you via email 30 days in advance</li>
              <li>A summary of changes will be provided</li>
              <li>Continued use constitutes acceptance of the new policy</li>
              <li>You can export your data before changes take effect</li>
            </ul>
          </section>

          {/* Section 10: Contact */}
          <section id="contact" className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5">
            <h2 className="text-lg font-medium text-slate-900 mb-6 flex items-center gap-3">
              <span className="w-8 h-8 bg-indigo-100 rounded-lg flex items-center justify-center text-indigo-600 font-medium">10</span>
              Contact Us
            </h2>

            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <Mail className="w-5 h-5 text-indigo-600 mt-1" />
                <div>
                  <h3 className="font-semibold text-slate-900">Data Protection Officer</h3>
                  <p className="text-slate-600">privacy@nexpert.co.nz</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Globe className="w-5 h-5 text-indigo-600 mt-1" />
                <div>
                  <h3 className="font-semibold text-slate-900">Supervisory Authority</h3>
                  <p className="text-slate-600">
                    NZ Office of the Privacy Commissioner (privacy.org.nz) or Australian Information Commissioner
                    (oaic.gov.au)
                  </p>
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* Footer */}
        <div className="mt-6 text-center text-sm text-slate-500">
          <p>
            This Privacy Policy is designed to align with the NZ Privacy Act 2020 and the Australian Privacy Act 1988
            (including Australian Privacy Principles), with GDPR concepts applied where relevant.
          </p>
          <p className="mt-2">
            Document ID: PP-{version}-{lastUpdated.replace(/\s/g, '')}
          </p>
        </div>
      </div>
    </div>
  );
}

export default PrivacyPolicy;
