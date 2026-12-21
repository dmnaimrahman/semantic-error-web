import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowUpRight, Clock } from 'lucide-react';
import { Footer } from '@/components/Footer';
import { Navbar } from '@/components/Navbar';
import { getSiteConfig } from '@/lib/storage';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Insights & Growth Playbooks Blog',
  description:
    'Field notes on digital marketing, CRO, SEO, PPC advertising, video editing, AI workflow automation, personal branding, and custom software engineering.',
  alternates: { canonical: 'https://www.semanticerror.digital/blog' },
};

export default async function BlogPage() {
  const config = await getSiteConfig();
  const posts = config.blogPosts.filter((p) => p.published);

  return (
    <div className="min-h-screen bg-black text-white">
      <Navbar config={config} />
      <main className="mx-auto max-w-5xl px-4 py-16 md:py-24">
        <span className="text-xs font-semibold uppercase tracking-[0.2em] text-indigo-400">
          Insights &amp; Playbooks
        </span>
        <h1 className="mt-3 font-display text-4xl font-bold tracking-tight text-white sm:text-6xl">
          The {config.brand.name} Blog
        </h1>
        <p className="mt-4 max-w-2xl text-base text-zinc-400">
          Field notes on digital marketing, conversion rate optimization, SEO, PPC advertising, AI workflow automation, and modern web engineering.
        </p>

        <div className="mt-14 space-y-6">
          {posts.length === 0 ? (
            <div className="rounded-2xl border border-white/10 bg-[#07070a] p-10 text-center text-sm text-zinc-500">
              No published posts yet. Add your first post from the Admin Panel.
            </div>
          ) : (
            posts.map((post) => {
              const words = post.content.trim().split(/\s+/).filter(Boolean).length;
              const readMins = Math.max(1, Math.ceil(words / 210));
              return (
                <article
                  key={post.id}
                  className="mz-card rounded-2xl border border-white/12 bg-[#07070a] p-7 sm:p-9"
                >
                  {post.coverImage && (
                    <div className="mb-6 overflow-hidden rounded-xl border border-white/10">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={post.coverImage}
                        alt={post.title}
                        className="h-56 w-full object-cover"
                      />
                    </div>
                  )}
                  <div className="flex flex-wrap items-center gap-3 text-xs text-zinc-400">
                    <span className="rounded-full border border-indigo-500/30 bg-indigo-500/10 px-2.5 py-0.5 text-indigo-300">
                      {post.category}
                    </span>
                    <span>{post.publishedAt}</span>
                    <span>·</span>
                    <span>{post.author}</span>
                    <span>·</span>
                    <span className="inline-flex items-center gap-1 text-zinc-400">
                      <Clock className="h-3 w-3" />
                      {readMins} min read ({words.toLocaleString()} words)
                    </span>
                  </div>
                  <h2 className="mt-4 font-display text-2xl font-bold text-white sm:text-3xl">
                    <Link
                      href={`/blog/${post.slug}`}
                      className="hover:text-indigo-300 transition-colors"
                    >
                      {post.title}
                    </Link>
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-zinc-300">
                    {post.excerpt}
                  </p>
                  <div className="mt-5 border-t border-white/10 pt-5">
                    <Link
                      href={`/blog/${post.slug}`}
                      className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-indigo-400 hover:text-indigo-300"
                    >
                      Read Full Guide
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </article>
              );
            })
          )}
        </div>
      </main>
      <Footer config={config} />
    </div>
  );
}
