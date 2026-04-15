import React from 'react';
import { ArrowLeft, Mail, MessageCircle } from 'lucide-react';

interface ContactPageProps {
  onBack?: () => void;
}

export function ContactPage({ onBack }: ContactPageProps) {
  return (
    <div className="min-h-screen bg-slate-50">
      <div className="bg-gradient-to-r from-emerald-600 to-emerald-700 text-white py-16">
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
            <Mail className="w-8 h-8" />
            <span className="text-sm font-medium bg-white/20 px-3 py-1 rounded-full">Contact</span>
          </div>
          <h1 className="text-4xl font-bold mb-2">Get in touch with the Nexpert team.</h1>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-6 py-12">
        <div className="grid gap-6 sm:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
            <div className="flex items-center gap-3 text-emerald-700">
              <Mail className="h-6 w-6" />
              <span className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">General enquiries</span>
            </div>
            <a
              href="mailto:contact@nexpert.co.nz"
              className="mt-4 block text-lg font-semibold text-slate-900 hover:text-sky-700"
            >
              contact@nexpert.co.nz
            </a>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
            <div className="flex items-center gap-3 text-emerald-700">
              <MessageCircle className="h-6 w-6" />
              <span className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">Support</span>
            </div>
            <a
              href="mailto:support@nexpert.co.nz"
              className="mt-4 block text-lg font-semibold text-slate-900 hover:text-sky-700"
            >
              support@nexpert.co.nz
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ContactPage;
