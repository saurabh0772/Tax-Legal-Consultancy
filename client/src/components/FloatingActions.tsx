import { Phone, MessageCircle } from 'lucide-react';
import { BRAND } from '../data/fallback';

export default function FloatingActions() {
  return (
    <div
      className="fixed right-3.5 sm:right-5 z-40 flex flex-col gap-2.5 sm:gap-3"
      style={{ bottom: 'max(1rem, env(safe-area-inset-bottom))' }}
    >
      <a
        href={BRAND.primaryPhoneHref}
        aria-label="Call Klyvanta"
        title={`Call ${BRAND.phones[0]}`}
        className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-[#0B1D35] hover:bg-[#132C4F] text-[#DFC06E] border border-[#C9A24B]/55 shadow-lg flex items-center justify-center transition-transform hover:scale-105 active:scale-95"
      >
        <Phone className="w-4.5 h-4.5 sm:w-5 sm:h-5" />
      </a>
      <a
        href={BRAND.whatsappHref}
        target="_blank"
        rel="noreferrer"
        aria-label="Chat on WhatsApp"
        title={`WhatsApp ${BRAND.whatsappDisplay}`}
        className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-[#1C8A4B] hover:bg-[#17723E] text-white shadow-lg flex items-center justify-center transition-transform hover:scale-105 active:scale-95"
      >
        <MessageCircle className="w-4.5 h-4.5 sm:w-5 sm:h-5" />
      </a>
    </div>
  );
}
