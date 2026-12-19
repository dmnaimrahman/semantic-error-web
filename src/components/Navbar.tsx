'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { SiteConfig } from '@/types/site';
import { BrandLogo } from './BrandLogo';

export function Navbar({ config }: { config: SiteConfig }) {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-3 z-50 mx-auto w-full max-w-6xl px-4">
      <div className="flex items-center justify-between gap-4 rounded-xl border border-white/15 bg-black/85 px-4 py-2.5 backdrop-blur-xl shadow-[0_10px_40px_rgba(0,0,0,0.65)]">
        <BrandLogo
          name={config.brand.name}
          logoUrl={config.brand.logoUrl}
          logoMode={config.brand.logoMode}
          size="md"
        />

        <nav aria-label="Primary Navigation" className="se-nav-desktop">
          {config.header.navLinks.map((link) => (
            <Link
              key={link.id}
              href={link.href}
              target={link.isExternal ? '_blank' : undefined}
              rel={link.isExternal ? 'noopener noreferrer' : undefined}
              className="relative inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-[13px] font-medium text-zinc-300 transition-colors hover:text-white"
            >
              <span>{link.label}</span>
              {link.hasDot && (
                <span className="h-1.5 w-1.5 rounded-full bg-indigo-500 shadow-[0_0_8px_#6366f1]" />
              )}
            </Link>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <Link
            href={config.header.ctaHref}
            className="se-cta-desktop group gap-1.5 whitespace-nowrap"
          >
            <span className="inline-flex items-center rounded-md bg-white px-4 py-2 text-[11px] font-bold uppercase tracking-[0.12em] text-black transition-colors group-hover:bg-zinc-200">
              {config.header.ctaText}
            </span>
            <span className="mz-arrow-box inline-flex h-8 w-8 items-center justify-center rounded-md border border-white/25 bg-white/[0.05] text-white transition-colors group-hover:border-indigo-400 group-hover:bg-indigo-500/20">
              <ArrowUpRight className="mz-arrow-primary h-3.5 w-3.5" />
              <ArrowUpRight className="mz-arrow-secondary h-3.5 w-3.5" />
            </span>
          </Link>

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label="Toggle Menu"
            className="se-mobile-toggle h-9 w-9 items-center justify-center rounded-md border border-white/15 text-zinc-200 transition hover:bg-white/10"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="mt-2 rounded-xl border border-white/15 bg-zinc-950/95 p-4 backdrop-blur-xl">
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
