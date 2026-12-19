import { notFound } from 'next/navigation';
import { CtaButton } from '@/components/CtaButton';
import { Footer } from '@/components/Footer';
import { Navbar } from '@/components/Navbar';
import { getSiteConfig } from '@/lib/storage';

export const dynamic = 'force-dynamic';

export default async function CustomSlugPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const config = await getSiteConfig();
  const page = config.customPages.find(
    (p) => p.slug === slug && p.published
  );

  if (!page) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-black text-white">
      <Navbar config={config} />
      <main className="mx-auto max-w-4xl px-4 py-16 md:py-24">
        <h1 className="font-display text-4xl font-bold tracking-tight text-white sm:text-6xl">
          {page.title}
        </h1>
        {page.subtitle && (
          <p className="mt-4 text-base leading-relaxed text-zinc-400 sm:text-lg">
            {page.subtitle}
          </p>
        )}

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

        <div className="mt-10 whitespace-pre-line rounded-2xl border border-white/12 bg-[#07070a] p-7 text-sm leading-relaxed text-zinc-300 sm:p-10 sm:text-base">
          {page.content}
        </div>

        <div className="mt-12 flex justify-center">
          <CtaButton href="/contact" label="GET IN TOUCH" variant="solid" />
        </div>
      </main>
      <Footer config={config} />
    </div>
  );
}
