import type { Metadata } from 'next';
import { ArrowUpRight } from 'lucide-react';
import { CtaButton } from '@/components/CtaButton';
import { Footer } from '@/components/Footer';
import { Navbar } from '@/components/Navbar';
import { getSiteConfig } from '@/lib/storage';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const config = await getSiteConfig();
  return {
    title: 'Case Studies & Client Work',
    description: config.pages.caseStudies.subtitle,
    alternates: {
      canonical: 'https://www.semanticerror.digital/case-studies',
    },
  };
}

export default async function CaseStudiesPage() {
  const config = await getSiteConfig();
  const cs = config.pages.caseStudies;

  return (
    <div className="min-h-screen bg-black text-white">
      <Navbar config={config} />
      <main className="mx-auto max-w-6xl px-4 py-16 md:py-24">
        <div className="max-w-3xl">
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-indigo-400">
            Proven Outcomes
          </span>
          <h1 className="mt-3 font-display text-4xl font-bold tracking-tight text-white sm:text-6xl">
            {cs.title}
          </h1>
          <p className="mt-5 text-base leading-relaxed text-zinc-400 sm:text-lg">
            {cs.subtitle}
          </p>
        </div>

        {/* Featured Case Study */}
        <div className="mt-14 grid gap-8 rounded-2xl border border-indigo-500/30 bg-gradient-to-br from-indigo-950/30 to-black p-7 md:grid-cols-12 md:items-center md:p-10">
          <div className="md:col-span-7">
            <span className="inline-block rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-bold text-emerald-400">
              FEATURED · {cs.featuredMetric}
            </span>
            <h2 className="mt-4 font-display text-2xl font-bold text-white sm:text-3xl">
              {cs.featuredTitle}
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-zinc-300 sm:text-base">
              {cs.featuredSummary}
            </p>
            <div className="mt-7">
              <CtaButton
                href="/contact"
                label="BUILD A SIMILAR SYSTEM"
                variant="solid"
              />
            </div>
          </div>

          <div className="md:col-span-5">
            <div className="flex h-64 items-center justify-center overflow-hidden rounded-xl border border-white/15 bg-black/70">
              {cs.featuredImage ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={cs.featuredImage}
                  alt={cs.featuredTitle}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="p-6 text-center">
                  <p className="font-display text-4xl font-bold text-indigo-400">
                    {cs.featuredMetric}
                  </p>
                  <p className="mt-2 text-xs uppercase tracking-widest text-zinc-500">
                    Verified Client Result
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* All Portfolio / Case Studies */}
        <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {config.portfolio.items.map((item) => (
            <div
              key={item.id}
              className="flex flex-col justify-between overflow-hidden rounded-2xl border border-white/12 bg-[#07070a]"
            >
              <div>
                <div className="flex h-44 items-center justify-center overflow-hidden border-b border-white/10 bg-gradient-to-br from-indigo-950/40 to-black">
                  {item.imageUrl ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="text-center">
                      <span className="rounded-full border border-indigo-500/30 bg-indigo-500/15 px-3 py-1 text-xs font-bold text-indigo-300">
                        {item.metric}
                      </span>
                      <p className="mt-2 font-display text-lg font-bold text-white">
                        {item.client}
                      </p>
                    </div>
                  )}
                </div>
                <div className="p-6">
                  <p className="text-[11px] uppercase tracking-wider text-zinc-500">
                    {item.category}
                  </p>
                  <h3 className="mt-2 text-lg font-semibold text-white">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                    {item.summary}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-white/10 px-6 py-3.5 text-xs text-zinc-400">
                <span>{item.tags.join(' · ')}</span>
                {item.liveUrl && (
                  <a
                    href={item.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-indigo-400 hover:text-indigo-300"
                  >
                    Visit <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      </main>
      <Footer config={config} />
    </div>
  );
}
