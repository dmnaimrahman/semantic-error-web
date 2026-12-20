import type { Metadata } from 'next';
import { Footer } from '@/components/Footer';
import { Navbar } from '@/components/Navbar';
import { getSiteConfig } from '@/lib/storage';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: 'Privacy Policy for Semantic Error (semanticerror.digital).',
  alternates: { canonical: 'https://www.semanticerror.digital/privacy-policy' },
};

export default async function PrivacyPolicyPage() {
  const config = await getSiteConfig();
  const pp = config.pages.privacyPolicy;

  return (
    <div className="min-h-screen bg-black text-white">
      <Navbar config={config} />
      <main className="mx-auto max-w-4xl px-4 py-16 md:py-24">
        <span className="text-xs font-semibold uppercase tracking-[0.2em] text-indigo-400">
          Legal
        </span>
        <h1 className="mt-3 font-display text-4xl font-bold tracking-tight text-white sm:text-5xl">
          {pp.title}
        </h1>
        <p className="mt-3 text-xs text-zinc-500">
          Effective Date: {pp.effectiveDate}
        </p>

        <div className="mt-10 whitespace-pre-line rounded-2xl border border-white/12 bg-[#07070a] p-7 text-sm leading-relaxed text-zinc-300 sm:p-10 sm:text-base">
          {pp.body}
        </div>
      </main>
      <Footer config={config} />
    </div>
  );
}
