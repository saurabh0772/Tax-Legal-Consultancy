import { MessageSquareText, FolderSearch, ShieldCheck, RefreshCcw } from 'lucide-react';

const STEPS = [
  {
    number: '01',
    icon: MessageSquareText,
    title: 'Initial Consultation',
    description:
      'Share your tax, accounting, or legal objective via call, WhatsApp, or online form for an immediate scoping discussion.',
  },
  {
    number: '02',
    icon: FolderSearch,
    title: 'Document & Risk Review',
    description:
      'Our specialists examine returns, ledgers, contracts, or court papers and give you a clear roadmap with timelines.',
  },
  {
    number: '03',
    icon: ShieldCheck,
    title: 'Filing, Drafting & Advocacy',
    description:
      'Precision execution by authorised professionals and AIBE-enrolled counsel — zero shortcuts, strict statutory alignment.',
  },
  {
    number: '04',
    icon: RefreshCcw,
    title: 'Ongoing Support & MIS',
    description:
      'Proactive due-date alerts, reconciliation packs, hearing updates, and year-round advisory as your entity grows.',
  },
];

export default function ProcessSection() {
  return (
    <section id="process" className="py-14 sm:py-20 bg-[#0B1D35] text-white relative overflow-hidden">
      <div
        className="absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage:
            'radial-gradient(#DFC06E 1px, transparent 1px)',
          backgroundSize: '28px 28px',
        }}
        aria-hidden="true"
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="max-w-2xl mx-auto text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#DFC06E]">
            How We Work
          </p>
          <h2 className="font-serif font-semibold text-3xl sm:text-5xl mt-2">
            A Simple, Transparent Process
          </h2>
          <div className="h-px w-24 gold-rule mx-auto mt-5" />
        </div>

        <div id="process-content" className="mt-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 relative">
          {STEPS.map((step) => (
            <div
              key={step.number}
              className="rounded-xl border border-white/12 bg-white/[0.04] p-6 hover:border-[#C9A24B]/55 hover:bg-white/[0.07] transition-all group"
            >
              <div className="flex items-center justify-between mb-5">
                <span className="font-serif text-3xl font-semibold text-[#DFC06E]/85">
                  {step.number}
                </span>
                <div className="w-10 h-10 rounded-lg bg-[#C9A24B]/15 border border-[#C9A24B]/30 flex items-center justify-center group-hover:bg-[#C9A24B] transition-colors">
                  <step.icon className="w-5 h-5 text-[#DFC06E] group-hover:text-[#071324] transition-colors" />
                </div>
              </div>
              <h3 className="font-serif font-semibold text-2xl text-white">
                {step.title}
              </h3>
              <p className="text-sm text-white/70 mt-2.5 leading-relaxed">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
