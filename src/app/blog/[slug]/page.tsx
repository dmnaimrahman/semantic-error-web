import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowUpRight, Clock } from 'lucide-react';
import { CtaButton } from '@/components/CtaButton';
import { Footer } from '@/components/Footer';
import { Navbar } from '@/components/Navbar';
import { getSiteConfig } from '@/lib/storage';

export const dynamic = 'force-dynamic';

const BASE_URL = 'https://www.semanticerror.digital';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const config = await getSiteConfig();
  const post = config.blogPosts.find((p) => p.slug === slug && p.published);

  if (!post) {
    return { title: 'Post Not Found' };
  }

  return {
    title: post.title,
    description: post.excerpt,
    alternates: { canonical: `${BASE_URL}/blog/${post.slug}` },
    openGraph: {
      type: 'article',
      title: post.title,
      description: post.excerpt,
      url: `${BASE_URL}/blog/${post.slug}`,
      publishedTime: post.publishedAt,
      authors: [post.author],
      images: post.coverImage ? [post.coverImage] : undefined,
    },
  };
}

function estimateReadingTime(text: string): number {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 210));
}

function renderInlineBold(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={i} className="font-semibold text-white">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return part;
  });
}

function extractHeadings(content: string): { id: string; text: string }[] {
  return content
    .split('\n')
    .filter((line) => line.startsWith('## '))
    .map((line) => {
      const text = line.replace(/^##\s+/, '').trim();
      const id = text
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/\s+/g, '-');
      return { id, text };
    });
}

function renderStructuredContent(content: string) {
  const lines = content.split('\n');
  const elements: React.ReactNode[] = [];
  let listBuffer: string[] = [];

  const flushList = (keyPrefix: number) => {
    if (listBuffer.length === 0) return;
    elements.push(
      <ul
        key={`ul-${keyPrefix}`}
        className="my-4 space-y-2 pl-5 list-disc text-zinc-300 marker:text-indigo-400"
      >
        {listBuffer.map((item, idx) => (
          <li key={idx} className="leading-relaxed">
            {renderInlineBold(item)}
          </li>
        ))}
      </ul>
    );
    listBuffer = [];
  };

  lines.forEach((rawLine, idx) => {
    const line = rawLine.trim();
    if (!line) {
      flushList(idx);
      return;
    }
    if (line.startsWith('## ')) {
      flushList(idx);
      const text = line.replace(/^##\s+/, '').trim();
      const id = text
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/\s+/g, '-');
      elements.push(
        <h2
          key={`h2-${idx}`}
          id={id}
          className="mt-10 mb-4 scroll-mt-24 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl"
        >
          {text}
        </h2>
      );
      return;
    }
    if (line.startsWith('### ')) {
      flushList(idx);
      const text = line.replace(/^###\s+/, '').trim();
      elements.push(
        <h3
          key={`h3-${idx}`}
          className="mt-7 mb-2.5 text-lg font-semibold text-indigo-300 sm:text-xl"
        >
          {text}
        </h3>
      );
      return;
    }
    if (line.startsWith('- ') || line.startsWith('* ')) {
      listBuffer.push(line.slice(2).trim());
      return;
    }
    flushList(idx);
    elements.push(
      <p key={`p-${idx}`} className="my-4 text-base leading-relaxed text-zinc-300">
        {renderInlineBold(line)}
      </p>
    );
  });

  flushList(lines.length);
  return elements;
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const config = await getSiteConfig();
  const post = config.blogPosts.find((p) => p.slug === slug && p.published);

  if (!post) {
    notFound();
  }

  const wordCount = post.content.trim().split(/\s+/).filter(Boolean).length;
  const readMins = estimateReadingTime(post.content);
  const toc = extractHeadings(post.content);

  const blogPostingSchema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BlogPosting',
        headline: post.title,
        description: post.excerpt,
        datePublished: post.publishedAt,
        dateModified: post.publishedAt,
        wordCount,
        author: {
          '@type': 'Person',
          name: post.author,
        },
        publisher: {
          '@type': 'Organization',
          name: config.brand.name,
          url: BASE_URL,
        },
        mainEntityOfPage: {
          '@type': 'WebPage',
          '@id': `${BASE_URL}/blog/${post.slug}`,
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: BASE_URL },
          {
            '@type': 'ListItem',
            position: 2,
            name: 'Blog',
            item: `${BASE_URL}/blog`,
          },
          {
            '@type': 'ListItem',
            position: 3,
            name: post.title,
            item: `${BASE_URL}/blog/${post.slug}`,
          },
        ],
      },
    ],
  };

  return (
    <div className="min-h-screen bg-black text-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(blogPostingSchema) }}
      />
      <Navbar config={config} />

      <main className="mx-auto max-w-4xl px-4 py-14 md:py-20">
        <Link
          href="/blog"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-400 hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to All Insights
        </Link>

        <header className="mt-6 border-b border-white/10 pb-8">
          <div className="flex flex-wrap items-center gap-3 text-xs text-zinc-400">
            <span className="rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3 py-0.5 font-medium text-indigo-300">
              {post.category}
            </span>
            <time dateTime={post.publishedAt}>{post.publishedAt}</time>
            <span>·</span>
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" />
              {readMins} min read ({wordCount.toLocaleString()} words)
            </span>
          </div>

          <h1 className="mt-4 font-display text-3xl font-bold leading-tight tracking-tight text-white sm:text-5xl">
            {post.title}
          </h1>

          <p className="mt-4 text-base leading-relaxed text-zinc-300 sm:text-lg">
            {post.excerpt}
          </p>

          <p className="mt-4 text-xs text-zinc-500">
            Written by <strong className="text-zinc-300">{post.author}</strong>
          </p>
        </header>

        {post.coverImage && (
          <div className="mt-8 overflow-hidden rounded-2xl border border-white/15">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={post.coverImage}
              alt={post.title}
              className="h-72 w-full object-cover sm:h-96"
            />
          </div>
        )}

        {toc.length > 2 && (
          <nav
            aria-label="Table of Contents"
            className="mt-8 rounded-2xl border border-white/10 bg-[#07070a] p-5"
          >
            <p className="text-xs font-bold uppercase tracking-widest text-indigo-400">
              In This Guide
            </p>
            <ul className="mt-3 grid gap-2 sm:grid-cols-2">
              {toc.map((h, i) => (
                <li key={h.id}>
                  <a
                    href={`#${h.id}`}
                    className="text-xs text-zinc-300 hover:text-white hover:underline"
                  >
                    {String(i + 1).padStart(2, '0')}. {h.text}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        )}

        <article className="mt-8">{renderStructuredContent(post.content)}</article>

        {/* Internal Links for SEO & Conversion */}
        <section className="mt-14 rounded-2xl border border-indigo-500/30 bg-gradient-to-br from-indigo-950/35 to-black p-7 sm:p-10">
          <h2 className="font-display text-2xl font-bold text-white sm:text-3xl">
            Ready to Build a Unified Growth &amp; Automation System?
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-zinc-300">
            Explore our{' '}
            <Link href="/services" className="text-indigo-400 underline">
              13 core agency specialties
            </Link>
            , see{' '}
            <Link href="/personal-branding" className="text-indigo-400 underline">
              Personal Branding &amp; Video Production
            </Link>
            , or review{' '}
            <Link href="/case-studies" className="text-indigo-400 underline">
              verified client case studies
            </Link>
            .
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <CtaButton
              href="/contact"
              label="BOOK A STRATEGY CALL"
              variant="solid"
            />
            <Link
              href="/services"
              className="inline-flex items-center gap-1.5 rounded-md border border-white/20 px-4 py-3 text-xs font-semibold uppercase tracking-wider text-white hover:bg-white/10"
            >
              View All Services <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </section>
      </main>

      <Footer config={config} />
    </div>
  );
}
