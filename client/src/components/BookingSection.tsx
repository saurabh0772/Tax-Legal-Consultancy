import { useState, useEffect, type FormEvent } from 'react';
import {
  Phone,
  MessageCircle,
  Mail,
  Clock,
  CheckCircle2,
  Send,
  Search,
  AlertCircle,
  Copy,
  Check,
} from 'lucide-react';
import { BRAND } from '../data/fallback';
import { submitConsultation, lookupBookingStatus } from '../lib/api';

const ENTITY_OPTIONS = [
  'Individual / Salaried',
  'Proprietorship',
  'Partnership Firm',
  'Company (Pvt. Ltd. / Ltd.)',
  'LLP',
  'NGO / Trust / Society',
  'Startup / MSME',
];

const CATEGORY_OPTIONS = [
  'Taxation & Compliance',
  'Accounting & Business Support',
  'Legal Services',
  'Multiple / Combined Advisory',
];

const MODE_OPTIONS = [
  'Phone / WhatsApp',
  'Video Call',
  'In-Person Consultation',
  'Email Review',
];

interface BookingPrefill {
  entityType?: string;
  serviceCategory?: string;
  serviceName?: string;
  message?: string;
}

interface BookingSectionProps {
  prefill: BookingPrefill | null;
}

export default function BookingSection({ prefill }: BookingSectionProps) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [entityType, setEntityType] = useState(ENTITY_OPTIONS[0]);
  const [serviceCategory, setServiceCategory] = useState(CATEGORY_OPTIONS[0]);
  const [serviceName, setServiceName] = useState('');
  const [preferredDate, setPreferredDate] = useState('');
  const [preferredMode, setPreferredMode] = useState(MODE_OPTIONS[0]);
  const [message, setMessage] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [confirmation, setConfirmation] = useState<{
    referenceCode: string;
    message: string;
  } | null>(null);
  const [copied, setCopied] = useState(false);

  const todayIso = new Date().toISOString().split('T')[0];

  function sanitizePhoneInput(raw: string): string {
    let digits = raw.replace(/\D/g, '');
    // If user pastes a full +91XXXXXXXXXX or 91XXXXXXXXXX number, trim leading 91
    if (digits.length === 12 && digits.startsWith('91')) {
      digits = digits.slice(2);
    }
    return digits.slice(0, 10);
  }

  function sanitizeNameInput(raw: string): string {
    return raw.replace(/[^a-zA-Z\s.'-]/g, '');
  }

  function validateForm() {
    const next: Record<string, string> = {};
    const nameTrim = fullName.trim();
    if (nameTrim.length < 2) {
      next.fullName = 'Please enter your full name (at least 2 letters).';
    } else if (!/^[a-zA-Z][a-zA-Z\s.'-]*$/.test(nameTrim)) {
      next.fullName = 'Name can contain only letters, spaces, dots, hyphens, and apostrophes.';
    }

    const phoneDigits = phone.replace(/\D/g, '');
    if (phoneDigits.length !== 10) {
      next.phone = 'Please enter a valid 10-digit mobile number.';
    }

    const emailTrim = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(emailTrim)) {
      next.email = 'Please enter a valid email address.';
    }

    if (preferredDate && preferredDate < todayIso) {
      next.preferredDate = 'Please select today or a future date.';
    }

    if (message.trim().length < 10) {
      next.message = 'Please describe your requirement in at least 10 characters.';
    }

    setFieldErrors(next);
    return Object.keys(next).length === 0;
  }

  // Lookup status state
  const [lookupCode, setLookupCode] = useState('');
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupError, setLookupError] = useState('');
  const [lookupResult, setLookupResult] = useState<{
    referenceCode: string;
    serviceCategory: string;
    serviceName: string;
    entityType: string;
    preferredDate: string;
    preferredMode: string;
    status: string;
    createdAt: string;
  } | null>(null);

  useEffect(() => {
    if (!prefill) return;
    if (prefill.entityType) setEntityType(prefill.entityType);
    if (prefill.serviceCategory) setServiceCategory(prefill.serviceCategory);
    if (prefill.serviceName !== undefined) setServiceName(prefill.serviceName);
    if (prefill.message) setMessage(prefill.message);
    setConfirmation(null);
    setError('');
  }, [prefill]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    if (!validateForm()) {
      setError('Please fix the highlighted fields before submitting.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await submitConsultation({
        fullName: fullName.trim(),
        email: email.trim(),
        phone: `+91 ${phone}`,
        entityType,
        serviceCategory,
        serviceName: serviceName.trim(),
        preferredDate,
        preferredMode,
        message: message.trim(),
      });
      setConfirmation({
        referenceCode: res.referenceCode,
        message: res.message,
      });
      setLookupCode(res.referenceCode);
      setFullName('');
      setEmail('');
      setPhone('');
      setServiceName('');
      setPreferredDate('');
      setMessage('');
      setFieldErrors({});
    } catch (err) {
      const issues = (err as Error & { issues?: Record<string, string[]> }).issues;
      if (issues) {
        const mapped: Record<string, string> = {};
        for (const [k, v] of Object.entries(issues)) {
          if (v && v[0]) mapped[k] = v[0];
        }
        setFieldErrors(mapped);
      }
      setError(
        err instanceof Error
          ? err.message
          : 'Could not submit your request. Please call or WhatsApp us directly.'
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleLookup(e: FormEvent) {
    e.preventDefault();
    setLookupError('');
    setLookupResult(null);
    if (!lookupCode.trim()) return;
    setLookupLoading(true);
    try {
      const res = await lookupBookingStatus(lookupCode);
      setLookupResult(res.booking);
    } catch (err) {
      setLookupError(err instanceof Error ? err.message : 'Unable to find that booking.');
    } finally {
      setLookupLoading(false);
    }
  }

  function handleCopyRef(code: string) {
    navigator.clipboard?.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <section id="contact" className="py-14 sm:py-20 lg:py-24 bg-[#071324] text-white relative overflow-hidden">
      <div
        className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(201,162,75,0.12),transparent_55%)] pointer-events-none"
        aria-hidden="true"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="max-w-2xl mb-9 sm:mb-12">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#DFC06E]">
            Book an Appointment
          </p>
          <h2 className="font-serif font-semibold text-3xl sm:text-5xl mt-2">
            Speak With Our Tax &amp; Legal Team
          </h2>
          <p className="text-sm sm:text-base text-white/72 mt-3 leading-relaxed">
            Submit your inquiry below for a tracked reference number, or connect directly over
            phone, WhatsApp, or email.
          </p>
        </div>

        <div id="contact-content" className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start">
          {/* Left Direct Channels + Status Lookup */}
          <div className="lg:col-span-5 space-y-5 sm:space-y-6 order-2 lg:order-1">
            <div className="rounded-xl border border-white/12 bg-white/[0.04] p-5 sm:p-6 space-y-4 sm:space-y-5">
              <h3 className="font-serif text-2xl text-white">Direct Contact Channels</h3>

              <a
                href={BRAND.primaryPhoneHref}
                className="flex items-start gap-3.5 p-3 rounded-lg bg-white/[0.04] hover:bg-white/[0.09] border border-white/10 transition-colors"
              >
                <div className="w-10 h-10 rounded-lg bg-[#C9A24B]/18 border border-[#C9A24B]/35 flex items-center justify-center shrink-0">
                  <Phone className="w-4.5 h-4.5 text-[#DFC06E]" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs uppercase tracking-wider text-white/55">Call Our Desk</p>
                  <p className="text-sm font-semibold text-white mt-0.5 break-words">
                    {BRAND.phones[0]} <span className="text-white/40 px-1">|</span> {BRAND.phones[1]}
                  </p>
                </div>
              </a>

              <a
                href={BRAND.whatsappHref}
                target="_blank"
                rel="noreferrer"
                className="flex items-start gap-3.5 p-3 rounded-lg bg-[#165E3A]/20 hover:bg-[#165E3A]/35 border border-[#165E3A]/50 transition-colors"
              >
                <div className="w-10 h-10 rounded-lg bg-[#165E3A]/45 flex items-center justify-center shrink-0">
                  <MessageCircle className="w-4.5 h-4.5 text-[#8EE6B4]" />
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wider text-[#A4F2C2]">WhatsApp Instant Connect</p>
                  <p className="text-sm font-semibold text-white mt-0.5">
                    +91 {BRAND.whatsappDisplay}
                  </p>
                </div>
              </a>

              <a
                href={BRAND.emailHref}
                className="flex items-start gap-3.5 p-3 rounded-lg bg-white/[0.04] hover:bg-white/[0.09] border border-white/10 transition-colors"
              >
                <div className="w-10 h-10 rounded-lg bg-[#C9A24B]/18 border border-[#C9A24B]/35 flex items-center justify-center shrink-0">
                  <Mail className="w-4.5 h-4.5 text-[#DFC06E]" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs uppercase tracking-wider text-white/55">Official Email</p>
                  <p className="text-sm font-semibold text-white mt-0.5 break-all">
                    {BRAND.email}
                  </p>
                </div>
              </a>

              <div className="flex items-center gap-2.5 text-xs text-white/65 pt-2 border-t border-white/10">
                <Clock className="w-4 h-4 text-[#C9A24B] shrink-0" />
                <span>{BRAND.hours} · {BRAND.coverage}</span>
              </div>
            </div>

            {/* Track Consultation Status */}
            <div className="rounded-xl border border-white/12 bg-white/[0.04] p-5 sm:p-6">
              <h3 className="font-serif text-xl text-white">Track Your Request</h3>
              <p className="text-xs text-white/65 mt-1">
                Already booked? Enter your reference ID (e.g. KLV-2026-A1B2C3).
              </p>
              <form onSubmit={handleLookup} className="mt-3.5 flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={lookupCode}
                  maxLength={15}
                  onChange={(e) => setLookupCode(e.target.value.toUpperCase().replace(/[^A-Z0-9-]/g, ''))}
                  placeholder="KLV-2026-XXXXXX"
                  className="flex-1 min-w-0 rounded-md bg-[#0B1D35] border border-white/20 px-3 py-2.5 sm:py-2 text-base sm:text-sm text-white placeholder:text-white/40 focus:outline-none focus:border-[#DFC06E]"
                />
                <button
                  type="submit"
                  disabled={lookupLoading}
                  className="px-4 py-2.5 sm:py-2 rounded-md bg-[#C9A24B] text-[#071324] text-sm font-semibold hover:brightness-105 disabled:opacity-60 inline-flex items-center justify-center gap-1.5 shrink-0"
                >
                  <Search className="w-4 h-4" />
                  <span>Check</span>
                </button>
              </form>
              {lookupError && (
                <p className="mt-2.5 text-xs text-rose-300 flex items-center gap-1.5">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" /> {lookupError}
                </p>
              )}
              {lookupResult && (
                <div className="mt-3.5 rounded-lg bg-[#0B1D35] border border-[#C9A24B]/35 p-3.5 text-xs space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-[#DFC06E]">{lookupResult.referenceCode}</span>
                    <span className="px-2 py-0.5 rounded-full uppercase tracking-wider font-semibold bg-[#165E3A]/40 text-[#8EE6B4] border border-[#165E3A]/60 text-[0.65rem]">
                      {lookupResult.status}
                    </span>
                  </div>
                  <p className="text-white/85">{lookupResult.serviceCategory}</p>
                  {lookupResult.serviceName && (
                    <p className="text-white/65">{lookupResult.serviceName}</p>
                  )}
                  <p className="text-white/55">
                    {lookupResult.entityType} · {lookupResult.preferredMode}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Right Booking Form */}
          <div className="lg:col-span-7 order-1 lg:order-2">
            <div className="rounded-xl bg-[#FDFCF9] text-[#141E2D] border border-[#E5DFD3] p-5 sm:p-8 shadow-2xl">
              {confirmation ? (
                <div className="py-10 text-center space-y-4">
                  <div className="w-14 h-14 rounded-full bg-[#165E3A]/12 text-[#165E3A] flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                  <h3 className="font-serif font-semibold text-3xl text-[#0B1D35]">
                    Consultation Request Confirmed
                  </h3>
                  <p className="text-sm text-[#546070] max-w-md mx-auto">
                    {confirmation.message}
                  </p>

                  <div className="inline-flex items-center gap-3 px-5 py-3 rounded-lg bg-[#FAF8F4] border border-[#C9A24B] mt-2">
                    <div className="text-left">
                      <p className="text-[0.65rem] uppercase tracking-[0.16em] text-[#7D8794] font-semibold">
                        Reference Number
                      </p>
                      <p className="font-mono font-bold text-lg text-[#0B1D35]">
                        {confirmation.referenceCode}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopyRef(confirmation.referenceCode)}
                      className="p-2 rounded-md hover:bg-[#EFE9DC] text-[#0B1D35] transition-colors"
                      title="Copy reference code"
                    >
                      {copied ? <Check className="w-4 h-4 text-[#165E3A]" /> : <Copy className="w-4 h-4" />}
                    </button>
                  </div>

                  <div className="pt-4 flex flex-wrap justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => setConfirmation(null)}
                      className="px-5 py-2.5 rounded-md bg-[#0B1D35] text-white text-sm font-medium hover:bg-[#132C4F]"
                    >
                      Submit Another Inquiry
                    </button>
                    <a
                      href={BRAND.whatsappHref}
                      target="_blank"
                      rel="noreferrer"
                      className="px-5 py-2.5 rounded-md border border-[#165E3A] text-[#165E3A] text-sm font-medium hover:bg-[#165E3A]/8"
                    >
                      Message on WhatsApp
                    </a>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  <div className="border-b border-[#E5DFD3] pb-4">
                    <h3 className="font-serif font-semibold text-2xl sm:text-3xl text-[#0B1D35]">
                      Request a Confidential Consultation
                    </h3>
                    <p className="text-xs text-[#647080] mt-1">
                      All information shared is handled strictly on a confidential basis.
                    </p>
                  </div>

                  {error && (
                    <div className="rounded-lg bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-800 flex items-start gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>{error}</span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="fullName" className="block text-xs font-semibold text-[#1D314B] mb-1.5">
                        Full Name *
                      </label>
                      <input
                        id="fullName"
                        type="text"
                        required
                        autoComplete="name"
                        maxLength={120}
                        value={fullName}
                        onChange={(e) => {
                          setFullName(sanitizeNameInput(e.target.value));
                          if (fieldErrors.fullName) setFieldErrors((p) => ({ ...p, fullName: '' }));
                        }}
                        placeholder="Your full name"
                        aria-invalid={Boolean(fieldErrors.fullName)}
                        className={`w-full rounded-md bg-white border px-3.5 py-2.5 text-base sm:text-sm text-[#141E2D] focus:outline-none focus:ring-2 ${
                          fieldErrors.fullName
                            ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-200'
                            : 'border-[#D8D1C2] focus:border-[#C9A24B] focus:ring-[#C9A24B]/20'
                        }`}
                      />
                      {fieldErrors.fullName && (
                        <p className="mt-1 text-xs text-rose-600">{fieldErrors.fullName}</p>
                      )}
                    </div>
                    <div>
                      <label htmlFor="phone" className="block text-xs font-semibold text-[#1D314B] mb-1.5">
                        Phone / WhatsApp *
                      </label>
                      <div
                        className={`flex items-stretch rounded-md bg-white border overflow-hidden focus-within:ring-2 transition-colors ${
                          fieldErrors.phone
                            ? 'border-rose-400 focus-within:border-rose-500 focus-within:ring-rose-200'
                            : 'border-[#D8D1C2] focus-within:border-[#C9A24B] focus-within:ring-[#C9A24B]/20'
                        }`}
                      >
                        <span
                          className="inline-flex items-center px-3 bg-[#FAF8F4] border-r border-[#E5DFD3] text-sm font-semibold text-[#0B1D35] select-none shrink-0"
                          aria-hidden="true"
                        >
                          +91
                        </span>
                        <input
                          id="phone"
                          type="tel"
                          inputMode="numeric"
                          pattern="[0-9]{10}"
                          autoComplete="tel-national"
                          required
                          maxLength={10}
                          value={phone}
                          onChange={(e) => {
                            setPhone(sanitizePhoneInput(e.target.value));
                            if (fieldErrors.phone) setFieldErrors((p) => ({ ...p, phone: '' }));
                          }}
                          placeholder="9876543210"
                          aria-invalid={Boolean(fieldErrors.phone)}
                          className="w-full min-w-0 bg-white px-3 py-2.5 text-base sm:text-sm text-[#141E2D] focus:outline-none tracking-wide"
                        />
                      </div>
                      <div className="mt-1 flex items-center justify-between gap-2 text-xs">
                        <span className="text-rose-600">{fieldErrors.phone || ''}</span>
                        <span className="text-[#7D8794] shrink-0">{phone.length}/10</span>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="email" className="block text-xs font-semibold text-[#1D314B] mb-1.5">
                        Email Address *
                      </label>
                      <input
                        id="email"
                        type="email"
                        autoComplete="email"
                        required
                        maxLength={160}
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          if (fieldErrors.email) setFieldErrors((p) => ({ ...p, email: '' }));
                        }}
                        placeholder="you@company.com"
                        aria-invalid={Boolean(fieldErrors.email)}
                        className={`w-full rounded-md bg-white border px-3.5 py-2.5 text-base sm:text-sm text-[#141E2D] focus:outline-none focus:ring-2 ${
                          fieldErrors.email
                            ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-200'
                            : 'border-[#D8D1C2] focus:border-[#C9A24B] focus:ring-[#C9A24B]/20'
                        }`}
                      />
                      {fieldErrors.email && (
                        <p className="mt-1 text-xs text-rose-600">{fieldErrors.email}</p>
                      )}
                    </div>
                    <div>
                      <label htmlFor="entityType" className="block text-xs font-semibold text-[#1D314B] mb-1.5">
                        Entity Type *
                      </label>
                      <select
                        id="entityType"
                        value={entityType}
                        onChange={(e) => setEntityType(e.target.value)}
                        className="w-full rounded-md bg-white border border-[#D8D1C2] px-3.5 py-2.5 text-base sm:text-sm text-[#141E2D] focus:outline-none focus:border-[#C9A24B] focus:ring-2 focus:ring-[#C9A24B]/20"
                      >
                        {ENTITY_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="serviceCategory" className="block text-xs font-semibold text-[#1D314B] mb-1.5">
                        Practice Area *
                      </label>
                      <select
                        id="serviceCategory"
                        value={serviceCategory}
                        onChange={(e) => setServiceCategory(e.target.value)}
                        className="w-full rounded-md bg-white border border-[#D8D1C2] px-3.5 py-2.5 text-base sm:text-sm text-[#141E2D] focus:outline-none focus:border-[#C9A24B] focus:ring-2 focus:ring-[#C9A24B]/20"
                      >
                        {CATEGORY_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label htmlFor="serviceName" className="block text-xs font-semibold text-[#1D314B] mb-1.5">
                        Specific Service (Optional)
                      </label>
                      <input
                        id="serviceName"
                        type="text"
                        value={serviceName}
                        onChange={(e) => setServiceName(e.target.value)}
                        placeholder="e.g. GST Filing, Sec 138, Virtual CFO"
                        className="w-full rounded-md bg-white border border-[#D8D1C2] px-3.5 py-2.5 text-base sm:text-sm text-[#141E2D] focus:outline-none focus:border-[#C9A24B] focus:ring-2 focus:ring-[#C9A24B]/20"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="preferredDate" className="block text-xs font-semibold text-[#1D314B] mb-1.5">
                        Preferred Date (Optional)
                      </label>
                      <input
                        id="preferredDate"
                        type="date"
                        min={todayIso}
                        value={preferredDate}
                        onChange={(e) => {
                          setPreferredDate(e.target.value);
                          if (fieldErrors.preferredDate) setFieldErrors((p) => ({ ...p, preferredDate: '' }));
                        }}
                        aria-invalid={Boolean(fieldErrors.preferredDate)}
                        className={`w-full rounded-md bg-white border px-3.5 py-2.5 text-base sm:text-sm text-[#141E2D] focus:outline-none focus:ring-2 ${
                          fieldErrors.preferredDate
                            ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-200'
                            : 'border-[#D8D1C2] focus:border-[#C9A24B] focus:ring-[#C9A24B]/20'
                        }`}
                      />
                      {fieldErrors.preferredDate && (
                        <p className="mt-1 text-xs text-rose-600">{fieldErrors.preferredDate}</p>
                      )}
                    </div>
                    <div>
                      <label htmlFor="preferredMode" className="block text-xs font-semibold text-[#1D314B] mb-1.5">
                        Consultation Mode
                      </label>
                      <select
                        id="preferredMode"
                        value={preferredMode}
                        onChange={(e) => setPreferredMode(e.target.value)}
                        className="w-full rounded-md bg-white border border-[#D8D1C2] px-3.5 py-2.5 text-base sm:text-sm text-[#141E2D] focus:outline-none focus:border-[#C9A24B] focus:ring-2 focus:ring-[#C9A24B]/20"
                      >
                        {MODE_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="message" className="block text-xs font-semibold text-[#1D314B] mb-1.5">
                      Brief Overview of Your Requirement *
                    </label>
                    <textarea
                      id="message"
                      rows={4}
                      required
                      minLength={10}
                      maxLength={2000}
                      value={message}
                      onChange={(e) => {
                        setMessage(e.target.value);
                        if (fieldErrors.message) setFieldErrors((p) => ({ ...p, message: '' }));
                      }}
                      placeholder="Please share a brief summary (e.g., notice date, business turnover range, agreement type, or court forum)..."
                      aria-invalid={Boolean(fieldErrors.message)}
                      className={`w-full rounded-md bg-white border px-3.5 py-2.5 text-base sm:text-sm text-[#141E2D] focus:outline-none focus:ring-2 resize-y ${
                        fieldErrors.message
                          ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-200'
                          : 'border-[#D8D1C2] focus:border-[#C9A24B] focus:ring-[#C9A24B]/20'
                      }`}
                    />
                    <div className="mt-1 flex items-center justify-between gap-2 text-xs">
                      <span className="text-rose-600">{fieldErrors.message || ''}</span>
                      <span className="text-[#7D8794] shrink-0">{message.trim().length}/2000</span>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-md bg-[#0B1D35] hover:bg-[#132C4F] text-white font-semibold text-sm tracking-wide transition-all disabled:opacity-60 shadow-sm"
                  >
                    <Send className="w-4 h-4 text-[#DFC06E]" />
                    <span>{submitting ? 'Submitting Request...' : 'Confirm Consultation Request'}</span>
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
