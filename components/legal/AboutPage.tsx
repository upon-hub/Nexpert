import React from 'react';
import { ArrowLeft, Info } from 'lucide-react';

interface AboutPageProps {
  onBack?: () => void;
}

export function AboutPage({ onBack }: AboutPageProps) {
  return (
    <div className="min-h-screen bg-slate-50">
      <div className="bg-gradient-to-r from-sky-600 to-sky-700 text-white py-16">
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
            <Info className="w-8 h-8" />
            <span className="text-sm font-medium bg-white/20 px-3 py-1 rounded-full">About Nexpert</span>
          </div>
          <h1 className="text-4xl font-bold mb-2">Built for NZ students and families who want clarity.</h1>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-6 py-12">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <p className="text-lg leading-relaxed text-slate-600">
            Nexpert helps learners map school performance to realistic university pathways using curriculum-aware
            planning, rank score context, and practical next steps.
          </p>
          <p className="mt-6 text-slate-600">
            Official website:{' '}
            <a
              href="https://nexpert.co.nz"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-sky-700 hover:text-sky-800 underline"
            >
              nexpert.co.nz
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}

export default AboutPage;
