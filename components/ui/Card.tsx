import { forwardRef, useId } from 'react';
import type {
  ElementType,
  HTMLAttributes,
  KeyboardEvent,
  MouseEvent,
  ReactNode,
} from 'react';

export type CardVariant = 'surface' | 'subtle' | 'outline';
export type CardSize = 'sm' | 'md' | 'lg';
export type CardTone = 'neutral' | 'brand' | 'success' | 'warning' | 'danger';

const sizeClass: Record<CardSize, string> = {
  sm: 'p-3.5 rounded-xl',
  md: 'p-4 rounded-2xl',
  lg: 'p-5 lg:p-6 rounded-xl',
};

const variantClass: Record<CardVariant, string> = {
  surface: 'bg-white border border-slate-200',
  subtle: 'bg-slate-50/60 border border-slate-100',
  outline: 'bg-transparent border border-slate-200',
};

const toneBorder: Record<CardTone, string> = {
  neutral: '',
  brand: 'border-indigo-200',
  success: 'border-emerald-200',
  warning: 'border-amber-200',
  danger: 'border-rose-200',
};

const toneInteractiveBorder: Record<CardTone, string> = {
  neutral: 'hover:border-slate-300',
  brand: 'hover:border-indigo-300',
  success: 'hover:border-emerald-300',
  warning: 'hover:border-amber-300',
  danger: 'hover:border-rose-300',
};

const interactiveBase =
  'transition-shadow hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-300 cursor-pointer';

export interface CardProps extends HTMLAttributes<HTMLElement> {
  as?: 'article' | 'section' | 'div';
  variant?: CardVariant;
  size?: CardSize;
  tone?: CardTone;
  interactive?: boolean;
  fillHeight?: boolean;
  isLoading?: boolean;
  isEmpty?: boolean;
  emptyMessage?: ReactNode;
}

export const Card = forwardRef<HTMLElement, CardProps>(function Card(
  {
    as = 'article',
    variant = 'surface',
    size = 'md',
    tone = 'neutral',
    interactive = false,
    fillHeight = false,
    isLoading = false,
    isEmpty = false,
    emptyMessage = 'Nothing to show yet',
    className,
    children,
    onClick,
    onKeyDown,
    role,
    tabIndex,
    ...rest
  },
  ref,
) {
  const Component = as as ElementType;
  const isClickable = Boolean(onClick);

  const classes = [
    'flex flex-col',
    sizeClass[size],
    variantClass[variant],
    toneBorder[tone],
    fillHeight ? 'h-full' : '',
    interactive ? interactiveBase : '',
    interactive ? toneInteractiveBorder[tone] : '',
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ');

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    onKeyDown?.(event);
    if (!isClickable || event.defaultPrevented) return;
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onClick?.(event as unknown as MouseEvent<HTMLElement>);
    }
  };

  return (
    <Component
      ref={ref}
      className={classes}
      onClick={onClick}
      onKeyDown={isClickable ? handleKeyDown : onKeyDown}
      role={role ?? (isClickable ? 'button' : undefined)}
      tabIndex={tabIndex ?? (isClickable ? 0 : undefined)}
      aria-busy={isLoading || undefined}
      {...rest}
    >
      {isLoading ? <CardSkeleton /> : isEmpty ? <CardEmpty>{emptyMessage}</CardEmpty> : children}
    </Component>
  );
});

interface CardHeaderProps {
  title: ReactNode;
  eyebrow?: ReactNode;
  description?: ReactNode;
  leadingIcon?: ReactNode;
  trailing?: ReactNode;
  titleAs?: 'h2' | 'h3' | 'h4';
  titleId?: string;
  className?: string;
}

export function CardHeader({
  title,
  eyebrow,
  description,
  leadingIcon,
  trailing,
  titleAs = 'h3',
  titleId,
  className,
}: CardHeaderProps) {
  const generatedId = useId();
  const headingId = titleId ?? generatedId;
  const Title = titleAs as ElementType;

  return (
    <header className={`flex items-start justify-between gap-3 ${className ?? ''}`}>
      <div className="flex items-start gap-3 min-w-0">
        {leadingIcon ? (
          <span className="shrink-0 text-slate-500" aria-hidden="true">
            {leadingIcon}
          </span>
        ) : null}
        <div className="min-w-0">
          {eyebrow ? (
            <p className="text-[10px] font-medium text-slate-400 uppercase tracking-widest mb-1">
              {eyebrow}
            </p>
          ) : null}
          <Title id={headingId} className="text-lg font-serif font-medium text-slate-900 truncate">
            {title}
          </Title>
          {description ? (
            <p className="mt-1 text-sm text-slate-500">{description}</p>
          ) : null}
        </div>
      </div>
      {trailing ? <div className="shrink-0">{trailing}</div> : null}
    </header>
  );
}

interface CardBodyProps {
  className?: string;
  children: ReactNode;
}

export function CardBody({ className, children }: CardBodyProps) {
  return <div className={`mt-3 space-y-3 ${className ?? ''}`}>{children}</div>;
}

interface CardFooterProps {
  children: ReactNode;
  divider?: boolean;
  className?: string;
}

export function CardFooter({ children, divider = true, className }: CardFooterProps) {
  const borderClass = divider ? 'mt-3 pt-3 border-t border-slate-200' : 'mt-3';
  return <div className={`${borderClass} ${className ?? ''}`}>{children}</div>;
}

function CardSkeleton() {
  return (
    <div role="status" className="space-y-3 animate-pulse">
      <span className="sr-only">Loading…</span>
      <div className="h-4 bg-slate-100 rounded w-1/3" />
      <div className="h-3 bg-slate-100 rounded" />
      <div className="h-3 bg-slate-100 rounded w-5/6" />
      <div className="h-3 bg-slate-100 rounded w-2/3" />
    </div>
  );
}

interface CardEmptyProps {
  children: ReactNode;
}

function CardEmpty({ children }: CardEmptyProps) {
  return (
    <div role="status" className="text-center text-slate-500 py-3">
      {children}
    </div>
  );
}
