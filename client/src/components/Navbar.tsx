import { useState, useEffect, type MouseEvent } from 'react';
import { createPortal } from 'react-dom';
import { Phone, Mail, Menu, X, Scale, MessageCircle, ChevronRight } from 'lucide-react';
import KlyvantaLogo from './KlyvantaLogo';
import { BRAND } from '../data/fallback';
import { onSectionClick, scrollToSection } from '../lib/scroll';

const NAV_LINKS = [
  { label: 'Services', href: '#services' },
  { label: 'Entities', href: '#entities' },
  { label: 'Process', href: '#process' },
  { label: 'Leadership', href: '#team' },
  { label: 'Insights', href: '#insights' },
  { label: 'FAQ', href: '#faq' },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    const onResize = () => {
      if (window.innerWidth >= 1024) setMobileOpen(false);
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    window.addEventListener('resize', onResize);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', onResize);
    };
  }, [mobileOpen]);

  const handleMobileNav = (id: string) => (e: MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    document.body.style.overflow = '';
    setMobileOpen(false);
    requestAnimationFrame(() => scrollToSection(id));
  };

  return (
    <>
      <header className="sticky top-0 z-40 w-full">
        {/* Top Utility Bar */}
        <div className="bg-[#071324] text-white/80 text-[11px] sm:text-xs border-b border-white/10">
          <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-9 flex items-center justify-between gap-2 sm:gap-4">
            <div className="flex items-center gap-3 sm:gap-4 min-w-0">
              <a
                href={BRAND.primaryPhoneHref}
                className="inline-flex items-center gap-1.5 hover:text-[#DFC06E] transition-colors whitespace-nowrap"
              >
                <Phone className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#C9A24B] shrink-0" />
                <span>{BRAND.phones[0]}</span>
              </a>
              <span className="hidden sm:inline text-white/25">|</span>
              <a
                href={BRAND.secondaryPhoneHref}
                className="hidden sm:inline-flex items-center gap-1.5 hover:text-[#DFC06E] transition-colors whitespace-nowrap"
              >
                <span>{BRAND.phones[1]}</span>
              </a>
              <span className="hidden md:inline text-white/25">|</span>
              <a
                href={BRAND.emailHref}
                className="hidden md:inline-flex items-center gap-1.5 hover:text-[#DFC06E] transition-colors truncate"
              >
                <Mail className="w-3.5 h-3.5 text-[#C9A24B] shrink-0" />
                <span className="truncate">{BRAND.email}</span>
              </a>
            </div>

            <div className="flex items-center gap-3 sm:gap-4 shrink-0">
              <span className="hidden lg:inline-flex items-center gap-1.5 text-white/70">
                <Scale className="w-3.5 h-3.5 text-[#C9A24B]" />
                <span>AIBE Enrolled · All India</span>
              </span>
              <a
                href={BRAND.whatsappHref}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-[#7CE5A5] hover:text-[#A4F2C2] font-medium transition-colors whitespace-nowrap"
              >
                <MessageCircle className="w-3.5 h-3.5 shrink-0" />
                <span>WhatsApp</span>
              </a>
            </div>
          </div>
        </div>

        {/* Main Navigation */}
        <nav
          className={`transition-all duration-300 border-b ${
            scrolled
              ? 'ivory-glass border-[#E5DFD3] shadow-[0_8px_30px_-12px_rgba(11,29,53,0.14)]'
              : 'bg-[#FDFCF9] border-[#E5DFD3]/70'
          }`}
        >
          <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 min-h-[64px] sm:min-h-[72px] flex items-center justify-between gap-3 py-2.5 sm:py-3">
            <a
              href="/"
              onClick={onSectionClick('top')}
              className="min-w-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A24B] rounded-lg"
            >
              <KlyvantaLogo variant="dark" />
            </a>

            <div className="hidden lg:flex items-center gap-5 xl:gap-7">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href="/"
                  onClick={onSectionClick(link.href)}
                  className="text-sm font-medium text-[#1F2D40] hover:text-[#A67F28] transition-colors relative group py-1 whitespace-nowrap"
                >
                  {link.label}
                  <span className="absolute left-0 right-0 bottom-0 h-[1.5px] bg-[#C9A24B] scale-x-0 group-hover:scale-x-100 transition-transform origin-left duration-200" />
                </a>
              ))}
            </div>

            <div className="hidden lg:flex items-center gap-3 shrink-0">
              <a
                href="/"
                onClick={onSectionClick('contact')}
                className="inline-flex items-center justify-center px-5 py-2.5 rounded-md bg-[#0B1D35] text-white text-sm font-medium tracking-wide hover:bg-[#132C4F] border border-[#0B1D35] hover:border-[#C9A24B]/60 transition-all shadow-sm whitespace-nowrap"
              >
                Book Consultation
              </a>
            </div>

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              className="lg:hidden p-2.5 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-md text-[#0B1D35] hover:bg-[#F1ECE2] transition-colors shrink-0"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </nav>
      </header>

      {/* Mobile Full-Height Slide-Over Drawer (portaled to body so it always opens in the current viewport) */}
      {mobileOpen &&
        createPortal(
          <div className="lg:hidden fixed inset-0 z-[100]" role="dialog" aria-modal="true" aria-label="Navigation menu">
            <div
              className="fixed inset-0 bg-[#071324]/60 backdrop-blur-[3px]"
              onClick={() => setMobileOpen(false)}
              aria-hidden="true"
            />
            <aside className="fixed top-0 right-0 bottom-0 w-[min(320px,86vw)] bg-[#FDFCF9] shadow-2xl border-l border-[#E5DFD3] flex flex-col animate-slide-in-right">
              {/* Drawer Header */}
              <div className="flex items-center justify-between px-4 py-3.5 border-b border-[#E5DFD3] bg-white shrink-0">
                <a
                  href="/"
                  onClick={handleMobileNav('top')}
                  className="min-w-0"
                >
                  <KlyvantaLogo variant="dark" />
                </a>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  className="p-2 min-w-[40px] min-h-[40px] flex items-center justify-center rounded-md text-[#0B1D35] hover:bg-[#F1ECE2] transition-colors shrink-0"
                  aria-label="Close navigation menu"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Drawer Links */}
              <div className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
                {NAV_LINKS.map((link) => (
                  <a
                    key={link.href}
                    href="/"
                    onClick={handleMobileNav(link.href)}
                    className="flex items-center justify-between min-h-[48px] px-3.5 py-3 rounded-lg text-[15px] font-medium text-[#0B1D35] hover:bg-[#F1ECE2] active:bg-[#E8E0D2] transition-colors"
                  >
                    <span>{link.label}</span>
                    <ChevronRight className="w-4 h-4 text-[#A67F28]" />
                  </a>
                ))}
              </div>

              {/* Drawer Bottom Actions */}
              <div
                className="p-4 border-t border-[#E5DFD3] bg-white space-y-2.5 shrink-0"
                style={{ paddingBottom: 'max(1rem, env(safe-area-inset-bottom))' }}
              >
                <a
                  href="/"
                  onClick={handleMobileNav('contact')}
                  className="w-full min-h-[46px] flex items-center justify-center px-4 py-2.5 rounded-md bg-[#0B1D35] hover:bg-[#132C4F] text-white text-sm font-semibold transition-colors"
                >
                  Book Consultation
                </a>
                <div className="grid grid-cols-2 gap-2">
                  <a
                    href={BRAND.primaryPhoneHref}
                    className="min-h-[42px] flex items-center justify-center gap-1.5 rounded-md border border-[#E5DFD3] bg-[#FAF8F4] text-[#0B1D35] text-xs font-semibold"
                  >
                    <Phone className="w-3.5 h-3.5 text-[#A67F28]" /> Call Now
                  </a>
                  <a
                    href={BRAND.whatsappHref}
                    target="_blank"
                    rel="noreferrer"
                    className="min-h-[42px] flex items-center justify-center gap-1.5 rounded-md border border-[#165E3A]/30 bg-[#165E3A]/8 text-[#165E3A] text-xs font-semibold"
                  >
                    <MessageCircle className="w-3.5 h-3.5" /> WhatsApp
                  </a>
                </div>
              </div>
            </aside>
          </div>,
          document.body
        )}
    </>
  );
}
