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
    size === 'sm' ? 'h-7 w-7' : size === 'lg' ? 'h-10 w-10' : 'h-8 w-8';

  return (
    <Link href="/" className="inline-flex shrink-0 items-center gap-2.5 group">
      {logoUrl ? (
        logoMode === 'pill' ? (
          <span className="inline-flex items-center rounded-lg bg-white px-2 py-1 shadow-sm transition-transform group-hover:scale-[1.02]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={logoUrl}
              alt={name}
              className={`${heightClass} object-contain`}
            />
          </span>
        ) : logoMode === 'invert' ? (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={logoUrl}
            alt={name}
            className={`${heightClass} rounded-md object-cover object-left invert mix-blend-screen transition-opacity group-hover:opacity-90`}
          />
        ) : (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={logoUrl}
            alt={name}
            className={`${heightClass} rounded-md object-contain`}
          />
        )
      ) : null}

      <span className="font-display text-base font-bold tracking-tight text-white sm:text-lg whitespace-nowrap">
        {name}
        <span className="text-indigo-500">.</span>
      </span>
    </Link>
  );
}
