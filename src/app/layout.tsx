import type { Metadata } from 'next';
import { Inter, Poppins, Syne } from 'next/font/google';
import './globals.css';
import { getSiteConfig } from '@/lib/storage';

const inter = Inter({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-inter',
});

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-poppins',
});

const syne = Syne({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-syne',
});

export async function generateMetadata(): Promise<Metadata> {
  const config = await getSiteConfig();
  return {
    metadataBase: new URL('https://www.semanticerror.digital'),
    title: {
      default: config.seo.title,
      template: `%s | ${config.brand.name}`,
    },
    description: config.seo.description,
    alternates: {
      canonical: 'https://www.semanticerror.digital/',
    },
    openGraph: {
      type: 'website',
      title: config.seo.title,
      description: config.seo.description,
      url: 'https://www.semanticerror.digital',
      siteName: config.brand.name,
      images: config.seo.ogImage ? [config.seo.ogImage] : [],
    },
    twitter: {
      card: 'summary_large_image',
      title: config.seo.title,
      description: config.seo.description,
      images: config.seo.ogImage ? [config.seo.ogImage] : [],
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const config = await getSiteConfig();
  const baseUrl = 'https://www.semanticerror.digital';
  const sameAs = (config.footer.socials || [])
    .map((s) => s.href)
    .filter((href) => href && !href.endsWith('.com'));

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': `${baseUrl}/#organization`,
        name: config.brand.name,
        url: baseUrl,
        logo: config.brand.logoUrl.startsWith('http')
          ? config.brand.logoUrl
          : `${baseUrl}${config.brand.logoUrl}`,
        email: config.brand.email,
        sameAs,
      },
      {
        '@type': 'WebSite',
        '@id': `${baseUrl}/#website`,
        url: baseUrl,
        name: config.brand.name,
        publisher: { '@id': `${baseUrl}/#organization` },
      },
      {
        '@type': 'ProfessionalService',
        '@id': `${baseUrl}/#service`,
        name: config.brand.name,
        url: baseUrl,
        description: config.seo.description,
        areaServed: ['GB', 'US'],
        hasOfferCatalog: {
          '@type': 'OfferCatalog',
          name: 'Digital Agency Specialties',
          itemListElement: config.specialties.items.map((sp) => ({
            '@type': 'Offer',
            itemOffered: {
              '@type': 'Service',
              name: sp.title,
              description: sp.description,
            },
          })),
        },
      },
    ],
  };

  return (
    <html
      lang="en"
      className={`${inter.variable} ${poppins.variable} ${syne.variable} dark`}
      style={
        {
          '--accent': config.brand.accentColor,
          '--accent-secondary': config.brand.accentSecondary,
        } as React.CSSProperties
      }
    >
      <body className="min-h-screen bg-black text-white antialiased selection:bg-indigo-500/30 selection:text-white">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        {children}
      </body>
    </html>
  );
}
