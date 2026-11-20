import React from 'react';

interface NexpertMarkProps {
  className?: string;
}

/**
 * Nexpert brand mark — "Sunrise Door".
 * A bold rounded arch (the doorway) framing a rising sun above a horizon line:
 * through the open door, a bright future rises. Sky→blue gradient, three shapes,
 * crisp at favicon size.
 */
export function NexpertMark({ className = 'h-9 w-9' }: NexpertMarkProps) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true" fill="none">
      <defs>
        <linearGradient id="nx-mark-g" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#38bdf8" />
          <stop offset="1" stopColor="#2563eb" />
        </linearGradient>
      </defs>
      {/* open arch doorway */}
      <path
        d="M12 42V23a12 12 0 0 1 24 0v19"
        stroke="url(#nx-mark-g)"
        strokeWidth="5"
        strokeLinecap="round"
        fill="none"
      />
      {/* rising sun */}
      <circle cx="24" cy="26.5" r="6.5" fill="url(#nx-mark-g)" />
      {/* horizon */}
      <line
        x1="17"
        y1="36"
        x2="31"
        y2="36"
        stroke="url(#nx-mark-g)"
        strokeWidth="4"
        strokeLinecap="round"
      />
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
