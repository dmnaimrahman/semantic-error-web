'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  ArrowUpRight,
  ChevronDown,
  ChevronRight,
  Play,
  Sparkles,
  Star,
} from 'lucide-react';
import { SiteConfig } from '@/types/site';
import { CtaButton } from './CtaButton';
import { IntakeForm } from './IntakeForm';
import { Reveal } from './Reveal';
import { SpecialtyIcon } from './SpecialtyIcon';

export function HomeClient({ config }: { config: SiteConfig }) {
  const [specialtyFilter, setSpecialtyFilter] = useState<string>('All');
  const [portfolioTab, setPortfolioTab] = useState<string>(
    config.portfolio.tabs[0] || 'All Work'
  );
  const [activeFramework, setActiveFramework] = useState<number>(0);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [showreelPlaying, setShowreelPlaying] = useState<boolean>(false);

  const specialtyCategories = [
    'All',
    'Marketing & Growth',
    'AI & Automation',
    'Development & CRO',
  ];

  const filteredSpecialties =
    specialtyFilter === 'All'
      ? config.specialties.items
      : config.specialties.items.filter(
          (item) => item.category === specialtyFilter
        );

  const filteredPortfolio =
    portfolioTab === 'All Work' || portfolioTab === config.portfolio.tabs[0]
      ? config.portfolio.items
      : config.portfolio.items.filter((item) => item.category === portfolioTab);

  const vis = config.sectionVisibility;
  const activeStep =
    config.framework.steps[activeFramework] || config.framework.steps[0];

  return (
    <main className="relative overflow-hidden">
      {/* HERO SECTION */}
      <section className="relative pt-14 pb-20 md:pt-20 md:pb-28">
        {/* Radial indigo/blue spotlight */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 h-[520px] w-[900px] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(79,70,229,0.22)_0%,rgba(59,130,246,0.08)_40%,transparent_72%)] blur-2xl"
        />

        <div className="relative mx-auto max-w-6xl px-4 text-center">
          {/* Trusted pill */}
          <div className="inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-white/[0.04] px-4 py-1.5 text-xs font-medium text-zinc-200 backdrop-blur-md">
            <span className="flex -space-x-1.5">
              <span className="h-4 w-4 rounded-full border border-black bg-indigo-500" />
              <span className="h-4 w-4 rounded-full border border-black bg-blue-500" />
              <span className="h-4 w-4 rounded-full border border-black bg-violet-500" />
            </span>
            <span>{config.hero.badgeText}</span>
          </div>

          <h1 className="mx-auto mt-7 max-w-4xl font-display text-4xl font-bold leading-[1.03] tracking-tight text-white sm:text-6xl md:text-[4.5rem]">
            {config.hero.headline}
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-zinc-400 sm:text-lg">
            {config.hero.subheadline}
          </p>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
            <CtaButton
              href={config.hero.primaryCtaHref}
              label={config.hero.primaryCtaText}
              variant="solid"
            />
            <CtaButton
              href={config.hero.secondaryCtaHref}
              label={config.hero.secondaryCtaText}
              variant="outline"
            />
          </div>

          {/* Client logo marquee */}
          {config.hero.clientLogos.length > 0 && (
            <div className="relative mt-14 overflow-hidden border-y border-white/10 py-5">
              <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-20 bg-gradient-to-r from-black to-transparent" />
              <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-20 bg-gradient-to-l from-black to-transparent" />
              <div className="animate-marquee items-center gap-12">
                {[...config.hero.clientLogos, ...config.hero.clientLogos].map(
                  (logo, idx) => (
                    <div
                      key={`${logo.id}-${idx}`}
                      className="flex shrink-0 items-center gap-2.5 text-sm font-semibold tracking-wider text-zinc-500 uppercase"
                    >
                      {logo.logoUrl ? (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={logo.logoUrl}
                          alt={logo.name}
                          className="h-6 w-auto opacity-75 grayscale hover:opacity-100 hover:grayscale-0 transition"
                        />
                      ) : (
                        <>
                          <span className="h-2 w-2 rounded-full bg-indigo-500/60" />
                          <span>{logo.name}</span>
                        </>
                      )}
                    </div>
                  )
                )}
              </div>
            </div>
          )}

          {/* Showreel / Agency Showcase Frame */}
          <div className="relative mx-auto mt-14 max-w-5xl">
            <div className="relative overflow-hidden rounded-2xl border border-white/15 bg-gradient-to-b from-zinc-900/90 to-black p-2 shadow-[0_30px_100px_-20px_rgba(79,70,229,0.35)]">
              {config.hero.showreelVideoUrl ? (
                <div className="aspect-video w-full overflow-hidden rounded-xl bg-black">
                  <video
                    src={config.hero.showreelVideoUrl}
                    controls
                    className="h-full w-full object-cover"
                  />
                </div>
              ) : config.hero.showreelImage ? (
                <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-black">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={config.hero.showreelImage}
                    alt={config.hero.showreelTitle}
                    className="h-full w-full object-cover"
                  />
                </div>
              ) : (
                <div className="relative aspect-[16/9] w-full overflow-hidden rounded-xl border border-white/10 bg-[#07070b] p-6 sm:p-10 text-left flex flex-col justify-between">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full bg-indigo-600/25 blur-3xl"
                  />
                  <div className="relative flex items-center justify-between border-b border-white/10 pb-4">
                    <div className="flex items-center gap-2">
                      <span className="h-2.5 w-2.5 rounded-full bg-zinc-700" />
                      <span className="h-2.5 w-2.5 rounded-full bg-zinc-700" />
                      <span className="h-2.5 w-2.5 rounded-full bg-zinc-700" />
                      <span className="ml-3 text-xs font-mono text-zinc-400">
                        {config.hero.showreelTitle}
                      </span>
                    </div>
                    <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-400">
                      SYSTEMS ONLINE
                    </span>
                  </div>

                  {/* Interactive Center Visual */}
                  <div className="relative my-auto grid gap-4 py-6 sm:grid-cols-3">
                    <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
                      <p className="text-[11px] uppercase tracking-wider text-zinc-500">
                        Conversion Lift
                      </p>
                      <p className="mt-2 font-display text-3xl font-bold text-white">
                        +210%
                      </p>
                      <p className="mt-1 text-xs text-indigo-400">
                        CRO + Next.js Funnel
                      </p>
                    </div>
                    <div className="rounded-xl border border-indigo-500/30 bg-indigo-500/10 p-4">
                      <p className="text-[11px] uppercase tracking-wider text-indigo-300">
                        AI Workflows Active
                      </p>
                      <p className="mt-2 font-display text-3xl font-bold text-white">
                        45 hrs/wk
                      </p>
                      <p className="mt-1 text-xs text-zinc-300">
                        Saved via Automation
                      </p>
                    </div>
                    <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
                      <p className="text-[11px] uppercase tracking-wider text-zinc-500">
                        Organic Pipeline
                      </p>
                      <p className="mt-2 font-display text-3xl font-bold text-white">
                        3.4x
                      </p>
                      <p className="mt-1 text-xs text-blue-400">
                        SEO + Lead Gen
                      </p>
                    </div>
                  </div>

                  <div className="relative flex items-center justify-between border-t border-white/10 pt-4">
                    <button
                      type="button"
                      onClick={() => setShowreelPlaying((v) => !v)}
                      className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-medium text-white transition hover:bg-white/20"
                    >
                      <Play className="h-3.5 w-3.5 fill-current" />
                      {showreelPlaying
                        ? 'Viewing Live Stack Overview'
                        : 'Preview Agency Stack'}
                    </button>
                    <Link
                      href="#talk-to-us"
                      className="text-xs font-medium text-zinc-300 hover:text-white"
                    >
                      {config.hero.showreelCaption}
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* SOCIAL PROOF MARQUEE */}
      {vis.proofBar && (
        <section className="border-y border-white/10 bg-zinc-950/60 py-10">
          <div className="overflow-hidden">
            <div className="animate-marquee gap-4 px-4">
              {[...config.proofBar.miniQuotes, ...config.proofBar.miniQuotes].map(
                (item, idx) => (
                  <div
                    key={`${item.id}-${idx}`}
                    className="w-80 shrink-0 rounded-xl border border-white/10 bg-black/80 p-4"
                  >
                    <p className="text-xs leading-relaxed text-zinc-300">
                      &ldquo;{item.quote}&rdquo;
                    </p>
                    <div className="mt-3 flex items-center gap-2.5">
                      <div className="flex h-7 w-7 items-center justify-center rounded-full bg-indigo-500/20 text-[11px] font-bold text-indigo-300">
                        {item.author.charAt(0)}
                      </div>
                      <div className="text-left">
                        <p className="text-xs font-semibold text-white">
                          {item.author}
                        </p>
                        <p className="text-[11px] text-zinc-500">
                          {item.role}, {item.company}
                        </p>
                      </div>
                    </div>
                  </div>
                )
              )}
            </div>
          </div>

          <div className="mt-7 flex justify-center px-4">
            <Link
              href="#Review"
              className="inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-white/[0.03] px-4 py-1.5 text-xs font-medium text-zinc-200 transition hover:border-white/30"
            >
              <span className="font-bold text-white">
                {config.proofBar.rating}
              </span>
              <span className="flex items-center gap-0.5 text-amber-400">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="h-3.5 w-3.5 fill-current" />
                ))}
              </span>
              <span className="text-zinc-400">
                {config.proofBar.ratingLabel}
              </span>
              <ChevronRight className="h-3.5 w-3.5 text-zinc-400" />
            </Link>
          </div>
        </section>
      )}

      {/* VALUE PILLARS */}
      {vis.pillars && (
        <section className="mx-auto max-w-6xl px-4 py-24">
          <Reveal>
            <div className="text-center">
              <h2 className="font-display text-3xl font-bold tracking-tight text-white sm:text-5xl">
                {config.pillars.title}
              </h2>
              <p className="mx-auto mt-4 max-w-xl text-sm text-zinc-400 sm:text-base">
                {config.pillars.subtitle}
              </p>
            </div>
          </Reveal>

          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {config.pillars.items.map((pillar, idx) => (
              <Reveal key={pillar.id} delay={idx * 90}>
                <div className="mz-card group relative h-full overflow-hidden rounded-2xl border border-white/12 bg-[#07070a] p-6">
                <div className="relative mb-6 flex h-40 items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-[#040407] p-4">
                  {pillar.imageUrl ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={pillar.imageUrl}
                      alt={pillar.title}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="relative flex h-full w-full flex-col justify-between">
                      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(99,102,241,0.28),transparent_70%)]" />
                      <div className="relative flex items-center justify-between">
                        <span className="rounded-full border border-indigo-400/30 bg-indigo-500/15 px-2.5 py-0.5 text-[10px] font-semibold tracking-widest text-indigo-200">
                          {pillar.badge}
                        </span>
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
                      </div>
                      <div className="relative grid grid-cols-4 items-end gap-1.5 pt-4">
                        <div className="h-6 rounded-sm bg-white/10" />
                        <div className="h-10 rounded-sm bg-indigo-500/35" />
                        <div className="h-14 rounded-sm bg-indigo-500/60" />
                        <div className="h-16 rounded-sm bg-gradient-to-t from-indigo-500 to-blue-400 shadow-[0_0_16px_rgba(99,102,241,0.5)]" />
                      </div>
                    </div>
                  )}
                </div>
                <h3 className="text-xl font-semibold text-white">
                  {pillar.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-zinc-400">
                  {pillar.description}
                </p>
              </div>
              </Reveal>
            ))}
          </div>
        </section>
      )}

      {/* 10 CORE SPECIALTIES */}
      {vis.specialties && (
        <section
          id="Specialties"
          className="border-t border-white/10 bg-[#040406] py-24"
        >
          <div className="mx-auto max-w-6xl px-4">
            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <div>
                <span className="text-xs font-semibold uppercase tracking-[0.2em] text-indigo-400">
                  Capabilities
                </span>
                <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-5xl">
                  {config.specialties.title}
                </h2>
                <p className="mt-3 max-w-xl text-sm text-zinc-400 sm:text-base">
                  {config.specialties.subtitle}
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                {specialtyCategories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSpecialtyFilter(cat)}
                    className={`rounded-md border px-3.5 py-2 text-xs font-medium transition ${
                      specialtyFilter === cat
                        ? 'border-white bg-white text-black'
                        : 'border-white/15 bg-white/[0.02] text-zinc-300 hover:border-white/30'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filteredSpecialties.map((sp, idx) => (
                <Reveal key={sp.id} delay={(idx % 3) * 75}>
                <div className="mz-card group flex h-full flex-col justify-between rounded-2xl border border-white/10 bg-black p-6 hover:bg-zinc-950/80">
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-indigo-500/30 bg-indigo-500/10 text-indigo-300">
                        <SpecialtyIcon name={sp.iconName} className="h-5 w-5" />
                      </span>
                      <span className="rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-wider text-zinc-400">
                        {sp.category}
                      </span>
                    </div>

                    {sp.imageUrl && (
                      <div className="mt-4 overflow-hidden rounded-lg border border-white/10">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={sp.imageUrl}
                          alt={sp.title}
                          className="h-36 w-full object-cover"
                        />
                      </div>
                    )}

                    <h3 className="mt-5 text-lg font-semibold text-white">
                      {sp.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                      {sp.description}
                    </p>
                  </div>

                  {sp.deliverables.length > 0 && (
                    <ul className="mt-5 space-y-1.5 border-t border-white/10 pt-4">
                      {sp.deliverables.map((del, i) => (
                        <li
                          key={i}
                          className="flex items-center gap-2 text-xs text-zinc-300"
                        >
                          <span className="h-1 w-1 rounded-full bg-indigo-400" />
                          <span>{del}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
                </Reveal>
              ))}
            </div>

            <div className="mt-10 flex justify-center">
              <CtaButton
                href="/services"
                label="VIEW ALL SPECIALTIES IN DETAIL"
                variant="outline"
              />
            </div>
          </div>
        </section>
      )}

      {/* PORTFOLIO / WORK TABS */}
      {vis.portfolio && (
        <section id="Work" className="mx-auto max-w-6xl px-4 py-24">
          <div className="text-center">
            <h2 className="font-display text-3xl font-bold tracking-tight text-white sm:text-5xl">
              {config.portfolio.title}
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm text-zinc-400 sm:text-base">
              {config.portfolio.subtitle}
            </p>

            <div className="mt-8 flex flex-wrap justify-center gap-2">
              {config.portfolio.tabs.map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setPortfolioTab(tab)}
                  className={`rounded-md border px-4 py-2 text-xs font-semibold uppercase tracking-wider transition ${
                    portfolioTab === tab
                      ? 'border-white bg-white text-black'
                      : 'border-white/15 bg-white/[0.03] text-zinc-300 hover:border-white/30'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredPortfolio.map((item, idx) => (
              <Reveal key={item.id} delay={(idx % 3) * 80}>
              <div className="mz-card group flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-white/12 bg-[#07070a]">
                <div>
                  <div className="relative flex h-48 items-center justify-center overflow-hidden border-b border-white/10 bg-[#050508] p-4">
                    {item.imageUrl ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={item.imageUrl}
                        alt={item.title}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="relative flex h-full w-full flex-col justify-between rounded-lg border border-white/10 bg-gradient-to-br from-indigo-950/40 via-black to-black p-3.5">
                        <div className="flex items-center justify-between border-b border-white/10 pb-2">
                          <div className="flex items-center gap-1.5">
                            <span className="h-2 w-2 rounded-full bg-zinc-700" />
                            <span className="h-2 w-2 rounded-full bg-zinc-700" />
                            <span className="ml-1 font-mono text-[10px] text-zinc-400">
                              {item.client}
                            </span>
                          </div>
                          <span className="rounded-full border border-indigo-500/30 bg-indigo-500/15 px-2.5 py-0.5 text-[10px] font-bold text-indigo-300">
                            {item.metric}
                          </span>
                        </div>
                        <div className="my-auto grid grid-cols-3 gap-2 pt-2">
                          <div className="col-span-2 space-y-1.5">
                            <div className="h-2 w-3/4 rounded bg-white/15" />
                            <div className="h-2 w-1/2 rounded bg-white/10" />
                            <div className="mt-2 h-7 rounded border border-indigo-500/25 bg-indigo-500/10" />
                          </div>
                          <div className="rounded border border-white/10 bg-white/[0.03] p-2 flex flex-col justify-end">
                            <div className="h-8 rounded-sm bg-gradient-to-t from-indigo-600/60 to-blue-400/70" />
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                  <div className="p-6">
                    <div className="flex items-center justify-between text-[11px] uppercase tracking-wider text-zinc-500">
                      <span>{item.category}</span>
                      <span className="text-emerald-400 font-semibold">
                        {item.metric}
                      </span>
                    </div>
                    <h3 className="mt-2 text-lg font-semibold text-white">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                      {item.summary}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 px-6 py-3.5">
                  <div className="flex flex-wrap gap-1.5">
                    {item.tags.map((t, i) => (
                      <span
                        key={i}
                        className="rounded border border-white/10 px-2 py-0.5 text-[10px] text-zinc-400"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                  {item.liveUrl && (
                    <a
                      href={item.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-medium text-indigo-400 hover:text-indigo-300"
                    >
                      Live <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              </div>
              </Reveal>
            ))}
          </div>
        </section>
      )}

      {/* RESULTS WALL */}
      {vis.resultsWall && (
        <section className="border-t border-white/10 bg-[#040406] py-24">
          <div className="mx-auto max-w-6xl px-4">
            <div className="text-center">
              <div className="mx-auto mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl border border-indigo-500/30 bg-indigo-500/15 text-indigo-300 shadow-[0_0_30px_rgba(79,70,229,0.4)]">
                <Sparkles className="h-5 w-5" />
              </div>
              <h2 className="font-display text-3xl font-bold tracking-tight text-white sm:text-5xl">
                {config.resultsWall.title}
              </h2>
              <p className="mx-auto mt-3 max-w-xl text-sm text-zinc-400 sm:text-base">
                {config.resultsWall.subtitle}
              </p>
            </div>

            <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {config.resultsWall.items.map((card, idx) => (
                <Reveal key={card.id} delay={(idx % 3) * 70}>
                <div className="mz-card h-full rounded-2xl border border-white/10 bg-black p-5">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-semibold text-white">
                        {card.brand}
                      </p>
                      <p className="text-xs text-zinc-500">{card.handle}</p>
                    </div>
                    <span className="rounded-full border border-indigo-500/30 bg-indigo-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-300">
                      {card.metric}
                    </span>
                  </div>
                  <p className="mt-4 text-sm leading-relaxed text-zinc-300">
                    &ldquo;{card.quote}&rdquo;
                  </p>
                  <p className="mt-4 text-[11px] uppercase tracking-wider text-zinc-500">
                    Verified · {card.platform}
                  </p>
                </div>
                </Reveal>
              ))}
            </div>

            <div className="mt-10 flex justify-center">
              <CtaButton
                href="#talk-to-us"
                label={config.resultsWall.ctaText}
                variant="solid"
              />
            </div>
          </div>
        </section>
      )}

      {/* FRAMEWORK */}
      {vis.framework && (
        <section className="mx-auto max-w-6xl px-4 py-24">
          <div className="text-center">
            <h2 className="font-display text-3xl font-bold tracking-tight text-white sm:text-5xl">
              {config.framework.title}
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm text-zinc-400 sm:text-base">
              {config.framework.subtitle}
            </p>
          </div>

          <div className="relative mt-14 grid gap-8 rounded-2xl border border-white/12 bg-[#060609] p-6 md:grid-cols-12 md:p-10">
            <div className="space-y-2 md:col-span-6">
              {config.framework.steps.map((step, index) => {
                const active = index === activeFramework;
                return (
                  <button
                    key={step.id}
                    type="button"
                    onClick={() => setActiveFramework(index)}
                    className={`w-full border-b border-white/10 py-5 text-left transition last:border-b-0 ${
                      active ? 'opacity-100' : 'opacity-55 hover:opacity-85'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-xs text-indigo-400">
                        {step.number}
                      </span>
                      <h3 className="text-xl font-semibold text-white">
                        {step.title}
                      </h3>
                    </div>
                    {active && (
                      <p className="mt-3 pl-7 text-sm leading-relaxed text-zinc-400">
                        {step.description}
                      </p>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Vertical glowing light beam divider */}
            <div className="hidden md:flex md:col-span-1 justify-center">
              <div className="mz-beam-pulse h-full w-px bg-gradient-to-b from-transparent via-indigo-500 to-transparent" />
            </div>

            <div className="flex flex-col justify-center md:col-span-5">
              {activeStep && (
                <div className="rounded-xl border border-indigo-500/25 bg-gradient-to-b from-indigo-950/35 to-black p-6">
                  <span className="font-mono text-xs uppercase tracking-widest text-indigo-400">
                    Phase {activeStep.number}
                  </span>
                  <h4 className="mt-2 text-2xl font-bold text-white">
                    {activeStep.title}
                  </h4>
                  <ul className="mt-5 space-y-3">
                    {activeStep.highlights.map((h, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-2.5 text-sm text-zinc-200"
                      >
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-400" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* PRICING */}
      {vis.pricing && (
        <section
          id="Pricing"
          className="border-t border-white/10 bg-[#040406] py-24"
        >
          <div className="mx-auto max-w-5xl px-4">
            <div className="text-center">
              <h2 className="font-display text-3xl font-bold tracking-tight text-white sm:text-5xl">
                {config.pricing.title}
              </h2>
              <p className="mx-auto mt-3 max-w-xl text-sm text-zinc-400 sm:text-base">
                {config.pricing.subtitle}
              </p>
            </div>

            <div className="mt-12 grid gap-6 md:grid-cols-2">
              {config.pricing.tiers.map((tier) => (
                <div
                  key={tier.id}
                  className={`mz-card relative flex flex-col justify-between rounded-2xl border p-7 ${
                    tier.highlighted
                      ? 'border-indigo-500/50 bg-gradient-to-b from-indigo-950/25 to-black shadow-[0_0_60px_-20px_rgba(79,70,229,0.4)]'
                      : 'border-white/12 bg-black'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="text-2xl font-bold text-white">
                        {tier.name}
                      </h3>
                      {tier.badge && (
                        <span
                          className={`shrink-0 whitespace-nowrap rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-wider ${
                            tier.highlighted
                              ? 'bg-indigo-600 text-white'
                              : 'border border-amber-500/30 bg-amber-500/10 text-amber-300'
                          }`}
                        >
                          {tier.badge}
                        </span>
                      )}
                    </div>

                    <p className="mt-2.5 text-sm text-zinc-400">
                      {tier.description}
                    </p>

                    <div className="mt-6 flex items-baseline gap-3">
                      {tier.originalPrice && (
                        <span className="text-lg text-zinc-500 line-through">
                          {tier.originalPrice}
                        </span>
                      )}
                      <span className="font-display text-4xl font-bold text-white">
                        {tier.price}
                      </span>
                      <span className="text-xs text-zinc-400">
                        {tier.priceNote}
                      </span>
                    </div>

                    <div className="mt-4 inline-flex items-center gap-2 text-xs font-medium text-emerald-400">
                      <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                      <span>{tier.slotsText}</span>
                    </div>

                    <ul className="mt-6 space-y-3 border-t border-white/10 pt-6">
                      {tier.features.map((feat, i) => (
                        <li
                          key={i}
                          className="flex items-start gap-2.5 text-sm text-zinc-300"
                        >
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-400" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-8">
                    <CtaButton
                      href={tier.ctaHref}
                      label={tier.ctaText}
                      variant={tier.highlighted ? 'solid' : 'outline'}
                      className="w-full justify-center"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* PROCESS */}
      {vis.process && (
        <section id="Process" className="mx-auto max-w-5xl px-4 py-24">
          <div className="text-center">
            <h2 className="font-display text-3xl font-bold tracking-tight text-white sm:text-5xl">
              {config.process.title}
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm text-zinc-400 sm:text-base">
              {config.process.subtitle}
            </p>
          </div>

          <div className="relative mt-14 space-y-6 border-l border-white/15 pl-6 md:pl-10">
            {config.process.steps.map((step, idx) => (
              <Reveal key={step.id} delay={idx * 80}>
              <div className="mz-card relative grid gap-6 rounded-2xl border border-white/10 bg-[#07070a] p-6 md:grid-cols-12 md:items-center">
                <span className="absolute -left-[31px] md:-left-[47px] top-8 flex h-3.5 w-3.5 items-center justify-center rounded-full border border-indigo-400 bg-black">
                  <span className="h-1.5 w-1.5 rounded-full bg-indigo-400" />
                </span>

                <div className="md:col-span-7">
                  <span className="font-mono text-xs text-indigo-400">
                    {step.number}
                  </span>
                  <h3 className="mt-1 text-xl font-semibold text-white">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                    {step.description}
                  </p>
                </div>

                <div className="md:col-span-5">
                  <div className="flex h-32 items-center justify-center overflow-hidden rounded-xl border border-indigo-500/20 bg-gradient-to-br from-indigo-950/35 via-[#050509] to-black p-4">
                    {step.imageUrl ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={step.imageUrl}
                        alt={step.title}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full flex-col justify-between">
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-[10px] tracking-[0.18em] text-indigo-300">
                            {step.visualTag}
                          </span>
                          <span className="rounded bg-indigo-500/20 px-1.5 py-0.5 font-mono text-[10px] text-indigo-200">
                            STEP {step.number}
                          </span>
                        </div>
                        <div className="space-y-2">
                          <div className="flex items-center gap-2">
                            <span className="h-2 w-2 rounded-full bg-emerald-400" />
                            <div className="h-2 flex-1 rounded bg-white/15" />
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="h-2 w-2 rounded-full bg-indigo-400" />
                            <div className="h-2 w-2/3 rounded bg-white/10" />
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
              </Reveal>
            ))}
          </div>
        </section>
      )}

      {/* INTAKE FORM */}
      {vis.intakeForm && (
        <section
          id="talk-to-us"
          className="border-t border-white/10 bg-[#040406] py-24"
        >
          <div className="mx-auto max-w-4xl px-4">
            <div className="rounded-2xl border border-white/15 bg-black p-6 sm:p-10 shadow-[0_0_80px_-25px_rgba(79,70,229,0.35)]">
              <div className="mb-8 text-center">
                <h2 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
                  {config.intakeForm.title}
                </h2>
                <p className="mx-auto mt-3 max-w-xl text-sm text-zinc-400">
                  {config.intakeForm.subtitle}
                </p>
              </div>
              <IntakeForm
                specialties={config.specialties.items}
                budgetOptions={config.intakeForm.budgetOptions}
                submitText={config.intakeForm.submitText}
              />
            </div>
          </div>
        </section>
      )}

      {/* CUSTOMER REVIEWS */}
      {vis.reviews && (
        <section id="Review" className="mx-auto max-w-6xl px-4 py-24">
          <div className="text-center">
            <h2 className="font-display text-3xl font-bold tracking-tight text-white sm:text-5xl">
              {config.reviews.title}
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm text-zinc-400 sm:text-base">
              {config.reviews.subtitle}
            </p>
          </div>

          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {config.reviews.items.map((rev) => (
              <div
                key={rev.id}
                className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#07070a] p-6"
              >
                <p className="text-sm leading-relaxed text-zinc-300">
                  &ldquo;{rev.quote}&rdquo;
                </p>
                <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-4">
                  <div className="flex items-center gap-3">
                    {rev.avatarUrl ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={rev.avatarUrl}
                        alt={rev.author}
                        className="h-9 w-9 rounded-full object-cover"
                      />
                    ) : (
                      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-500/20 text-xs font-bold text-indigo-300">
                        {rev.author.charAt(0)}
                      </div>
                    )}
                    <div>
                      <p className="text-sm font-semibold text-white">
                        {rev.author}
                      </p>
                      <p className="text-xs text-zinc-500">
                        {rev.role}, {rev.company}
                      </p>
                    </div>
                  </div>
                  {rev.linkUrl && (
                    <a
                      href={rev.linkUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-zinc-500 hover:text-white"
                    >
                      <ArrowUpRight className="h-4 w-4" />
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* FAQ */}
      {vis.faq && (
        <section className="border-t border-white/10 bg-[#040406] py-24">
          <div className="mx-auto max-w-4xl px-4">
            <div className="text-center">
              <h2 className="font-display text-3xl font-bold tracking-tight text-white sm:text-5xl">
                {config.faq.title}
              </h2>
              <p className="mx-auto mt-3 max-w-xl text-sm text-zinc-400">
                {config.faq.subtitle}
              </p>
            </div>

            <div className="mt-12 space-y-3">
              {config.faq.items.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div
                    key={item.id}
                    className="rounded-xl border border-white/12 bg-black transition hover:border-white/25"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
                    >
                      <div className="flex items-center gap-4">
                        <span className="font-mono text-xs text-indigo-400">
                          [ {item.number} ]
                        </span>
                        <span className="text-sm font-semibold text-white sm:text-base">
                          {item.question}
                        </span>
                      </div>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-zinc-400 transition-transform ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="border-t border-white/10 px-5 py-4 pl-16 text-sm leading-relaxed text-zinc-400">
                        {item.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="mt-10 flex justify-center">
              <CtaButton
                href="/contact"
                label={config.faq.ctaText}
                variant="solid"
              />
            </div>
          </div>
        </section>
      )}
    </main>
  );
}
