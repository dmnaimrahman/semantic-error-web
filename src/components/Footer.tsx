import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { SiteConfig } from '@/types/site';
import { BrandLogo } from './BrandLogo';

export function Footer({ config }: { config: SiteConfig }) {
  return (
    <footer className="relative overflow-hidden border-t border-white/10 bg-black pt-16 pb-10">
      {/* Subtle bottom indigo glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-64 bg-gradient-to-t from-indigo-600/15 via-blue-600/5 to-transparent blur-3xl"
      />

      <div className="relative mx-auto max-w-6xl px-4">
        <div className="flex flex-col justify-between gap-8 border-b border-white/10 pb-12 md:flex-row md:items-start">
          <div className="space-y-4">
            <BrandLogo
              name={config.brand.name}
              logoUrl={config.brand.logoUrl}
              logoMode={config.brand.logoMode}
              size="lg"
            />
            <p className="max-w-sm text-sm text-zinc-400">
              {config.brand.tagline}
            </p>
            <p className="text-xs text-zinc-500">{config.brand.location}</p>
          </div>

          <div className="flex flex-col gap-6 md:items-end">
            <div className="space-y-1 md:text-right">
              <p className="text-xs uppercase tracking-widest text-zinc-500">
                {config.footer.emailLabel}
              </p>
              <a
                href={`mailto:${config.brand.email}`}
                className="inline-flex items-center gap-1.5 text-lg font-medium text-white transition-colors hover:text-indigo-400"
              >
                {config.brand.email}
                <ArrowUpRight className="h-4 w-4" />
              </a>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {config.footer.socials.map((s) => (
                <a
                  key={s.id}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-md border border-white/15 bg-white/[0.03] px-3 py-1.5 text-xs font-medium text-zinc-300 transition hover:border-white/30 hover:text-white"
                >
                  {s.label}
                  <ArrowUpRight className="h-3 w-3" />
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="py-12 md:py-16">
          <h2 className="font-display text-[clamp(2.5rem,9vw,7.5rem)] font-bold leading-[0.95] tracking-tighter text-white/95">
            {config.footer.bigHeadline}
          </h2>
        </div>

        <div className="flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-6 text-xs text-zinc-500 sm:flex-row sm:items-center">
          <p>{config.footer.copyright}</p>
          <div className="flex flex-wrap items-center gap-5">
            <Link href="/services" className="hover:text-zinc-300">
              Specialties
            </Link>
            <Link href="/case-studies" className="hover:text-zinc-300">
              Case Studies
            </Link>
            <Link href="/blog" className="hover:text-zinc-300">
              Blog
            </Link>
            <Link href="/privacy-policy" className="hover:text-zinc-300">
              Privacy Policy
            </Link>
            <Link
              href="/admin"
              className="rounded border border-white/10 px-2 py-0.5 text-zinc-400 transition hover:border-indigo-500/40 hover:text-indigo-300"
            >
              Admin Panel
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
