interface KlyvantaLogoProps {
  variant?: 'dark' | 'light';
  showTagline?: boolean;
  className?: string;
}

export default function KlyvantaLogo({
  variant = 'dark',
  showTagline = false,
  className = '',
}: KlyvantaLogoProps) {
  const isLight = variant === 'light';
  const kColor = isLight ? '#FFFFFF' : '#0B1D35';
  const titleColor = isLight ? 'text-white' : 'text-[#0B1D35]';
  const subtitleColor = isLight ? 'text-[#DFC06E]' : 'text-[#132C4F]';
  const dividerColor = isLight ? 'bg-white/25' : 'bg-[#0B1D35]/20';

  return (
    <div className={`inline-flex items-center gap-2 sm:gap-3 select-none min-w-0 ${className}`}>
      <svg
        width="40"
        height="40"
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-8 h-8 sm:w-10 sm:h-10 shrink-0"
        aria-hidden="true"
      >
        <path
          d="M11 8H22.5V28.5L42.5 8H56L34.5 29.8L56.5 55H42.2L22.5 32.2V55H11V8Z"
          fill={kColor}
        />
        <path
          d="M6 53.5C18.5 38 34.5 26.5 52.5 20.5C37.5 30 25 41.5 16.5 55.5L6 53.5Z"
          fill="url(#klyvanta-gold-swoosh)"
        />
        <defs>
          <linearGradient id="klyvanta-gold-swoosh" x1="6" y1="54" x2="52" y2="20" gradientUnits="userSpaceOnUse">
            <stop stopColor="#B8871D" />
            <stop offset="0.5" stopColor="#DFC06E" />
            <stop offset="1" stopColor="#F5DD90" />
          </linearGradient>
        </defs>
      </svg>

      <div className={`h-8 w-px ${dividerColor} hidden sm:block`} aria-hidden="true" />

      <div className="leading-none min-w-0">
        <span
          className={`block font-sans font-bold tracking-[0.1em] sm:tracking-[0.14em] text-[1.02rem] sm:text-[1.28rem] ${titleColor}`}
        >
          KLYVANTA
        </span>
        <span
          className={`block font-sans font-semibold tracking-[0.12em] sm:tracking-[0.16em] text-[0.52rem] sm:text-[0.62rem] uppercase mt-0.5 sm:mt-1 truncate ${subtitleColor}`}
        >
          Tax &amp; Legal Consultancy
        </span>
        {showTagline && (
          <span
            className={`block text-[0.65rem] mt-1 tracking-wide ${
              isLight ? 'text-white/65' : 'text-[#5C6675]'
            }`}
          >
            Taxation · Accounting · Legal Solutions
          </span>
        )}
      </div>
    </div>
  );
}
