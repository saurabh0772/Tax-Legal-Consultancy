import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import type { FaqItem } from '../types';

interface FaqSectionProps {
  faqs: FaqItem[];
}

export default function FaqSection({ faqs }: FaqSectionProps) {
  const [openId, setOpenId] = useState<number | null>(faqs[0]?.id ?? null);

  return (
    <section id="faq" className="py-14 sm:py-20 lg:py-24 bg-[#FAF8F4] border-t border-[#E5DFD3]">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-9 sm:mb-12">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#A67F28]">
            Common Questions
          </p>
          <h2 className="font-serif font-semibold text-3xl sm:text-5xl text-[#0B1D35] mt-2">
            Frequently Asked Questions
          </h2>
          <div className="h-px w-24 gold-rule mx-auto mt-5" />
        </div>

        <div id="faq-content" className="space-y-3">
          {faqs.map((faq) => {
            const isOpen = openId === faq.id;
            return (
              <div
                key={faq.id}
                className={`rounded-xl border transition-colors bg-white overflow-hidden ${
                  isOpen ? 'border-[#C9A24B]' : 'border-[#E5DFD3]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setOpenId(isOpen ? null : faq.id)}
                  className="w-full px-6 py-4.5 text-left flex items-center justify-between gap-4 hover:bg-[#FDFCF9] transition-colors"
                  aria-expanded={isOpen}
                >
                  <div>
                    <span className="text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-[#A67F28] block mb-0.5">
                      {faq.category}
                    </span>
                    <span className="font-serif font-semibold text-lg sm:text-xl text-[#0B1D35] leading-snug">
                      {faq.question}
                    </span>
                  </div>
                  <ChevronDown
                    className={`w-5 h-5 text-[#A67F28] shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-6 pb-5 pt-1 text-sm sm:text-[0.95rem] text-[#4B5868] leading-relaxed border-t border-[#F2ECE1]">
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
