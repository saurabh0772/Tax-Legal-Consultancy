import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Phone, Mail, MessageCircle, ArrowRight, CheckCircle2 } from 'lucide-react';
import KlyvantaLogo from './KlyvantaLogo';
import { BRAND } from '../data/fallback';
import { subscribeNewsletter } from '../lib/api';
import { onSectionClick } from '../lib/scroll';

export default function Footer() {
  const [email, setEmail] = useState('');
  const [statusMsg, setStatusMsg] = useState('');
  const [isError, setIsError] = useState(false);
  const [busy, setBusy] = useState(false);

  async function handleSubscribe(e: FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    setBusy(true);
    setStatusMsg('');
    setIsError(false);
    try {
      const res = await subscribeNewsletter(email);
      setStatusMsg(res.message);
      setEmail('');
    } catch (err) {
      setIsError(true);
      setStatusMsg(err instanceof Error ? err.message : 'Subscription failed.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <footer className="bg-[#050E1B] text-white/75 border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-24 sm:py-14">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 sm:gap-10">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-4">
            <KlyvantaLogo variant="light" showTagline />
            <p className="text-sm text-white/65 leading-relaxed max-w-sm">
              Complete Taxation, Accounting &amp; Legal Solutions Under One Roof — serving
              proprietorships, partnerships, LLPs, private limited companies, NGOs, startups, and
              individuals across India.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <a
                href={BRAND.primaryPhoneHref}
                className="inline-flex items-center gap-1.5 text-xs text-white/80 hover:text-[#DFC06E] transition-colors"
              >
                <Phone className="w-3.5 h-3.5 text-[#C9A24B]" /> {BRAND.phones[0]}
              </a>
              <a
                href={BRAND.whatsappHref}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-xs text-[#8EE6B4] hover:text-white transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5" /> {BRAND.whatsappDisplay}
              </a>
            </div>
            <a
              href={BRAND.emailHref}
              className="inline-flex items-center gap-1.5 text-xs text-white/75 hover:text-[#DFC06E] transition-colors break-all"
            >
              <Mail className="w-3.5 h-3.5 text-[#C9A24B] shrink-0" /> {BRAND.email}
            </a>
          </div>

          {/* Practice Areas */}
          <div className="lg:col-span-2">
            <h4 className="font-serif text-lg text-white font-semibold mb-4">Practice Areas</h4>
            <ul className="space-y-2.5 text-sm">
              <li><a href="/" onClick={onSectionClick('services')} className="hover:text-[#DFC06E] transition-colors">GST &amp; ITC Support</a></li>
              <li><a href="/" onClick={onSectionClick('services')} className="hover:text-[#DFC06E] transition-colors">Income Tax (ITR)</a></li>
              <li><a href="/" onClick={onSectionClick('services')} className="hover:text-[#DFC06E] transition-colors">TDS Compliance</a></li>
              <li><a href="/" onClick={onSectionClick('services')} className="hover:text-[#DFC06E] transition-colors">Virtual CFO &amp; MIS</a></li>
              <li><a href="/" onClick={onSectionClick('services')} className="hover:text-[#DFC06E] transition-colors">Section 138 NI Act</a></li>
              <li><a href="/" onClick={onSectionClick('services')} className="hover:text-[#DFC06E] transition-colors">Court Representation</a></li>
            </ul>
          </div>

          {/* Quick Links */}
          <div className="lg:col-span-2">
            <h4 className="font-serif text-lg text-white font-semibold mb-4">Firm</h4>
            <ul className="space-y-2.5 text-sm">
              <li><a href="/" onClick={onSectionClick('entities')} className="hover:text-[#DFC06E] transition-colors">Entity Support</a></li>
              <li><a href="/" onClick={onSectionClick('process')} className="hover:text-[#DFC06E] transition-colors">Our Process</a></li>
              <li><a href="/" onClick={onSectionClick('team')} className="hover:text-[#DFC06E] transition-colors">Leadership</a></li>
              <li><a href="/" onClick={onSectionClick('insights')} className="hover:text-[#DFC06E] transition-colors">Legal Updates</a></li>
              <li><a href="/" onClick={onSectionClick('faq')} className="hover:text-[#DFC06E] transition-colors">FAQ</a></li>
              <li><Link to="/admin" className="hover:text-[#DFC06E] transition-colors">Staff Portal</Link></li>
            </ul>
          </div>

          {/* Compliance Updates Signup */}
          <div className="lg:col-span-4">
            <h4 className="font-serif text-lg text-white font-semibold mb-4">
              Compliance Due-Date Updates
            </h4>
            <p className="text-xs text-white/65 leading-relaxed mb-3">
              Receive concise monthly reminders on GST, TDS, ITR deadlines, and key corporate legal
              updates. No spam.
            </p>
            <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-2">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                className="flex-1 min-w-0 rounded-md bg-white/[0.06] border border-white/15 px-3.5 py-2.5 text-base sm:text-sm text-white placeholder:text-white/40 focus:outline-none focus:border-[#C9A24B]"
              />
              <button
                type="submit"
                disabled={busy}
                className="px-4 py-2.5 rounded-md bg-[#C9A24B] text-[#071324] text-sm font-semibold hover:brightness-105 disabled:opacity-60 inline-flex items-center justify-center gap-1 shrink-0"
              >
                <span>Join</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </form>
            {statusMsg && (
              <p
                className={`mt-2.5 text-xs flex items-center gap-1.5 ${
                  isError ? 'text-rose-300' : 'text-[#8EE6B4]'
                }`}
              >
                {!isError && <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />}
                <span>{statusMsg}</span>
              </p>
            )}
          </div>
        </div>

        {/* Disclaimer & Copyright */}
        <div className="mt-12 pt-6 border-t border-white/10 space-y-3 text-xs text-white/50">
          <p className="leading-relaxed">
            <strong className="text-white/65">Disclaimer:</strong> This website is maintained
            solely for informational purposes regarding Klyvanta Tax &amp; Legal Consultancy and does
            not constitute solicitation, advertisement, or formal legal/tax advice. Filings and
            courtroom representation are undertaken by authorised professionals and AIBE-enrolled
            advocates upon formal engagement.
          </p>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2">
            <p>&copy; {new Date().getFullYear()} Klyvanta Tax &amp; Legal Consultancy. All rights reserved.</p>
            <p className="text-white/45">Taxation · Accounting · Legal Solutions</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
