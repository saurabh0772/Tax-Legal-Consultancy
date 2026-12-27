import {
  Building2,
  Handshake,
  Landmark,
  Network,
  HeartHandshake,
  Store,
  ArrowUpRight,
} from 'lucide-react';
import { BUSINESS_ENTITIES } from '../data/fallback';

const ENTITY_ICONS = {
  proprietorship: Building2,
  partnership: Handshake,
  company: Landmark,
  llp: Network,
  ngo: HeartHandshake,
  startup: Store,
} as const;

interface EntitySupportProps {
  onSelectEntity: (entityType: string) => void;
}

export default function EntitySupport({ onSelectEntity }: EntitySupportProps) {
  return (
    <section id="entities" className="relative bg-[#FDFCF9] border-b border-[#E5DFD3] py-12 sm:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 sm:gap-4 mb-7 sm:mb-9">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#A67F28]">
              Who We Serve
            </p>
            <h2 className="font-serif font-semibold text-3xl sm:text-4xl text-[#0B1D35] mt-1.5">
              Business Entity Support
            </h2>
          </div>
          <p className="text-sm text-[#546070] max-w-md">
            Tailored taxation, accounting, and corporate legal coverage across every stage and legal
            structure in India. Select your entity to pre-fill a consultation.
          </p>
        </div>

        <div id="entities-content" className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3 sm:gap-4">
          {BUSINESS_ENTITIES.map((entity) => {
            const Icon = ENTITY_ICONS[entity.id as keyof typeof ENTITY_ICONS] || Building2;
            return (
              <button
                key={entity.id}
                type="button"
                onClick={() => onSelectEntity(entity.suggestedEntity)}
                className="group text-left rounded-lg border border-[#E5DFD3] bg-white p-3.5 sm:p-4 hover:border-[#C9A24B] hover:shadow-[0_12px_28px_-14px_rgba(11,29,53,0.18)] transition-all duration-200 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className="w-10 h-10 rounded-lg bg-[#0B1D35]/6 group-hover:bg-[#0B1D35] flex items-center justify-center transition-colors">
                      <Icon className="w-5 h-5 text-[#0B1D35] group-hover:text-[#DFC06E] transition-colors" />
                    </div>
                    <ArrowUpRight className="w-4 h-4 text-[#A67F28] opacity-0 group-hover:opacity-100 -translate-x-1 group-hover:translate-x-0 transition-all" />
                  </div>
                  <h3 className="font-sans font-semibold text-sm text-[#0B1D35] leading-snug">
                    {entity.name}
                  </h3>
                  <p className="text-xs text-[#5E6A7A] mt-1.5 leading-relaxed">
                    {entity.summary}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
