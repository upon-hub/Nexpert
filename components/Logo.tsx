import React from 'react';

interface NexpertMarkProps {
  className?: string;
}

/**
 * Nexpert brand mark — "Open Door + Rising Path".
 * A bold rounded arch (the doorway) with a clean upward arrow rising through
 * it: once you know which doors are open, your path opens up. Bright sky→blue
 * gradient, two shapes only, crisp at favicon size.
 */
export function NexpertMark({ className = 'h-9 w-9' }: NexpertMarkProps) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true" fill="none">
      <defs>
        <linearGradient id="nx-mark-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#38bdf8" />
          <stop offset="1" stopColor="#2563eb" />
        </linearGradient>
      </defs>
      {/* open arch doorway */}
      <path
        d="M12 42 V23 a12 12 0 0 1 24 0 V42"
        stroke="url(#nx-mark-g)"
        strokeWidth="5.5"
        strokeLinecap="round"
        fill="none"
      />
      {/* the rising path */}
      <path d="M24 15 L33 31 H26.7 L24 26.2 L21.3 31 H15 Z" fill="url(#nx-mark-g)" />
    </svg>
  );
}

interface NexpertLogoProps {
  className?: string;
  markClassName?: string;
  wordmarkClassName?: string;
}

export function NexpertLogo({
  className = 'flex items-center gap-2.5',
  markClassName = 'h-9 w-9',
  wordmarkClassName = 'text-xl font-extrabold tracking-tight text-[#0f172a]',
}: NexpertLogoProps) {
  return (
    <span className={className}>
      <NexpertMark className={markClassName} />
      <span className={wordmarkClassName}>Nexpert</span>
    </span>
  );
}
