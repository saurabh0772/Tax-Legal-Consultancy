import { useState, useMemo } from 'react';
import {
  FileSpreadsheet,
  Calculator,
  Gavel,
  CheckCircle2,
  ArrowRight,
  Clock,
  Search,
} from 'lucide-react';
import type { ServiceItem, ServiceCategory } from '../types';

interface ServicesSectionProps {
  services: ServiceItem[];
  onInspectService: (service: ServiceItem) => void;
  onBookService: (service: ServiceItem) => void;
}

const PILLAR_META: Record<
  ServiceCategory,
  {
    label: string;
    shortLabel: string;
    tagline: string;
    icon: typeof FileSpreadsheet;
    headerBg: string;
    badgeCls: string;
    checkCls: string;
    borderHover: string;
    accentText: string;
  }
> = {
  taxation: {
    label: 'Taxation & Compliance Services',
    shortLabel: 'Taxation & Compliance',
    tagline: 'GST, Income Tax, TDS & strategic tax planning with statutory accuracy.',
    icon: FileSpreadsheet,
    headerBg: 'bg-[#0B1D35]',
    badgeCls: 'bg-[#0B1D35]/8 text-[#0B1D35] border-[#0B1D35]/15',
    checkCls: 'text-[#1D4E89]',
    borderHover: 'hover:border-[#0B1D35]/50',
    accentText: 'text-[#0B1D35]',
  },
  accounting: {
    label: 'Accounting & Business Support',
    shortLabel: 'Accounting & CFO',
    tagline: 'Bookkeeping, reconciliations, financial statements, MIS & Virtual CFO support.',
    icon: Calculator,
    headerBg: 'bg-[#165E3A]',
    badgeCls: 'bg-[#165E3A]/8 text-[#165E3A] border-[#165E3A]/20',
    checkCls: 'text-[#165E3A]',
    borderHover: 'hover:border-[#165E3A]/50',
    accentText: 'text-[#165E3A]',
  },
  legal: {
    label: 'Legal Services',
    shortLabel: 'Legal Services',
    tagline: 'Advisory, contracts, Section 138 NI Act & court representation across India.',
    icon: Gavel,
    headerBg: 'bg-[#7A1C24]',
    badgeCls: 'bg-[#7A1C24]/8 text-[#7A1C24] border-[#7A1C24]/20',
    checkCls: 'text-[#7A1C24]',
    borderHover: 'hover:border-[#7A1C24]/50',
    accentText: 'text-[#7A1C24]',
  },
};

export default function ServicesSection({
  services,
  onInspectService,
  onBookService,
}: ServicesSectionProps) {
  const [activeTab, setActiveTab] = useState<'all' | ServiceCategory>('all');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return services.filter((s) => {
      const catMatch = activeTab === 'all' || s.category === activeTab;
      if (!catMatch) return false;
      if (!q) return true;
      return (
        s.title.toLowerCase().includes(q) ||
        s.shortDescription.toLowerCase().includes(q) ||
        s.deliverables.some((d) => d.toLowerCase().includes(q))
      );
    });
  }, [services, activeTab, query]);

  const groupedByPillar = useMemo(() => {
    return (['taxation', 'accounting', 'legal'] as ServiceCategory[]).map((cat) => ({
      category: cat,
      meta: PILLAR_META[cat],
      items: services.filter((s) => s.category === cat),
    }));
  }, [services]);

  return (
    <section id="services" className="py-14 sm:py-20 lg:py-24 bg-[#FAF8F4]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Heading */}
        <div className="max-w-3xl mx-auto text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#A67F28]">
            Comprehensive Practice Areas
          </p>
          <h2 className="font-serif font-semibold text-3xl sm:text-5xl text-[#0B1D35] mt-2 leading-tight">
            Three Integrated Pillars of Advisory
          </h2>
          <div className="h-px w-24 gold-rule mx-auto mt-5 mb-5" />
          <p className="text-sm sm:text-base text-[#546070] leading-relaxed">
            Every filing, ledger, agreement, and legal notice works best when overseen together.
            Click any service below to review deliverables, document checklists, and timelines.
          </p>
        </div>

        {/* Three-Column Executive Overview Cards */}
        <div id="services-content" className="mt-10 sm:mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {groupedByPillar.map(({ category, meta, items }) => {
            const Icon = meta.icon;
            return (
              <div
                key={category}
                className="rounded-xl overflow-hidden border border-[#E5DFD3] bg-white shadow-[0_14px_34px_-22px_rgba(11,29,53,0.2)] flex flex-col md:last:col-span-2 lg:last:col-span-1"
              >
                <div className={`${meta.headerBg} px-6 py-5 text-white`}>
                  <div className="flex items-center gap-3.5">
                    <div className="w-11 h-11 rounded-lg bg-white/12 border border-white/20 flex items-center justify-center shrink-0">
                      <Icon className="w-5 h-5 text-[#DFC06E]" />
                    </div>
                    <div>
                      <h3 className="font-serif font-semibold text-2xl leading-tight">
                        {meta.label}
                      </h3>
                      <p className="text-xs text-white/75 mt-0.5">{items.length} Specialized Services</p>
                    </div>
                  </div>
                </div>

                <ul className="p-5 space-y-2.5 flex-1">
                  {items.map((item) => (
                    <li key={item.slug}>
                      <button
                        type="button"
                        onClick={() => onInspectService(item)}
                        className="w-full text-left flex items-start gap-2.5 px-2.5 py-2 rounded-md hover:bg-[#FAF8F4] transition-colors group"
                      >
                        <CheckCircle2
                          className={`w-4 h-4 shrink-0 mt-0.5 ${meta.checkCls}`}
                        />
                        <span className="text-sm font-medium text-[#1A2637] group-hover:text-[#0B1D35] flex-1">
                          {item.title}
                        </span>
                        <ArrowRight className="w-3.5 h-3.5 text-[#A67F28] opacity-0 group-hover:opacity-100 transition-opacity mt-1 shrink-0" />
                      </button>
                    </li>
                  ))}
                </ul>

                <div className="px-6 py-4 bg-[#FAF8F4] border-t border-[#E5DFD3] flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab(category);
                      document.getElementById('service-explorer')?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className={`text-xs font-semibold uppercase tracking-[0.12em] ${meta.accentText} hover:underline`}
                  >
                    Filter Details
                  </button>
                  <button
                    type="button"
                    onClick={() => onBookService(items[0])}
                    className="text-xs font-semibold text-[#A67F28] hover:text-[#0B1D35] inline-flex items-center gap-1 transition-colors"
                  >
                    Inquire Now <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Interactive Detailed Service Explorer */}
        <div id="service-explorer" className="mt-12 sm:mt-16 pt-10 sm:pt-12 border-t border-[#E5DFD3]">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-7 sm:mb-8">
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 -mx-4 px-4 sm:mx-0 sm:px-0 sm:flex-wrap">
              {(
                [
                  { id: 'all', label: `All Services (${services.length})` },
                  { id: 'taxation', label: 'Taxation & Compliance' },
                  { id: 'accounting', label: 'Accounting & CFO' },
                  { id: 'legal', label: 'Legal Services' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-4 py-2 rounded-full text-xs sm:text-sm font-medium transition-all whitespace-nowrap shrink-0 ${
                    activeTab === tab.id
                      ? 'bg-[#0B1D35] text-white shadow-sm'
                      : 'bg-white text-[#394658] border border-[#E5DFD3] hover:border-[#C9A24B]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="relative w-full lg:w-72 shrink-0">
              <Search className="w-4 h-4 text-[#7D8794] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search GST, ITR, Section 138..."
                className="w-full pl-10 pr-4 py-2.5 sm:py-2 rounded-full bg-white border border-[#E5DFD3] text-base sm:text-sm text-[#141E2D] placeholder:text-[#8A93A0] focus:outline-none focus:border-[#C9A24B] focus:ring-2 focus:ring-[#C9A24B]/15"
              />
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#D5CEBF] bg-white p-10 text-center">
              <p className="text-sm text-[#546070]">
                No services matched &ldquo;{query}&rdquo;. Try searching for GST, ITR, TDS, CFO, or Contract.
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setActiveTab('all');
                }}
                className="mt-3 text-sm font-medium text-[#A67F28] hover:underline"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filtered.map((service) => {
                const meta = PILLAR_META[service.category];
                return (
                  <article
                    key={service.slug}
                    className={`rounded-xl border border-[#E5DFD3] bg-white p-5 ${meta.borderHover} hover:shadow-[0_14px_30px_-18px_rgba(11,29,53,0.22)] transition-all flex flex-col justify-between`}
                  >
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[0.68rem] font-semibold uppercase tracking-wider border whitespace-nowrap ${meta.badgeCls}`}
                        >
                          {meta.shortLabel}
                        </span>
                        <span className="inline-flex items-center gap-1 text-[0.72rem] text-[#667282]">
                          <Clock className="w-3 h-3 text-[#C9A24B] shrink-0" />
                          <span>{service.turnaround}</span>
                        </span>
                      </div>

                      <h3 className="font-serif font-semibold text-xl text-[#0B1D35] leading-snug">
                        {service.title}
                      </h3>
                      <p className="text-sm text-[#546070] mt-2 leading-relaxed">
                        {service.shortDescription}
                      </p>
                    </div>

                    <div className="mt-5 pt-4 border-t border-[#F0EAE0] flex items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => onInspectService(service)}
                        className="text-xs font-semibold text-[#0B1D35] hover:text-[#A67F28] transition-colors inline-flex items-center gap-1"
                      >
                        Checklist &amp; Details <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onBookService(service)}
                        className="px-3 py-1.5 rounded-md bg-[#FAF8F4] hover:bg-[#0B1D35] text-[#0B1D35] hover:text-white border border-[#E5DFD3] text-xs font-medium transition-colors"
                      >
                        Book
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
