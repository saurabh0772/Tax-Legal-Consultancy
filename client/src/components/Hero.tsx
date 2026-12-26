import { ArrowRight, Scale, ShieldCheck, FileCheck2, Calculator, PhoneCall } from 'lucide-react';
import { BRAND, TEAM_MEMBERS } from '../data/fallback';
import { onSectionClick } from '../lib/scroll';

export default function Hero() {
  return (
    <section
      id="top"
      className="relative overflow-hidden bg-[#071324] text-white lg:min-h-[660px] flex items-center"
    >
      {/* Editorial Chamber Background */}
      <img
        src="/images/hero-law-chamber.jpg"
        alt="Klyvanta law chamber library and brass scales of justice"
        className="absolute inset-0 w-full h-full object-cover object-center opacity-80"
      />
      {/* Navy Gradient Scrim for Crisp Typography */}
      <div
        className="absolute inset-0 bg-gradient-to-b lg:bg-gradient-to-r from-[#071324]/95 via-[#0B1D35]/86 to-[#0B1D35]/60 lg:to-[#0B1D35]/45"
        aria-hidden="true"
      />
      <div
        className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#071324] to-transparent"
        aria-hidden="true"
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-24 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Copy Column */}
          <div className="lg:col-span-7 animate-fade-in-up">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/8 border border-[#C9A24B]/45 text-[#ECD69C] text-[10px] sm:text-xs font-medium tracking-[0.1em] sm:tracking-[0.14em] uppercase mb-5 sm:mb-6 leading-snug max-w-full">
              <Scale className="w-3.5 h-3.5 text-[#DFC06E] shrink-0" />
              <span>Your Partner for Taxation, Accounting &amp; Legal Solutions</span>
            </div>

            <h1 className="font-serif font-semibold text-[2.25rem] sm:text-5xl lg:text-[3.5rem] xl:text-[3.75rem] leading-[1.09] tracking-tight text-white">
              Complete Taxation, Accounting &amp; Legal Solutions{' '}
              <span className="italic text-[#DFC06E] font-medium">Under One Roof</span>
            </h1>

            <p className="mt-5 sm:mt-6 text-[15px] sm:text-lg text-white/80 max-w-2xl leading-relaxed font-light">
              Disciplined advisory for businesses, startups, and individuals across India — uniting
              GST &amp; Income Tax compliance, Virtual CFO accounting, contract drafting, and
              courtroom advocacy led by experienced professionals.
            </p>

            {/* Primary Actions */}
            <div className="mt-7 sm:mt-9 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 sm:gap-4">
              <a
                href="/"
                onClick={onSectionClick('contact')}
                className="inline-flex items-center justify-center gap-2.5 px-6 sm:px-7 py-3.5 rounded-md bg-gradient-to-r from-[#C9A24B] to-[#DFC06E] text-[#071324] text-sm font-semibold tracking-wide hover:brightness-105 transition-all shadow-[0_10px_28px_-8px_rgba(201,162,75,0.55)]"
              >
                <span>Book a Consultation</span>
                <ArrowRight className="w-4 h-4" />
              </a>
              <a
                href="/"
                onClick={onSectionClick('services')}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-md border border-white/25 bg-white/5 hover:bg-white/12 text-white text-sm font-medium tracking-wide transition-all"
              >
                <span>Explore Practice Areas</span>
              </a>
              <a
                href={BRAND.primaryPhoneHref}
                className="inline-flex items-center justify-center sm:justify-start gap-2 text-sm text-[#ECD69C] hover:text-white transition-colors px-2 py-2"
              >
                <PhoneCall className="w-4 h-4" />
                <span>{BRAND.phones[0]}</span>
              </a>
            </div>

            {/* Trust Pillars Row */}
            <div className="mt-10 sm:mt-12 pt-7 sm:pt-8 border-t border-white/12 grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-5">
              {[
                { icon: FileCheck2, label: 'Tax & GST', sub: 'Compliance Desk' },
                { icon: Calculator, label: 'Accounting', sub: '& Virtual CFO' },
                { icon: Scale, label: 'Litigation', sub: 'District & High Courts' },
                { icon: ShieldCheck, label: 'Confidential', sub: 'All-India Practice' },
              ].map((item) => (
                <div key={item.label} className="flex items-start gap-2.5">
                  <div className="w-8 h-8 rounded bg-[#C9A24B]/15 border border-[#C9A24B]/30 flex items-center justify-center shrink-0 mt-0.5">
                    <item.icon className="w-4 h-4 text-[#DFC06E]" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-white leading-tight">{item.label}</p>
                    <p className="text-xs text-white/60 mt-0.5 leading-snug">{item.sub}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Leadership Spotlight Card */}
          <div className="lg:col-span-5 max-w-lg mx-auto lg:max-w-none w-full">
            <div className="rounded-xl border border-[#C9A24B]/30 bg-[#0B1D35]/80 backdrop-blur-md p-4 sm:p-6 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.65)]">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-white/10">
                <div>
                  <p className="text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-[#DFC06E]">
                    Principal Leadership
                  </p>
                  <p className="font-serif text-lg sm:text-xl text-white mt-0.5">
                    Integrated Tax &amp; Legal Counsel
                  </p>
                </div>
                <span className="px-2.5 py-1 rounded-full text-[0.66rem] font-medium bg-[#165E3A]/35 text-[#8EE6B4] border border-[#165E3A]/60 whitespace-nowrap">
                  Accepting Matters
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2.5 sm:gap-3.5 mt-4 sm:mt-5">
                {TEAM_MEMBERS.map((member) => (
                  <a
                    key={member.id}
                    href="/"
                    onClick={onSectionClick('team')}
                    className="group rounded-lg overflow-hidden border border-white/12 bg-[#071324]/70 hover:border-[#C9A24B]/55 transition-all"
                  >
                    <div className="aspect-[4/5] w-full overflow-hidden bg-[#132C4F]">
                      <img
                        src={member.portrait}
                        alt={member.name}
                        className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>
                    <div className="p-2.5 sm:p-3">
                      <p className="text-xs sm:text-sm font-semibold text-white leading-tight">
                        {member.shortTitle}
                      </p>
                      <p className="text-[0.64rem] sm:text-[0.68rem] text-[#DFC06E] mt-1 line-clamp-2 leading-snug">
                        {member.specialization}
                      </p>
                    </div>
                  </a>
                ))}
              </div>

              <div className="mt-5 pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs text-white/65">
                <span>WhatsApp: <strong className="text-white">{BRAND.whatsappDisplay}</strong></span>
                <a
                  href="/"
                  onClick={onSectionClick('contact')}
                  className="text-[#DFC06E] hover:underline font-medium inline-flex items-center gap-1"
                >
                  Schedule Call <ArrowRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
