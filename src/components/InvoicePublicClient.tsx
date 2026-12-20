'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Check, Copy, Download } from 'lucide-react';
import { calculateInvoiceTotals, formatMoney } from '@/lib/invoiceUtils';
import { Invoice, SiteConfig } from '@/types/site';

const STATUS_BADGE: Record<Invoice['status'], string> = {
  paid: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  sent: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  overdue: 'bg-red-50 text-red-700 border-red-200',
  draft: 'bg-zinc-100 text-zinc-700 border-zinc-200',
};

export function InvoicePublicClient({
  invoice,
  config,
}: {
  invoice: Invoice;
  config: SiteConfig;
}) {
  const [copied, setCopied] = useState(false);
  const totals = calculateInvoiceTotals(invoice);

  function handleCopyLink() {
    if (typeof window === 'undefined') return;
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function handleDownloadPdf() {
    if (typeof window !== 'undefined') {
      window.print();
    }
  }

  return (
    <div className="min-h-screen bg-[#07080d] py-8 px-4 print:min-h-0 print:bg-white print:p-0">
      {/* Top Action Bar (hidden in PDF print) */}
      <div className="mx-auto mb-6 flex max-w-[210mm] flex-wrap items-center justify-between gap-3 print:hidden">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-400 hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to {config.brand.name}
        </Link>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleCopyLink}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.04] px-3.5 py-2 text-xs font-medium text-zinc-200 transition hover:bg-white/10"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-400" />
                Link Copied
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                Share Link
              </>
            )}
          </button>
          <button
            type="button"
            onClick={handleDownloadPdf}
            className="inline-flex items-center gap-1.5 rounded-lg bg-white px-4 py-2 text-xs font-bold uppercase tracking-wider text-black transition hover:bg-zinc-200"
          >
            <Download className="h-3.5 w-3.5" />
            Download A4 PDF
          </button>
        </div>
      </div>

      {/* True A4 Sheet (210mm x 297mm) */}
      <article className="mx-auto flex w-full max-w-[210mm] min-h-[297mm] flex-col justify-between overflow-hidden rounded-xl bg-white text-zinc-900 shadow-[0_25px_90px_rgba(0,0,0,0.65)] print:w-[210mm] print:min-h-[297mm] print:rounded-none print:shadow-none">
        <div>
          {/* Top Indigo Accent Bar */}
          <div className="h-2 w-full bg-gradient-to-r from-black via-indigo-600 to-blue-500" />

          <div className="p-8 sm:p-12 print:p-[14mm]">
            {/* Header */}
            <div className="flex flex-col justify-between gap-6 border-b border-zinc-200 pb-7 sm:flex-row sm:items-start">
              <div>
                {config.brand.logoUrl ? (
                  <div className="inline-flex items-center rounded-lg bg-black px-3.5 py-2">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={config.brand.logoUrl}
                      alt={config.brand.name}
                      className="h-8 w-auto object-contain"
                    />
                  </div>
                ) : (
                  <h1 className="font-display text-2xl font-bold text-black">
                    {config.brand.name}
                  </h1>
                )}
                <div className="mt-4 space-y-0.5 text-xs text-zinc-500">
                  <p className="font-semibold text-zinc-800">{config.brand.name}</p>
                  <p>{config.brand.location}</p>
                  <p>{config.brand.email}</p>
                  <p>{config.brand.phone}</p>
                </div>
              </div>

              <div className="sm:text-right">
                <span
                  className={`inline-block rounded-full border px-3 py-1 text-[10px] font-bold uppercase tracking-widest ${
                    STATUS_BADGE[invoice.status]
                  }`}
                >
                  {invoice.status}
                </span>
                <h2 className="mt-3 font-display text-4xl font-bold tracking-tight text-zinc-900">
                  INVOICE
                </h2>
                <p className="mt-1 font-mono text-sm font-bold text-indigo-600">
                  {invoice.invoiceNumber}
                </p>
                <p className="text-[11px] text-zinc-400">
                  Share Code: {invoice.code}
                </p>
              </div>
            </div>

            {/* Bill To & Summary Grid */}
            <div className="mt-7 grid gap-6 rounded-xl border border-zinc-200 bg-zinc-50/70 p-5 sm:grid-cols-2">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">
                  Billed To
                </p>
                <p className="mt-1.5 text-base font-bold text-zinc-900">
                  {invoice.clientName}
                </p>
                {invoice.clientCompany && (
                  <p className="text-sm font-medium text-zinc-700">
                    {invoice.clientCompany}
                  </p>
                )}
                {invoice.clientEmail && (
                  <p className="mt-1 text-xs text-zinc-500">
                    {invoice.clientEmail}
                  </p>
                )}
                {invoice.clientAddress && (
                  <p className="mt-1 whitespace-pre-line text-xs text-zinc-500">
                    {invoice.clientAddress}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4 sm:text-right">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">
                    Issue Date
                  </p>
                  <p className="mt-1 text-sm font-semibold text-zinc-900">
                    {invoice.issueDate}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">
                    Due Date
                  </p>
                  <p className="mt-1 text-sm font-semibold text-zinc-900">
                    {invoice.dueDate}
                  </p>
                </div>
                <div className="col-span-2 border-t border-zinc-200 pt-3">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">
                    Amount Due ({invoice.currency})
                  </p>
                  <p className="mt-0.5 font-display text-2xl font-bold text-indigo-600">
                    {formatMoney(totals.total, invoice.currency)}
                  </p>
                </div>
              </div>
            </div>

            {/* Line Items Table */}
            <div className="mt-8 overflow-hidden rounded-xl border border-zinc-200">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="bg-zinc-900 text-[10px] font-bold uppercase tracking-widest text-zinc-200">
                    <th className="py-3 px-4">Service / Description</th>
                    <th className="py-3 px-4 text-right">Qty</th>
                    <th className="py-3 px-4 text-right">Unit Price</th>
                    <th className="py-3 px-4 text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-200 text-sm">
                  {invoice.items.map((item, idx) => (
                    <tr
                      key={item.id}
                      className={idx % 2 === 1 ? 'bg-zinc-50/70' : 'bg-white'}
                    >
                      <td className="py-3.5 px-4">
                        <p className="font-semibold text-zinc-900">
                          {item.title}
                        </p>
                        {item.description && (
                          <p className="mt-0.5 text-xs text-zinc-500">
                            {item.description}
                          </p>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-right text-zinc-700">
                        {item.quantity}
                      </td>
                      <td className="py-3.5 px-4 text-right text-zinc-700">
                        {formatMoney(item.unitPrice, invoice.currency)}
                      </td>
                      <td className="py-3.5 px-4 text-right font-semibold text-zinc-900">
                        {formatMoney(
                          item.quantity * item.unitPrice,
                          invoice.currency
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Totals */}
            <div className="mt-6 flex justify-end">
              <div className="w-full max-w-xs space-y-2 rounded-xl border border-zinc-200 bg-zinc-50/70 p-4 text-sm">
                <div className="flex justify-between text-zinc-600">
                  <span>Subtotal</span>
                  <span>{formatMoney(totals.subtotal, invoice.currency)}</span>
                </div>
                {totals.discount > 0 && (
                  <div className="flex justify-between text-emerald-700">
                    <span>Discount</span>
                    <span>
                      -{formatMoney(totals.discount, invoice.currency)}
                    </span>
                  </div>
                )}
                {invoice.taxPercent > 0 && (
                  <div className="flex justify-between text-zinc-600">
                    <span>Tax ({invoice.taxPercent}%)</span>
                    <span>
                      {formatMoney(totals.taxAmount, invoice.currency)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between border-t border-zinc-300 pt-2.5 text-lg font-bold text-zinc-900">
                  <span>Total</span>
                  <span className="text-indigo-600">
                    {formatMoney(totals.total, invoice.currency)}
                  </span>
                </div>
              </div>
            </div>

            {/* Notes & Payment Terms */}
            {(invoice.paymentTerms || invoice.notes) && (
              <div className="mt-8 grid gap-6 border-t border-zinc-200 pt-6 text-xs text-zinc-600 sm:grid-cols-2">
                {invoice.paymentTerms && (
                  <div>
                    <p className="font-bold uppercase tracking-wider text-zinc-400">
                      Payment Terms
                    </p>
                    <p className="mt-1.5 whitespace-pre-line leading-relaxed">
                      {invoice.paymentTerms}
                    </p>
                  </div>
                )}
                {invoice.notes && (
                  <div>
                    <p className="font-bold uppercase tracking-wider text-zinc-400">
                      Notes
                    </p>
                    <p className="mt-1.5 whitespace-pre-line leading-relaxed">
                      {invoice.notes}
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Anchored A4 Footer */}
        <div className="border-t border-zinc-200 bg-zinc-50 px-8 py-4 text-[11px] text-zinc-500 flex flex-wrap items-center justify-between gap-2 sm:px-12 print:px-[14mm]">
          <span>
            {config.brand.name} · www.semanticerror.digital
          </span>
          <span>Thank you for your business.</span>
        </div>
      </article>
    </div>
  );
}
