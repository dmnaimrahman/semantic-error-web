'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Check, Copy, Download, ArrowLeft } from 'lucide-react';
import { formatMoney, calculateInvoiceTotals } from '@/lib/invoiceUtils';
import { Invoice, SiteConfig } from '@/types/site';

const STATUS_BADGE: Record<Invoice['status'], string> = {
  paid: 'bg-emerald-100 text-emerald-800 border-emerald-300',
  sent: 'bg-blue-100 text-blue-800 border-blue-300',
  overdue: 'bg-red-100 text-red-800 border-red-300',
  draft: 'bg-zinc-100 text-zinc-700 border-zinc-300',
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
    <div className="min-h-screen bg-[#060609] py-8 px-4 print:bg-white print:p-0">
      {/* Top Action Bar (hidden in PDF print) */}
      <div className="mx-auto mb-6 flex max-w-4xl flex-wrap items-center justify-between gap-3 print:hidden">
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
            Download PDF
          </button>
        </div>
      </div>

      {/* Printable Invoice Paper */}
      <div className="mx-auto max-w-4xl rounded-2xl bg-white p-8 text-zinc-900 shadow-2xl sm:p-12 print:max-w-none print:rounded-none print:shadow-none print:p-6">
        {/* Header */}
        <div className="flex flex-col justify-between gap-6 border-b border-zinc-200 pb-8 sm:flex-row sm:items-start">
          <div>
            {config.brand.logoUrl ? (
              <div className="inline-flex items-center rounded-lg bg-black px-3 py-1.5">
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
            <p className="mt-3 text-xs text-zinc-500">{config.brand.location}</p>
            <p className="text-xs text-zinc-500">{config.brand.email}</p>
            <p className="text-xs text-zinc-500">{config.brand.phone}</p>
          </div>

          <div className="sm:text-right">
            <span
              className={`inline-block rounded-full border px-3 py-1 text-[11px] font-bold uppercase tracking-wider ${
                STATUS_BADGE[invoice.status]
              }`}
            >
              {invoice.status}
            </span>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-zinc-900">
              INVOICE
            </h2>
            <p className="mt-1 font-mono text-sm font-semibold text-zinc-700">
              {invoice.invoiceNumber}
            </p>
            <p className="text-xs text-zinc-400">Ref: {invoice.code}</p>
          </div>
        </div>

        {/* Bill To & Dates */}
        <div className="grid gap-6 border-b border-zinc-200 py-8 sm:grid-cols-2">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-widest text-zinc-400">
              Billed To
            </p>
            <p className="mt-2 text-base font-bold text-zinc-900">
              {invoice.clientName}
            </p>
            {invoice.clientCompany && (
              <p className="text-sm font-medium text-zinc-700">
                {invoice.clientCompany}
              </p>
            )}
            {invoice.clientEmail && (
              <p className="text-xs text-zinc-500 mt-1">{invoice.clientEmail}</p>
            )}
            {invoice.clientAddress && (
              <p className="mt-1 whitespace-pre-line text-xs text-zinc-500">
                {invoice.clientAddress}
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4 sm:text-right">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-widest text-zinc-400">
                Issue Date
              </p>
              <p className="mt-1.5 text-sm font-semibold text-zinc-900">
                {invoice.issueDate}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-widest text-zinc-400">
                Due Date
              </p>
              <p className="mt-1.5 text-sm font-semibold text-zinc-900">
                {invoice.dueDate}
              </p>
            </div>
            <div className="col-span-2">
              <p className="text-[11px] font-bold uppercase tracking-widest text-zinc-400">
                Amount Due ({invoice.currency})
              </p>
              <p className="mt-1 font-display text-2xl font-bold text-indigo-600">
                {formatMoney(totals.total, invoice.currency)}
              </p>
            </div>
          </div>
        </div>

        {/* Line Items Table */}
        <div className="py-8 overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-zinc-200 text-[11px] font-bold uppercase tracking-wider text-zinc-500">
                <th className="pb-3 pr-4">Service / Description</th>
                <th className="pb-3 px-4 text-right">Qty</th>
                <th className="pb-3 px-4 text-right">Unit Price</th>
                <th className="pb-3 pl-4 text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 text-sm">
              {invoice.items.map((item) => (
                <tr key={item.id}>
                  <td className="py-4 pr-4">
                    <p className="font-semibold text-zinc-900">{item.title}</p>
                    {item.description && (
                      <p className="mt-0.5 text-xs text-zinc-500">
                        {item.description}
                      </p>
                    )}
                  </td>
                  <td className="py-4 px-4 text-right text-zinc-700">
                    {item.quantity}
                  </td>
                  <td className="py-4 px-4 text-right text-zinc-700">
                    {formatMoney(item.unitPrice, invoice.currency)}
                  </td>
                  <td className="py-4 pl-4 text-right font-semibold text-zinc-900">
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
        <div className="flex justify-end border-t border-zinc-200 pt-6">
          <div className="w-full max-w-xs space-y-2.5 text-sm">
            <div className="flex justify-between text-zinc-600">
              <span>Subtotal</span>
              <span>{formatMoney(totals.subtotal, invoice.currency)}</span>
            </div>
            {totals.discount > 0 && (
              <div className="flex justify-between text-emerald-700">
                <span>Discount</span>
                <span>-{formatMoney(totals.discount, invoice.currency)}</span>
              </div>
            )}
            {invoice.taxPercent > 0 && (
              <div className="flex justify-between text-zinc-600">
                <span>Tax ({invoice.taxPercent}%)</span>
                <span>{formatMoney(totals.taxAmount, invoice.currency)}</span>
              </div>
            )}
            <div className="flex justify-between border-t border-zinc-300 pt-3 text-lg font-bold text-zinc-900">
              <span>Total</span>
              <span>{formatMoney(totals.total, invoice.currency)}</span>
            </div>
          </div>
        </div>

        {/* Notes & Payment Terms */}
        {(invoice.paymentTerms || invoice.notes) && (
          <div className="mt-10 grid gap-6 border-t border-zinc-200 pt-6 text-xs text-zinc-600 sm:grid-cols-2">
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
  );
}
