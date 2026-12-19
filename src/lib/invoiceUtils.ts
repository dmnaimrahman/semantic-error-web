import { CurrencyCode, Invoice } from '@/types/site';

export const CURRENCY_SYMBOL: Record<CurrencyCode, string> = {
  USD: '$',
  GBP: '£',
  EUR: '€',
  BDT: '৳',
};

export function formatMoney(amount: number, currency: CurrencyCode): string {
  const sym = CURRENCY_SYMBOL[currency] || '$';
  return `${sym}${Number(amount || 0).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function calculateInvoiceTotals(inv: Pick<Invoice, 'items' | 'discount' | 'taxPercent'>) {
  const subtotal = (inv.items || []).reduce(
    (sum, item) => sum + (Number(item.quantity) || 0) * (Number(item.unitPrice) || 0),
    0
  );
  const discount = Math.max(0, Number(inv.discount) || 0);
  const taxable = Math.max(0, subtotal - discount);
  const taxAmount = taxable * ((Number(inv.taxPercent) || 0) / 100);
  const total = taxable + taxAmount;
  return { subtotal, discount, taxAmount, total };
}
