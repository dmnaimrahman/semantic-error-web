import type { Metadata } from 'next';
import { CtaButton } from '@/components/CtaButton';
import { Footer } from '@/components/Footer';
import { Navbar } from '@/components/Navbar';
import { SpecialtyIcon } from '@/components/SpecialtyIcon';
import { getSiteConfig } from '@/lib/storage';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const config = await getSiteConfig();
  return {
    title: 'Specialties & Services',
    description: config.pages.services.subtitle,
    alternates: { canonical: 'https://www.semanticerror.digital/services' },
  };
}

export default async function ServicesPage() {
  const config = await getSiteConfig();
  const page = config.pages.services;

  return (
    <div className="min-h-screen bg-black text-white">
      <Navbar config={config} />
      <main className="mx-auto max-w-6xl px-4 py-16 md:py-24">
        <div className="max-w-3xl">
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-indigo-400">
            Specialties & Capabilities
          </span>
          <h1 className="mt-3 font-display text-4xl font-bold tracking-tight text-white sm:text-6xl">
            {page.title}
          </h1>
          <p className="mt-5 text-base leading-relaxed text-zinc-400 sm:text-lg">
            {page.subtitle}
          </p>
        </div>

        {page.heroImage && (
          <div className="mt-10 overflow-hidden rounded-2xl border border-white/15">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={page.heroImage}
              alt={page.title}
              className="h-72 w-full object-cover sm:h-96"
            />
          </div>
        )}

        <div className="mt-16 grid gap-6 md:grid-cols-2">
          {config.specialties.items.map((sp, idx) => (
            <div
              key={sp.id}
              className="flex flex-col justify-between rounded-2xl border border-white/12 bg-[#07070a] p-7 transition hover:border-indigo-500/40"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-indigo-500/30 bg-indigo-500/10 text-indigo-300">
                      <SpecialtyIcon name={sp.iconName} className="h-5 w-5" />
                    </span>
                    <span className="font-mono text-xs text-zinc-500">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                  </div>
                  <span className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                    {sp.category}
                  </span>
                </div>

                {sp.imageUrl && (
                  <div className="mt-5 overflow-hidden rounded-xl border border-white/10">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={sp.imageUrl}
                      alt={sp.title}
                      className="h-44 w-full object-cover"
                    />
                  </div>
                )}

                <h2 className="mt-6 text-2xl font-bold text-white">{sp.title}</h2>
                <p className="mt-3 text-sm leading-relaxed text-zinc-400">
                  {sp.description}
                </p>
              </div>

              {sp.deliverables.length > 0 && (
                <div className="mt-6 border-t border-white/10 pt-5">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                    Key Deliverables
                  </p>
                  <ul className="mt-3 space-y-2">
                    {sp.deliverables.map((d, i) => (
                      <li
                        key={i}
                        className="flex items-center gap-2.5 text-sm text-zinc-300"
                      >
                        <span className="h-1.5 w-1.5 rounded-full bg-indigo-400" />
                        <span>{d}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="mt-20 rounded-2xl border border-indigo-500/30 bg-gradient-to-br from-indigo-950/35 to-black p-8 text-center sm:p-12">
          <h2 className="font-display text-2xl font-bold text-white sm:text-4xl">
            {page.bottomCtaTitle}
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-zinc-400 sm:text-base">
            {page.bottomCtaText}
          </p>
          <div className="mt-7 flex justify-center">
            <CtaButton href="/contact" label="BOOK YOUR AUDIT" variant="solid" />
          </div>
        </div>
      </main>
      <Footer config={config} />
    </div>
  );
}
