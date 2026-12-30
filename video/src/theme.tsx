import React from 'react';

export const COLORS = {
  canvas: '#F7F6F2',
  surface: '#FFFFFF',
  subtle: '#F2F0EA',
  rail: '#141413',
  railElevated: '#1E1D1B',
  railLine: '#2A2926',
  line: '#E6E3DC',
  lineStrong: '#D1CCC2',
  ink: '#161614',
  inkSecondary: '#57554F',
  inkMuted: '#85827A',
  accent: '#0F6E56',
  accentBright: '#34D399',
  accentSoft: '#ECF7F3',
  accentLine: '#BFE6D9',
  accentInk: '#0A4D3C',
  rose: '#BE123C',
  roseSoft: '#FFF5F5',
  roseLine: '#FECDD3',
  amber: '#B45309',
  amberSoft: '#FFFBEB',
  amberLine: '#FDE68A',
  sky: '#0369A1',
  skySoft: '#F0F9FF',
};

export const FONT_SANS =
  "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif";
export const FONT_MONO =
  "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace";

export const KairoLogoSVG: React.FC<{ size?: number }> = ({ size = 64 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 36 36"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <rect width="36" height="36" rx="9" fill="#0F6E56" />
    <path
      d="M10.5 9.5V26.5"
      stroke="#F7F6F2"
      strokeWidth="2.6"
      strokeLinecap="round"
    />
    <path
      d="M23.5 9.5L13.5 18L23.5 26.5"
      stroke="#F7F6F2"
      strokeWidth="2.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <circle cx="25.5" cy="18" r="2.3" fill="#6EE7B7" />
  </svg>
);

export const GlobalFonts: React.FC = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
    * { box-sizing: border-box; }
  `}</style>
);
