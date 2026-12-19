'use client';

import Link from 'next/link';
import { LogoMode } from '@/types/site';

interface BrandLogoProps {
  name: string;
  logoUrl: string;
  logoMode: LogoMode;
  size?: 'sm' | 'md' | 'lg';
}

export function BrandLogo({
  name,
  logoUrl,
  logoMode,
  size = 'md',
}: BrandLogoProps) {
  const heightClass =
    size === 'sm' ? 'h-8' : size === 'lg' ? 'h-12' : 'h-9 sm:h-10';

  if (!logoUrl) {
    return (
      <Link
        href="/"
        className="inline-flex items-center gap-2 font-display text-lg font-bold tracking-tight text-white"
      >
        <span>{name}</span>
        <span className="h-1.5 w-1.5 rounded-full bg-indigo-500" />
      </Link>
    );
  }

  return (
    <Link href="/" className="inline-flex items-center gap-2.5 group">
      {logoMode === 'pill' ? (
        <span className="inline-flex items-center rounded-lg bg-white px-2.5 py-1 shadow-sm transition-transform group-hover:scale-[1.02]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={logoUrl}
            alt={name}
            className={`${heightClass} w-auto object-contain`}
          />
        </span>
      ) : logoMode === 'invert' ? (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
          src={logoUrl}
          alt={name}
          className={`${heightClass} w-auto object-contain invert mix-blend-screen transition-opacity group-hover:opacity-90`}
        />
      ) : (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
          src={logoUrl}
          alt={name}
          className={`${heightClass} w-auto rounded-md object-contain`}
        />
      )}
    </Link>
  );
}
