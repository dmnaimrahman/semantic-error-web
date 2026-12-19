import { notFound } from 'next/navigation';
import { InvoicePublicClient } from '@/components/InvoicePublicClient';
import { getInvoiceByCode, getSiteConfig } from '@/lib/storage';

export const dynamic = 'force-dynamic';

export default async function PublicInvoicePage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const [invoice, config] = await Promise.all([
    getInvoiceByCode(code),
    getSiteConfig(),
  ]);

  if (!invoice) {
    notFound();
  }

  return <InvoicePublicClient invoice={invoice} config={config} />;
}
