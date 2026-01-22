import React from 'react';
import { Sparkles } from 'lucide-react';

interface AuthLayoutProps {
  children: React.ReactNode;
}

export function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 flex">
      {/* Left Panel - Branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-indigo-600 to-purple-700 p-12 flex-col justify-between">
        <div>
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
              <Sparkles className="w-7 h-7 text-white" />
            </div>
            <span className="text-2xl font-bold text-white">Nexpert</span>
          </div>
        </div>

        <div className="space-y-8">
          <h1 className="text-4xl font-bold text-white leading-tight">
            Your academic journey,<br />
            expertly planned.
          </h1>
          <p className="text-xl text-indigo-100">
            Join thousands of students and parents who use Nexpert to navigate the path to top universities.
          </p>

          <div className="grid grid-cols-3 gap-6 pt-8">
            <div className="text-center">
              <div className="text-4xl font-bold text-white">16</div>
              <div className="text-sm text-indigo-200">Universities</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-white">3</div>
              <div className="text-sm text-indigo-200">Curriculums</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-white">AI</div>
              <div className="text-sm text-indigo-200">Powered</div>
            </div>
          </div>
        </div>

        <div className="text-indigo-200 text-sm">
          Trusted by schools across New Zealand
        </div>
      </div>

      {/* Right Panel - Auth Form */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-lg">
          {/* Mobile Logo */}
          <div className="lg:hidden flex items-center justify-center gap-3 mb-8">
            <div className="w-10 h-10 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-xl flex items-center justify-center">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <span className="text-2xl font-bold text-gray-900">Nexpert</span>
          </div>

          {children}
        </div>
      </div>
    </div>
  );
}
