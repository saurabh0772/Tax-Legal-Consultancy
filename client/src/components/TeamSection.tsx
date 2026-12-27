import { GraduationCap, Scale, Phone, ArrowRight } from 'lucide-react';
import { TEAM_MEMBERS } from '../data/fallback';

interface TeamSectionProps {
  onConsultMember: (memberName: string) => void;
}

export default function TeamSection({ onConsultMember }: TeamSectionProps) {
  return (
    <section id="team" className="py-14 sm:py-20 lg:py-24 bg-[#FDFCF9] border-b border-[#E5DFD3]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mx-auto text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#A67F28]">
            Principal Leadership
          </p>
          <h2 className="font-serif font-semibold text-3xl sm:text-5xl text-[#0B1D35] mt-2">
            Led by Dual Tax &amp; Legal Expertise
          </h2>
          <div className="h-px w-24 gold-rule mx-auto mt-5 mb-4" />
          <p className="text-sm sm:text-base text-[#546070]">
            Strategic oversight across finance, statutory taxation, corporate governance, and
            all-India courtroom advocacy.
          </p>
        </div>

        <div id="team-content" className="mt-10 sm:mt-14 grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
          {TEAM_MEMBERS.map((member) => (
            <article
              key={member.id}
              className="rounded-xl overflow-hidden border border-[#E5DFD3] bg-white shadow-[0_18px_40px_-26px_rgba(11,29,53,0.28)] grid grid-cols-1 sm:grid-cols-12"
            >
              {/* Authentic High Court Portrait */}
              <div className="sm:col-span-5 relative bg-[#0B1D35] aspect-[4/4] max-h-[380px] sm:max-h-none sm:aspect-auto sm:min-h-full">
                <img
                  src={member.portrait}
                  alt={member.name}
                  className="w-full h-full object-cover object-top"
                />
                <div
                  className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#071324]/85 to-transparent"
                  aria-hidden="true"
                />
                <div className="absolute bottom-3 left-3 right-3 flex items-center gap-2 text-white">
                  <div className="w-8 h-8 rounded-full bg-[#C9A24B] flex items-center justify-center shrink-0">
                    <Scale className="w-4 h-4 text-[#071324]" />
                  </div>
                  <p className="text-[0.68rem] font-medium leading-tight text-white/95">
                    {member.specialization}
                  </p>
                </div>
              </div>

              {/* Exact Bio & Credentials */}
              <div className="sm:col-span-7 p-5 sm:p-7 flex flex-col justify-between">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[#A67F28]">
                    {member.role}
                  </span>
                  <h3 className="font-serif font-semibold text-2xl sm:text-3xl text-[#0B1D35] mt-1">
                    {member.name}
                  </h3>

                  <div className="mt-3 flex items-start gap-2 text-sm font-semibold text-[#132C4F]">
                    <GraduationCap className="w-4 h-4 text-[#C9A24B] shrink-0 mt-0.5" />
                    <span>{member.qualifications}</span>
                  </div>

                  <p className="mt-4 text-sm text-[#4B5868] leading-relaxed">
                    {member.bio}
                  </p>

                  <div className="mt-5 flex flex-wrap gap-2">
                    {member.focusAreas.map((area) => (
                      <span
                        key={area}
                        className="px-2.5 py-1 rounded-full text-[0.7rem] font-medium bg-[#FAF8F4] text-[#1D314B] border border-[#E5DFD3]"
                      >
                        {area}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-[#F0EAE0] flex flex-wrap items-center justify-between gap-3">
                  <a
                    href={`tel:${member.phone}`}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B1D35] hover:text-[#A67F28] transition-colors"
                  >
                    <Phone className="w-3.5 h-3.5 text-[#C9A24B]" />
                    <span>{member.phone}</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => onConsultMember(member.name)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#A67F28] hover:text-[#0B1D35] transition-colors"
                  >
                    <span>Request Consultation</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
