import type { Metadata } from 'next';
import { CtaButton } from '@/components/CtaButton';
import { Footer } from '@/components/Footer';
import { Navbar } from '@/components/Navbar';
import { getSiteConfig } from '@/lib/storage';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const config = await getSiteConfig();
  return {
    title: 'About Us',
    description: config.pages.about.subtitle,
    alternates: { canonical: 'https://www.semanticerror.digital/about' },
  };
}

export default async function AboutPage() {
  const config = await getSiteConfig();
  const about = config.pages.about;

  return (
    <div className="min-h-screen bg-black text-white">
      <Navbar config={config} />
      <main className="mx-auto max-w-5xl px-4 py-16 md:py-24">
        <span className="text-xs font-semibold uppercase tracking-[0.2em] text-indigo-400">
          About {config.brand.name}
        </span>
        <h1 className="mt-3 font-display text-4xl font-bold tracking-tight text-white sm:text-6xl">
          {about.title}
        </h1>
        <p className="mt-5 max-w-3xl text-base leading-relaxed text-zinc-400 sm:text-lg">
          {about.subtitle}
        </p>

        {about.heroImage && (
          <div className="mt-10 overflow-hidden rounded-2xl border border-white/15">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={about.heroImage}
              alt={about.title}
              className="h-72 w-full object-cover sm:h-96"
            />
          </div>
        )}

        {/* Stats */}
        <div className="mt-14 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {about.stats.map((st, idx) => (
            <div
              key={idx}
              className="rounded-2xl border border-white/12 bg-[#07070a] p-6 text-center"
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

        {/* Story */}
        <div className="mt-16 rounded-2xl border border-white/12 bg-[#07070a] p-7 sm:p-10">
          <h2 className="font-display text-2xl font-bold text-white sm:text-3xl">
            {about.storyTitle}
          </h2>
          <div className="mt-5 space-y-4 whitespace-pre-line text-sm leading-relaxed text-zinc-300 sm:text-base">
            {about.storyBody}
          </div>
        </div>

        {/* Values */}
        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {about.values.map((val, idx) => (
            <div
              key={idx}
              className="rounded-2xl border border-white/12 bg-black p-6"
            >
              <span className="font-mono text-xs text-indigo-400">
                0{idx + 1}
              </span>
              <h3 className="mt-2 text-lg font-semibold text-white">
                {val.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                {val.description}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-16 flex justify-center">
          <CtaButton href="/contact" label="WORK WITH US" variant="solid" />
        </div>
      </main>
      <Footer config={config} />
    </div>
  );
}
