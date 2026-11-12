import React from 'react';

interface NexpertMarkProps {
  className?: string;
}

/**
 * Nexpert brand mark — an abstract "doorway aperture" (the product's core
 * metaphor: 12 university doors, some open, some narrowing, some closed).
 *
 * A freestanding geometric mark (no enclosing box, no letterform) in the
 * Australian eucalyptus→sandstone-gold gradient. The arched doorway suggests
 * an open path; the gold beam is the light of opportunity spilling through.
 */
export function NexpertMark({ className = 'h-9 w-9' }: NexpertMarkProps) {
  return (
    <svg viewBox="0 0 44 44" className={className} aria-hidden="true" fill="none">
      <defs>
        <linearGradient id="nx-mark-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#1B5E4A" />
          <stop offset="1" stopColor="#C9A227" />
        </linearGradient>
      </defs>
      {/* arched doorway (the door aperture) */}
      <path
        d="M10 36 V19 a12 12 0 0 1 24 0 V36"
        stroke="url(#nx-mark-g)"
        strokeWidth="5"
        strokeLinecap="round"
        fill="none"
      />
      {/* the door leaf, ajar — offset right so light can pass */}
      <path
        d="M12 36 V19 a10 10 0 0 1 10.5 9.2 V36"
        fill="url(#nx-mark-g)"
        opacity="0.55"
      />
      {/* light beam spilling through the open door */}
      <path d="M23 10 L37 35 L20 35 Z" fill="#C9A227" opacity="0.85" />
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
  wordmarkClassName = 'text-xl font-bold tracking-tight text-[#1c241f]',
}: NexpertLogoProps) {
  return (
    <span className={className}>
      <NexpertMark className={markClassName} />
      <span className={wordmarkClassName}>Nexpert</span>
    </span>
  );
}
