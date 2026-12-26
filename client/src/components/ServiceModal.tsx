import { useEffect } from 'react';
import { X, CheckCircle2, FileText, Clock, ArrowRight } from 'lucide-react';
import type { ServiceItem } from '../types';

interface ServiceModalProps {
  service: ServiceItem | null;
  onClose: () => void;
  onBook: (service: ServiceItem) => void;
}

const CATEGORY_COLORS = {
  taxation: { bg: 'bg-[#0B1D35]', label: 'Taxation & Compliance' },
  accounting: { bg: 'bg-[#165E3A]', label: 'Accounting & Business Support' },
  legal: { bg: 'bg-[#7A1C24]', label: 'Legal Services' },
};

export default function ServiceModal({ service, onClose, onBook }: ServiceModalProps) {
  useEffect(() => {
    if (!service) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [service, onClose]);

  if (!service) return null;
  const cat = CATEGORY_COLORS[service.category];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#071324]/70 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="service-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-xl overflow-hidden bg-white shadow-2xl border border-[#E5DFD3] animate-modal-in max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className={`${cat.bg} px-4 sm:px-6 py-4 sm:py-5 text-white flex items-start justify-between gap-3`}>
          <div className="min-w-0">
            <p className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-[#ECD69C]">
              {cat.label}
            </p>
            <h3 id="service-modal-title" className="font-serif font-semibold text-2xl sm:text-3xl mt-1 leading-snug">
              {service.title}
            </h3>
            <div className="inline-flex items-center gap-1.5 text-xs text-white/80 mt-2">
              <Clock className="w-3.5 h-3.5 text-[#DFC06E] shrink-0" />
              <span>Typical Turnaround: {service.turnaround}</span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 min-w-[40px] min-h-[40px] flex items-center justify-center rounded-md text-white/75 hover:text-white hover:bg-white/10 transition-colors shrink-0"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 sm:p-6 overflow-y-auto space-y-5 sm:space-y-6">
          <p className="text-sm sm:text-base text-[#3D4959] leading-relaxed">
            {service.fullDescription}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="rounded-lg bg-[#FAF8F4] border border-[#E5DFD3] p-4">
              <h4 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#0B1D35] mb-3">
                What&apos;s Included
              </h4>
              <ul className="space-y-2">
                {service.deliverables.map((item) => (
                  <li key={item} className="flex items-start gap-2 text-sm text-[#324052]">
                    <CheckCircle2 className="w-4 h-4 text-[#165E3A] shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-lg bg-[#FAF8F4] border border-[#E5DFD3] p-4">
              <h4 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#0B1D35] mb-3">
                Indicative Documents
              </h4>
              <ul className="space-y-2">
                {service.documents.map((doc) => (
                  <li key={doc} className="flex items-start gap-2 text-sm text-[#324052]">
                    <FileText className="w-4 h-4 text-[#A67F28] shrink-0 mt-0.5" />
                    <span>{doc}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="px-4 sm:px-6 py-3.5 sm:py-4 bg-[#FDFCF9] border-t border-[#E5DFD3] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <span className="text-xs text-[#647080]">
            Final document list confirmed after initial review.
          </span>
          <div className="flex items-center gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 sm:flex-none px-4 py-2.5 sm:py-2 rounded-md border border-[#E5DFD3] text-sm font-medium text-[#394658] hover:bg-[#F1ECE2] transition-colors"
            >
              Close
            </button>
            <button
              type="button"
              onClick={() => onBook(service)}
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-4 sm:px-5 py-2.5 sm:py-2 rounded-md bg-[#0B1D35] text-white text-sm font-medium hover:bg-[#132C4F] transition-colors whitespace-nowrap"
            >
              <span>Inquire Now</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
