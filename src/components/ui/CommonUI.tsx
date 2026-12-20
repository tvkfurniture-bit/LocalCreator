import {
  useEffect,
  useState,
  type ButtonHTMLAttributes,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from 'react';
import { Check, Copy, Loader2, Share2, X } from 'lucide-react';
import { buildWhatsAppShareUrl } from '../../utils/formatters';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  icon?: ReactNode;
}

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  icon,
  children,
  className = '',
  disabled,
  type = 'button',
  ...rest
}: ButtonProps) {
  const base =
    'inline-flex items-center justify-center gap-2 rounded-full font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-55';

  const variants: Record<NonNullable<ButtonProps['variant']>, string> = {
    primary: 'bg-[#FF0000] text-white hover:bg-[#CC0000] shadow-xs',
    secondary:
      'bg-[#0F0F0F] text-white hover:bg-neutral-800 dark:bg-[#F1F1F1] dark:text-[#0F0F0F] dark:hover:bg-neutral-200',
    outline:
      'border border-neutral-300 bg-white text-neutral-900 hover:bg-neutral-100 dark:border-neutral-700 dark:bg-[#181818] dark:text-neutral-100 dark:hover:bg-[#272727]',
    ghost:
      'bg-transparent text-neutral-700 hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-[#272727]',
    danger: 'bg-rose-600 text-white hover:bg-rose-700',
  };

  const sizes: Record<NonNullable<ButtonProps['size']>, string> = {
    sm: 'min-h-[38px] px-3.5 py-1.5 text-xs',
    md: 'min-h-[44px] px-5 py-2.5 text-sm',
    lg: 'min-h-[48px] px-6 py-3 text-base',
  };

  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`${base} ${variants[variant]} ${sizes[size]} ${className}`}
      {...rest}
    >
      {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : icon}
      <span>{children}</span>
    </button>
  );
}

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  helperText?: string;
}

export function Input({ label, error, helperText, id, className = '', ...rest }: InputProps) {
  const inputId = id || `input-${label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
  return (
    <div className="w-full">
      <label
        htmlFor={inputId}
        className="mb-1.5 block text-xs font-semibold tracking-wide text-neutral-700 dark:text-neutral-300"
      >
        {label}
        {rest.required && <span className="ml-0.5 text-[#FF0000]">*</span>}
      </label>
      <input
        id={inputId}
        className={`min-h-[44px] w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-neutral-900 placeholder:text-neutral-400 transition dark:bg-[#121212] dark:text-neutral-100 dark:placeholder:text-neutral-500 ${
          error
            ? 'border-rose-500 focus:border-rose-500'
            : 'border-neutral-300 focus:border-[#0F0F0F] dark:border-neutral-700 dark:focus:border-[#3EA6FF]'
        } ${className}`}
        {...rest}
      />
      {error && <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">{error}</p>}
      {!error && helperText && (
        <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">{helperText}</p>
      )}
    </div>
  );
}

interface TextAreaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  error?: string;
  helperText?: string;
}

export function TextArea({ label, error, helperText, id, className = '', ...rest }: TextAreaProps) {
  const areaId = id || `textarea-${label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
  return (
    <div className="w-full">
      <label
        htmlFor={areaId}
        className="mb-1.5 block text-xs font-semibold tracking-wide text-neutral-700 dark:text-neutral-300"
      >
        {label}
        {rest.required && <span className="ml-0.5 text-[#FF0000]">*</span>}
      </label>
      <textarea
        id={areaId}
        className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-neutral-900 placeholder:text-neutral-400 transition dark:bg-[#121212] dark:text-neutral-100 dark:placeholder:text-neutral-500 ${
          error
            ? 'border-rose-500 focus:border-rose-500'
            : 'border-neutral-300 focus:border-[#0F0F0F] dark:border-neutral-700 dark:focus:border-[#3EA6FF]'
        } ${className}`}
        {...rest}
      />
      {error && <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">{error}</p>}
      {!error && helperText && (
        <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">{helperText}</p>
      )}
    </div>
  );
}

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  options: Array<{ value: string; label: string }>;
  error?: string;
}

export function Select({ label, options, error, id, className = '', ...rest }: SelectProps) {
  const selectId = id || `select-${label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
  return (
    <div className="w-full">
      <label
        htmlFor={selectId}
        className="mb-1.5 block text-xs font-semibold tracking-wide text-neutral-700 dark:text-neutral-300"
      >
        {label}
        {rest.required && <span className="ml-0.5 text-[#FF0000]">*</span>}
      </label>
      <select
        id={selectId}
        className={`min-h-[44px] w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-neutral-900 transition dark:bg-[#121212] dark:text-neutral-100 ${
          error
            ? 'border-rose-500'
            : 'border-neutral-300 focus:border-[#0F0F0F] dark:border-neutral-700 dark:focus:border-[#3EA6FF]'
        } ${className}`}
        {...rest}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      {error && <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">{error}</p>}
    </div>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const normalized = (status || '').toLowerCase();
  let tone =
    'bg-neutral-100 text-neutral-800 border-neutral-200 dark:bg-neutral-800 dark:text-neutral-200 dark:border-neutral-700';

  if (
    [
      'verified',
      'active',
      'approved',
      'published',
      'completed_settled',
      'paid',
      'converted',
      'resolved',
      'selected',
      'accepted',
    ].includes(normalized)
  ) {
    tone =
      'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/60';
  } else if (
    [
      'pending',
      'pending_approval',
      'brief_submitted',
      'creators_matched',
      'brand_approved',
      'in_production',
      'content_submitted',
      'requested',
      'in_progress',
      'invited',
      'suggested',
      'new',
      'contacted',
      'pitch_sent',
      'meeting_booked',
    ].includes(normalized)
  ) {
    tone =
      'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800/60';
  } else if (
    ['rejected', 'suspended', 'cancelled', 'declined', 'lost', 'past_due', 'revision_requested', 'error'].includes(
      normalized
    )
  ) {
    tone =
      'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-800/60';
  }

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tracking-tight ${tone}`}
    >
      {status.replace(/_/g, ' ')}
    </span>
  );
}

export function StatCard({
  label,
  value,
  subtext,
  icon,
  accentRed = false,
}: {
  label: string;
  value: string | number;
  subtext?: string;
  icon?: ReactNode;
  accentRed?: boolean;
}) {
  return (
    <div className="yt-card-interactive rounded-2xl p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
            {label}
          </p>
          <p
            className={`mt-1.5 font-mono-nums text-2xl font-extrabold tracking-tight ${
              accentRed ? 'text-[#FF0000]' : 'text-neutral-900 dark:text-white'
            }`}
          >
            {value}
          </p>
        </div>
        {icon && (
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-neutral-100 text-neutral-700 dark:bg-[#272727] dark:text-neutral-200">
            {icon}
          </div>
        )}
      </div>
      {subtext && (
        <p className="mt-2 truncate text-xs text-neutral-500 dark:text-neutral-400">{subtext}</p>
      )}
    </div>
  );
}

export function Modal({
  isOpen,
  onClose,
  title,
  children,
  maxWidth = 'max-w-2xl',
}: {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  maxWidth?: string;
}) {
  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/65 p-0 backdrop-blur-xs sm:items-center sm:p-4"
    >
      <div
        className={`flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-2xl border border-neutral-200 bg-white shadow-2xl sm:rounded-2xl dark:border-neutral-800 dark:bg-[#181818] ${maxWidth}`}
      >
        <div className="flex items-center justify-between border-b border-neutral-200 px-5 py-4 dark:border-neutral-800">
          <h3 className="text-base font-bold text-neutral-900 sm:text-lg dark:text-white">
            {title}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-[#272727] dark:hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="overflow-y-auto p-5 pb-safe">{children}</div>
      </div>
    </div>
  );
}

export function Skeleton({ className = 'h-6 w-full' }: { className?: string }) {
  return <div className={`yt-skeleton rounded-lg ${className}`} aria-hidden="true" />;
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon?: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-neutral-300 bg-white px-6 py-12 text-center dark:border-neutral-800 dark:bg-[#181818]">
      {icon && (
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-neutral-100 text-neutral-500 dark:bg-[#272727] dark:text-neutral-400">
          {icon}
        </div>
      )}
      <h4 className="text-base font-bold text-neutral-900 dark:text-white">{title}</h4>
      <p className="mt-1 max-w-md text-sm text-neutral-600 dark:text-neutral-400">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function ShareButtons({
  shareText,
  shareUrl,
  compact = false,
}: {
  shareText: string;
  shareUrl: string;
  compact?: boolean;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  const whatsAppHref = buildWhatsAppShareUrl(`${shareText} ${shareUrl}`);

  return (
    <div className="flex flex-wrap items-center gap-2">
      <a
        href={whatsAppHref}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700"
      >
        <Share2 className="h-3.5 w-3.5" />
        <span>{compact ? 'WhatsApp' : 'Share on WhatsApp'}</span>
      </a>
      <button
        type="button"
        onClick={() => void handleCopy()}
        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-neutral-300 bg-white px-3.5 py-2 text-xs font-semibold text-neutral-800 transition hover:bg-neutral-100 dark:border-neutral-700 dark:bg-[#212121] dark:text-neutral-200 dark:hover:bg-[#2F2F2F]"
      >
        {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
        <span>{copied ? 'Copied' : compact ? 'Copy' : 'Copy Link'}</span>
      </button>
    </div>
  );
}
