import Link from 'next/link';
import { Mail } from 'lucide-react';
import { SiteConfig } from '@/types/site';
import { BrandLogo } from './BrandLogo';

function SocialIcon({ label }: { label: string }) {
  const lower = label.toLowerCase();
  if (lower.includes('linkedin')) {
    return (
      <svg className="h-5 w-5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M22.2234 0H1.77187C0.792187 0 0 0.773438 0 1.72969V22.2656C0 23.2219 0.792187 24 1.77187 24H22.2234C23.2031 24 24 23.2219 24 22.2703V1.72969C24 0.773438 23.2031 0 22.2234 0ZM7.12031 20.4516H3.55781V8.99531H7.12031V20.4516ZM5.33906 7.43438C4.19531 7.43438 3.27188 6.51094 3.27188 5.37187C3.27188 4.23281 4.19531 3.30937 5.33906 3.30937C6.47813 3.30937 7.40156 4.23281 7.40156 5.37187C7.40156 6.50625 6.47813 7.43438 5.33906 7.43438ZM20.4516 20.4516H16.8937V14.8828C16.8937 13.5562 16.8703 11.8453 15.0422 11.8453C13.1906 11.8453 12.9094 13.2937 12.9094 14.7891V20.4516H9.35625V8.99531H12.7687V10.5609H12.8156C13.2891 9.66094 14.4516 8.70938 16.1813 8.70938C19.7859 8.70938 20.4516 11.0813 20.4516 14.1656V20.4516Z" />
      </svg>
    );
  }
  if (lower.includes('x') || lower.includes('twitter')) {
    return (
      <svg className="h-5 w-5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M18.3263 1.9043H21.6998L14.3297 10.3278L23 21.7903H16.2112L10.894 14.8383L4.80995 21.7903H1.43443L9.31743 12.7804L1 1.9043H7.96111L12.7674 8.25863L18.3263 1.9043ZM17.1423 19.7711H19.0116L6.94539 3.81743H4.93946L17.1423 19.7711Z" />
      </svg>
    );
  }
  if (lower.includes('github')) {
    return (
      <svg className="h-5 w-5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
      </svg>
    );
  }
  if (lower.includes('youtube')) {
    return (
      <svg className="h-5 w-5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M23.7609 7.1998C23.7609 7.1998 23.5266 5.54512 22.8047 4.81855C21.8906 3.8623 20.8688 3.85762 20.4 3.80137C17.0438 3.55762 12.0047 3.55762 12.0047 3.55762H11.9953C11.9953 3.55762 6.95625 3.55762 3.6 3.80137C3.13125 3.85762 2.10938 3.8623 1.19531 4.81855C0.473438 5.54512 0.24375 7.1998 0.24375 7.1998C0.24375 7.1998 0 9.14512 0 11.0857V12.9045C0 14.8451 0.239062 16.7904 0.239062 16.7904C0.239062 16.7904 0.473437 18.4451 1.19062 19.1717C2.10469 20.1279 3.30469 20.0951 3.83906 20.1982C5.76094 20.3811 12 20.4373 12 20.4373C12 20.4373 17.0438 20.4279 20.4 20.1889C20.8688 20.1326 21.8906 20.1279 22.8047 19.1717C23.5266 18.4451 23.7609 16.7904 23.7609 16.7904C23.7609 16.7904 24 14.8498 24 12.9045V11.0857C24 9.14512 23.7609 7.1998 23.7609 7.1998ZM9.52031 15.1123V8.36699L16.0031 11.7514L9.52031 15.1123Z" />
      </svg>
    );
  }
  return <span className="text-xs font-medium">{label}</span>;
}

export function Footer({ config }: { config: SiteConfig }) {
  return (
    <footer className="relative overflow-hidden border-t border-white/10 bg-black pt-16 pb-10">
      {/* MZ Media-style dual left & right atmospheric blue/indigo glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -left-24 h-80 w-96 rounded-full bg-indigo-600/20 blur-[110px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -right-24 h-80 w-96 rounded-full bg-blue-600/20 blur-[110px]"
      />

      <div className="relative mx-auto max-w-6xl px-4">
        {/* Top Row: Left Logo, Right Queries + Social Icons (exact MZ Media layout) */}
        <div className="flex flex-col justify-between gap-10 md:flex-row md:items-start">
          <div>
            <BrandLogo
              name={config.brand.name}
              logoUrl={config.brand.logoUrl}
              logoMode={config.brand.logoMode}
              size="lg"
            />
          </div>

          <div className="flex flex-col gap-6 md:items-end">
            <div className="space-y-1.5 md:text-right">
              <div className="inline-flex items-center gap-2 text-xs text-zinc-400">
                <span>{config.footer.emailLabel}</span>
                <Mail className="h-3.5 w-3.5 text-zinc-500" />
              </div>
              <div>
                <a
                  href={`mailto:${config.brand.email}`}
                  className="text-xl font-medium tracking-tight text-white transition-colors hover:text-indigo-400 sm:text-2xl"
                >
                  {config.brand.email}
                </a>
              </div>
            </div>

            <div className="flex items-center gap-5">
              {config.footer.socials.map((s) => (
                <a
                  key={s.id}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={s.label}
                  title={s.label}
                  className="text-white/85 transition hover:scale-110 hover:text-white"
                >
                  <SocialIcon label={s.label} />
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Giant Display Headline (1 single line on all viewports) */}
        <div className="py-16 md:py-24 overflow-hidden">
          <h2 className="font-display whitespace-nowrap text-[clamp(1.75rem,7.8vw,6.75rem)] font-semibold leading-[0.95] tracking-tighter text-white">
            {config.footer.bigHeadline}
          </h2>
        </div>

        {/* Bottom Copyright + Legal Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-zinc-400">
          <p>
            {config.footer.copyright}{' '}
            <span className="mx-1.5 text-zinc-600">|</span>
            <Link
              href="/privacy-policy"
              className="text-zinc-300 underline-offset-4 hover:text-white hover:underline"
            >
              Privacy Policy
            </Link>
          </p>
          <p className="text-zinc-500">{config.brand.location}</p>
        </div>
      </div>
    </footer>
  );
}
