import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';

interface CtaButtonProps {
  href: string;
  label: string;
  variant?: 'solid' | 'outline';
  className?: string;
}

export function CtaButton({
  href,
  label,
  variant = 'solid',
  className = '',
}: CtaButtonProps) {
  const isSolid = variant === 'solid';

  return (
    <Link
      href={href}
      className={`group inline-flex items-stretch gap-1.5 ${className}`}
    >
      <span
        className={`inline-flex items-center justify-center rounded-md px-5 py-3 text-xs font-semibold uppercase tracking-[0.12em] transition-all duration-200 ${
          isSolid
            ? 'bg-white text-black group-hover:bg-zinc-200'
            : 'border border-white/25 bg-white/[0.03] text-white group-hover:border-white/50 group-hover:bg-white/[0.08]'
        }`}
      >
        {label}
      </span>
      <span
        className={`mz-arrow-box inline-flex w-11 items-center justify-center rounded-md border transition-all duration-200 ${
          isSolid
            ? 'border-white/30 bg-white/[0.06] text-white group-hover:border-indigo-400 group-hover:bg-indigo-500/20'
            : 'border-white/25 bg-white/[0.03] text-white group-hover:border-white/50 group-hover:bg-white/[0.08]'
        }`}
      >
        <ArrowUpRight className="mz-arrow-primary h-4 w-4" />
        <ArrowUpRight className="mz-arrow-secondary h-4 w-4" />
      </span>
    </Link>
  );
}
