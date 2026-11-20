import React from 'react';

interface NexpertMarkProps {
  className?: string;
}

/**
 * Nexpert brand mark — an open arch doorway with a beam of light rising
 * through it. The door is the product's core metaphor (12 university doors,
 * open / narrowing / closed); the ascending beam is the path that opens up
 * once you know which doors are open. A warm coral→amber sunrise gradient —
 * bright, positive, forward-looking.
 *
 * Two shapes only: a bold rounded arch + a rising chevron. Reads clearly at
 * favicon size and stays crisp at any scale.
 */
export function NexpertMark({ className = 'h-9 w-9' }: NexpertMarkProps) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true" fill="none">
      <defs>
        <linearGradient id="nx-mark-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FF5A36" />
          <stop offset="1" stopColor="#FFB03A" />
        </linearGradient>
      </defs>
      {/* open arch doorway */}
      <path
        d="M9 41 V21 a15 15 0 0 1 30 0 V41"
        stroke="url(#nx-mark-g)"
        strokeWidth="6"
        strokeLinecap="round"
        fill="none"
      />
      {/* the light — the path revealed through the open door */}
      <path d="M24 13 L35 31 H28.5 L24 24.5 L19.5 31 H13 Z" fill="url(#nx-mark-g)" />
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
  wordmarkClassName = 'text-xl font-extrabold tracking-tight text-[#1a1613]',
}: NexpertLogoProps) {
  return (
    <span className={className}>
      <NexpertMark className={markClassName} />
      <span className={wordmarkClassName}>Nexpert</span>
    </span>
  );
}
