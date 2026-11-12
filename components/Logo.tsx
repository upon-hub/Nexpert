import React from 'react';

interface NexpertMarkProps {
  className?: string;
}

/**
 * Nexpert brand mark — an "open door" glyph (the product's core metaphor:
 * 12 university doors, some open, some narrowing, some closed).
 * A rounded gradient tile with a doorway arch and a light beam spilling
 * through the open door.
 */
export function NexpertMark({ className = 'h-9 w-9' }: NexpertMarkProps) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="nx-mark-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#4F6CF7" />
          <stop offset="1" stopColor="#8B5CF6" />
        </linearGradient>
      </defs>
      <rect width="40" height="40" rx="12" fill="url(#nx-mark-g)" />
      {/* doorway arch (translucent, the "door opening") */}
      <path
        d="M12.5 16.5 a7.5 7.5 0 0 1 15 0 v11.5 h-15 z"
        fill="#ffffff"
        fillOpacity="0.16"
      />
      {/* open door leaf (ajar to the left) */}
      <path
        d="M12.5 16.5 a7.5 7.5 0 0 1 7.5 7.5 v11 h-7.5 z"
        fill="#ffffff"
      />
      {/* light beam spilling through */}
      <path d="M27.5 13 L33.5 28 L23.5 28 z" fill="#ffffff" fillOpacity="0.30" />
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
  wordmarkClassName = 'text-xl font-bold tracking-tight text-slate-900',
}: NexpertLogoProps) {
  return (
    <span className={className}>
      <NexpertMark className={markClassName} />
      <span className={wordmarkClassName}>Nexpert</span>
    </span>
  );
}
