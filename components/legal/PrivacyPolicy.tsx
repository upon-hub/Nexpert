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
} from 'lucide-react';

interface PrivacyPolicyProps {
  onBack?: () => void;
}

export function PrivacyPolicy({ onBack }: PrivacyPolicyProps) {
  const lastUpdated = '15 January 2024';
  const version = '1.0.0';

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-16">
        <div className="max-w-4xl mx-auto px-6">
          <div className="flex items-center gap-3 mb-4">
            <Shield className="w-8 h-8" />
            <span className="text-sm font-medium bg-white/20 px-3 py-1 rounded-full">
              GDPR Compliant
            </span>
          </div>
          <h1 className="text-4xl font-bold mb-4">Privacy Policy</h1>
          <p className="text-indigo-100">
            Last updated: {lastUpdated} | Version {version}
          </p>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-6 py-12">
        {/* Quick Summary */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8 mb-8">
          <h2 className="text-xl font-bold text-slate-900 mb-4">Quick Summary</h2>
          <div className="grid md:grid-cols-2 gap-6">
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
        <div className="bg-indigo-50 rounded-2xl p-6 mb-8">
          <h2 className="font-bold text-slate-900 mb-4">Contents</h2>
          <nav className="grid md:grid-cols-2 gap-2">
            {[
              { id: 'data-collection', label: '1. Data We Collect' },
              { id: 'data-use', label: '2. How We Use Your Data' },
              { id: 'data-sharing', label: '3. Data Sharing' },
              { id: 'data-storage', label: '4. Data Storage & Security' },
              { id: 'your-rights', label: '5. Your Rights (GDPR)' },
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
        <div className="space-y-12">
          {/* Section 1: Data Collection */}
          <section id="data-collection" className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
            <h2 className="text-2xl font-bold text-slate-900 mb-6 flex items-center gap-3">
              <span className="w-8 h-8 bg-indigo-100 rounded-lg flex items-center justify-center text-indigo-600 font-bold">1</span>
              Data We Collect
            </h2>

            <div className="space-y-6">
              <div>
                <h3 className="font-semibold text-slate-900 mb-2">Information You Provide</h3>
                <ul className="list-disc list-inside text-slate-600 space-y-1">
                  <li>Account information (name, email, password)</li>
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
          <section id="data-use" className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
            <h2 className="text-2xl font-bold text-slate-900 mb-6 flex items-center gap-3">
              <span className="w-8 h-8 bg-indigo-100 rounded-lg flex items-center justify-center text-indigo-600 font-bold">2</span>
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
              <h4 className="font-semibold text-slate-900 mb-2">Legal Basis for Processing (GDPR Article 6)</h4>
              <ul className="text-sm text-slate-600 space-y-1">
                <li><strong>Consent:</strong> Marketing, AI training, analytics</li>
                <li><strong>Contract:</strong> Service delivery, account management</li>
                <li><strong>Legitimate Interest:</strong> Security, fraud prevention</li>
                <li><strong>Legal Obligation:</strong> Tax records, regulatory compliance</li>
              </ul>
            </div>
          </section>

          {/* Section 3: Data Sharing */}
          <section id="data-sharing" className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
            <h2 className="text-2xl font-bold text-slate-900 mb-6 flex items-center gap-3">
              <span className="w-8 h-8 bg-indigo-100 rounded-lg flex items-center justify-center text-indigo-600 font-bold">3</span>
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
                    Data may be processed in countries outside NZ/AU. We use Standard Contractual Clauses for protection.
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

          {/* Section 4: Data Storage & Security */}
          <section id="data-storage" className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
            <h2 className="text-2xl font-bold text-slate-900 mb-6 flex items-center gap-3">
              <span className="w-8 h-8 bg-indigo-100 rounded-lg flex items-center justify-center text-indigo-600 font-bold">4</span>
              Data Storage & Security
            </h2>

            <div className="grid md:grid-cols-2 gap-6">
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
                  72-hour notification as per GDPR Article 33/34
                </p>
              </div>
            </div>
          </section>

          {/* Section 5: Your Rights */}
          <section id="your-rights" className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
            <h2 className="text-2xl font-bold text-slate-900 mb-6 flex items-center gap-3">
              <span className="w-8 h-8 bg-indigo-100 rounded-lg flex items-center justify-center text-indigo-600 font-bold">5</span>
              Your Rights (GDPR)
            </h2>

            <div className="space-y-4">
              {[
                { title: 'Right of Access (Art. 15)', desc: 'Request a copy of all data we hold about you' },
                { title: 'Right to Rectification (Art. 16)', desc: 'Correct inaccurate personal data' },
                { title: 'Right to Erasure (Art. 17)', desc: 'Request deletion of your data ("right to be forgotten")' },
                { title: 'Right to Restrict Processing (Art. 18)', desc: 'Limit how we use your data' },
                { title: 'Right to Data Portability (Art. 20)', desc: 'Receive your data in a structured, machine-readable format' },
                { title: 'Right to Object (Art. 21)', desc: 'Object to processing based on legitimate interests' },
                { title: 'Right to Withdraw Consent (Art. 7)', desc: 'Withdraw consent at any time where processing is based on consent' },
              ].map((right, i) => (
                <div key={i} className="flex items-start gap-3 p-3 bg-slate-50 rounded-lg">
                  <div className="w-6 h-6 bg-indigo-600 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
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
                To exercise any of these rights, go to Settings Privacy or contact us at privacy@nexpert.app.
                We will respond within 30 days as required by GDPR.
              </p>
            </div>
          </section>

          {/* Section 6: Cookies */}
          <section id="cookies" className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
            <h2 className="text-2xl font-bold text-slate-900 mb-6 flex items-center gap-3">
              <span className="w-8 h-8 bg-indigo-100 rounded-lg flex items-center justify-center text-indigo-600 font-bold">6</span>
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
          <section id="children" className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
            <h2 className="text-2xl font-bold text-slate-900 mb-6 flex items-center gap-3">
              <span className="w-8 h-8 bg-indigo-100 rounded-lg flex items-center justify-center text-indigo-600 font-bold">7</span>
              Children's Privacy
            </h2>

            <p className="text-slate-600 mb-4">
              Nexpert is designed for students aged 13 and above. For users under 16:
            </p>
            <ul className="list-disc list-inside text-slate-600 space-y-2">
              <li>Parent or guardian consent is required for account creation</li>
              <li>Parents can manage their child's data through Family accounts</li>
              <li>Enhanced data protection measures apply</li>
              <li>No marketing communications without explicit parental consent</li>
            </ul>
          </section>

          {/* Section 8: Data Retention */}
          <section id="retention" className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
            <h2 className="text-2xl font-bold text-slate-900 mb-6 flex items-center gap-3">
              <span className="w-8 h-8 bg-indigo-100 rounded-lg flex items-center justify-center text-indigo-600 font-bold">8</span>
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
          <section id="changes" className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
            <h2 className="text-2xl font-bold text-slate-900 mb-6 flex items-center gap-3">
              <span className="w-8 h-8 bg-indigo-100 rounded-lg flex items-center justify-center text-indigo-600 font-bold">9</span>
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
          <section id="contact" className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
            <h2 className="text-2xl font-bold text-slate-900 mb-6 flex items-center gap-3">
              <span className="w-8 h-8 bg-indigo-100 rounded-lg flex items-center justify-center text-indigo-600 font-bold">10</span>
              Contact Us
            </h2>

            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <Mail className="w-5 h-5 text-indigo-600 mt-1" />
                <div>
                  <h3 className="font-semibold text-slate-900">Data Protection Officer</h3>
                  <p className="text-slate-600">privacy@nexpert.app</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Globe className="w-5 h-5 text-indigo-600 mt-1" />
                <div>
                  <h3 className="font-semibold text-slate-900">Supervisory Authority</h3>
                  <p className="text-slate-600">
                    Office of the Privacy Commissioner (NZ) - privacy.org.nz
                  </p>
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* Footer */}
        <div className="mt-12 text-center text-sm text-slate-500">
          <p>
            This Privacy Policy complies with the NZ Privacy Act 2020, Australian Privacy Act 1988,
            and the EU General Data Protection Regulation (GDPR).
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
