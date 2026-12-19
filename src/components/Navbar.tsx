'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Menu, X } from 'lucide-react';
import { SiteConfig } from '@/types/site';
import { BrandLogo } from './BrandLogo';

export function Navbar({ config }: { config: SiteConfig }) {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-3 z-50 mx-auto w-full max-w-6xl px-4">
      <div className="flex items-center justify-between gap-4 rounded-xl border border-white/15 bg-black/80 px-4 py-2.5 backdrop-blur-xl shadow-[0_10px_40px_rgba(0,0,0,0.65)]">
        <BrandLogo
          name={config.brand.name}
          logoUrl={config.brand.logoUrl}
          logoMode={config.brand.logoMode}
          size="md"
        />

        <nav
          aria-label="Primary Navigation"
          className="hidden items-center gap-4 md:flex lg:gap-6"
        >
          {config.header.navLinks.map((link) => (
            <Link
              key={link.id}
              href={link.href}
              target={link.isExternal ? '_blank' : undefined}
              rel={link.isExternal ? 'noopener noreferrer' : undefined}
              className="relative inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-[13px] font-medium text-zinc-200 transition-colors hover:text-white"
            >
              <span>{link.label}</span>
              {link.hasDot && (
                <span className="h-1.5 w-1.5 rounded-full bg-indigo-500 shadow-[0_0_8px_#6366f1]" />
              )}
            </Link>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-2.5">
          <Link
            href={config.header.ctaHref}
            className="hidden whitespace-nowrap rounded-md bg-white px-4 py-2 text-[11px] font-bold uppercase tracking-[0.12em] text-black transition-colors hover:bg-zinc-200 sm:inline-flex"
          >
            {config.header.ctaText}
          </Link>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label="Toggle Menu"
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-white/15 text-zinc-200 transition hover:bg-white/10 md:hidden"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="mt-2 rounded-xl border border-white/15 bg-zinc-950/95 p-4 backdrop-blur-xl md:hidden">
          <div className="flex flex-col gap-2">
            {config.header.navLinks.map((link) => (
              <Link
                key={link.id}
                href={link.href}
                onClick={() => setOpen(false)}
                className="flex items-center justify-between rounded-lg px-3 py-2 text-sm font-medium text-zinc-200 hover:bg-white/5 hover:text-white"
              >
                <span>{link.label}</span>
                {link.hasDot && (
                  <span className="h-2 w-2 rounded-full bg-indigo-500" />
                )}
              </Link>
            ))}
            <Link
              href={config.header.ctaHref}
              onClick={() => setOpen(false)}
              className="mt-2 inline-flex items-center justify-center rounded-md bg-white px-4 py-2.5 text-xs font-bold uppercase tracking-[0.12em] text-black"
            >
              {config.header.ctaText}
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
