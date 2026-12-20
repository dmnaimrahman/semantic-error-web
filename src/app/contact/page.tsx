import type { Metadata } from 'next';
import { Clock, Mail, MapPin, Phone } from 'lucide-react';
import { Footer } from '@/components/Footer';
import { IntakeForm } from '@/components/IntakeForm';
import { Navbar } from '@/components/Navbar';
import { getSiteConfig } from '@/lib/storage';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const config = await getSiteConfig();
  return {
    title: 'Contact Us — Start Your Project',
    description: config.pages.contact.subtitle,
    alternates: { canonical: 'https://www.semanticerror.digital/contact' },
  };
}

export default async function ContactPage() {
  const config = await getSiteConfig();
  const contact = config.pages.contact;

  return (
    <div className="min-h-screen bg-black text-white">
      <Navbar config={config} />
      <main className="mx-auto max-w-6xl px-4 py-16 md:py-24">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5 space-y-6">
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-indigo-400">
              Start a Conversation
            </span>
            <h1 className="font-display text-4xl font-bold tracking-tight text-white sm:text-5xl">
              {contact.title}
            </h1>
            <p className="text-sm leading-relaxed text-zinc-400 sm:text-base">
              {contact.subtitle}
            </p>

            <div className="space-y-4 rounded-2xl border border-white/12 bg-[#07070a] p-6 text-sm">
              <div className="flex items-start gap-3">
                <Mail className="mt-0.5 h-4 w-4 text-indigo-400" />
                <div>
                  <p className="text-xs uppercase tracking-wider text-zinc-500">
                    Email
                  </p>
                  <a
                    href={`mailto:${config.brand.email}`}
                    className="font-medium text-white hover:text-indigo-300"
                  >
                    {config.brand.email}
                  </a>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="mt-0.5 h-4 w-4 text-indigo-400" />
                <div>
                  <p className="text-xs uppercase tracking-wider text-zinc-500">
                    Phone
                  </p>
                  <p className="font-medium text-white">{config.brand.phone}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 text-indigo-400" />
                <div>
                  <p className="text-xs uppercase tracking-wider text-zinc-500">
                    Location
                  </p>
                  <p className="font-medium text-white">
                    {config.brand.location}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Clock className="mt-0.5 h-4 w-4 text-indigo-400" />
                <div>
                  <p className="text-xs uppercase tracking-wider text-zinc-500">
                    Availability & Response
                  </p>
                  <p className="text-zinc-300">{contact.officeHours}</p>
                  <p className="text-xs text-emerald-400 mt-0.5">
                    Avg. response: {contact.responseTime}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-white/15 bg-[#07070a] p-6 sm:p-8">
              <h2 className="mb-6 text-xl font-bold text-white">
                Project Inquiry
              </h2>
              <IntakeForm
                specialties={config.specialties.items}
                budgetOptions={config.intakeForm.budgetOptions}
                submitText={config.intakeForm.submitText}
              />
            </div>
          </div>
        </div>
      </main>
      <Footer config={config} />
    </div>
  );
}
