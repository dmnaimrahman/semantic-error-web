import { Footer } from '@/components/Footer';
import { HomeClient } from '@/components/HomeClient';
import { Navbar } from '@/components/Navbar';
import { getSiteConfig } from '@/lib/storage';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const config = await getSiteConfig();

  return (
    <div className="min-h-screen bg-black text-white">
      <Navbar config={config} />
      <HomeClient config={config} />
      <Footer config={config} />
    </div>
  );
}
