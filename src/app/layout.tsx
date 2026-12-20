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
    title: config.seo.title,
    description: config.seo.description,
    openGraph: {
      title: config.seo.title,
      description: config.seo.description,
      url: 'https://www.semanticerror.digital',
      siteName: config.brand.name,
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
        {children}
      </body>
    </html>
  );
}
