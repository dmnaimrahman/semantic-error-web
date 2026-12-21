'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, CheckCircle2, ChevronDown, Loader2 } from 'lucide-react';
import { Specialty } from '@/types/site';

interface IntakeFormProps {
  specialties: Specialty[];
  budgetOptions?: string[];
  submitText?: string;
}

interface CountryOption {
  iso: string;
  name: string;
  dial: string;
  placeholder: string;
}

const COUNTRIES: CountryOption[] = [
  { iso: 'bd', name: 'Bangladesh', dial: '880', placeholder: '01746216537' },
  { iso: 'gb', name: 'United Kingdom', dial: '44', placeholder: '07700 900123' },
  { iso: 'us', name: 'United States', dial: '1', placeholder: '415 555 0199' },
  { iso: 'ca', name: 'Canada', dial: '1', placeholder: '416 555 0142' },
  { iso: 'au', name: 'Australia', dial: '61', placeholder: '0412 345 678' },
  { iso: 'ae', name: 'United Arab Emirates', dial: '971', placeholder: '050 123 4567' },
  { iso: 'sa', name: 'Saudi Arabia', dial: '966', placeholder: '050 123 4567' },
  { iso: 'de', name: 'Germany', dial: '49', placeholder: '0151 23456789' },
  { iso: 'fr', name: 'France', dial: '33', placeholder: '06 12 34 56 78' },
  { iso: 'nl', name: 'Netherlands', dial: '31', placeholder: '06 12345678' },
  { iso: 'ie', name: 'Ireland', dial: '353', placeholder: '085 123 4567' },
  { iso: 'sg', name: 'Singapore', dial: '65', placeholder: '8123 4567' },
  { iso: 'in', name: 'India', dial: '91', placeholder: '098765 43210' },
  { iso: 'pk', name: 'Pakistan', dial: '92', placeholder: '0300 1234567' },
  { iso: 'my', name: 'Malaysia', dial: '60', placeholder: '012 345 6789' },
  { iso: 'jp', name: 'Japan', dial: '81', placeholder: '090 1234 5678' },
  { iso: 'nz', name: 'New Zealand', dial: '64', placeholder: '021 123 4567' },
  { iso: 'es', name: 'Spain', dial: '34', placeholder: '612 34 56 78' },
  { iso: 'it', name: 'Italy', dial: '39', placeholder: '312 345 6789' },
  { iso: 'se', name: 'Sweden', dial: '46', placeholder: '070 123 45 67' },
];

function detectCountryFromTimezone(): string {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    if (tz.includes('Dhaka')) return 'bd';
    if (tz.includes('London')) return 'gb';
    if (tz.includes('Dubai')) return 'ae';
    if (tz.includes('Riyadh')) return 'sa';
    if (tz.includes('Toronto') || tz.includes('Vancouver')) return 'ca';
    if (tz.includes('Sydney') || tz.includes('Melbourne')) return 'au';
    if (tz.includes('Berlin')) return 'de';
    if (tz.includes('Paris')) return 'fr';
    if (tz.includes('Singapore')) return 'sg';
    if (tz.includes('Kolkata')) return 'in';
    if (tz.includes('Karachi')) return 'pk';
    if (tz.includes('Kuala_Lumpur')) return 'my';
    if (tz.includes('Tokyo')) return 'jp';
    if (tz.includes('Auckland')) return 'nz';
    if (tz.startsWith('America/')) return 'us';
  } catch {
    // ignore
  }
  return 'gb';
}

function formatToInternational(raw: string, dial: string): string {
  const cleaned = raw.trim().replace(/[\s\-().]/g, '');
  if (!cleaned) return '';
  if (cleaned.startsWith('+')) {
    return '+' + cleaned.slice(1).replace(/\D/g, '');
  }
  if (cleaned.startsWith('00')) {
    return '+' + cleaned.slice(2).replace(/\D/g, '');
  }
  let digits = cleaned.replace(/\D/g, '');
  if (digits.startsWith(dial) && digits.length > dial.length + 5) {
    return '+' + digits;
  }
  if (digits.startsWith('0')) {
    digits = digits.replace(/^0+/, '');
  }
  return `+${dial}${digits}`;
}

function isValidInternationalPhone(value: string): boolean {
  return /^\+[1-9]\d{6,14}$/.test(value);
}

export function IntakeForm({
  specialties,
  submitText = 'SEND PROJECT INQUIRY',
}: IntakeFormProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [country, setCountry] = useState<CountryOption>(COUNTRIES[1]);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [specialty, setSpecialty] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const hasTypedPhone = useRef(false);

  useEffect(() => {
    const tzIso = detectCountryFromTimezone();
    const tzMatch = COUNTRIES.find((c) => c.iso === tzIso);
    if (tzMatch) setCountry(tzMatch);

    let active = true;
    fetch('https://ipwho.is/')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data || !data.country_code || hasTypedPhone.current) return;
        const iso = String(data.country_code).toLowerCase();
        const found = COUNTRIES.find((c) => c.iso === iso);
        if (found) {
          setCountry(found);
        } else if (data.calling_code) {
          setCountry({
            iso,
            name: data.country || iso.toUpperCase(),
            dial: String(data.calling_code).replace(/\D/g, ''),
            placeholder: '123456789',
          });
        }
      })
      .catch(() => {
        // fallback to timezone match
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const internationalPhone = formatToInternational(phone, country.dial);
    if (!isValidInternationalPhone(internationalPhone)) {
      setError('Please enter a valid contact number.');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          email,
          phone: internationalPhone,
          specialty,
          message,
        }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || 'Submission failed. Please try again.');
      }
      setSubmitted(true);
      setName('');
      setEmail('');
      setPhone('');
      hasTypedPhone.current = false;
      setSpecialty('');
      setMessage('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.');
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-8 text-center">
        <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-400" />
        <h3 className="mt-4 text-xl font-semibold text-white">
          Inquiry Received
        </h3>
        <p className="mt-2 text-sm text-zinc-300">
          Thank you for reaching out to Semantic Error. A growth strategist will
          review your goals and respond within 24 hours.
        </p>
        <button
          type="button"
          onClick={() => setSubmitted(false)}
          className="mt-6 rounded-lg border border-white/20 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-white hover:bg-white/10"
        >
          Send Another Inquiry
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-zinc-400">
            Your Name *
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Alex Morgan"
            className="w-full rounded-lg border border-white/15 bg-black/70 px-3.5 py-2.5 text-sm text-white placeholder-zinc-600 focus:border-indigo-500 focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-zinc-400">
            Work Email *
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="alex@company.co.uk"
            className="w-full rounded-lg border border-white/15 bg-black/70 px-3.5 py-2.5 text-sm text-white placeholder-zinc-600 focus:border-indigo-500 focus:outline-none"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div ref={dropdownRef} className="relative">
          <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-zinc-400">
            Contact *
          </label>
          <div className="flex w-full items-center rounded-lg border border-white/15 bg-black/70 focus-within:border-indigo-500">
            <button
              type="button"
              onClick={() => setDropdownOpen((o) => !o)}
              aria-label="Select country code"
              className="flex shrink-0 items-center gap-1.5 border-r border-white/10 px-3 py-2.5 text-sm text-zinc-300 hover:text-white"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`https://flagcdn.com/w20/${country.iso}.png`}
                alt={country.name}
                className="h-3.5 w-5 rounded-[2px] object-cover"
              />
              <ChevronDown className="h-3.5 w-3.5 text-zinc-400" />
            </button>
            <input
              type="tel"
              required
              value={phone}
              onChange={(e) => {
                hasTypedPhone.current = true;
                setPhone(e.target.value);
              }}
              placeholder={country.placeholder}
              className="w-full bg-transparent px-3 py-2.5 text-sm text-white placeholder-zinc-600 focus:outline-none"
            />
          </div>

          {dropdownOpen && (
            <div className="absolute left-0 top-full z-30 mt-1.5 max-h-56 w-64 overflow-y-auto rounded-lg border border-white/15 bg-[#0c0c12] p-1 shadow-2xl">
              {COUNTRIES.map((c) => (
                <button
                  key={`${c.iso}-${c.dial}`}
                  type="button"
                  onClick={() => {
                    setCountry(c);
                    setDropdownOpen(false);
                  }}
                  className={`flex w-full items-center justify-between rounded-md px-2.5 py-2 text-left text-xs transition ${
                    c.iso === country.iso
                      ? 'bg-indigo-500/20 text-white'
                      : 'text-zinc-300 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={`https://flagcdn.com/w20/${c.iso}.png`}
                      alt={c.name}
                      className="h-3.5 w-5 rounded-[2px] object-cover"
                    />
                    <span className="truncate">{c.name}</span>
                  </span>
                  <span className="font-mono text-zinc-400">+{c.dial}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-zinc-400">
            Service Needed (Optional)
          </label>
          <select
            value={specialty}
            onChange={(e) => setSpecialty(e.target.value)}
            className="w-full rounded-lg border border-white/15 bg-black/70 px-3.5 py-2.5 text-sm text-white focus:border-indigo-500 focus:outline-none"
          >
            <option value="">Select primary service...</option>
            {specialties.map((s) => (
              <option key={s.id} value={s.title}>
                {s.title}
              </option>
            ))}
            <option value="Full Growth Retainer">Full Growth Retainer (Multiple)</option>
          </select>
        </div>
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-zinc-400">
          Project Goals &amp; Requirements (Optional)
        </label>
        <textarea
          rows={3}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Tell us about your current bottlenecks, target timeline, and what success looks like..."
          className="w-full rounded-lg border border-white/15 bg-black/70 px-3.5 py-2.5 text-sm text-white placeholder-zinc-600 focus:border-indigo-500 focus:outline-none"
        />
      </div>

      {error && (
        <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="group inline-flex w-full items-center justify-between rounded-lg bg-white px-5 py-3.5 text-xs font-bold uppercase tracking-wider text-black transition hover:bg-zinc-200 disabled:opacity-60"
      >
        <span>{submitting ? 'SENDING INQUIRY...' : submitText}</span>
        <span className="flex h-7 w-7 items-center justify-center rounded-md bg-black text-white transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
          {submitting ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <ArrowUpRight className="h-3.5 w-3.5" />
          )}
        </span>
      </button>
    </form>
  );
}
