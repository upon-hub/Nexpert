import React from 'react';
import { Sparkles } from 'lucide-react';

interface AuthLayoutProps {
  children: React.ReactNode;
}

export function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 via-white to-indigo-50 flex">
      <div className="hidden xl:flex xl:w-5/12 bg-slate-900 p-5 flex-col justify-between">
        <div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white/10 rounded-lg flex items-center justify-center">
              <Sparkles className="w-7 h-7 text-white" />
            </div>
            <span className="text-lg font-medium text-white">Nexpert</span>
          </div>
        </div>

        <div className="space-y-4">
          <h1 className="text-xl font-medium text-white leading-tight">
            Your academic journey,<br />
            expertly planned.
          </h1>
          <p className="text-base text-slate-300">
            Join thousands of students and parents who use Nexpert to navigate the path to top universities.
          </p>

          <div className="grid grid-cols-3 gap-4 pt-6">
            <div className="text-center">
              <div className="text-xl font-medium text-white">100</div>
              <div className="text-xs text-slate-300">Top Universities</div>
            </div>
            <div className="text-center">
              <div className="text-xl font-medium text-white">3</div>
              <div className="text-xs text-slate-300">Curriculums</div>
            </div>
            <div className="text-center">
              <div className="text-xl font-medium text-white">AI</div>
              <div className="text-xs text-slate-300">Powered</div>
            </div>
          </div>
        </div>

        <div className="text-slate-400 text-xs">
          Trusted by schools across New Zealand
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-5 sm:p-5">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
          <div className="xl:hidden flex items-center justify-center gap-3 mb-6">
            <div className="w-9 h-9 bg-indigo-600 rounded-lg flex items-center justify-center">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-medium text-gray-900">Nexpert</span>
          </div>

          {children}
        </div>
      </div>
    </div>
  );
}
