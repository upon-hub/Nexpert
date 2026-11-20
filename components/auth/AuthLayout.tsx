import React from 'react';
import { DoorOpen } from 'lucide-react';
import { NexpertMark, NexpertLogo } from '../Logo';

interface AuthLayoutProps {
  children: React.ReactNode;
}

export function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <div className="min-h-screen bg-[#f8fafc] flex">
      {/* Brand panel — eucalyptus green, not navy */}
      <div className="hidden xl:flex xl:w-5/12 bg-gradient-to-r from-[#0ea5e9] to-[#2563eb] p-8 flex-col justify-between relative overflow-hidden">
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(40rem 34rem at 80% -10%, rgba(255,255,255,0.55), transparent 60%), radial-gradient(30rem 28rem at -10% 110%, rgba(255,255,255,0.28), transparent 60%)',
          }}
        />
        <div className="relative">
          <NexpertLogo
            markClassName="h-10 w-10"
            wordmarkClassName="text-xl font-bold tracking-tight text-white"
          />
        </div>

        <div className="relative space-y-6">
          <h1 className="text-3xl font-extrabold leading-tight tracking-[-0.02em] text-white">
            Know which doors
            <br />
            are open for your child.
          </h1>
          <p className="text-base text-white/70">
            Nexpert maps all 12 university pathways — open, narrowing, or closed —
            so you act on facts, not guesswork, before it's too late to change course.
          </p>

          <div className="grid grid-cols-3 gap-4 pt-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-white">12</div>
              <div className="text-xs text-white/60">University doors</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-white">3</div>
              <div className="text-xs text-white/60">Countries mapped</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-white">100%</div>
              <div className="text-xs text-white/60">Deterministic</div>
            </div>
          </div>
        </div>

        <div className="relative flex items-center gap-2 text-white/50 text-xs">
          <DoorOpen className="h-4 w-4" />
          Trusted by families across New Zealand &amp; Australia
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-5 sm:p-8">
        <div className="w-full max-w-md">
          <div className="xl:hidden flex items-center justify-center gap-3 mb-6">
            <NexpertMark className="h-9 w-9" />
            <span className="text-xl font-bold tracking-tight text-[#0f172a]">Nexpert</span>
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}
