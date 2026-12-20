import type { Metadata } from 'next';
import { CtaButton } from '@/components/CtaButton';
import { Footer } from '@/components/Footer';
import { Navbar } from '@/components/Navbar';
import { Reveal } from '@/components/Reveal';
import { getSiteConfig } from '@/lib/storage';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const config = await getSiteConfig();
  return {
    title: 'Personal Branding & Video Production',
    description: config.pages.personalBranding.subtitle,
    alternates: {
      canonical: 'https://www.semanticerror.digital/personal-branding',
    },
  };
}

export default async function PersonalBrandingPage() {
  const config = await getSiteConfig();
  const pb = config.pages.personalBranding;

  return (
    <div className="min-h-screen bg-black text-white">
      <Navbar config={config} />

      <main className="relative overflow-hidden">
        {/* Top radial glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 h-[440px] w-[820px] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(79,70,229,0.22)_0%,transparent_72%)] blur-2xl"
        />

        <div className="relative mx-auto max-w-6xl px-4 py-16 md:py-24">
          <Reveal>
            <div className="max-w-3xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-widest text-indigo-300">
                {pb.badge}
              </span>
              <h1 className="mt-4 font-display text-4xl font-bold tracking-tight text-white sm:text-6xl">
                {pb.title}
              </h1>
              <p className="mt-5 text-base leading-relaxed text-zinc-400 sm:text-lg">
                {pb.subtitle}
              </p>
              <div className="mt-8 flex flex-wrap gap-4">
                <CtaButton
                  href="/contact"
                  label="BUILD YOUR PERSONAL BRAND"
                  variant="solid"
                />
                <CtaButton
                  href="/services"
                  label="EXPLORE VIDEO EDITING & PPC"
                  variant="outline"
                />
              </div>
            </div>
          </Reveal>

          {pb.heroImage && (
            <Reveal delay={100}>
              <div className="mt-12 overflow-hidden rounded-2xl border border-white/15">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={pb.heroImage}
                  alt={pb.title}
                  className="h-72 w-full object-cover sm:h-96"
                />
              </div>
            </Reveal>
          )}

          {/* Stats */}
          <Reveal delay={120}>
            <div className="mt-14 grid grid-cols-2 gap-4 sm:grid-cols-4">
              {pb.stats.map((st, idx) => (
                <div
                  key={idx}
                  className="mz-card rounded-2xl border border-white/12 bg-[#07070a] p-6 text-center"
                >
                  <p className="font-display text-3xl font-bold text-white sm:text-4xl">
                    {st.value}
                  </p>
                  <p className="mt-1.5 text-xs uppercase tracking-wider text-zinc-500">
                    {st.label}
                  </p>
                </div>
              ))}
            </div>
          </Reveal>

          {/* What's Included */}
          <Reveal delay={150}>
            <div className="mt-20">
              <h2 className="font-display text-3xl font-bold text-white sm:text-4xl">
                What We Deliver Every Month
              </h2>
              <div className="mt-8 grid gap-5 md:grid-cols-3">
                {pb.deliverables.map((del, idx) => (
                  <div
                    key={idx}
                    className="mz-card rounded-2xl border border-white/12 bg-[#07070a] p-7"
                  >
                    <span className="font-mono text-xs text-indigo-400">
                      0{idx + 1}
                    </span>
                    <h3 className="mt-3 text-xl font-semibold text-white">
                      {del.title}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-zinc-400">
                      {del.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>

          {/* 4-Step Process */}
          <Reveal delay={180}>
            <div className="mt-20">
              <h2 className="font-display text-3xl font-bold text-white sm:text-4xl">
                How It Works
              </h2>
              <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {pb.processSteps.map((step, idx) => (
                  <div
                    key={idx}
                    className="mz-card rounded-2xl border border-white/10 bg-[#07070a] p-6"
                  >
                    <span className="font-mono text-xs text-indigo-400">
                      STEP {step.number}
                    </span>
                    <h3 className="mt-2 text-lg font-semibold text-white">
                      {step.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                      {step.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>

          {/* Retainer Card */}
          <Reveal delay={200}>
            <div className="mz-card mt-20 rounded-2xl border border-indigo-500/40 bg-gradient-to-br from-indigo-950/35 to-black p-8 sm:p-12">
              <div className="grid gap-8 md:grid-cols-12 md:items-center">
                <div className="md:col-span-7">
                  <span className="rounded-full bg-indigo-600 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white">
                    ALL-IN-ONE RETAINER
                  </span>
                  <h2 className="mt-4 font-display text-2xl font-bold text-white sm:text-4xl">
                    {pb.packageTitle}
                  </h2>
                  <p className="mt-2 font-display text-3xl font-bold text-indigo-300">
                    {pb.packagePrice}
                  </p>
                  <div className="mt-6">
                    <CtaButton
                      href="/contact"
                      label="BOOK DISCOVERY CALL"
                      variant="solid"
                    />
                  </div>
                </div>
                <div className="md:col-span-5">
                  <ul className="space-y-3 border-t border-white/10 pt-6 md:border-t-0 md:border-l md:pt-0 md:pl-8">
                    {pb.packageFeatures.map((feat, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-2.5 text-sm text-zinc-200"
                      >
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-400" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </main>

      <Footer config={config} />
    </div>
  );
}
