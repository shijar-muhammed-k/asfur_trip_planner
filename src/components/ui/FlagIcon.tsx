import type { CountryCode } from '../../types/travel';

interface FlagIconProps {
  code: CountryCode;
  width?: number;
  height?: number;
}

export function FlagIcon({ code, width = 16, height = 11 }: FlagIconProps) {
  const sharedStyle = {
    display: 'inline-block',
    borderRadius: 2,
    flexShrink: 0,
    boxShadow: '0 0 0 0.5px rgba(0, 0, 0, 0.12)',
  };

  switch (code) {
    case 'GB':
      return (
        <svg width={width} height={height} viewBox="0 0 24 16" style={sharedStyle} aria-hidden="true">
          <rect width="24" height="16" fill="#012169" />
          <path d="M0 0L24 16M24 0L0 16" stroke="#FFFFFF" strokeWidth="3.2" />
          <path d="M0 0L24 16M24 0L0 16" stroke="#C8102E" strokeWidth="1.6" />
          <path d="M12 0V16M0 8H24" stroke="#FFFFFF" strokeWidth="5.2" />
          <path d="M12 0V16M0 8H24" stroke="#C8102E" strokeWidth="3" />
        </svg>
      );
    case 'KR':
      return (
        <svg width={width} height={height} viewBox="0 0 24 16" style={sharedStyle} aria-hidden="true">
          <rect width="24" height="16" fill="#FFFFFF" />
          <circle cx="12" cy="8" r="3.8" fill="#CD2E3A" />
          <path d="M8.2 8A3.8 3.8 0 0 0 15.8 8A1.9 1.9 0 0 1 12 8A1.9 1.9 0 0 0 8.2 8Z" fill="#0047A0" />
          <path d="M4.5 3.5L6.5 2M17.5 2L19.5 3.5M4.5 12.5L6.5 14M17.5 14L19.5 12.5" stroke="#111" strokeWidth="1.2" strokeLinecap="round" />
        </svg>
      );
    case 'DE':
      return (
        <svg width={width} height={height} viewBox="0 0 24 16" style={sharedStyle} aria-hidden="true">
          <rect width="24" height="5.34" y="0" fill="#111111" />
          <rect width="24" height="5.34" y="5.33" fill="#DD0000" />
          <rect width="24" height="5.34" y="10.66" fill="#FFCE00" />
        </svg>
      );
    case 'GR':
      return (
        <svg width={width} height={height} viewBox="0 0 24 16" style={sharedStyle} aria-hidden="true">
          <rect width="24" height="16" fill="#0D5EAF" />
          <path d="M0 2.6H24M0 6.2H24M0 9.8H24M0 13.4H24" stroke="#FFFFFF" strokeWidth="1.8" />
          <rect width="9" height="9" fill="#0D5EAF" />
          <path d="M4.5 0V9M0 4.5H9" stroke="#FFFFFF" strokeWidth="2" />
        </svg>
      );
    case 'TH':
      return (
        <svg width={width} height={height} viewBox="0 0 24 16" style={sharedStyle} aria-hidden="true">
          <rect width="24" height="16" fill="#A51931" />
          <rect width="24" height="10.6" y="2.7" fill="#F4F5F8" />
          <rect width="24" height="5.4" y="5.3" fill="#2D2A4A" />
        </svg>
      );
    case 'FR':
      return (
        <svg width={width} height={height} viewBox="0 0 24 16" style={sharedStyle} aria-hidden="true">
          <rect width="8" height="16" x="0" fill="#0055A4" />
          <rect width="8" height="16" x="8" fill="#FFFFFF" />
          <rect width="8" height="16" x="16" fill="#EF4135" />
        </svg>
      );
  }
}
