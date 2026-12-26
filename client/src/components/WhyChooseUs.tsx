import { Award, Target, Clock, ShieldCheck, FileSignature, Building2 } from 'lucide-react';

const HALLMARKS = [
  {
    icon: Award,
    title: 'Experienced Professionals',
    description:
      'Combined leadership in law, taxation, corporate finance, and accounting ensures multi-disciplinary accuracy.',
  },
  {
    icon: Target,
    title: 'Practical & Compliant Solutions',
    description:
      'We avoid textbook jargon — delivering actionable, commercially sound steps aligned with Indian statutory law.',
  },
  {
    icon: Clock,
    title: 'Timely Service',
    description:
      'Strict compliance calendars for GST, TDS, ITR, MIS reporting, and court deadlines so you never face avoidable penalties.',
  },
  {
    icon: ShieldCheck,
    title: 'Reliable & Confidential Support',
    description:
      'Financial records, commercial contracts, and litigation briefs are safeguarded with professional discretion.',
  },
];

const LEGAL_HIGHLIGHTS = [
  { icon: FileSignature, label: 'Drafting & Documentation' },
  { icon: Building2, label: 'Corporate Legal Support' },
];

export default function WhyChooseUs() {
  return (
    <section className="py-14 sm:py-20 lg:py-24 bg-[#FAF8F4]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left Editorial Photo */}
          <div className="lg:col-span-5">
            <div className="relative">
              <div
                className="hidden sm:block absolute -top-4 -left-4 w-28 h-28 border-t-2 border-l-2 border-[#C9A24B] rounded-tl-xl pointer-events-none"
                aria-hidden="true"
              />
              <div className="rounded-xl overflow-hidden shadow-[0_24px_50px_-24px_rgba(11,29,53,0.35)] border border-[#E5DFD3] bg-white">
                <img
                  src="/images/consultation-desk.jpg"
                  alt="Klyvanta corporate advisory desk with linen ledger and brass pen"
                  className="w-full h-full object-cover aspect-[4/3]"
                />
              </div>
              <div className="mt-4 grid grid-cols-2 gap-3">
                {LEGAL_HIGHLIGHTS.map((h) => (
                  <div
                    key={h.label}
                    className="rounded-lg bg-white border border-[#E5DFD3] px-4 py-3 flex items-center gap-2.5 shadow-sm"
                  >
                    <h.icon className="w-4 h-4 text-[#A67F28] shrink-0" />
                    <span className="text-xs font-semibold text-[#0B1D35]">{h.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Hallmarks Grid */}
          <div className="lg:col-span-7">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#A67F28]">
              The Hallmarks of Our Service
            </p>
            <h2 className="font-serif font-semibold text-3xl sm:text-5xl text-[#0B1D35] mt-2 leading-tight">
              Precision Where Finance Meets the Law
            </h2>
            <p className="text-sm sm:text-base text-[#546070] mt-4 leading-relaxed max-w-2xl">
              Whether you are incorporating a startup, reconciling years of GST input credits,
              drafting a high-value vendor MOU, or pursuing a Section 138 recovery — Klyvanta gives
              you one accountable partner.
            </p>

            <div className="mt-9 grid grid-cols-1 sm:grid-cols-2 gap-5">
              {HALLMARKS.map((item) => (
                <div
                  key={item.title}
                  className="rounded-xl border border-[#E5DFD3] bg-white p-5 hover:border-[#C9A24B]/70 transition-colors"
                >
                  <div className="w-10 h-10 rounded-lg bg-[#0B1D35] flex items-center justify-center mb-3.5">
                    <item.icon className="w-5 h-5 text-[#DFC06E]" />
                  </div>
                  <h3 className="font-serif font-semibold text-xl text-[#0B1D35]">
                    {item.title}
                  </h3>
                  <p className="text-sm text-[#546070] mt-1.5 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
